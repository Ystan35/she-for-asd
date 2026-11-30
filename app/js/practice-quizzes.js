(function() {
    var TXT = { en: { found: 'Found {n} of {t}', all: 'Well done! You found all {t} private parts.' },
                my: { found: 'Jumpa {n} daripada {t}', all: 'Syabas! Anda jumpa kesemua {t} bahagian peribadi.' },
                zh: { found: '找到 {n} / {t}', all: '做得好！你找到了全部 {t} 个私密部位。' } };
    function T() { return TXT[currentLang] || TXT.en; }
    var found = {}, total = 0, done = document.getElementById('backToHomeBtn');
    var count = document.createElement('div');
    count.id = 'bpPracticeCount';
    count.style.cssText = 'text-align: center; margin-top: 12px; font-size: 16px; font-weight: 700; color: #C62828;';
    document.getElementById('practiceImageContainer').parentNode.appendChild(count);
    function showCount() { count.textContent = T().found.replace('{n}', Object.keys(found).length).replace('{t}', total); }
    function popup(icon, text, isClue) {
        var pop = document.getElementById('feedbackPopup');
        pop.classList.toggle('is-clue', !!isClue);
        document.getElementById('feedbackIcon').textContent = icon;
        document.getElementById('feedbackPopupText').textContent = text;
        document.getElementById('feedbackLabel').textContent = '';
        pop.style.display = 'block';
    }
    var orig = window.renderPracticeMode;
    window.renderPracticeMode = function() {
        var r = orig.apply(this, arguments);
        var parts = document.querySelectorAll('#practiceBodySvg circle[data-is-private="true"]');
        found = {}; total = parts.length; showCount();
        done.style.outline = '';
        parts.forEach(function(c) {
            c.addEventListener('click', function() {
                var k = c.getAttribute('data-part');
                if (found[k]) return;
                found[k] = 1; showCount();
                if (Object.keys(found).length < total) return;
                if (window.msiTaskDone) msiTaskDone('1-1');
                msiAfterSpeech(function() { // after the last part's explanation
                    var line = T().all.replace('{t}', total);
                    popup('🌟', line);
                    if (window.msiChime) msiChime('done');
                    speak(line);
                    done.style.outline = '4px solid #FFA726'; done.style.outlineOffset = '3px';
                }, 800);
            });
        });
        return r;
    };
    // a tap anywhere else on the picture gets a gentle answer instead of nothing
    document.getElementById('practiceImageContainer').addEventListener('click', function(e) {
        if (e.target.closest('circle[data-part]')) return;
        e.stopPropagation(); // the page-wide tap handler would close the popup straight away
        var text = translations[currentLang].wrongFeedback;
        popup('💡', text, true);
        speak(text);
    });
    var origLang = window.updateLanguage;
    window.updateLanguage = function() { var r = origLang.apply(this, arguments); showCount(); return r; };
})();

// ===== Short quizzes: at most 5 questions at a time, then a break. Each round takes the next questions, so all get asked over time =====
(function() {
    var SIZE = 5;
    var RT = { en: { title: 'Round finished!', text: 'You answered {n} questions. Well done!', more: 'Another round', back: 'Back to topics' },
               my: { title: 'Pusingan selesai!', text: 'Anda telah menjawab {n} soalan. Syabas!', more: 'Satu pusingan lagi', back: 'Kembali ke topik' },
               zh: { title: '这一轮完成了！', text: '你回答了 {n} 道题。做得好！', more: '再来一轮', back: '返回主题' } };
    // deals the questions in a shuffled order, 5 at a time, reshuffling when all have been used (no repeats inside a round)
    function dealer(all) {
        var d = [], pos = 0;
        return function() {
            var out = [];
            while (out.length < Math.min(SIZE, all.length)) {
                if (pos >= d.length) { d = shuffleArray(all); pos = 0; }
                var q = d[pos++];
                if (out.indexOf(q) === -1) out.push(q);
            }
            return out;
        };
    }
    function roundBreak(n, more, back) {
        var x = RT[currentLang] || RT.en, m = document.getElementById('shortRoundModal');
        if (!m) { m = document.createElement('div'); m.id = 'shortRoundModal'; m.className = 'modal-overlay'; document.body.appendChild(m); }
        m.innerHTML = '<div class="modal cg"><div class="cg-burst">🌟</div><h2></h2><p></p><button class="sr-more"></button><button class="sr-back cg-stay"></button></div>';
        m.querySelector('h2').textContent = x.title;
        m.querySelector('p').textContent = x.text.replace('{n}', n);
        m.querySelector('.sr-more').textContent = '▶ ' + x.more;
        m.querySelector('.sr-back').textContent = x.back;
        m.querySelector('.sr-more').onclick = function() { m.classList.remove('active'); more(); };
        m.querySelector('.sr-back').onclick = function() { m.classList.remove('active'); back(); };
        m.classList.add('active');
        if (window.msiChime) msiChime('done');
        setTimeout(function() { speak(x.title + ' ' + x.text.replace('{n}', n)); }, 750);
    }

    // ---- Boundary Rules (16 questions) ----
    var nextB = dealer(boundariesQuestions.slice());
    var origShow = window.showPage;
    window.showPage = function(pageId) {
        if (pageId === 'boundariesRules') boundariesQuestions = nextB();
        if (pageId === 'relationshipPractice') questionsData = nextR();
        return origShow.apply(this, arguments);
    };
    var origB = window.checkBoundariesAnswer;
    window.checkBoundariesAnswer = function() {
        var was = boundariesAnswered, r = origB.apply(this, arguments);
        if (!was && boundariesAnswered && currentBoundariesIndex >= boundariesQuestions.length - 1) {
            msiAfterSpeech(function() {
                roundBreak(boundariesQuestions.length,
                    function() { boundariesQuestions = nextB(); updateBoundariesRulesPage(); },
                    function() { renderSubModules(5); });
            }, 1200);
        }
        return r;
    };

    // ---- Relationship practice (11 questions) ----
    var nextR = dealer(questionsData.slice());
    var card = document.getElementById('questionCard'), cardKids = [].slice.call(card.childNodes); // kept so a new round can restore the card
    var origR = window.checkAnswer;
    window.checkAnswer = function(n) {
        var q = shuffledQuestions[currentQuestionIndex], last = currentQuestionIndex >= shuffledQuestions.length - 1;
        var r = origR.apply(this, arguments);
        if (q && n === q.answer && last) {
            setTimeout(function() { // after the original 2 s "well done" card
                roundBreak(shuffledQuestions.length,
                    function() { card.replaceChildren.apply(card, cardKids); questionsData = nextR(); updatePracticePage(); },
                    function() { card.replaceChildren.apply(card, cardKids); renderSubModules(5); });
            }, 2300);
        }
        return r;
    };
})();

// ===== My Circles: relationships as rings around "Me", one ring at a time, each with who it is and what touch is OK =====
