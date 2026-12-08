(function() {
    var KEY = { Happy: function(e) { return e.happy || 0; }, Sad: function(e) { return e.sad || 0; },
                Angry: function(e) { return Math.min(1, (e.angry || 0) + 0.5 * (e.disgusted || 0)); },
                Scared: function(e) { return Math.min(1, (e.fearful || 0) + 0.5 * (e.surprised || 0)); } };

    window.msiMirrorScore = function(expressions, target) {
        var f = KEY[target];
        return f ? f(expressions || {}) : 0;
    };
})();

// ===== Emotion Mirror page (Module 3, topic 3-5): copy a cartoon face in the front camera =====
// Privacy: frames only go to <video> and face-api in memory. Nothing is drawn to a canvas, saved or sent.
(function() {
    var anchor = document.getElementById('deepBreathingPage');
    if (!anchor) return;
    var EMOS = ['Happy', 'Sad', 'Angry', 'Scared'];
    var TXT = {
        en: { title: 'Emotion Mirror', back: 'Back', start: 'Start camera', loading: 'Getting ready...',
              pick: 'Pick a face to copy.', priv: 'The camera stays on this device. Photos are deleted when you leave.',
              done: 'done', allTitle: 'My faces', allPraise: 'You made all four faces! Great job!', again: 'Play again',
              alt: function(n) { return 'Your ' + n + ' face'; },
              intro: function(n) { return 'Can you make a ' + n + ' face?'; },
              noFace: 'Move your face into the box.',
              fallback: 'The camera is not ready, and that is OK! Look at the face and copy it with me.',
              praise: function(n) { return 'Great! That is a ' + n + ' face!'; }, meter: 'How close',
              name: { Happy: 'happy', Sad: 'sad', Angry: 'angry', Scared: 'scared' },
              hint: { Happy: 'Mouth goes up.', Sad: 'The corners of the mouth go down.', Angry: 'Eyebrows go down.', Scared: 'Eyes and mouth open wide.' } },
        my: { title: 'Cermin Emosi', back: 'Kembali', start: 'Mulakan kamera', loading: 'Sedang bersedia...',
              pick: 'Pilih satu muka untuk ditiru.', priv: 'Kamera kekal pada peranti ini. Gambar dipadam apabila anda keluar.',
              done: 'siap', allTitle: 'Muka saya', allPraise: 'Anda sudah buat keempat-empat muka! Hebat!', again: 'Main lagi',
              alt: function(n) { return 'Muka ' + n + ' anda'; },
              intro: function(n) { return 'Boleh buat muka ' + n + '?'; },
              noFace: 'Gerakkan muka anda ke dalam kotak.',
              fallback: 'Kamera belum sedia, tidak mengapa! Lihat muka ini dan tiru bersama saya.',
              praise: function(n) { return 'Hebat! Itu muka ' + n + '!'; }, meter: 'Betapa hampir',
              name: { Happy: 'gembira', Sad: 'sedih', Angry: 'marah', Scared: 'takut' },
              hint: { Happy: 'Mulut naik ke atas.', Sad: 'Hujung mulut turun ke bawah.', Angry: 'Kening turun ke bawah.', Scared: 'Mata dan mulut dibuka luas.' } },
        zh: { title: '情绪镜子', back: '返回', start: '打开摄像头', loading: '准备中...',
              pick: '选一个表情来模仿。', priv: '摄像头只在这台设备上使用，离开页面后照片会被删除。',
              done: '完成', allTitle: '我的表情', allPraise: '四个表情你都做到了！太棒了！', again: '再玩一次',
              alt: function(n) { return '你的' + n + '表情'; },
              intro: function(n) { return '你能做一个' + n + '的表情吗？'; },
              noFace: '请把脸移到框里。',
              fallback: '摄像头还没准备好，没关系！看看这个表情，和我一起模仿吧。',
              praise: function(n) { return '太棒了！这是' + n + '的表情！'; }, meter: '像不像',
              name: { Happy: '开心', Sad: '难过', Angry: '生气', Scared: '害怕' },
              hint: { Happy: '嘴角向上。', Sad: '嘴角向下。', Angry: '眉毛向下。', Scared: '眼睛和嘴巴张大。' } }
    };
    function X() { return TXT[currentLang] || TXT.en; }
    function say(t) { try { (window.msiAutoSpeak || speak)(t); } catch (e) {} }
    function $(id) { return document.getElementById(id); }

    var st = document.createElement('style');
    st.textContent =
        '#emotionMirrorPage .em-face{min-width:68px;min-height:60px;padding:4px 6px;border:3px solid transparent;border-radius:16px;background:var(--nu-surface,#fff);cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;font:inherit;font-size:14px;font-weight:700;color:var(--nu-ink,#333)}' +
        '#emotionMirrorPage .em-face[aria-pressed="true"]{border-color:var(--nu-green,#2e7d32)}' +
        '#emotionMirrorPage .em-face svg{width:40px;height:40px}' +
        '#emotionMirrorPage .em-dot{height:12px;line-height:12px;font-size:12px;color:var(--nu-green,#2e7d32);font-weight:800}' +
        '#emDone figure{margin:0;background:var(--nu-surface,#fff);border-radius:16px;padding:8px;display:flex;flex-direction:column;align-items:center;gap:4px}' +
        '#emDone figure svg{width:44px;height:44px}#emDone figure img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px;background:#ddd}' +
        '#emTarget svg{width:72px;height:72px}' +
        '#emVideo{width:100%;height:100%;object-fit:cover;transform:scaleX(-1);display:block}' +
        '@keyframes emPulse{0%{transform:scale(1)}40%{transform:scale(1.06)}100%{transform:scale(1)}}' +
        '#emMeterWrap.em-pulse{animation:emPulse .8s ease-out 1}' +
        '@media (prefers-reduced-motion:reduce){#emMeterWrap.em-pulse{animation:none}}';
    document.head.appendChild(st);

    var page = document.createElement('div');
    page.id = 'emotionMirrorPage';
    page.style.cssText = 'display:none;position:absolute;top:0;left:0;right:0;min-height:100vh;padding:10px 16px 200px 16px;background:linear-gradient(180deg,#F3E5F5 0%,#E1BEE7 100%);overflow-y:auto;z-index:1;box-sizing:border-box;';
    page.innerHTML =
        '<button id="emBack" type="button" style="display:flex;align-items:center;gap:8px;min-height:44px;padding:8px 18px;background:white;border:none;border-radius:30px;cursor:pointer;font-weight:600;font-size:14px;color:#718096;box-shadow:0 2px 10px rgba(0,0,0,0.1);margin-bottom:6px;"><span>←</span><span id="emBackText"></span></button>' +
        '<div style="max-width:420px;margin:0 auto;text-align:center;">' +
            '<div id="emMain">' +
            '<h1 id="emTitle" style="font-size:20px;margin:0 0 4px;color:#6a1b9a;"></h1>' +
            '<div id="emTarget" aria-hidden="true"></div>' +
            '<p id="emIntro" style="font-size:16px;font-weight:700;margin:3px 0;"></p>' +
            '<div id="emFaces" style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:4px 0;"></div>' +
            '<div id="emBox" style="display:none;position:relative;width:100%;aspect-ratio:4/3;background:#222;border-radius:18px;overflow:hidden;margin:6px 0;">' +
                '<video id="emVideo" playsinline muted></video>' +
                '<div style="position:absolute;inset:12% 25%;border:3px dashed rgba(255,255,255,0.8);border-radius:24px;pointer-events:none;"></div>' +
            '</div>' +
            '<div id="emMeterWrap" style="margin:4px 0;"><div id="emMeterLabel" style="font-size:13.5px;font-weight:700;margin-bottom:3px;"></div>' +
                '<div id="emMeter" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" style="height:20px;border-radius:12px;background:white;overflow:hidden;border:2px solid #ce93d8;"><div id="emFill" style="height:100%;width:0;background:var(--nu-green,#2e7d32);"></div></div></div>' +
            '<p id="emMsg" role="status" aria-live="polite" style="font-size:14.5px;line-height:1.3;margin:4px 0;min-height:1.25em;"></p>' +
            '<button id="emStart" type="button" style="min-height:46px;padding:10px 26px;border:none;border-radius:26px;background:#8e24aa;color:white;font-size:16.5px;font-weight:700;cursor:pointer;"></button>' +
            '<p id="emPriv" style="font-size:12.5px;color:#555;margin:6px 0 0;"></p>' +
            '</div>' +
            '<div id="emDone" style="display:none;">' +
                '<h2 id="emAllTitle" style="font-size:22px;margin:0 0 8px;color:#6a1b9a;"></h2>' +
                '<div id="emGrid" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;"></div>' +
                '<p id="emAllPraise" style="font-size:18px;font-weight:700;margin:12px 0;"></p>' +
                '<button id="emAgain" type="button" style="min-height:48px;padding:12px 28px;border:none;border-radius:26px;background:#8e24aa;color:white;font-size:17px;font-weight:700;cursor:pointer;"></button>' +
            '</div>' +
        '</div>';
    anchor.parentNode.appendChild(page);

    var faces = $('emFaces');
    EMOS.forEach(function(emo) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'em-face'; b.setAttribute('data-emo', emo); b.setAttribute('aria-pressed', 'false');
        b.innerHTML = (window.msiFaceSvg ? window.msiFaceSvg(emo) : '') + '<span></span><span class="em-dot" aria-hidden="true"></span>';
        b.onclick = function() { choose(emo, true); };
        faces.appendChild(b);
    });

    var target = 'Happy', run = 0, stream = null, timer = 0, doneTimer = 0, pulseTimer = 0, m = 0, holdStart = 0, lastHint = 0, lastProgressAt = Date.now(), shown = false, armed = true, praiseUntil = 0, photos = {}, doneShown = false;
    window.msiMirrorCelebrations = 0; // counter for tests
    window.msiMirrorPhotoCount = function() { return Object.keys(photos).length; };
    window.msiMirrorStep = function() { if (doneShown || page.style.display === 'none') return -1; return stream ? 2 : 1; };
    window.msiMirrorLastProgressAt = function() { return (doneShown || page.style.display === 'none') ? 0 : lastProgressAt; };
    window.msiMirrorTarget = function() { return target; };
    var apiPromise = null, opts = null;

    function setMsg(t) { $('emMsg').textContent = t; }
    function setMeter(v) {
        var pct = Math.max(0, Math.min(100, Math.round((v / 0.35) * 100))); // the 0.35 pass level fills the meter
        $('emMeter').setAttribute('aria-valuenow', pct); $('emFill').style.width = pct + '%';
    }
    function paint() {
        var t = X();
        $('emBackText').textContent = t.back; $('emTitle').textContent = t.title; $('emStart').textContent = t.start;
        $('emPriv').textContent = t.priv; $('emMeterLabel').textContent = t.meter;
        $('emIntro').textContent = t.intro(t.name[target]);
        $('emTarget').innerHTML = window.msiFaceSvg ? window.msiFaceSvg(target) : '';
        [].forEach.call(page.querySelectorAll('.em-face'), function(b) {
            var e = b.getAttribute('data-emo');
            b.children[1].textContent = t.name[e];
            b.lastChild.textContent = photos[e] ? '✓' : '';
            b.setAttribute('aria-pressed', e === target ? 'true' : 'false');
            b.setAttribute('aria-label', t.name[e] + (photos[e] ? ', ' + t.done : ''));
        });
        if (doneShown) renderDone();
        if (!stream) setMsg(t.pick + ' ' + t.hint[target]);
    }
    // Photos live only in this closure: never stored, sent or exported.
    function snap() {
        var v = $('emVideo'), w = v.videoWidth, h = v.videoHeight;
        if (!stream || v.readyState < 2 || !w || !h) return null;
        var c = document.createElement('canvas'); c.width = Math.min(240, w); c.height = Math.round(c.width * h / w);
        var cx = c.getContext('2d'); cx.translate(c.width, 0); cx.scale(-1, 1); cx.drawImage(v, 0, 0, c.width, c.height);
        return c.toDataURL('image/jpeg', 0.8);
    }
    function renderDone() {
        var t = X(), g = $('emGrid'); g.innerHTML = '';
        $('emAllTitle').textContent = t.allTitle; $('emAllPraise').textContent = t.allPraise; $('emAgain').textContent = t.again;
        EMOS.forEach(function(e) {
            var f = document.createElement('figure'), im = document.createElement('img');
            if (photos[e]) im.src = photos[e];
            im.alt = t.alt(t.name[e]);
            f.innerHTML = window.msiFaceSvg ? window.msiFaceSvg(e) : '';
            f.appendChild(im);
            var c = document.createElement('figcaption'); c.textContent = t.name[e]; c.style.fontWeight = '700'; f.appendChild(c);
            g.appendChild(f);
        });
    }
    function showDone() {
        doneTimer = 0;
        if (doneShown || page.style.display === 'none' || window.msiMirrorPhotoCount() < 4) return;
        stop(); doneShown = true; renderDone();
        $('emMain').style.display = 'none'; $('emDone').style.display = 'block';
        say(X().allPraise);
    }
    function clearPhotos() {
        clearTimeout(doneTimer); doneTimer = 0;
        photos = {}; doneShown = false; lastProgressAt = Date.now();
        $('emDone').style.display = 'none'; $('emMain').style.display = ''; $('emGrid').innerHTML = '';
        if (window.msiClearActivityHint) window.msiClearActivityHint('emotion-mirror');
    }
    function choose(emo, speakIt) {
        target = emo; m = 0; holdStart = 0; armed = true; praiseUntil = 0; lastProgressAt = Date.now(); setMeter(0);
        if (window.msiClearActivityHint) window.msiClearActivityHint('emotion-mirror');
        var t = X(); paint();
        setMsg(t.hint[emo]);
        if (speakIt) { lastHint = Date.now(); say(t.intro(t.name[emo]) + ' ' + t.hint[emo]); }
    }

    function stopStream(s) { if (s && s.getTracks) s.getTracks().forEach(function(tr) { tr.stop(); }); }
    // Stops camera and loop. Bumping the token makes any pending getUserMedia / model load / detection give up.
    function stop() {
        run++; clearTimeout(timer); timer = 0;
        clearTimeout(doneTimer); doneTimer = 0;
        clearTimeout(pulseTimer); pulseTimer = 0;
        var s = stream; stream = null; stopStream(s);
        var v = $('emVideo'); if (v) { try { v.pause(); } catch (e) {} v.srcObject = null; }
        $('emBox').style.display = 'none'; $('emStart').style.display = '';
        m = 0; holdStart = 0; praiseUntil = 0; setMeter(0);
        if (window.msiClearActivityHint) window.msiClearActivityHint('emotion-mirror');
    }
    window.msiMirrorStop = stop;

    function loadApi() {
        if (apiPromise) return apiPromise;
        apiPromise = new Promise(function(res, rej) {
            if (window.faceapi) return res(window.faceapi);
            var s = document.createElement('script');
            s.src = 'vendor/face-api/face-api.js';
            s.onload = function() { window.faceapi ? res(window.faceapi) : rej(new Error('faceapi missing')); };
            s.onerror = function() { rej(new Error('faceapi script')); };
            document.head.appendChild(s);
        }).then(function(api) {
            return Promise.all([api.nets.tinyFaceDetector.loadFromUri('vendor/face-api/models'), api.nets.faceExpressionNet.loadFromUri('vendor/face-api/models')]).then(function() { return api; });
        });
        apiPromise.catch(function() { apiPromise = null; }); // allow a retry after an offline failure
        return apiPromise;
    }

    function friendly() { stop(); setMsg(X().fallback); }

    function start() {
        stop();
        var tok = run, t = X();
        $('emStart').style.display = 'none'; setMsg(t.loading);
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return friendly();
        var cam = navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } }).then(function(s) {
            if (tok !== run) { stopStream(s); throw 0; } // late stream: the child already left
            stream = s; return s;
        });
        Promise.all([cam, loadApi()]).then(function(r) {
            if (tok !== run) return;
            var api = r[1]; opts = new api.TinyFaceDetectorOptions({ inputSize: 224 });
            var v = $('emVideo'); v.srcObject = r[0];
            $('emBox').style.display = 'block';
            var p = v.play(); if (p && p.catch) p.catch(function() {});
            setMsg(X().noFace); lastHint = Date.now(); lastProgressAt = lastHint; m = 0; holdStart = 0; armed = true; praiseUntil = 0;
            tick(tok);
        }).catch(function(e) { if (e !== 0 && tok === run) friendly(); });
    }

    function tick(tok) {
        if (tok !== run) return;
        if ($('emVideo').readyState < 2) { timer = setTimeout(function() { tick(tok); }, 150); return; } // video not producing frames yet
        window.faceapi.detectSingleFace($('emVideo'), opts).withFaceExpressions().then(function(r) {
            if (tok !== run) return;
            handle(r);
            timer = setTimeout(function() { tick(tok); }, 150);
        }).catch(function() { if (tok === run) friendly(); });
    }

    function handle(r) {
        var now = Date.now(), t = X();
        var s = 0;
        if (r) {
            s = window.msiMirrorScore(r.expressions, target);
            // Normalize against the strongest detected emotion: a good imitation passes even when
            // face-api gives the right expression a low absolute probability (angry and fearful stay low).
            var mx = 0, k;
            for (k in r.expressions) if (r.expressions[k] > mx) mx = r.expressions[k];
            if (mx > 0) s = Math.min(1, s / Math.max(mx, 0.3));
        }
        m = m * 0.7 + s * 0.3;
        if (m < 0.2) armed = true; // one celebration per success: re-arm only after the face is dropped
        if (now < praiseUntil) return; // let the praise and full meter stay visible
        setMeter(m);
        if (!r) { holdStart = 0; setMsg(t.noFace); return; }
        if (m >= 0.35 && armed) {
            if (!holdStart) holdStart = now;
            if (now - holdStart >= 600) return celebrate();
        } else holdStart = 0;
        setMsg(t.hint[target]);
        if (now - lastHint >= 6000) { lastHint = now; say(t.hint[target]); }
    }

    function celebrate() {
        var t = X(), w = $('emMeterWrap');
        armed = false; holdStart = 0; lastHint = Date.now(); lastProgressAt = lastHint; praiseUntil = lastHint + 2500; window.msiMirrorCelebrations++; setMeter(1);
        if (window.msiClearActivityHint) window.msiClearActivityHint('emotion-mirror');
        var p = snap(); if (p) { photos[target] = p; paint(); if (window.msiMirrorPhotoCount() === 4) { clearTimeout(doneTimer); doneTimer = setTimeout(showDone, 2500); } }
        setMsg(t.praise(t.name[target])); say(t.praise(t.name[target]));
        w.classList.remove('em-pulse'); void w.offsetWidth; w.classList.add('em-pulse');
        clearTimeout(pulseTimer); pulseTimer = setTimeout(function() { w.classList.remove('em-pulse'); }, 900);
    }

    $('emStart').onclick = start;
    $('emBack').onclick = function() { stop(); clearPhotos(); renderSubModules(3); };
    $('emAgain').onclick = function() { clearPhotos(); paint(); };
    document.addEventListener('visibilitychange', function() { if (document.hidden) { stop(); paint(); } });

    var origShow = window.showPage;
    window.showPage = function(pageId) {
        var r = origShow.apply(this, arguments);
        if (pageId === 'emotionMirror') {
            page.style.display = 'block';
            lastProgressAt = Date.now();
            if (!shown) { shown = true; loadApi().catch(function() {}); } // first open: fetch face-api, never at app start
            paint(); window.scrollTo(0, 0);
        } else {
            page.style.display = 'none'; stop(); clearPhotos();
        }
        return r;
    };
    var origLang = window.updateLanguage;
    window.updateLanguage = function() { var r = origLang.apply(this, arguments); stop(); paint(); return r; };
    paint();
})();
