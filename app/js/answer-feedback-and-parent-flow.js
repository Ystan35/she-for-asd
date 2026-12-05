(function() {
    var TX = {
        en: { undo: 'Undo', undone: 'Change undone', show: 'Show', guided: 'With parent', hide: 'Hide',
              childSet: 'Child set to {v}', boy: 'Boy', girl: 'Girl', voiceSet: 'Reading voice: {v}', female: 'Female', male: 'Male',
              hideOn: 'Other gender’s puberty topic hidden', hideOff: 'Other gender’s puberty topic shown (With parent)',
              focusOn: 'Focus Mode on', focusOff: 'Focus Mode off', hintsOn: 'Gentle hints on', hintsOff: 'Gentle hints off', delay: 'Hints after {n} seconds',
              ckTitle: 'Before your child starts', ckDesc: 'Recommended steps. Tap each one, then start learning.',
              ckTopics: 'Choose which topics to show', ckVoice: 'Check the voice (or record your own)', ckLearn: 'Check Focus Mode and gentle hints below',
              ckStart: '▶ Start learning', ckNotDone: 'A parent needs to finish setup first.', allSet: 'All set! You can hand the device to your child.',
              cgTitle: 'Great job!', cgText: 'You finished “{t}”!', cgBack: 'Back to topics →', cgStay: 'Stay here',
              hint: '💡 Hint', itIs: 'It is {n}. {c}',
              clues: ['🏠 Lives with you, or is your family', '🤝 You choose to play together', '🏫 You see them at school or work', '🩺 Helps you as their job', '❓ You do not know them'] },
        my: { undo: 'Buat asal', undone: 'Perubahan dibatalkan', show: 'Tunjuk', guided: 'Bersama ibu bapa', hide: 'Sembunyi',
              childSet: 'Anak ditetapkan: {v}', boy: 'Lelaki', girl: 'Perempuan', voiceSet: 'Suara bacaan: {v}', female: 'Wanita', male: 'Lelaki',
              hideOn: 'Topik akil baligh jantina lain disembunyikan', hideOff: 'Topik akil baligh jantina lain ditunjukkan (Bersama ibu bapa)',
              focusOn: 'Mod Fokus dihidupkan', focusOff: 'Mod Fokus dimatikan', hintsOn: 'Petunjuk lembut dihidupkan', hintsOff: 'Petunjuk lembut dimatikan', delay: 'Petunjuk selepas {n} saat',
              ckTitle: 'Sebelum anak anda bermula', ckDesc: 'Langkah yang disyorkan. Tekan setiap satu, kemudian mula belajar.',
              ckTopics: 'Pilih topik yang hendak ditunjukkan', ckVoice: 'Semak suara (atau rakam suara anda)', ckLearn: 'Semak Mod Fokus dan petunjuk lembut di bawah',
              ckStart: '▶ Mula belajar', ckNotDone: 'Ibu bapa perlu menyelesaikan tetapan dahulu.', allSet: 'Semua sedia! Anda boleh serahkan peranti kepada anak.',
              cgTitle: 'Syabas!', cgText: 'Anda telah selesai “{t}”!', cgBack: 'Kembali ke topik →', cgStay: 'Kekal di sini',
              hint: '💡 Petunjuk', itIs: 'Jawapannya {n}. {c}',
              clues: ['🏠 Tinggal bersama anda, atau keluarga anda', '🤝 Anda memilih untuk bermain bersama', '🏫 Anda berjumpa di sekolah atau tempat kerja', '🩺 Membantu anda sebagai kerjanya', '❓ Anda tidak mengenali mereka'] },
        zh: { undo: '撤销', undone: '已撤销更改', show: '显示', guided: '家长陪同', hide: '隐藏',
              childSet: '孩子设为：{v}', boy: '男孩', girl: '女孩', voiceSet: '朗读声音：{v}', female: '女声', male: '男声',
              hideOn: '已隐藏另一性别的青春期内容', hideOff: '已显示另一性别的青春期内容（家长陪同）',
              focusOn: '专注模式已开启', focusOff: '专注模式已关闭', hintsOn: '温和提示已开启', hintsOff: '温和提示已关闭', delay: '{n} 秒后提示',
              ckTitle: '孩子开始之前', ckDesc: '建议步骤。逐项点击，然后开始学习。',
              ckTopics: '选择要显示的主题', ckVoice: '检查声音（或录制您自己的声音）', ckLearn: '检查下方的专注模式和温和提示',
              ckStart: '▶ 开始学习', ckNotDone: '需要家长先完成设置。', allSet: '设置完成！可以把设备交给孩子了。',
              cgTitle: '太棒了！', cgText: '你完成了“{t}”！', cgBack: '返回主题 →', cgStay: '留在这里',
              hint: '💡 提示', itIs: '答案是{n}。{c}',
              clues: ['🏠 和你住在一起，或是你的家人', '🤝 你们会一起玩', '🏫 在学校或工作中见到', '🩺 他们的工作是帮助你', '❓ 你不认识他们'] }
    };
    function X() { return TX[currentLang] || TX.en; }
    function fmt(s, o) { return s.replace(/\{(\w+)\}/g, function(m, k) { return o[k]; }); }
    function prof() { return window.msiProfile ? msiProfile() : null; }
    function saveProf(p) { try { localStorage.setItem('msiProfile', JSON.stringify(p)); } catch (e) {} }
    function subTitle(id, plain) {
        var t = translations[currentLang];
        if (String(id).indexOf('g:') === 0 && window.msiGames) return msiGames.title(id.slice(2), plain);
        for (var m in subModulesData) { var it = subModulesData[m].items.find(function(i) { return i.id === id; }); if (it) return t[it.titleKey] || it.title; }
        return id;
    }

    // ---------- Toast with Undo and countdown ----------
    var toastEl = null, toastTimer = null;
    window.msiToast = function(msg, undo, secs) {
        secs = secs || 8;
        if (toastEl) { toastEl.remove(); clearInterval(toastTimer); }
        var el = document.createElement('div');
        el.className = 'msi-toast'; el.setAttribute('role', 'status');
        var txt = document.createElement('span'); txt.className = 'mt-msg'; txt.textContent = msg; el.appendChild(txt);
        var left = secs;
        if (undo) {
            var b = document.createElement('button'); b.className = 'mt-undo';
            var paint = function() { b.textContent = '↶ ' + X().undo + ' (' + left + ')'; };
            paint();
            b.onclick = function() { clearInterval(toastTimer); el.remove(); toastEl = null; undo(); msiToast(X().undone, null, 3); };
            el.appendChild(b);
        }
        var x = document.createElement('button'); x.className = 'mt-close'; x.textContent = '✕';
        x.title = x.ariaLabel = { en: 'Dismiss', my: 'Tutup', zh: '关闭' }[currentLang] || 'Dismiss';
        x.onclick = function() { clearInterval(toastTimer); el.remove(); if (toastEl === el) toastEl = null; };
        el.appendChild(x);
        var bar = document.createElement('div'); bar.className = 'mt-bar'; bar.style.animationDuration = secs + 's'; el.appendChild(bar);
        document.body.appendChild(el); toastEl = el;
        toastTimer = setInterval(function() {
            left--;
            if (undo && el.querySelector('.mt-undo')) el.querySelector('.mt-undo').textContent = '↶ ' + X().undo + ' (' + left + ')';
            if (left <= 0) { clearInterval(toastTimer); el.remove(); if (toastEl === el) toastEl = null; }
        }, 1000);
    };

    // Topic changes from the Topics page
    var quiet = false, inTopicsClick = false;
    document.addEventListener('click', function(e) {
        if (e.target && e.target.closest && e.target.closest('#parentTopicsBody')) {
            inTopicsClick = true;
            setTimeout(function() { inTopicsClick = false; }, 0);
        }
    }, true);
    var origSetTopic = window.msiSetTopic;
    window.msiSetTopic = function(id, mode) {
        var prev = msiTopicMode(id);
        var fromUser = !quiet && (inTopicsClick || (window.event && window.event.type === 'click' && window.event.target && window.event.target.closest && window.event.target.closest('#parentTopicsBody')));
        var r = origSetTopic.apply(this, arguments);
        if (fromUser && prev !== mode) msiToast(subTitle(id, true) + ': ' + X()[mode], function() { quiet = true; origSetTopic(id, prev); quiet = false; });
        return r;
    };
    // Child profile and voice gender
    var origEdit = window.msiEditProfile;
    window.msiEditProfile = function(field, val) {
        var p = prof() || {}, prev = p[field], t42 = msiTopicMode('4-2'), t43 = msiTopicMode('4-3'), vg = msiVoiceCfg().gender;
        var r = origEdit.apply(this, arguments);
        if (!/^(child|voice|hideOpp)$/.test(field)) return r;
        if (quiet || prev === val) return r;
        var x = X(), msg = field === 'child' ? fmt(x.childSet, { v: x[val] }) : field === 'voice' ? fmt(x.voiceSet, { v: x[val] }) : (val ? x.hideOn : x.hideOff);
        msiToast(msg, function() {
            quiet = true;
            origEdit(field, field === 'voice' ? (vg || prev) : prev);
            origSetTopic('4-2', t42); origSetTopic('4-3', t43);
            quiet = false;
            if (currentPage === 'parentTopics' || currentPage === 'parentVoice') showPage(currentPage);
        });
        return r;
    };
    // Portal switches
    function watchToggle(id, onMsg, offMsg) {
        var box = document.getElementById(id);
        box.addEventListener('change', function() {
            if (quiet) return;
            var on = box.checked;
            msiToast(on ? X()[onMsg] : X()[offMsg], function() { quiet = true; box.checked = !on; box.dispatchEvent(new Event('change')); quiet = false; });
        });
    }
    watchToggle('focusToggle', 'focusOn', 'focusOff');
    watchToggle('idleToggle', 'hintsOn', 'hintsOff');
    var delaySel = document.getElementById('idleDelay'), delayPrev = delaySel.value;
    delaySel.addEventListener('change', function() {
        if (quiet) { delayPrev = delaySel.value; return; }
        var before = delayPrev; delayPrev = delaySel.value;
        msiToast(fmt(X().delay, { n: delaySel.value }), function() { quiet = true; delaySel.value = before; delaySel.dispatchEvent(new Event('change')); quiet = false; });
    });

    // ---------- Done button at the bottom of long parent pages ----------
    ['parentTopicsBody', 'parentVoiceBody', 'progressReportBody'].forEach(function(id) {
        var body = document.getElementById(id);
        function add() {
            if (body.querySelector('.pr-done')) return;
            var d = document.createElement('button'); d.className = 'pr-done';
            d.textContent = '✓ ' + ({ en: 'Done', my: 'Selesai', zh: '完成' }[currentLang] || 'Done');
            d.onclick = function() { showPage('parentPortal'); window.scrollTo(0, 0); };
            body.appendChild(d);
        }
        new MutationObserver(add).observe(body, { childList: true });
    });

    // ---------- Parent checklist before the child starts ----------
    var ck = document.createElement('div'); ck.id = 'parentChecklist';
    var cards = document.querySelector('#parentPortal .portal-card').parentNode;
    cards.parentNode.insertBefore(ck, cards);
    // Version label, so parents and testers can tell which build they are using
    var ver = document.createElement('p');
    ver.id = 'appVersion';
    ver.style.cssText = 'text-align:center;font-size:13px;color:var(--nu-muted);margin:24px auto 0;';
    ver.textContent = 'My Safety Island · v3.0 new design (17 Nov 2026)';
    document.getElementById('parentPortal').appendChild(ver);
    function renderChecklist() {
        var p = prof();
        if (!p || p.setupDone) { ck.innerHTML = ''; return; }
        var x = X(), c = p.check || {};
        var item = function(k, label, icon) { return '<button class="ck-item' + (c[k] ? ' done' : '') + '" data-ck="' + k + '"><span class="ck-box">' + (c[k] ? '✓' : '') + '</span><span>' + icon + ' ' + label + '</span><span class="ck-go">›</span></button>'; };
        ck.innerHTML = '<div class="ck-card"><h2>🧭 ' + x.ckTitle + '</h2><p>' + x.ckDesc + '</p>' +
            item('topics', x.ckTopics, '📚') + item('voice', x.ckVoice, '🔊') + item('learn', x.ckLearn, '🎯') +
            '<button class="ck-start" id="ckStart">' + x.ckStart + '</button></div>';
        ck.querySelectorAll('.ck-item').forEach(function(b) {
            b.onclick = function() {
                var k = b.getAttribute('data-ck');
                mark(k);
                if (k === 'topics') showPage('parentTopics');
                else if (k === 'voice') showPage('parentVoice');
                else { renderChecklist(); document.getElementById('focusToggle').closest('label').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
            };
        });
        document.getElementById('ckStart').onclick = function() {
            var p2 = prof(); p2.setupDone = true; saveProf(p2);
            showPage('welcome');
            msiToast(X().allSet, null, 5);
        };
    }
    function mark(k) { var p = prof(); if (!p) return; p.check = p.check || {}; p.check[k] = 1; saveProf(p); }
    // The child's Start waits until a parent has finished setup
    document.getElementById('startBtn').addEventListener('click', function(e) {
        var p = prof();
        if (p && !p.setupDone) {
            e.stopImmediatePropagation(); e.preventDefault();
            msiToast(X().ckNotDone, null, 4);
            document.getElementById('parentBtn').click();
        }
    }, true);

    // ---------- Autofocus the field that needs filling ----------
    function focusEmpty(root) {
        var f = [].find.call(root.querySelectorAll('input[type="password"], input[type="text"], input:not([type])'), function(i) { return i.offsetParent !== null && !i.value; });
        if (f && (document.activeElement === document.body || !document.activeElement || !root.contains(document.activeElement) || document.activeElement.tagName !== 'INPUT')) f.focus();
    }
    new MutationObserver(function(muts) {
        muts.forEach(function(m) {
            var el = m.target;
            if (el.classList && el.classList.contains('modal-overlay') && el.classList.contains('active')) setTimeout(function() { focusEmpty(el); }, 60);
            else if (msiIsPage(el) && /Modal$/.test(el.id || '') && el.style.display && el.style.display !== 'none') setTimeout(function() { focusEmpty(el); }, 60);
        });
    }).observe(document.body, { attributes: true, attributeFilter: ['class', 'style'], subtree: true });
    new MutationObserver(function() { setTimeout(function() { var w = document.getElementById('setupWizard'); if (w.style.display !== 'none') focusEmpty(w); }, 30); })
        .observe(document.getElementById('setupWizard'), { childList: true });

    // ---------- Congratulations when a topic is finished ----------
    var bypass = false;
    var cg = document.createElement('div');
    cg.id = 'congratsModal';
    cg.className = 'modal-overlay';
    cg.setAttribute('role', 'dialog');
    cg.setAttribute('aria-modal', 'true');
    cg.setAttribute('aria-labelledby', 'cgTitle');
    document.body.appendChild(cg);
    function showCongrats(subId, btn, after) {
        var x = X(), title = subTitle(subId, true);
        cg.innerHTML = '<div class="modal cg"><div class="cg-burst" aria-hidden="true">🎉⭐🎉</div><h2 id="cgTitle">' + x.cgTitle + '</h2><p></p>' +
            '<button type="button" id="cgBack">' + x.cgBack + '</button><button type="button" id="cgStay" class="cg-stay">' + x.cgStay + '</button></div>';
        cg.querySelector('p').textContent = fmt(x.cgText, { t: title });
        cg.classList.add('active');
        var backBtn = document.getElementById('cgBack');
        if (backBtn) setTimeout(function() { backBtn.focus(); }, 30);
        speak(x.cgTitle + ' ' + fmt(x.cgText, { t: title }));
        document.getElementById('cgBack').onclick = function() {
            cg.classList.remove('active');
            var page = btn && btn.closest('body > div[id], main > div[id]');
            if (btn) { bypass = true; btn.click(); bypass = false; } else if (after) after();
            // "Back to topics" must always leave: if the button kept us on the same page, open this topic's list
            if (page && page.style.display !== 'none' && page.offsetHeight > 0) renderSubModules(subId.split('-')[0]);
        };
        document.getElementById('cgStay').onclick = function() { cg.classList.remove('active'); };
    }
    document.addEventListener('click', function(e) {
        if (bypass || !window.msiSubPages || !e.target.closest) return;
        var btn = e.target.closest('button');
        if (!btn || btn.closest('.fm-bar') || btn.closest('.modal-overlay') || btn.classList.contains('msi-done')) return;
        // Listen / replay buttons never finish a topic (e.g. "replayCompleteLearningBtn" contains "Complete")
        if (btn.getAttribute('aria-label') === 'Listen' || /🔊|replay|speak|listen/i.test((btn.id || '') + ' ' + (btn.getAttribute('onclick') || '') + ' ' + btn.textContent)) return;
        var page = btn.closest('body > div[id], main > div[id]');
        if (!page || btn === page.firstElementChild) return;
        var sub = null;
        Object.keys(msiSubPages).forEach(function(s) { var a = msiSubPages[s]; if (a[a.length - 1] === page.id) sub = s; });
        if (!sub) return;
        if (!/module|modul|模块|complete|finish|done|selesai|完成|lengkap|backToHome/i.test((btn.id || '') + ' ' + (btn.getAttribute('onclick') || '') + ' ' + btn.textContent)) return;
        if (window.msiTopicDone && !msiTopicDone(sub)) return;
        e.preventDefault(); e.stopImmediatePropagation();
        showCongrats(sub, btn);
    }, true);

    function subOfLastPage(pageId) {
        var sub = null;
        Object.keys(msiSubPages).forEach(function(s) { var a = msiSubPages[s]; if (a[a.length - 1] === pageId) sub = s; });
        return sub;
    }
    window.msiFinishTopic = function(page) {
        var sub = subOfLastPage(page.id);
        var toList = function() { renderSubModules(sub ? sub.split('-')[0] : (currentModuleId || 1)); };
        if (sub && (!window.msiTopicDone || msiTopicDone(sub))) showCongrats(sub, null, toList); else toList();
    };
    // Topic end pages with no way forward get a Done button
    var FWD = /next|module|modul|模块|complete|finish|done|selesai|完成|lengkap|backToHome|seterusnya|下一/i;
    Object.keys(msiSubPages).forEach(function(s) {
        var a = msiSubPages[s], page = document.getElementById(a[a.length - 1]);
        if (!page) return;
        var has = [].some.call(page.querySelectorAll('button'), function(b) { return b !== page.firstElementChild && FWD.test((b.id || '') + ' ' + (b.getAttribute('onclick') || '') + ' ' + b.textContent); });
        if (has) return;
        var wrap = document.createElement('div'); wrap.style.cssText = 'text-align:center;margin-top:20px;';
        var done = document.createElement('button'); done.className = 'msi-done'; done.id = 'doneBtn_' + page.id;
        done.onclick = function() { msiFinishTopic(page); };
        wrap.appendChild(done); page.appendChild(wrap);
    });
    function doneLabels() { document.querySelectorAll('.msi-done').forEach(function(b) { b.textContent = '✓ ' + ({ en: 'Done', my: 'Selesai', zh: '完成' }[currentLang] || 'Done'); }); }
    doneLabels();

    // ---------- A Listen button for exercise questions that had none ----------
    function addListen(afterEl, id, getText) {
        if (!afterEl || document.getElementById(id)) return;
        var b = document.createElement('button');
        b.id = id; b.type = 'button'; b.className = 'q-listen'; b.textContent = '🔊'; b.setAttribute('aria-label', 'Listen');
        b.onclick = function(e) { e.stopPropagation(); speak(getText()); };
        afterEl.insertAdjacentElement('afterend', b);
    }
    ['emotionMatch', 'emotionSadMatch', 'emotionAngryMatch', 'emotionScaredMatch'].forEach(function(k) {
        var sub = document.getElementById(k + 'Subtitle');
        addListen(sub, 'speakQuestion_' + k, function() { return sub.textContent; });
    });
    addListen(document.getElementById('questionText'), 'speakQuestion_relationship', function() { return document.getElementById('questionText').textContent; });

    // ---------- Relationship practice: picture clues, fewer choices first, hint ----------
    var hintBtn = document.createElement('button'); hintBtn.id = 'relHint'; hintBtn.type = 'button';
    var oc = document.getElementById('optionsContainer');
    oc.parentNode.insertBefore(hintBtn, oc.nextSibling);
    function decorate() {
        var t = translations[currentLang], x = X();
        hintBtn.textContent = x.hint;
        for (var i = 1; i <= 5; i++) {
            var b = document.getElementById('option' + i);
            if (!b) continue;
            b.innerHTML = '<b></b><small></small>';
            b.querySelector('b').textContent = t['relationshipTitle' + i] || '';
            b.querySelector('small').textContent = x.clues[i - 1];
            b.classList.remove('rel-glow');
        }
    }
    var origLoad = window.loadQuestion;
    window.loadQuestion = function() {
        var r = origLoad.apply(this, arguments);
        decorate();
        var q = shuffledQuestions[currentQuestionIndex];
        if (!q) return r;
        var n = currentQuestionIndex < 2 ? 2 : currentQuestionIndex < 4 ? 3 : 5; // start easy, build up to all 5
        var wrong = [1, 2, 3, 4, 5].filter(function(k) { return k !== q.answer; }).sort(function() { return Math.random() - 0.5; }).slice(0, n - 1);
        for (var i = 1; i <= 5; i++) {
            var b = document.getElementById('option' + i);
            if (b) b.style.display = (i === q.answer || wrong.indexOf(i) !== -1) ? '' : 'none';
        }
        return r;
    };
    function showAnswer() {
        var q = shuffledQuestions[currentQuestionIndex]; if (!q) return;
        var b = document.getElementById('option' + q.answer), t = translations[currentLang];
        b.classList.add('rel-glow');
        speak(fmt(X().itIs, { n: t['relationshipTitle' + q.answer] || '', c: X().clues[q.answer - 1].replace(/^\S+\s/, '') }));
    }
    hintBtn.onclick = showAnswer;
    var origCheck = window.checkAnswer;
    window.checkAnswer = function(n) {
        var q = shuffledQuestions[currentQuestionIndex];
        var r = origCheck.apply(this, arguments);
        if (q && n !== q.answer) msiAfterSpeech(showAnswer, 1000); // after a wrong tap (and its voice), show and explain the right one
        return r;
    };

    var origShow = window.showPage;
    window.showPage = function(pageId) {
        var r = origShow.apply(this, arguments);
        if (pageId === 'parentPortal') { renderChecklist(); }
        if (pageId === 'parentTopics') mark('topics');
        if (pageId === 'parentVoice') mark('voice');
        if (pageId === 'relationshipPractice') decorate();
        return r;
    };
    var origLang = window.updateLanguage;
    window.updateLanguage = function() {
        var r = origLang.apply(this, arguments);
        if (currentPage === 'parentPortal') renderChecklist();
        decorate();
        doneLabels();
        return r;
    };
})();

// ===== Clear answer feedback: chime, badge, no stale colours, never stuck below the fold =====
(function() {
    var ctx = null;
    function audio() { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) { ctx = null; } return ctx; }
    function tone(freq, start, dur, vol, type) {
        var c = audio(); if (!c) return;
        var o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime + start;
        o.type = type || 'sine'; o.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.05);
    }
    // soft, slightly slow "ting-ting" for a right answer; gentle low tone for a wrong one; short fanfare for finishing a topic
    window.msiFx = function() { try { return localStorage.getItem('msiFx') === '1'; } catch (e) { return false; } };   // off by default: quiet
    (function() {
        var X = { en: ['Answer sounds and \u201CCorrect!\u201D badge', 'Play a chime and show a badge after each answer. Off keeps lessons quiet; the voice still reads feedback.'],
                  my: ['Bunyi jawapan dan lencana \u201CBetul!\u201D', 'Mainkan bunyi dan tunjuk lencana selepas setiap jawapan. Jika dimatikan, pelajaran senyap; suara masih membacakan maklum balas.'],
                  zh: ['\u7b54\u9898\u63d0\u793a\u97f3\u548c\u201C\u6b63\u786e\uff01\u201D\u5fbd\u7ae0', '\u6bcf\u6b21\u7b54\u9898\u540e\u64ad\u653e\u63d0\u793a\u97f3\u5e76\u663e\u793a\u5fbd\u7ae0\u3002\u5173\u95ed\u540e\u8bfe\u7a0b\u66f4\u5b89\u9759\uff1b\u8bed\u97f3\u4ecd\u4f1a\u8bfb\u51fa\u53cd\u9988\u3002'] };
        var t = document.getElementById('fxToggle');
        function paint() { var x = X[currentLang] || X.en; document.getElementById('fxTitle').textContent = x[0]; document.getElementById('fxDesc').textContent = x[1]; }
        t.checked = msiFx(); paint();
        t.addEventListener('change', function() { try { localStorage.setItem('msiFx', t.checked ? '1' : '0'); } catch (e) {} var b = document.getElementById('msiBadge'); if (b && !t.checked) b.remove(); });
        window.msiFxPaint = paint;
    })();
    window.msiChime = function(kind) {
        if (!msiFx()) return;
        if (kind === 'wrong') { tone(330, 0, 0.35, 0.12, 'triangle'); tone(262, 0.22, 0.45, 0.12, 'triangle'); }
        else if (kind === 'done') { tone(784, 0, 0.6, 0.18); tone(988, 0.28, 0.6, 0.18); tone(1319, 0.56, 1.0, 0.2); }
        else { tone(1047, 0, 0.7, 0.18); tone(1319, 0.32, 0.9, 0.18); }
    };
    var SPEAK_DELAY = 750; // let the chime finish before the voice starts
    function speakAfterChime(fn, kind) {
        var said = null, orig = window.speak;
        window.speak = function(text) { said = text; };
        try { fn(); } finally { window.speak = orig; }
        msiChime(kind);
        if (said) {
            if (msiFx()) setTimeout(function() { speak(said); }, SPEAK_DELAY);
            else speak(said);
        }
    }
    var WORD = { en: 'Correct!', my: 'Betul!', zh: '正确！' };
    function badge() {
        if (!msiFx()) return;
        var old = document.getElementById('msiBadge'); if (old) old.remove();
        var b = document.createElement('div'); b.id = 'msiBadge'; b.setAttribute('role', 'status');
        b.innerHTML = '<div class="mb-check">✓</div><div class="mb-text"></div>';
        b.querySelector('.mb-text').textContent = WORD[currentLang] || WORD.en;
        var gb = document.createElement('button'); gb.type = 'button'; gb.className = 'msi-gotit';
        gb.textContent = (translations[currentLang] && translations[currentLang].msiGotIt) || 'Got it';
        var prev = document.activeElement;
        gb.onclick = function() { b.remove(); if (prev && prev !== document.body && prev.isConnected) prev.focus(); };
        b.appendChild(gb);
        b.dataset.t = Date.now();
        document.body.appendChild(b);
        if (!prev || prev === document.body) { try { gb.focus(); } catch (e) {} }
    }

    // ---- Green / Yellow / Red scenario quiz ----
    var OPTS = ['greenOption', 'yellowOption', 'redOption'], base = {}, solved = -1, wrongTimer = null;
    OPTS.forEach(function(id) { var e = document.getElementById(id); if (e) base[id] = { b: e.style.borderColor, bg: e.style.background }; });
    function resetOpts() { clearTimeout(wrongTimer); wrongTimer = null; OPTS.forEach(function(id) { var e = document.getElementById(id); if (e) { e.style.borderColor = base[id].b; e.style.background = base[id].bg; } }); }
    var origSel = window.selectAnswer;
    window.selectAnswer = function(answer) {
        if (solved === currentScenarioIndex) return; // already answered correctly: ignore extra taps
        var sc = shuffledScenarios[currentScenarioIndex], ok = sc && answer === sc.answer;
        var idxSnap = currentScenarioIndex;
        resetOpts();
        var before = document.body.lastElementChild;
        speakAfterChime(function() { origSel(answer); }, ok ? 'right' : 'wrong');
        // drop the old floating confetti; show the clear badge instead
        var last = document.body.lastElementChild;
        if (last !== before && last && /🎉/.test(last.innerHTML) && last.style.position === 'fixed') last.remove();
        var opt = document.getElementById(answer + 'Option');
        if (ok) { solved = currentScenarioIndex; badge(); }
        else wrongTimer = setTimeout(function() { if (currentScenarioIndex === idxSnap && solved !== currentScenarioIndex) { opt.style.borderColor = base[opt.id].b; opt.style.background = base[opt.id].bg; } }, 1400);
        // bring the explanation and Next button on screen
        setTimeout(function() {
            var nb = document.getElementById('nextScenarioBtn');
            if (ok && nb) nb.scrollIntoView({ behavior: 'smooth', block: 'center' });
            else document.getElementById('feedbackContainer').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 250);
    };
    var origNext = window.loadNextScenario;
    window.loadNextScenario = function() {
        if (currentScenarioIndex - roundStart + 1 >= ROUND || currentScenarioIndex >= shuffledScenarios.length - 1) { roundBreak(); return; } // end of a round: take a break
        solved = -1; resetOpts(); var r = origNext.apply(this, arguments); window.scrollTo({ top: 0, behavior: 'smooth' }); return r;
    };
    function nextLabel() {
        var el = document.getElementById('nextScenarioText');
        if (el) el.textContent = { en: 'Next question', my: 'Soalan seterusnya', zh: '下一题' }[currentLang] || 'Next question';
    }
    var origUpd = window.updateScenarioPage;
    window.updateScenarioPage = function() { var r = origUpd.apply(this, arguments); nextLabel(); return r; };

    // Short rounds of 5 questions with a calm break in between
    var ROUND = 5, roundStart = 0;
    var RT = { en: { title: 'Round finished!', text: 'You answered {n} questions. Well done!', more: 'Another round', back: 'Back to topics', rest: 'Take a break' },
               my: { title: 'Pusingan selesai!', text: 'Anda telah menjawab {n} soalan. Syabas!', more: 'Satu pusingan lagi', back: 'Kembali ke topik', rest: 'Rehat dahulu' },
               zh: { title: '这一轮完成了！', text: '你回答了 {n} 道题。做得好！', more: '再来一轮', back: '返回主题', rest: '休息一下' } };
    function counter() {
        var el = document.getElementById('scenarioProgress');
        if (el) el.textContent = (currentScenarioIndex - roundStart + 1) + ' / ' + Math.min(ROUND, shuffledScenarios.length - roundStart);
    }
    var origLoadSc = window.loadCurrentScenario;
    window.loadCurrentScenario = function() {
        solved = -1; // the scenario is shown fresh (also after a language switch), so it can be answered again
        var r = origLoadSc.apply(this, arguments);
        // the last question also gets Next, which leads to the round-finished message
        document.getElementById('nextScenarioBtn').style.display = 'inline-flex';
        document.getElementById('backToModuleScenarioBtn').style.display = 'none';
        counter(); return r;
    };
    var origReset = window.resetScenarioState;
    if (origReset) window.resetScenarioState = function() { roundStart = 0; solved = -1; return origReset.apply(this, arguments); };
    function roundBreak() {
        var x = RT[currentLang] || RT.en, m = document.getElementById('roundModal');
        if (!m) { m = document.createElement('div'); m.id = 'roundModal'; m.className = 'modal-overlay'; document.body.appendChild(m); }
        m.innerHTML = '<div class="modal cg"><div class="cg-burst">🌟</div><h2></h2><p></p><button id="rmMore"></button><button id="rmBack" class="cg-stay"></button></div>';
        m.querySelector('h2').textContent = x.title;
        var n = currentScenarioIndex - roundStart + 1;
        if (window.msiTaskDone) msiTaskDone('2-3');
        m.querySelector('p').textContent = x.text.replace('{n}', n);
        document.getElementById('rmMore').textContent = '▶ ' + x.more;
        document.getElementById('rmBack').textContent = x.back;
        m.classList.add('active');
        msiChime('done');
        setTimeout(function() { speak(x.title + ' ' + x.text.replace('{n}', n)); }, SPEAK_DELAY);
        document.getElementById('rmMore').onclick = function() {
            m.classList.remove('active');
            roundStart = currentScenarioIndex + 1;
            if (roundStart >= shuffledScenarios.length) { roundStart = 0; } // the original code reshuffles at the end
            solved = -1; resetOpts(); origNext(); counter(); window.scrollTo({ top: 0, behavior: 'smooth' });
        };
        document.getElementById('rmBack').onclick = function() { m.classList.remove('active'); renderSubModules(currentModuleId || 2); };
    }

    // ---- Chime on the other quizzes ----
    var origCorrect = window.playCorrectSound, origWrong = window.playWrongSound;
    window.playCorrectSound = function() { var a = arguments, s = this; speakAfterChime(function() { origCorrect.apply(s, a); }, 'right'); badge(); };
    window.playWrongSound = function() { var a = arguments, s = this; speakAfterChime(function() { origWrong.apply(s, a); }, 'wrong'); };
    var origCheck = window.checkAnswer;
    window.checkAnswer = function(n) {
        var q = shuffledQuestions[currentQuestionIndex], ok = q && n === q.answer, a = arguments, s = this;
        speakAfterChime(function() { origCheck.apply(s, a); }, ok ? 'right' : 'wrong');
        if (ok) badge();
    };
    var origBound = window.checkBoundariesAnswer;
    window.checkBoundariesAnswer = function(u) {
        if (boundariesAnswered) return origBound.apply(this, arguments);
        var ok = u === boundariesQuestions[currentBoundariesIndex].correctAnswer, a = arguments, s = this;
        speakAfterChime(function() { origBound.apply(s, a); }, ok ? 'right' : 'wrong');
        if (ok) badge();
    };
    var RIGHT = ['bedroomCard', 'doorClosedCard', 'showerPrivateCard', 'underwearBedroomCard', 'secretCard', 'tellingCard', 'tidyCard'];
    var WRONG = ['livingRoomCard', 'doorOpenCard', 'showerPublicCard', 'classroomCard', 'eatingCard', 'sendingCard', 'messyCard'];
    document.addEventListener('click', function(e) {
        var c = e.target.closest && e.target.closest('[id$="Card"]');
        if (!c) return;
        if (RIGHT.indexOf(c.id) !== -1) { msiChime('right'); badge(); } else if (WRONG.indexOf(c.id) !== -1) msiChime('wrong');
    }, true);
    var dragged = null;
    document.addEventListener('dragstart', function(e) { dragged = e.target.closest && e.target.closest('[data-correct]'); }, true);
    document.addEventListener('dragend', function() { dragged = null; }, true);
    document.addEventListener('drop', function(e) {
        var z = e.target.closest && e.target.closest('[data-slot]');
        if (!z || !dragged || z.classList.contains('filled')) return;
        var item = dragged; dragged = null;
        var ok = item.getAttribute('data-correct') === z.getAttribute('data-slot');
        msiChime(ok ? 'right' : 'wrong');
        if (!ok && window.msiWrongBox) window.msiWrongBox(z, item);
        if (ok) narrateStep(z, +item.getAttribute('data-correct'));
    }, true);
    // Read the step aloud when a picture lands in the right box; read the whole routine at the end
    var STEP_FN = { handWashingQuizPage: ['speakHandWashing', 'draggableContainer'], toothBrushingQuizPage: ['speakToothBrushing', 'toothDraggableContainer'], showeringQuizPage: ['speakShowerSteps', 'showerDraggableContainer'] };
    var STEP_WORD = { en: 'Step {n}: ', my: 'Langkah {n}: ', zh: '第{n}步：' }, ALL_DONE = { en: 'Well done! The steps are: ', my: 'Syabas! Langkah-langkahnya ialah: ', zh: '做得好！步骤是：' };
    function stepText(fn, i) {
        var said = null, orig = window.speak;
        window.speak = function(t) { said = t; };
        try { window[fn](i); } catch (e) {} finally { window.speak = orig; }
        return said || '';
    }
    function label(i) { return (STEP_WORD[currentLang] || STEP_WORD.en).replace('{n}', i + 1); }
    function narrateStep(zone, i) {
        var page = zone.closest('body > div[id], main > div[id]'), cfg = page && STEP_FN[page.id];
        if (!cfg) return;
        setTimeout(function() {
            if (!page.isConnected || page.style.display === 'none' || !page.offsetHeight) return;
            var line = label(i) + stepText(cfg[0], i);
            var left = document.getElementById(cfg[1]).querySelectorAll('img[data-correct]').length;
            if (left > 0) { speak(line); return; }
            var n = page.querySelectorAll('[data-slot]').length, all = [];
            for (var k = 0; k < n; k++) all.push(label(k) + stepText(cfg[0], k));
            speak(line, function() {
                setTimeout(function() {
                    if (!page.isConnected || page.style.display === 'none' || !page.offsetHeight) return;
                    speak((ALL_DONE[currentLang] || ALL_DONE.en) + all.join('. '));
                }, 400);
            });
        }, SPEAK_DELAY);
    }
    // Fanfare when the congratulations pop-up opens
    new MutationObserver(function() { var m = document.getElementById('congratsModal'); if (m && m.classList.contains('active')) msiChime('done'); })
        .observe(document.getElementById('congratsModal'), { attributes: true, attributeFilter: ['class'] });

    var origLang = window.updateLanguage;
    window.updateLanguage = function() { var r = origLang.apply(this, arguments); nextLabel(); return r; };
    nextLabel();
})();

