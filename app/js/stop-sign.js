// ===== Stop! hand sign (Module 2, topic 2-5): hold up an open palm and the cartoon steps back =====
// Privacy: frames only go to <video> and MediaPipe in memory. Nothing is drawn to a canvas, saved or sent.
(function() {
    var anchor = document.getElementById('deepBreathingPage');
    if (!anchor) return;
    var SCENES = ['2.2 hug stranger.jpg', '2.2 hug too long.jpg', '5.2 pull.jpg'];
    var HOLD_MS = 1000, MIN_SCORE = 0.6, TICK_MS = 150, STEP_BACK_MS = 2500;
    var TXT = {
        en: { title: 'Stop! Hand Sign', back: 'Back', start: 'Start camera', loading: 'Getting ready...', count: 'Scenes',
              show: 'Show STOP with your hand.', priv: 'The camera stays on this device. Nothing is saved or sent.',
              hold: 'Hold up your open hand like this, for one second.',
              praise: 'Great! Say: Stop, I don\'t like that!', fallback: 'The camera is not ready, and that is OK! Show STOP with your hand, then press the button.',
              shown: 'I showed STOP', alt: 'Someone is too close to the boy',
              doneTitle: 'You can say STOP!', doneSay: 'You can say STOP! Say: Stop, I don\'t like that!', again: 'Play again' },
        my: { title: 'Isyarat Tangan Berhenti!', back: 'Kembali', start: 'Mulakan kamera', loading: 'Sedang bersedia...', count: 'Babak',
              show: 'Tunjukkan BERHENTI dengan tangan anda.', priv: 'Kamera kekal pada peranti ini. Tiada apa disimpan atau dihantar.',
              hold: 'Angkat tapak tangan terbuka seperti ini, selama satu saat.',
              praise: 'Hebat! Katakan: Berhenti, saya tidak suka itu!', fallback: 'Kamera belum sedia, tidak mengapa! Tunjukkan BERHENTI dengan tangan anda, kemudian tekan butang.',
              shown: 'Saya tunjuk BERHENTI', alt: 'Seseorang terlalu dekat dengan budak lelaki itu',
              doneTitle: 'Anda boleh kata BERHENTI!', doneSay: 'Anda boleh kata BERHENTI! Katakan: Berhenti, saya tidak suka itu!', again: 'Main lagi' },
        zh: { title: '停！手势', back: '返回', start: '打开摄像头', loading: '准备中...', count: '场景',
              show: '用你的手比出“停”。', priv: '摄像头只在这台设备上使用，不会保存或发送任何东西。',
              hold: '像这样张开手掌举起来，保持一秒。',
              praise: '太棒了！说：停，我不喜欢这样！', fallback: '摄像头还没准备好，没关系！用手比出“停”，然后按按钮。',
              shown: '我比了“停”', alt: '有人离这个男孩太近了',
              doneTitle: '你可以说“停”！', doneSay: '你可以说“停”！说：停，我不喜欢这样！', again: '再玩一次' }
    };
    function X() { return TXT[currentLang] || TXT.en; }
    function say(t) { try { (window.msiAutoSpeak || speak)(t); } catch (e) {} }
    function $(id) { return document.getElementById(id); }

    var st = document.createElement('style');
    st.textContent =
        '#stopSignPage button{font:inherit;color:var(--nu-ink,#333)}' +
        '#stopSignPage #ssScene{width:100%;max-height:24vh;aspect-ratio:4/3;object-fit:cover;border-radius:18px;background:#ddd;display:block;transition:transform .6s ease,opacity .6s ease}' +
        '#ssScene.ss-back{transform:translateX(-8%) scale(.82);opacity:.85}' +
        '#ssVideo{width:100%;height:100%;object-fit:cover;transform:scaleX(-1);display:block}' +
        '@media (prefers-reduced-motion:reduce){#ssScene{transition:none}}' +
        // phones: Calm moves to the empty right end of the Back row, as in games, so it never covers the STOP button
        '@media (max-width:899px){body.ss-on #calmBtn,body.ss-on.bottom-bar-on #calmBtn{top:20px;bottom:auto!important}}';
    document.head.appendChild(st);

    var BTN = 'min-height:48px;padding:12px 28px;border:none;border-radius:26px;background:#d84315;color:white!important;font-size:17px;font-weight:700;cursor:pointer;margin:6px 0;max-width:100%;box-sizing:border-box;';
    var page = document.createElement('div');
    page.id = 'stopSignPage';
    page.style.cssText = 'display:none;position:absolute;top:0;left:0;right:0;min-height:100vh;padding:20px 20px 200px 20px;background:linear-gradient(180deg,#FBE9E7 0%,#FFCCBC 100%);overflow-y:auto;z-index:1;box-sizing:border-box;';
    page.innerHTML =
        '<button id="ssBack" type="button" style="display:flex;align-items:center;gap:8px;min-height:44px;padding:10px 20px;background:white;border:none;border-radius:30px;cursor:pointer;font-weight:600;font-size:14px;color:#718096;box-shadow:0 2px 10px rgba(0,0,0,0.1);margin-bottom:16px;"><span>←</span><span id="ssBackText"></span></button>' +
        '<div style="max-width:420px;margin:0 auto;text-align:center;">' +
            '<div id="ssMain">' +
                '<h1 id="ssTitle" style="font-size:22px;margin:0 0 8px;color:#bf360c;"></h1>' +
                '<div id="ssCount" style="font-weight:700;color:#bf360c;"></div>' +
                '<img id="ssScene" alt="">' +
                '<p id="ssIntro" style="font-size:18px;font-weight:700;margin:8px 0;"></p>' +
                '<div id="ssBox" style="display:none;position:relative;width:100%;aspect-ratio:4/3;background:#222;border-radius:18px;overflow:hidden;margin:10px 0;">' +
                    '<video id="ssVideo" playsinline muted></video>' +
                '</div>' +
                '<p id="ssMsg" role="status" aria-live="polite" style="font-size:16px;line-height:1.4;margin:8px 0;min-height:2.8em;"></p>' +
                '<button id="ssStart" type="button" style="' + BTN + '"></button>' +
                '<button id="ssShown" type="button" style="display:none;' + BTN + '"></button>' +
                '<p id="ssPriv" style="font-size:13px;color:#555;margin:10px 0 0;"></p>' +
            '</div>' +
            '<div id="ssDone" style="display:none;">' +
                '<div style="font-size:72px;" aria-hidden="true">✋</div>' +
                '<h2 id="ssDoneTitle" style="font-size:22px;margin:0 0 8px;color:#bf360c;"></h2>' +
            '</div>' +
        '</div>';
    anchor.parentNode.appendChild(page);

    var run = 0, stream = null, timer = 0, holdStart = 0, praiseUntil = 0, armed = true, scene = 0, doneN = 0, finished = false,
        apiPromise = null, lastPalm = 0, camOn = false, fallback = false, nextTimer = 0, shown = false,
        camStartAt = 0, pageEnterAt = Date.now();
    // 0: camera not started, 1: camera on and waiting for a palm, 2: palm held / praised, say the words (hooks for the guide hint)
    window.msiStopSignStep = function() {
        if (!camOn) return 0;
        return holdStart || Date.now() < praiseUntil ? 2 : 1;
    };
    window.msiStopSignLastPalmAt = function() { return lastPalm; };
    // when the child last did something here: the last palm, else the camera start, else entering the page (guide hint timing)
    window.msiStopSignIdleSince = function() { return stream ? (lastPalm || camStartAt) : pageEnterAt; };

    function setMsg(t) { $('ssMsg').textContent = t; }
    function paint() {
        var t = X();
        $('ssBackText').textContent = t.back; $('ssTitle').textContent = t.title; $('ssStart').textContent = t.start; $('ssShown').textContent = t.shown;
        $('ssPriv').textContent = t.priv; $('ssDoneTitle').textContent = t.doneTitle;
        $('ssCount').textContent = doneN + ' / ' + SCENES.length;
        $('ssIntro').textContent = t.show;
        var im = $('ssScene'); im.alt = t.alt;
        if (im.getAttribute('src') !== SCENES[scene]) im.src = SCENES[scene];
        if (!camOn && !fallback) setMsg(t.show);
    }
    function clearScene() { $('ssScene').classList.remove('ss-back'); }
    function reset() {
        clearTimeout(nextTimer); nextTimer = 0;
        doneN = 0; scene = 0; finished = false; armed = true; fallback = false; lastPalm = 0; clearScene();
        $('ssDone').style.display = 'none'; $('ssMain').style.display = ''; $('ssShown').style.display = 'none';
    }

    function stopStream(s) { if (s && s.getTracks) s.getTracks().forEach(function(tr) { tr.stop(); }); }
    // Stops camera and loop. Bumping the token makes any pending getUserMedia / model load / detection give up.
    function stop() {
        run++; clearTimeout(timer); timer = 0;
        var s = stream; stream = null; stopStream(s);
        var v = $('ssVideo'); if (v) { try { v.pause(); } catch (e) {} v.srcObject = null; }
        camOn = false; holdStart = 0; praiseUntil = 0;
        if (window.msiClearActivityHint) window.msiClearActivityHint('stop-sign');
        $('ssBox').style.display = 'none'; $('ssStart').style.display = fallback ? 'none' : '';
    }

    // MediaPipe is ~23 MB, fetched the first time the page opens (then kept by the service worker), never at app start.
    function loadApi() {
        if (window.msiGestureRecognizerStub) return Promise.resolve(window.msiGestureRecognizerStub); // tests: always the currently installed stub, never cached
        if (apiPromise) return apiPromise;
        apiPromise = import(new URL('vendor/mediapipe/vision_bundle.mjs', document.baseURI).href).then(function(m) {
            return m.FilesetResolver.forVisionTasks('vendor/mediapipe/wasm').then(function(fileset) {
                return m.GestureRecognizer.createFromOptions(fileset, { baseOptions: { modelAssetPath: 'vendor/mediapipe/gesture_recognizer.task' }, runningMode: 'VIDEO', numHands: 1 });
            });
        });
        apiPromise.catch(function() { apiPromise = null; }); // allow a retry after an offline failure
        return apiPromise;
    }

    function friendly() {
        fallback = true; stop();
        $('ssShown').style.display = ''; $('ssStart').style.display = 'none';
        setMsg(X().fallback);
    }

    function start() {
        stop();
        var tok = run, t = X();
        $('ssStart').style.display = 'none'; setMsg(t.loading);
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return friendly();
        var cam = navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } }).then(function(s) {
            if (tok !== run) { stopStream(s); throw 0; } // late stream: the child already left
            stream = s; return s;
        });
        Promise.all([cam, loadApi()]).then(function(r) {
            if (tok !== run) return;
            var v = $('ssVideo'); v.srcObject = r[0];
            $('ssBox').style.display = 'block';
            var p = v.play(); if (p && p.catch) p.catch(function() {});
            camOn = true; holdStart = 0; praiseUntil = 0; armed = true; camStartAt = Date.now();
            setMsg(X().hold);
            tick(tok, r[1]);
        }).catch(function(e) { if (e !== 0 && tok === run) friendly(); });
    }

    function tick(tok, api) {
        if (tok !== run) return;
        if ($('ssVideo').readyState < 2) { timer = setTimeout(function() { tick(tok, api); }, TICK_MS); return; } // video not producing frames yet
        var res;
        try { res = api.recognizeForVideo($('ssVideo'), performance.now()); } catch (e) { if (tok === run) friendly(); return; }
        handle(res);
        timer = setTimeout(function() { tick(tok, api); }, TICK_MS);
    }

    function handle(res) {
        var now = Date.now(), g = res && res.gestures && res.gestures[0] && res.gestures[0][0];
        var palm = !!(g && g.categoryName === 'Open_Palm' && g.score >= MIN_SCORE);
        if (palm) { lastPalm = now; if (window.msiClearActivityHint) window.msiClearActivityHint('stop-sign'); }
        if (!palm) { armed = true; holdStart = 0; return; } // other gestures just reset the hold, no message
        if (!armed || now < praiseUntil) return;
        if (!holdStart) holdStart = now;
        if (now - holdStart >= HOLD_MS) celebrate();
    }

    // One scene done: the cartoon steps back, praise is spoken, the next scene (or the done panel) follows.
    function celebrate() {
        var t = X();
        armed = false; holdStart = 0; praiseUntil = Date.now() + STEP_BACK_MS; doneN++;
        $('ssCount').textContent = doneN + ' / ' + SCENES.length;
        $('ssScene').classList.add('ss-back');
        setMsg(t.praise); say(t.praise);
        clearTimeout(nextTimer);
        var tok = run;
        nextTimer = setTimeout(function() {
            nextTimer = 0;
            if (page.style.display === 'none') return;
            if (doneN >= SCENES.length) return finish();
            scene = doneN; clearScene(); paint();
            if (camOn && tok === run) setMsg(X().hold);
            else if (fallback) setMsg(X().fallback);
        }, STEP_BACK_MS);
    }
    function finish() {
        stop(); finished = true;
        if (window.msiTaskDone) msiTaskDone('2-5');
        $('ssMain').style.display = 'none'; $('ssDone').style.display = 'block';
        msiEndPopup({ kind: 'lesson', title: X().doneTitle, say: X().doneSay, ids: { next: 'ssNext', again: 'ssAgain' },
            onNext: msiNextTarget('2-5'), onAgain: function() { reset(); paint(); stop(); setMsg(X().show); } });
    }

    $('ssStart').onclick = start;
    $('ssShown').onclick = function() { if (!finished && !nextTimer) celebrate(); };
    $('ssBack').onclick = function() { stop(); reset(); paint(); renderSubModules(2); };
    document.addEventListener('visibilitychange', function() { if (document.hidden && camOn) { stop(); paint(); setMsg(X().show); } });

    msiGuardWrap('showPage', function(pageId) {
        if (pageId === 'stopSign') {
            page.style.display = 'block'; document.body.classList.add('ss-on');
            if (!shown) { shown = true; loadApi().catch(function() {}); } // first open: fetch the model, never at app start
            reset(); stop(); paint(); window.scrollTo(0, 0);
        } else if (page.style.display !== 'none') {
            page.style.display = 'none'; document.body.classList.remove('ss-on'); stop(); reset();
        }
    });
    msiGuardWrap('updateLanguage', function() {
        if (camOn) { stop(); setMsg(X().show); }
        paint();
    });
    paint();
})();
