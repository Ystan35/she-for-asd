(function() {
    window.msiStopSignPalmScore = function(result) {
        var gs = result && result.gestures;
        if (!gs || !gs.length) return 0;
        var best = 0;
        for (var i = 0; i < gs.length; i++) {
            var hand = gs[i];
            if (!hand || !hand.length) continue;
            for (var j = 0; j < hand.length; j++) {
                var item = hand[j];
                if (item && (item.categoryName === 'Open_Palm' || item.displayName === 'Open_Palm') && item.score > best) {
                    best = item.score;
                }
            }
        }
        return best;
    };
})();

// ===== Stop! Hand Sign (Module 2, topic 2-5): show an open palm in the camera to step back an unsafe reach =====
// Privacy: frames only go to <video> and MediaPipe in memory. Nothing is saved, drawn to a canvas, or sent.
(function() {
    var anchor = document.getElementById('deepBreathingPage');
    if (!anchor) return;

    var SCENES = [
        { id: 'stranger', img: '2.2 hug stranger.jpg' },
        { id: 'longhug', img: '2.2 hug too long.jpg' },
        { id: 'push', img: '2.2 push.jpg' }
    ];

    var TXT = {
        en: {
            title: 'Stop! Hand Sign',
            back: 'Back',
            prompt: 'Show STOP with your hand',
            sayHint: 'Say out loud: "Stop, I don\'t like that!"',
            start: 'Start camera',
            loading: 'Getting ready...',
            priv: 'The camera stays on this device. Nothing is saved or sent.',
            meter: 'Hold your open hand for 1 second',
            noPalm: 'Hold your open palm up in front of the camera.',
            holding: 'Keep holding your open hand...',
            praise: 'Great! Say: Stop, I don\'t like that!',
            fallback: 'The camera or hand model is not ready, and that is OK! Hold up your hand and practise with a grown-up.',
            fallbackBtn: '✋ I showed STOP',
            sceneNum: function(n, t) { return 'Scene ' + n + ' of ' + t; },
            scenes: {
                stranger: 'Someone you do not know wants to hug you.',
                longhug: 'Someone holds a hug for too long.',
                push: 'Someone is pushing too close.'
            },
            doneTitle: 'You can say STOP!',
            doneDesc: 'Remember: raise your hand, say "Stop, I don\'t like that!", move away, and tell a safe adult.',
            again: 'Play again',
            stepBackTag: '✋ Stepped back!'
        },
        my: {
            title: 'Isyarat Tangan Berhenti!',
            back: 'Kembali',
            prompt: 'Tunjukkan BERHENTI dengan tangan anda',
            sayHint: 'Sebut dengan kuat: "Berhenti, saya tidak suka itu!"',
            start: 'Mulakan kamera',
            loading: 'Sedang bersedia...',
            priv: 'Kamera kekal pada peranti ini. Tiada apa disimpan atau dihantar.',
            meter: 'Tahan tapak tangan terbuka selama 1 saat',
            noPalm: 'Angkat tapak tangan terbuka di hadapan kamera.',
            holding: 'Teruskan menahan tapak tangan terbuka...',
            praise: 'Bagus! Sebut: Berhenti, saya tidak suka itu!',
            fallback: 'Kamera atau model tangan belum sedia, tidak mengapa! Angkat tangan anda dan berlatih bersama orang dewasa.',
            fallbackBtn: '✋ Saya sudah tunjuk BERHENTI',
            sceneNum: function(n, t) { return 'Babak ' + n + ' daripada ' + t; },
            scenes: {
                stranger: 'Orang yang anda tidak kenali mahu memeluk anda.',
                longhug: 'Seseorang memeluk anda terlalu lama.',
                push: 'Seseorang menolak terlalu dekat.'
            },
            doneTitle: 'Anda boleh kata BERHENTI!',
            doneDesc: 'Ingat: angkat tangan, kata "Berhenti, saya tidak suka itu!", beredar, dan beritahu orang dewasa yang selamat.',
            again: 'Main lagi',
            stepBackTag: '✋ Berundur!'
        },
        zh: {
            title: '“停下来”手势',
            back: '返回',
            prompt: '用手比出“停下来”',
            sayHint: '大声说：“停下来，我不喜欢这样！”',
            start: '打开摄像头',
            loading: '准备中...',
            priv: '摄像头只在这台设备上使用，不会保存或发送任何画面。',
            meter: '张开手掌保持 1 秒钟',
            noPalm: '请把张开的手掌举到摄像头前。',
            holding: '继续保持张开的手掌...',
            praise: '太棒了！大声说：停下来，我不喜欢这样！',
            fallback: '摄像头或手势模型还没准备好，没关系！举起手和大人一起练习吧。',
            fallbackBtn: '✋ 我比出“停下来”了',
            sceneNum: function(n, t) { return '第 ' + n + ' 幕，共 ' + t + ' 幕'; },
            scenes: {
                stranger: '不认识的人想要抱你。',
                longhug: '有人抱你抱得太久了。',
                push: '有人靠得太近、推挤你。'
            },
            doneTitle: '你会说“停下来”了！',
            doneDesc: '记住：举起手，说“停下来，我不喜欢这样！”，走开，并告诉安全的大人。',
            again: '再玩一次',
            stepBackTag: '✋ 对方退后了！'
        }
    };

    function X() { return TXT[currentLang] || TXT.en; }
    function say(t) { try { (window.msiAutoSpeak || speak)(t); } catch (e) {} }
    function $(id) { return document.getElementById(id); }
    function calm() {
        return !!((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) ||
            document.body.classList.contains('focus-mode') || document.documentElement.classList.contains('msi-soft'));
    }

    var st = document.createElement('style');
    st.textContent =
        '#stopSignPage button{font:inherit}' +
        '#ssSceneCard{position:relative;background:var(--nu-surface,#fff);border:2px solid var(--nu-line2,#cde3ed);border-radius:16px;padding:4px 8px;margin:2px auto;overflow:hidden;box-sizing:border-box}' +
        '#ssSceneImg{width:100%;max-width:156px;max-height:64px;object-fit:cover;border-radius:10px;display:block;margin:0 auto;transition:transform .55s ease,opacity .55s ease}' +
        '#ssSceneCard.ss-stepped #ssSceneImg{transform:scale(.82) translateY(-10px);opacity:.68}' +
        '#ssStepBadge{display:none;margin-top:4px;padding:3px 10px;border-radius:999px;background:var(--nu-soft,#e8f5e9);color:var(--nu-green,#2e7d32);font-weight:800;font-size:13px}' +
        '#ssSceneCard.ss-stepped #ssStepBadge{display:inline-block}' +
        '#ssVideo{width:100%;height:100%;object-fit:cover;transform:scaleX(-1);display:block}' +
        '#ssDone{background:var(--nu-surface,#fff);border:2px solid var(--nu-line2,#cde3ed);border-radius:22px;padding:22px 16px;margin-top:12px}' +
        '@media (prefers-reduced-motion:reduce){#ssSceneImg{transition:none!important}#ssSceneCard.ss-stepped #ssSceneImg{transform:none}}' +
        'body.focus-mode #ssSceneImg,html.msi-soft #ssSceneImg{transition:none!important}' +
        'body.focus-mode #ssSceneCard.ss-stepped #ssSceneImg,html.msi-soft #ssSceneCard.ss-stepped #ssSceneImg{transform:none}';
    document.head.appendChild(st);

    var page = document.createElement('div');
    page.id = 'stopSignPage';
    page.style.cssText = 'display:none;position:absolute;top:0;left:0;right:0;min-height:100vh;padding:8px 16px 200px 16px;background:linear-gradient(180deg,#E0F2F1 0%,#B2DFDB 100%);overflow-y:auto;z-index:1;box-sizing:border-box;';
    page.innerHTML =
        '<button id="ssBack" type="button" style="display:flex;align-items:center;gap:8px;min-height:44px;padding:8px 18px;background:white;border:none;border-radius:30px;cursor:pointer;font-weight:600;font-size:14px;color:#4a5568;box-shadow:0 2px 10px rgba(0,0,0,0.1);margin-bottom:2px;"><span>←</span><span id="ssBackText"></span></button>' +
        '<div style="max-width:420px;margin:0 auto;text-align:center;">' +
            '<div id="ssMain">' +
                '<h1 id="ssTitle" style="font-size:19px;margin:0 0 2px;color:#00695c;"></h1>' +
                '<div id="ssCount" style="font-weight:700;color:#00695c;font-size:12.5px;margin-bottom:2px;"></div>' +
                '<div id="ssSceneCard">' +
                    '<img id="ssSceneImg" src="" alt="">' +
                    '<p id="ssSceneText" style="font-size:13.5px;font-weight:700;margin:3px 0 0;color:var(--nu-ink,#222);"></p>' +
                    '<span id="ssStepBadge" role="status"></span>' +
                '</div>' +
                '<p id="ssPrompt" style="font-size:14.5px;font-weight:800;margin:2px 0 1px;color:#004d40;"></p>' +
                '<p id="ssSayHint" style="font-size:12px;font-weight:600;margin:0 0 2px;color:#00695c;"></p>' +
                '<div id="ssBox" style="display:none;position:relative;width:100%;aspect-ratio:4/3;background:#222;border-radius:18px;overflow:hidden;margin:6px 0;">' +
                    '<video id="ssVideo" playsinline muted></video>' +
                    '<div style="position:absolute;inset:12% 20%;border:3px dashed rgba(255,255,255,0.8);border-radius:24px;pointer-events:none;"></div>' +
                '</div>' +
                '<div id="ssMeterWrap" style="display:none;margin:4px 0;">' +
                    '<div id="ssMeterLabel" style="font-size:13px;font-weight:700;margin-bottom:3px;color:#004d40;"></div>' +
                    '<div id="ssMeter" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" style="height:20px;border-radius:12px;background:white;overflow:hidden;border:2px solid #4db6ac;"><div id="ssFill" style="height:100%;width:0;background:var(--nu-green,#2e7d32);"></div></div>' +
                '</div>' +
                '<p id="ssMsg" role="status" aria-live="polite" style="font-size:13.5px;line-height:1.25;margin:2px 0;min-height:1.15em;color:#004d40;font-weight:600;"></p>' +
                '<button id="ssStart" type="button" style="min-height:46px;padding:9px 24px;border:none;border-radius:26px;background:var(--nu-green,#00695c);color:white;font-size:16px;font-weight:700;cursor:pointer;margin:2px;"></button>' +
                '<button id="ssFallbackBtn" type="button" style="display:none;min-height:46px;padding:9px 22px;border:2px solid var(--nu-green,#00695c);border-radius:26px;background:white;color:var(--nu-green,#00695c);font-size:15px;font-weight:700;cursor:pointer;margin:4px auto 0;"></button>' +
                '<p id="ssPriv" style="font-size:12px;color:#37474f;margin:3px 0 0;"></p>' +
            '</div>' +
            '<div id="ssDone" style="display:none;">' +
                '<div style="font-size:52px;line-height:1.1;margin-bottom:6px;" aria-hidden="true">✋⭐</div>' +
                '<h2 id="ssDoneTitle" style="font-size:22px;margin:0 0 8px;color:#00695c;"></h2>' +
                '<p id="ssDoneDesc" style="font-size:15px;line-height:1.5;margin:0 0 14px;color:var(--nu-ink,#333);"></p>' +
                '<button id="ssAgain" type="button" style="min-height:48px;padding:12px 28px;border:none;border-radius:26px;background:var(--nu-green,#00695c);color:white;font-size:17px;font-weight:700;cursor:pointer;"></button>' +
            '</div>' +
        '</div>';
    anchor.parentNode.appendChild(page);

    var idx = 0, doneCount = 0, run = 0, stream = null, timer = 0, advanceTimer = 0;
    var holdStart = 0, lastPalmAt = 0, pageEnterAt = Date.now(), armed = true, praiseUntil = 0, shown = false, doneShown = false, fallbackShown = false;
    var recPromise = null, lastTs = 0;

    window.msiStopSignStep = function() {
        if (doneShown || page.style.display === 'none') return -1;
        if (praiseUntil && Date.now() < praiseUntil) return 2;
        if (stream || fallbackShown) return 1;
        return 0;
    };
    window.msiStopSignLastPalmAt = function() {
        if (!stream || doneShown || page.style.display === 'none') return 0;
        return lastPalmAt;
    };
    window.msiStopSignIdleSince = function() {
        if (doneShown || fallbackShown || page.style.display === 'none') return 0;
        if (praiseUntil && Date.now() < praiseUntil) return 0;
        return stream ? lastPalmAt : pageEnterAt;
    };
    window.msiStopSignOpen = function() { return page.style.display !== 'none'; };
    window.msiStopSignDoneCount = function() { return doneCount; };

    function setMsg(t) { $('ssMsg').textContent = t; }
    function setMeter(pct) {
        var p = Math.max(0, Math.min(100, Math.round(pct)));
        $('ssMeter').setAttribute('aria-valuenow', p);
        $('ssFill').style.width = p + '%';
    }
    function sceneSrc(name) {
        return window.msiGenderSrc ? window.msiGenderSrc(name) : name;
    }

    function paint() {
        var t = X();
        var s = SCENES[idx] || SCENES[0];
        $('ssBackText').textContent = t.back;
        $('ssTitle').textContent = t.title;
        $('ssPrompt').textContent = t.prompt;
        $('ssSayHint').textContent = t.sayHint;
        $('ssStart').textContent = t.start;
        $('ssFallbackBtn').textContent = t.fallbackBtn;
        $('ssPriv').textContent = t.priv;
        $('ssMeterLabel').textContent = t.meter;
        $('ssCount').textContent = t.sceneNum(Math.min(idx + 1, SCENES.length), SCENES.length);
        $('ssSceneImg').src = sceneSrc(s.img);
        $('ssSceneImg').alt = t.scenes[s.id];
        $('ssSceneText').textContent = t.scenes[s.id];
        $('ssStepBadge').textContent = t.stepBackTag;
        $('ssDoneTitle').textContent = t.doneTitle;
        $('ssDoneDesc').textContent = t.doneDesc;
        $('ssAgain').textContent = t.again;
        if (!stream && !fallbackShown && !doneShown) setMsg('');
        else if (fallbackShown && !doneShown) setMsg(t.fallback);
    }

    function stopStream(s) {
        if (s && s.getTracks) s.getTracks().forEach(function(tr) { tr.stop(); });
    }
    function stop() {
        run++;
        clearTimeout(timer); timer = 0;
        clearTimeout(advanceTimer); advanceTimer = 0;
        var s = stream; stream = null;
        stopStream(s);
        var v = $('ssVideo');
        if (v) { try { v.pause(); } catch (e) {} v.srcObject = null; }
        $('ssBox').style.display = 'none';
        $('ssMeterWrap').style.display = 'none';
        $('ssStart').style.display = doneShown || fallbackShown ? 'none' : '';
        holdStart = 0; praiseUntil = 0; lastPalmAt = 0;
        setMeter(0);
        if (window.msiClearActivityHint) window.msiClearActivityHint('stop-sign');
    }
    window.msiStopSignStop = stop;

    function resetGame() {
        stop();
        idx = 0; doneCount = 0; armed = true; doneShown = false; fallbackShown = false; pageEnterAt = Date.now();
        $('ssSceneCard').classList.remove('ss-stepped');
        $('ssDone').style.display = 'none';
        $('ssMain').style.display = '';
        $('ssStart').style.display = '';
        $('ssFallbackBtn').style.display = 'none';
        paint();
    }

    function loadScript(src) {
        return new Promise(function(res, rej) {
            if (window.Vision && window.Vision.FilesetResolver && window.Vision.GestureRecognizer) return res(window.Vision);
            var ex = document.querySelector('script[data-mp-vision]');
            if (ex) {
                ex.addEventListener('load', function() { window.Vision ? res(window.Vision) : rej(new Error('Vision missing')); });
                ex.addEventListener('error', function() { rej(new Error('Vision script error')); });
                return;
            }
            var s = document.createElement('script');
            s.src = src;
            s.setAttribute('data-mp-vision', '1');
            s.onload = function() { window.Vision ? res(window.Vision) : rej(new Error('Vision missing')); };
            s.onerror = function() { rej(new Error('Vision script error')); };
            document.head.appendChild(s);
        });
    }

    function loadRecognizer() {
        if (window.msiGestureRecognizerStub) {
            try {
                var stVal = typeof window.msiGestureRecognizerStub === 'function'
                    ? window.msiGestureRecognizerStub()
                    : window.msiGestureRecognizerStub;
                var p = Promise.resolve(stVal);
                return p.then(function(rec) {
                    if (!rec || typeof rec.recognizeForVideo !== 'function') throw new Error('Invalid stub');
                    return rec;
                });
            } catch (err) {
                return Promise.reject(err);
            }
        }
        if (recPromise) return recPromise;
        recPromise = loadScript('vendor/mediapipe/vision_bundle.js').then(function(V) {
            return V.FilesetResolver.forVisionTasks('vendor/mediapipe/wasm').then(function(vision) {
                return V.GestureRecognizer.createFromOptions(vision, {
                    baseOptions: { modelAssetPath: 'vendor/mediapipe/gesture_recognizer.task' },
                    runningMode: 'VIDEO',
                    numHands: 1
                });
            });
        });
        recPromise.catch(function() { recPromise = null; }); // allow retry after transient offline failure
        return recPromise;
    }

    function showFallback() {
        stop();
        fallbackShown = true;
        $('ssStart').style.display = 'none';
        $('ssFallbackBtn').style.display = 'inline-block';
        setMsg(X().fallback);
    }

    function showDone() {
        if (page.style.display === 'none') return;
        doneShown = true;
        stop();
        $('ssMain').style.display = 'none';
        $('ssDone').style.display = 'block';
        paint();
        say(X().doneTitle);
    }

    function celebrateScene(fromFallback) {
        if (doneShown || !armed) return;
        armed = false;
        holdStart = 0;
        doneCount++;
        var now = Date.now();
        lastPalmAt = now;
        praiseUntil = now + 2200;
        setMeter(100);
        $('ssSceneCard').classList.add('ss-stepped');
        var t = X();
        setMsg(t.praise);
        say(t.praise);
        var tok = run;
        clearTimeout(advanceTimer);
        advanceTimer = setTimeout(function() {
            if (page.style.display === 'none' || doneShown) return;
            if (!fromFallback && tok !== run) return;
            if (idx + 1 >= SCENES.length) {
                showDone();
                return;
            }
            idx++;
            armed = true;
            praiseUntil = 0;
            holdStart = 0;
            lastPalmAt = Date.now();
            $('ssSceneCard').classList.remove('ss-stepped');
            setMeter(0);
            paint();
            if (stream) setMsg(X().noPalm);
            else if (fallbackShown) setMsg(X().fallback);
        }, calm() ? 1100 : 2200);
    }

    function handleResult(res) {
        var now = Date.now(), t = X();
        var score = window.msiStopSignPalmScore(res);
        if (score >= 0.6) {
            lastPalmAt = now;
            if (window.msiClearActivityHint) window.msiClearActivityHint('stop-sign');
        } else if (score < 0.3) {
            holdStart = 0;
            if (now >= praiseUntil) armed = true;
        }
        if (now < praiseUntil || doneShown) return;
        if (score >= 0.6) {
            if (!holdStart) holdStart = now;
            var elapsed = now - holdStart;
            setMeter((elapsed / 1000) * 100);
            setMsg(t.holding);
            if (elapsed >= 1000 && armed) celebrateScene(false);
        } else {
            holdStart = 0;
            setMeter(0);
            setMsg(t.noPalm);
        }
    }

    function tick(tok, recognizer) {
        if (tok !== run) return;
        var v = $('ssVideo');
        if (!v || v.readyState < 2) {
            timer = setTimeout(function() { tick(tok, recognizer); }, 150);
            return;
        }
        try {
            var nowMs = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
            var ts = Math.max(lastTs + 1, Math.round(nowMs));
            lastTs = ts;
            var res = recognizer.recognizeForVideo(v, ts);
            if (tok !== run) return;
            handleResult(res);
            timer = setTimeout(function() { tick(tok, recognizer); }, 150);
        } catch (err) {
            if (tok === run) showFallback();
        }
    }

    function start() {
        stop();
        fallbackShown = false;
        $('ssFallbackBtn').style.display = 'none';
        var tok = run, t = X();
        $('ssStart').style.display = 'none';
        setMsg(t.loading);
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return showFallback();
        var cam = navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } }).then(function(s) {
            if (tok !== run) { stopStream(s); throw 0; }
            stream = s;
            return s;
        });
        Promise.all([cam, loadRecognizer()]).then(function(r) {
            if (tok !== run) return;
            var v = $('ssVideo');
            v.srcObject = r[0];
            $('ssBox').style.display = 'block';
            $('ssMeterWrap').style.display = 'block';
            var p = v.play();
            if (p && p.catch) p.catch(function() {});
            holdStart = 0; armed = true; praiseUntil = 0; lastPalmAt = Date.now(); pageEnterAt = lastPalmAt;
            setMeter(0);
            setMsg(X().noPalm);
            tick(tok, r[1]);
        }).catch(function(e) {
            if (e !== 0 && tok === run) showFallback();
        });
    }

    $('ssStart').onclick = start;
    $('ssFallbackBtn').onclick = function() { celebrateScene(true); };
    $('ssAgain').onclick = function() { resetGame(); };
    $('ssBack').onclick = function() { resetGame(); renderSubModules(2); };
    document.addEventListener('visibilitychange', function() {
        if (document.hidden && page.style.display !== 'none') { stop(); paint(); }
    });

    var origShow = window.showPage;
    window.showPage = function(pageId) {
        var r = origShow.apply(this, arguments);
        if (pageId === 'stopSign') {
            page.style.display = 'block';
            resetGame();
            if (!shown) {
                shown = true;
                if (!window.msiGestureRecognizerStub) loadRecognizer().catch(function() {});
            }
            window.scrollTo(0, 0);
        } else if (page.style.display !== 'none') {
            page.style.display = 'none';
            resetGame();
        }
        return r;
    };
    var origLang = window.updateLanguage;
    window.updateLanguage = function() {
        var r = origLang.apply(this, arguments);
        stop();
        paint();
        return r;
    };
    paint();
})();