// ===== Voice change samples: labelled, one at a time, play/stop =====
(function() {
    var L = { en: { b: 'Before puberty', a: 'After puberty', hb: 'Higher, lighter voice', ha: 'Deeper, fuller voice', play: '▶ Listen', stop: '■ Stop' },
              my: { b: 'Sebelum akil baligh', a: 'Selepas akil baligh', hb: 'Suara lebih tinggi dan ringan', ha: 'Suara lebih dalam dan penuh', play: '▶ Dengar', stop: '■ Henti' },
              zh: { b: '青春期前', a: '青春期后', hb: '声音较高、较轻', ha: '声音较低、较浑厚', play: '▶ 听', stop: '■ 停止' } };
    var audio = new Audio(), playing = null;
    function paint() {
        var x = L[currentLang] || L.en;
        [['voiceBeforeBtn', x.b, x.hb], ['voiceAfterBtn', x.a, x.ha]].forEach(function(r) {
            var b = document.getElementById(r[0]); if (!b) return;
            b.querySelector('.vc-title').textContent = r[1];
            b.querySelector('.vc-hint').textContent = r[2];
            b.querySelector('.vc-play').textContent = playing === r[0] ? x.stop : x.play;
            b.classList.toggle('on', playing === r[0]);
        });
    }
    function toggle(btnId, file) {
        if ('speechSynthesis' in window && window.speechSynthesis) window.speechSynthesis.cancel();
        if (playing === btnId) { audio.pause(); playing = null; paint(); return; }
        audio.pause(); audio.src = file; audio.currentTime = 0;
        playing = btnId; paint();
        audio.play().catch(function() { playing = null; paint(); });
    }
    audio.onended = audio.onerror = function() { playing = null; paint(); };
    window.playVoiceBefore = function() { toggle('voiceBeforeBtn', 'Before.m4a'); };
    window.playVoiceAfter = function() { toggle('voiceAfterBtn', 'After.m4a'); };
    var origShow = window.showPage;
    window.showPage = function() { if (playing) { audio.pause(); playing = null; } var r = origShow.apply(this, arguments); paint(); return r; };
    var origLang = window.updateLanguage;
    window.updateLanguage = function() { var r = origLang.apply(this, arguments); paint(); return r; };
})();

