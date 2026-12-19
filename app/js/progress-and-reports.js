(function() {
    var KEY = 'msiProgress', FOCUS_KEY = 'msiFocus';
    var SUB_PAGES = {
        '1-1': ['bodyPartsPage'],
        '1-2': ['situationsPage', 'toiletPage', 'showerPage', 'underwearPage', 'discussPage', 'picturePage', 'videoPage'],
        '1-3': ['privacyHousePage'],
        '2-1': ['typesOfTouchPage'],
        '2-2': ['greenLightPage', 'greenLightPage2', 'yellowLightPage', 'yellowLightPage2', 'redLightPage', 'redLightPage2'],
        '2-3': ['scenarioPage'],
        '2-4': ['skillTrainerPage'],
        '2-5': ['stopSignPage'],
        '3-1': ['emotionHappyPage', 'emotionMatchPage', 'emotionSadPage', 'emotionSadMatchPage', 'emotionAngryPage', 'emotionAngryMatchPage', 'emotionScaredPage', 'emotionScaredMatchPage'],
        '3-2': ['bodyEmotionHappyPage', 'bodyEmotionSadPage', 'bodyEmotionAngryPage', 'bodyEmotionScaredPage'],
        '3-3': ['socialScenarioPage', 'socialScenario2Page', 'socialScenario3Page', 'socialScenario4Page'],
        '3-4': ['deepBreathingPage', 'groundingPage'],
        '3-5': ['emotionMirrorPage'],
        '4-1': ['commonChangesBodyGrowthPage', 'commonChangesHairChangesPage', 'commonChangesSkinChangesPage', 'commonChangesEmotionalChangesPage', 'commonChangesOtherChangesPage', 'completeLearningPage'],
        '4-1a': ['morningHygienePage', 'morningHygienePage2', 'toiletRoutinePage', 'handWashingPage', 'handWashingQuizPage', 'toothBrushingPage', 'toothBrushingQuizPage', 'showerStepsPage', 'showeringQuizPage'],
        '4-2': ['voiceChangesPage', 'wetDreamPage', 'masturbationRulesPage', 'masturbationHygienePage', 'masturbationPrivacyPage'],
        '4-3': ['breastDevelopmentPage', 'menstruationPage'],
        '5-1': ['relationshipCategorisationPage', 'relationshipPracticePage'],
        '5-2': ['boundariesRulesPage']
    };
    var FOCUS_PAGES = ['typesOfTouchPage', 'greenLightPage', 'greenLightPage2', 'yellowLightPage', 'yellowLightPage2', 'redLightPage', 'redLightPage2',
        'commonChangesBodyGrowthPage', 'commonChangesHairChangesPage', 'commonChangesSkinChangesPage', 'commonChangesEmotionalChangesPage', 'commonChangesOtherChangesPage',
        'morningHygienePage', 'morningHygienePage2', 'toiletRoutinePage', 'handWashingPage', 'toothBrushingPage', 'showerStepsPage',
        'wetDreamPage', 'masturbationRulesPage', 'masturbationHygienePage', 'masturbationPrivacyPage', 'menstruationPage', 'skillTrainerPage', 'groundingPage',
        'emotionHappyPage', 'emotionSadPage', 'emotionAngryPage', 'emotionScaredPage', 'bodyEmotionHappyPage', 'bodyEmotionSadPage', 'bodyEmotionAngryPage', 'bodyEmotionScaredPage',
        'voiceChangesPage', 'breastDevelopmentPage', 'completeLearningPage', 'deepBreathingPage',
        'handWashingQuizPage', 'toothBrushingQuizPage', 'showeringQuizPage', 'bodyPartsPage'];
    var SITUATION_RIGHT = ['bedroomCard', 'doorClosedCard', 'showerPrivateCard', 'underwearBedroomCard', 'secretCard', 'tellingCard', 'tidyCard'];
    var SITUATION_WRONG = ['livingRoomCard', 'doorOpenCard', 'showerPublicCard', 'classroomCard', 'eatingCard', 'sendingCard', 'messyCard'];
    var TXT = {
        en: { title: 'Learning Progress', sub: 'Saved on this device only', time: 'Time learning', days: 'Active days', done: 'Topics completed', acc: 'Quiz accuracy',
              needs: 'Needs more practice', missed: 'Often answered wrong', noIssues: 'Doing well — nothing flagged yet.', notStarted: 'Not started', completed: 'Completed',
              last: 'Last', tries: 'tries', reset: 'Reset progress', resetConfirm: 'Clear all progress on this device?', min: 'min', h: 'h',
              focusTitle: 'Focus Mode', focusDesc: 'Turns off all movement and animations, for children who get overwhelmed by a busy screen. Lesson pages always show one card at a time with a big Next button at the bottom.', prev: 'Back', next: 'Next' },
        my: { title: 'Kemajuan Pembelajaran', sub: 'Disimpan pada peranti ini sahaja', time: 'Masa belajar', days: 'Hari aktif', done: 'Topik selesai', acc: 'Ketepatan kuiz',
              needs: 'Perlu lebih latihan', missed: 'Sering dijawab salah', noIssues: 'Bagus — tiada isu setakat ini.', notStarted: 'Belum mula', completed: 'Selesai',
              last: 'Terakhir', tries: 'cubaan', reset: 'Set semula kemajuan', resetConfirm: 'Padam semua kemajuan pada peranti ini?', min: 'min', h: 'j',
              focusTitle: 'Mod Fokus', focusDesc: 'Mematikan semua pergerakan dan animasi, untuk kanak-kanak yang mudah rasa terbeban dengan skrin yang sesak. Halaman pelajaran sentiasa menunjukkan satu kad pada satu masa dengan butang Seterusnya yang besar di bawah.', prev: 'Kembali', next: 'Seterusnya' },
        zh: { title: '学习进度', sub: '仅保存在此设备上', time: '学习时间', days: '活跃天数', done: '已完成主题', acc: '测验正确率',
              needs: '需要更多练习', missed: '常答错的题目', noIssues: '表现良好——暂无需要关注的内容。', notStarted: '未开始', completed: '已完成',
              last: '最近', tries: '次', reset: '重置进度', resetConfirm: '清除此设备上的所有进度？', min: '分钟', h: '小时',
              focusTitle: '专注模式', focusDesc: '关闭所有动态效果和动画，适合容易被复杂画面弄得不知所措的孩子。课程页面始终每次只显示一张卡片，底部有大号的“下一张”按钮。', prev: '上一张', next: '下一张' }
    };
    function tx() { return TXT[currentLang] || TXT.en; }

    var PAGE_SUB = {};
    Object.keys(SUB_PAGES).forEach(function(s) { SUB_PAGES[s].forEach(function(p) { PAGE_SUB[p] = s; }); });
    window.msiSubPages = SUB_PAGES;
    window.msiTopicDone = function(id) { return subDone(id); };

    function fresh() { return { subs: {}, quiz: {}, miss: {}, days: {} }; }
    var P;
    try { P = JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch (e) { P = fresh(); }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }
    function sub(id) { return P.subs[id] || (P.subs[id] = { pages: {}, ms: 0, last: 0 }); }
    function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

    // --- time & page views ---
    var cur = null, since = 0;
    function flush() {
        if (cur && since) {
            var d = Math.min(Date.now() - since, 300000); // cap idle time at 5 min per stretch
            sub(PAGE_SUB[cur]).ms += d;
            P.days[today()] = (P.days[today()] || 0) + d;
            save();
        }
        since = cur ? Date.now() : 0;
    }
    function setCurrent(pageId) {
        if (pageId === cur) return;
        flush();
        cur = pageId;
        since = cur ? Date.now() : 0;
        if (cur) { var s = sub(PAGE_SUB[cur]); s.pages[cur] = 1; s.last = Date.now(); save(); }
    }
    function visiblePage() {
        for (var id in PAGE_SUB) {
            var el = document.getElementById(id);
            if (el && el.style.display && el.style.display !== 'none') return id;
        }
        return null;
    }
    document.addEventListener('visibilitychange', function() {
        if (document.hidden) { flush(); since = 0; } else if (cur) { since = Date.now(); }
    });
    window.addEventListener('pagehide', flush);

    // --- quiz results ---
    var lastOk = {};
    function record(quiz, item, ok) {
        if (ok && lastOk[quiz] === item) return; // ignore repeat taps on an already-correct answer
        lastOk[quiz] = ok ? item : null;
        var q = P.quiz[quiz] || (P.quiz[quiz] = { a: 0, c: 0 });
        q.a++;
        if (ok) q.c++;
        else { var m = P.miss[quiz] || (P.miss[quiz] = {}); m[item] = (m[item] || 0) + 1; }
        save();
    }
    window.msiRecord = record;
    function wrap(name, before) {
        var orig = window[name];
        if (typeof orig !== 'function') return;
        window[name] = function() { try { before.apply(this, arguments); } catch (e) {} return orig.apply(this, arguments); };
    }
    wrap('selectAnswer', function(a) { var sc = shuffledScenarios[currentScenarioIndex]; record('2-3', sc.image, a === sc.answer); });
    wrap('checkAnswer', function(n) { var q = shuffledQuestions[currentQuestionIndex]; record('5-1', q.image || ('Q' + (currentQuestionIndex + 1)), n === q.answer); });
    wrap('checkBoundariesAnswer', function(u) {
        if (boundariesAnswered) return;
        var q = boundariesQuestions[currentBoundariesIndex];
        record('5-2', q.image || ('Q' + (currentBoundariesIndex + 1)), u === q.correctAnswer);
        if (currentBoundariesIndex >= boundariesQuestions.length - 1) msiTaskDone('5-2');
    });
    var scoring = null;
    ['checkEmotionMatch', 'checkEmotionSadMatch', 'checkEmotionAngryMatch', 'checkEmotionScaredMatch'].forEach(function(name) {
        var orig = window[name];
        if (typeof orig !== 'function') return;
        window[name] = function() { scoring = name; try { return orig.apply(this, arguments); } finally { scoring = null; } };
    });
    wrap('playCorrectSound', function() { if (scoring) record('3-1', scoring, true); });
    wrap('playWrongSound', function() { if (scoring) record('3-1', scoring, false); });
    document.addEventListener('click', function(e) {
        var card = e.target.closest && e.target.closest('.situation-card, [id$="Card"]');
        if (!card) return;
        if (SITUATION_RIGHT.indexOf(card.id) !== -1) {
            record('1-2', card.id, true);
            var s12 = sub('1-2'); s12.right = s12.right || {}; s12.right[card.id] = 1;
            if (SITUATION_RIGHT.every(function(id) { return s12.right[id]; })) s12.task = 1;
            save();
        }
        else if (SITUATION_WRONG.indexOf(card.id) !== -1) record('1-2', card.id, false);
    }, true);
    var dragged = null;
    document.addEventListener('dragstart', function(e) { dragged = e.target.closest && e.target.closest('[data-correct]'); }, true);
    document.addEventListener('dragend', function() { dragged = null; }, true);
    document.addEventListener('drop', function(e) {
        var z = e.target.closest && e.target.closest('[data-slot]');
        if (z && dragged && !z.classList.contains('filled')) { var item = dragged; dragged = null; record('4-1a', item.dataset.orig || item.getAttribute('src'), item.getAttribute('data-correct') === z.getAttribute('data-slot')); }
    }, true);

    // Topics with a practice task are done only when the task is finished, not just opened
    var TASKS = { '1-1': 1, '1-2': 1, '2-3': 1, '2-5': 1, '3-1': 1, '4-1a': 1, '5-1': 1, '5-2': 1 };
    window.msiTaskDone = function(id) { var s = sub(id); if (!s.task) { s.task = 1; save(); } };
    window.msiEmotionMatchDone = function(key) {
        var s = sub('3-1'); s.matches = s.matches || {}; s.matches[key] = 1;
        if (['emotionMatch', 'emotionSadMatch', 'emotionAngryMatch', 'emotionScaredMatch'].every(function(k) { return s.matches[k]; })) s.task = 1;
        save();
    };
    window.msiHygieneQuizDone = function(key) {
        var s = sub('4-1a'); s.quizzes = s.quizzes || {}; s.quizzes[key] = 1;
        if (['hand', 'tooth', 'shower'].every(function(k) { return s.quizzes[k]; })) s.task = 1;
        save();
    };
    function subDone(id) {
        var s = P.subs[id];
        return !!s && SUB_PAGES[id].every(function(p) { return s.pages[p]; }) && (!TASKS[id] || !!s.task);
    }

    // --- Learning Report ---
    function fmtTime(ms) {
        var m = Math.round(ms / 60000), T = tx();
        return m < 60 ? m + ' ' + T.min : Math.floor(m / 60) + ' ' + T.h + ' ' + (m % 60) + ' ' + T.min;
    }
    function accColor(p) { return p >= 80 ? '#276a2b' : p >= 60 ? '#EF6C00' : '#C62828'; }
    window.renderProgressReport = function() {
        flush();
        var t = translations[currentLang], T = tx();
        var totalMs = 0, done = 0, total = 0, qa = 0, qc = 0;
        Object.keys(SUB_PAGES).forEach(function(id) { if (window.msiTopicMode && msiTopicMode(id) === 'hide') return; total++; if (subDone(id)) done++; if (P.subs[id]) totalMs += P.subs[id].ms; });
        Object.keys(P.quiz).forEach(function(k) { qa += P.quiz[k].a; qc += P.quiz[k].c; });
        var acc = qa ? Math.round(qc / qa * 100) : null;
        var tile = function(v, l) { return '<div class="pr-tile"><div class="pr-val">' + v + '</div><div class="pr-lbl">' + l + '</div></div>'; };
        var h = '<button class="pr-back" onclick="showPage(\'parentPortal\')">← ' + (t.back || 'Back') + '</button>' +
            '<h1 class="pr-h1">📊 ' + T.title + '</h1><p class="pr-sub">' + T.sub + '</p>' +
            '<div class="pr-tiles">' + tile(fmtTime(totalMs), T.time) + tile(Object.keys(P.days).length, T.days) +
            tile(done + ' / ' + total, T.done) + tile(acc === null ? '—' : acc + '%', T.acc) + '</div>';
        // Needs practice
        var flagged = [];
        Object.keys(P.quiz).forEach(function(k) {
            var q = P.quiz[k], p = Math.round(q.c / q.a * 100);
            if (q.a >= 3 && p < 70) flagged.push({ id: k, p: p, a: q.a });
        });
        var missed = [];
        Object.keys(P.miss).forEach(function(k) { Object.keys(P.miss[k]).forEach(function(item) { missed.push({ q: k, item: item, n: P.miss[k][item] }); }); });
        missed.sort(function(a, b) { return b.n - a.n; });
        missed = missed.filter(function(m) { return /\.(jpe?g|png)$/i.test(m.item) || document.getElementById(m.item); }).slice(0, 6);
        h += '<div class="pr-card"><h2 class="pr-h2">🎯 ' + T.needs + '</h2>';
        if (!flagged.length && !missed.length) h += '<p class="pr-muted">' + T.noIssues + '</p>';
        flagged.forEach(function(f) {
            h += '<div class="pr-row"><span>' + subTitle(f.id) + '</span><b style="color:' + accColor(f.p) + '">' + f.p + '% · ' + f.a + ' ' + T.tries + '</b></div>';
        });
        if (missed.length) {
            h += '<h3 class="pr-h3">' + T.missed + '</h3><div class="pr-thumbs">';
            missed.forEach(function(m) {
                var src = /\.(jpe?g|png)$/i.test(m.item) ? m.item : (document.querySelector('#' + m.item + ' img') || {}).getAttribute && document.querySelector('#' + m.item + ' img').getAttribute('src');
                if (src) h += '<div class="pr-thumb"><img src="' + src + '" alt=""><span>×' + m.n + '</span></div>';
            });
            h += '</div>';
        }
        h += '</div>';
        // Per module
        Object.keys(subModulesData).forEach(function(mid) {
            var md = subModulesData[mid];
            h += '<div class="pr-card"><h2 class="pr-h2">' + (t[md.titleKey] || md.title) + '</h2>';
            md.items.forEach(function(it) {
                var s = P.subs[it.id], pages = SUB_PAGES[it.id], seen = s ? pages.filter(function(p) { return s.pages[p]; }).length : 0;
                var pct = Math.round(seen / pages.length * 100), q = P.quiz[it.id];
                var meta = !s ? T.notStarted : (pct === 100 ? '✓ ' + T.completed : pct + '%') + ' · ' + fmtTime(s.ms) + ' · ' + T.last + ' ' + new Date(s.last).toLocaleDateString();
                if (q && q.a) { var p = Math.round(q.c / q.a * 100); meta += ' · <b style="color:' + accColor(p) + '">' + T.acc + ' ' + p + '%</b>'; }
                h += '<div class="pr-item"><div class="pr-name">' + it.icon + ' ' + (t[it.titleKey] || it.title) + '</div>' +
                    '<div class="pr-bar"><div style="width:' + pct + '%;background:' + (pct === 100 ? '#37833a' : '#64B5F6') + '"></div></div>' +
                    '<div class="pr-meta">' + meta + '</div></div>';
            });
            h += '</div>';
        });
        h += '<button class="pr-reset" onclick="resetProgress()">' + T.reset + '</button>';
        var body = document.getElementById('progressReportBody');
        body.innerHTML = h;
        if (window.msiGames) { var pc = msiGames.practiceCards(); if (pc.childNodes.length) body.insertBefore(pc, body.querySelector('.pr-reset')); }
    };
    function subTitle(id) {
        var t = translations[currentLang];
        if (String(id).indexOf('g:') === 0 && window.msiGames) return msiGames.title(id.slice(2));
        for (var m in subModulesData) {
            var it = subModulesData[m].items.find(function(i) { return i.id === id; });
            if (it) return it.icon + ' ' + (t[it.titleKey] || it.title);
        }
        return id;
    }
    window.resetProgress = function() {
        msiConfirm(tx().resetConfirm, function() {
            P = fresh(); cur = null; since = 0; lastOk = {}; save();
            renderProgressReport();
        });
    };

    // Stars on completed topics in the child's module list
    var origRender = window.renderSubModules;
    window.renderSubModules = function(moduleId) {
        origRender.apply(this, arguments);
        var cards = document.querySelectorAll('#subModuleList .submenu-card');
        subModulesData[moduleId].items.forEach(function(it, i) {
            if (!cards[i] || !subDone(it.id)) return;
            var box = cards[i].querySelector('.submenu-badges');
            if (!box) { box = document.createElement('div'); box.className = 'submenu-badges'; box.style.cssText = 'margin-left:auto;display:flex;align-items:center;gap:8px;flex-shrink:0;'; cards[i].appendChild(box); }
            box.insertAdjacentHTML('beforeend', '<span style="font-size:24px;" aria-label="Completed">⭐</span>');
        });
    };

    // --- Focus Mode ---
    function focusOn() { return true; } // the one-card pager is always on
    function calmMotion() { try { return localStorage.getItem(FOCUS_KEY) !== '0'; } catch (e) { return true; } } // the toggle now only switches animations off
    var PHONE = '(max-width: 899px)';
    function findCards(page) {
        if (page.id === 'bodyPartsPage') { // phones: the private and the public picture are two cards; laptops show both side by side
            var iw = window.matchMedia(PHONE).matches && document.getElementById('imageWrapper');
            return iw ? { box: iw, cards: [].slice.call(iw.children), noCap: true, onlyFwd: true } : null;
        }
        var steps = [].filter.call(page.children, function(k) { return /Step\d+$/.test(k.id); });
        if (steps.length >= 2) return { box: steps[steps.length - 1], cards: steps };
        var best = null, cards = [];
        page.querySelectorAll('div').forEach(function(d) {
            if (d.closest('.fm-bar')) return;
            var kids = [].filter.call(d.children, function(k) { return k.tagName === 'DIV' && k.offsetHeight > 60 && (k.querySelector('img,h3,h4') || k.textContent.trim().length > 30); });
            if (kids.length > cards.length) { cards = kids; best = d; }
        });
        return cards.length >= 2 ? { box: best, cards: cards } : null;
    }
    function clearFocus(page) {
        (page || document).querySelectorAll('.fm-box').forEach(function(el) { el.classList.remove('fm-box'); });
        (page || document).querySelectorAll('.fm-wait').forEach(function(el) { el.classList.remove('fm-wait'); });
        (page || document).querySelectorAll('.fm-hidden').forEach(function(el) { el.classList.remove('fm-hidden'); });
        dropBar();
    }
    function dropBar() {
        document.querySelectorAll('.fm-bar').forEach(function(el) { el.remove(); });
        syncBarClass();
    }
    // body.msi-bar-on = a fixed Next bar is showing: the pager bar, or My Circles' own Prev / Next row
    function syncBarClass() {
        var rc = document.getElementById('relationshipCategorisationPage');
        document.body.classList.toggle('msi-bar-on', !!document.querySelector('.fm-bar') || !!(rc && rc.style.display && rc.style.display !== 'none'));
    }
    function subOfLast(id) { var r = null; Object.keys(SUB_PAGES).forEach(function(s) { var a = SUB_PAGES[s]; if (a[a.length - 1] === id) r = s; }); return r; }
    function isListen(b) { return b.getAttribute('aria-label') === 'Listen' || /🔊/.test(b.textContent) || b.classList.contains('q-listen'); }
    function applyFocus(page) {
        clearFocus(page);
        var f = findCards(page), single = !f; // a page with one block still gets the fixed Next bar
        var onlyFwd = single || (f && f.onlyFwd); // only the page's own Next / back-to-module buttons wait for the bar
        var capEl = null; // single block: its picture box may give way when the text above is long
        if (single) { f = { box: null, cards: [page] }; var im = page.querySelector('img'); if (im && im.parentElement !== page && page.id !== 'bodyPartsPage') { capEl = im.parentElement; capEl.classList.add('fm-cap'); } }
        var bar = document.createElement('div');
        bar.className = 'fm-bar';
        bar._page = page;
        if (!single && f.cards.indexOf(f.box) === -1) f.box.classList.add('fm-box'); // one centred column while focusing
        document.body.appendChild(bar); // fixed above the bottom navigation, never scrolls away
        syncBarClass();
        // Other navigation buttons on the page (not the top Back) wait until the last card
        var others = [].filter.call(page.querySelectorAll('button'), function(b) {
            if (b.closest('.fm-bar') || b === page.firstElementChild || /^backFrom/i.test(b.id || '') || b.textContent.trim().length < 2) return false;
            if (onlyFwd) return !isListen(b) && !b.closest('#practiceMode') && /next|complete|seterusnya|下一|完成|lengkap|module|modul|模块|contents|目录/i.test((b.id || '') + ' ' + b.textContent);
            return !f.cards.some(function(c) { return c.contains(b); });
        });
        var INNER_NEXT = { bodyPartsPage: 1 }; // its Next opens practice, not the end of the topic
        var fwd = others.find(function(b) { return /next|complete|seterusnya|下一|完成|lengkap/i.test((b.id || '') + ' ' + b.textContent); })
            || others.find(function(b) { return /module|modul|模块|contents|目录/i.test((b.id || '') + ' ' + b.textContent); }) || others[0];
        var idx = 0;
        function fit() { // the visible card may use at most the room above the bar; its picture gives way first
            if (!bar.isConnected || (single && !capEl)) return;
            var cc = single ? capEl : f.cards[idx], room = bar.getBoundingClientRect().top - cc.getBoundingClientRect().top - 8, v = Math.max(room, 200) + 'px';
            if (cc.style.getPropertyValue('--fm-avail') !== v) cc.style.setProperty('--fm-avail', v);
        }
        bar._fit = fit;
        function show(i, speakIt) {
            idx = i;
            var T = tx();
            if (!single) f.cards.forEach(function(c, j) { c.classList.toggle('fm-hidden', j !== i); if (!f.noCap) c.classList.add('fm-cap'); });
            others.forEach(function(b) { b.classList.add('fm-wait'); });
            var dots = f.cards.map(function(c, j) { return '<span class="fm-dot' + (j === i ? ' on' : '') + '"></span>'; }).join('');
            var n = f.cards.length;
            bar.innerHTML = (n > 1 ? '<button class="fm-btn" ' + (i === 0 ? 'disabled' : '') + '>← ' + T.prev + '</button>' +
                '<div class="fm-mid" aria-label="' + (i + 1) + ' / ' + n + '"><div class="fm-dots">' + dots + '</div></div>' : '') +
                '<button class="fm-btn fm-next">' + T.next + ' →</button>';
            var b = bar.querySelectorAll('button'), nx = b[b.length - 1];
            if (n > 1) b[0].onclick = function() { show(idx - 1, true); };
            nx.onclick = function() { show(idx + 1, true); };
            if (i === n - 1) { // last card: Next goes on, to the end popup when the topic is finished
                var end = subOfLast(page.id);
                nx.classList.add('fm-finish');
                if (end && !INNER_NEXT[page.id] && window.msiFinishTopic) { nx.onclick = function() { msiFinishTopic(page); }; }
                else if (fwd) { nx.onclick = function() { fwd.click(); }; }
                else if (window.msiFinishTopic) { nx.onclick = function() { msiFinishTopic(page); }; }
                else nx.disabled = true;
            }
            fit(); setTimeout(fit, 150); setTimeout(fit, 500); // fonts and pictures may move the card after the first paint
            if (speakIt) {
                window.scrollTo(0, 0);
                var listen = f.cards[i].querySelector('[aria-label="Listen"]');
                if (listen) listen.click(); else { var say = f.cards[i].innerText.replace(/🔊/g, '').trim(); if (say) speak(say); }
            }
        }
        show(0, false);
        bar._refresh = function() { show(idx, false); };
    }
    window.addEventListener('resize', function() { var b = document.querySelector('.fm-bar'); if (b && b._fit) b._fit(); });
    function syncFocusClass() { document.body.classList.toggle('focus-mode', calmMotion()); }
    function refreshPortalLabels() {
        var T = tx();
        var a = document.getElementById('focusTitle'), b = document.getElementById('focusDesc'), c = document.getElementById('focusToggle');
        if (a) a.textContent = T.focusTitle;
        if (b) b.textContent = T.focusDesc;
        if (c) c.checked = calmMotion();
    }
    document.getElementById('focusToggle').addEventListener('change', function() {
        try { localStorage.setItem(FOCUS_KEY, this.checked ? '1' : '0'); } catch (e) {}
        syncFocusClass();
    });

    // Watch page switches (pages are shown/hidden by inline style on body children)
    var lastVisible = {};
    new MutationObserver(function(muts) {
        if (!muts.some(function(m) { return msiIsPage(m.target) || m.target.id === 'learningMode'; })) return;
        setCurrent(visiblePage());
        FOCUS_PAGES.forEach(function(id) {
            var el = document.getElementById(id);
            var vis = !!(el && el.style.display && el.style.display !== 'none');
            if (id === 'bodyPartsPage' && vis) { var lm = document.getElementById('learningMode'); vis = !!lm && lm.style.display !== 'none'; } // practice mode has no pager
            if (vis && !lastVisible[id] && focusOn()) applyFocus(el);
            else if (!vis && lastVisible[id]) { var bb = document.querySelector('.fm-bar'); if (bb && bb._page === el) clearFocus(el); }
            lastVisible[id] = vis;
        });
        syncBarClass();
    }).observe(document.body, { attributes: true, attributeFilter: ['style'], subtree: true });

    msiGuardWrap('updateLanguage', function() {
        refreshPortalLabels();
        document.querySelectorAll('.fm-bar').forEach(function(b) { if (b._refresh) b._refresh(); });
        var rp = document.getElementById('progressReportPage');
        if (rp && rp.style.display === 'block') renderProgressReport();
    });
    syncFocusClass();
    refreshPortalLabels();
})();

// ===== Parent controls: topic visibility, voice settings, recorded voice =====