// ===== Finished modules on Contents: softer colour + "Done · revise" label =====
(function() {
    var LBL = { en: '✓ Done · Tap to revise', my: '✓ Selesai · Tekan untuk ulang kaji', zh: '✓ 已完成 · 点击复习' };
    function moduleDone(mid) {
        var items = subModulesData[mid].items.filter(function(it) { return !window.msiTopicMode || msiTopicMode(it.id) !== 'hide'; });
        return items.length > 0 && items.every(function(it) { return window.msiTopicDone && msiTopicDone(it.id); });
    }
    function mark() {
        document.querySelectorAll('#contents .menu-card').forEach(function(card) {
            var done = moduleDone(card.getAttribute('data-module'));
            card.classList.toggle('mod-done', done);
            var tag = card.querySelector('.mod-tag');
            if (done && !tag) { tag = document.createElement('div'); tag.className = 'mod-tag'; card.querySelector('div:last-child').appendChild(tag); }
            if (tag) { tag.textContent = LBL[currentLang] || LBL.en; tag.style.display = done ? '' : 'none'; }
        });
    }
    var origShow = window.showPage;
    window.showPage = function(pageId) { var r = origShow.apply(this, arguments); if (pageId === 'contents') mark(); return r; };
    var origLang = window.updateLanguage;
    window.updateLanguage = function() { var r = origLang.apply(this, arguments); mark(); return r; };
})();

// ===== Facial expression pictures: a small face showing just the part that changes =====
