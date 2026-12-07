(function() {
    // Pure helpers (also used by tests).
    window.msiBreathRms = function(a) {
        var n = a ? a.length : 0, s = 0, i;
        for (i = 0; i < n; i++) s += a[i] * a[i];
        return n ? Math.sqrt(s / n) : 0;
    };
    // The balloon fills while blowing (4 s in total), never shrinks, and wraps to a new balloon when full.
    window.msiBalloonStep = function(state, blowing, dtMs) {
        var f = state.fill, c = state.count;
        if (blowing) { f += dtMs / 4000; if (f >= 1 - 1e-9) { f = 0; c++; } }
        return { fill: f, count: c };
    };
})();

// ===== Balloon Breath: a mode on the Deep Breathing page and in the Calm dialog. Blow into the mic (or press and hold) to inflate a balloon. =====
// Privacy: sound is analysed live in memory only. Nothing is recorded, stored or sent.
(function() {
    var anchor = document.getElementById('deepBreathingPage');
    var flower = document.getElementById('breathingFlower');
    if (!anchor || !flower) return;
    var TXT = {
        en: { toggle: '🎈 Use my breath', flowerBtn: '🌸 Back to the flower', start: 'Start microphone', stopBtn: 'Stop',
              intro: 'Blow on the mic, or hold the balloon.',
              inhale: 'Breathe in through your nose…', blow: 'Blow slowly…',
              fallback: 'The microphone is not ready, and that is OK! Press and hold the balloon to fill it.',
              praise: 'Well done! What a lovely balloon!', balloons: function(n) { return 'Balloons: ' + n; },
              label: 'Balloon. Press and hold to blow it up.',
              priv: 'Your sound is never recorded.' },
        my: { toggle: '🎈 Guna nafas saya', flowerBtn: '🌸 Kembali ke bunga', start: 'Mulakan mikrofon', stopBtn: 'Berhenti',
              intro: 'Tiup pada mikrofon, atau tahan belon.',
              inhale: 'Tarik nafas melalui hidung…', blow: 'Tiup perlahan-lahan…',
              fallback: 'Mikrofon belum sedia, tidak mengapa! Tekan dan tahan belon untuk mengisinya.',
              praise: 'Syabas! Belon yang cantik!', balloons: function(n) { return 'Belon: ' + n; },
              label: 'Belon. Tekan dan tahan untuk meniupnya.',
              priv: 'Bunyi anda tidak pernah dirakam.' },
        zh: { toggle: '🎈 用我的呼吸', flowerBtn: '🌸 回到花朵', start: '打开麦克风', stopBtn: '停止',
              intro: '对着麦克风吹气，或按住气球。',
              inhale: '用鼻子慢慢吸气…', blow: '慢慢吹气…',
              fallback: '麦克风还没准备好，没关系！按住气球就可以给它充气。',
              praise: '做得好！好漂亮的气球！', balloons: function(n) { return '气球：' + n; },
              label: '气球。按住可以给它充气。',
              priv: '你的声音不会被录下来。' }
    };
    function X() { return TXT[currentLang] || TXT.en; }
    function say(t) { lastSayAt = Date.now(); try { (window.msiAutoSpeak || speak)(t); } catch (e) {} }
    function $(id) { return document.getElementById(id); }
    function calm() {
        return !!((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) ||
            document.body.classList.contains('focus-mode') || document.documentElement.classList.contains('msi-soft'));
    }

    var st = document.createElement('style');
    st.textContent =
        '.bb-panel{text-align:center}' +
        '.bb-balloon{position:relative;width:96px;height:90px;margin:0 auto;display:flex;align-items:flex-end;justify-content:center;cursor:pointer;' +
            'user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;-webkit-tap-highlight-color:transparent;border-radius:24px;outline-offset:4px}' +
        '#deepBreathingPage.bb-on{padding-top:8px!important}' +
        '#deepBreathingPage.bb-on #backFromDeepBreathingBtn{margin-bottom:4px!important}' +
        '#deepBreathingPage.bb-on #deepBreathingTitle{font-size:19px!important;margin-bottom:2px!important}' +
        '.bb-balloon:focus-visible{outline:3px solid var(--nu-green,#2e7d32)}' +
        '.bb-inner{width:100%;height:100%;transform-origin:50% 100%;transform:scale(.35);transition:transform .06s linear;pointer-events:none}' +
        '.bb-inner svg,.bb-ghost svg{width:100%;height:100%;display:block}' +
        '.bb-ghost{position:absolute;left:0;bottom:0;width:100%;height:100%;pointer-events:none;animation:bbFloat 1.4s ease-in forwards}' +
        '.bb-ghost.bb-fade{animation:bbFade 1s ease-out forwards}' +
        '@keyframes bbFloat{0%{transform:translateY(0);opacity:1}100%{transform:translateY(-160px);opacity:0}}' +
        '@keyframes bbFade{0%{opacity:1}100%{opacity:0}}' +
        '@media (prefers-reduced-motion:reduce){.bb-inner{transition:none}.bb-ghost{animation:bbFade 1s ease-out forwards}}';
    document.head.appendChild(st);

    var BALLOON_SVG = '<svg viewBox="0 0 100 120" aria-hidden="true" focusable="false"><path d="M50 4C25 4 12 24 12 44c0 24 22 42 38 50 16-8 38-26 38-50C88 24 75 4 50 4z" fill="#EF5350"/>' +
        '<ellipse cx="34" cy="30" rx="8" ry="13" fill="#fff" opacity=".35" transform="rotate(25 34 30)"/><path d="M44 94h12l-6 8z" fill="#C62828"/>' +
        '<path d="M50 102c-6 6 6 10 0 18" fill="none" stroke="#6D4C41" stroke-width="2" stroke-linecap="round"/></svg>';

    // One engine, many hosts: W is the widget (page or Calm dialog) that currently owns the mic and the loop.
    var W = null;
    var state = { fill: 0, count: 0 }, holding = false, micOn = false, blowing = false;
    var lastSayAt = 0, lastBlowAt = 0, run = 0, calibrated = false, quietUntil = 0, stream = null, ctx = null, analyser = null, buf = null, timer = 0, last = 0, t0 = 0, floorSum = 0, floorN = 0, floor = 0, lastSpeak = 0, lastPrompt = '';
    window.msiBalloonSpeechWindowMs = 8000; // the speaking flag is only trusted this long after our own voice line (a Chrome bug can leave it stuck)
    window.msiBalloonState = function() { return { fill: state.fill, count: state.count, mic: micOn, holding: holding, active: !!W }; };
    window.msiBalloonLastBlowAt = function() { return W ? lastBlowAt : 0; };
    window.msiBalloonHostId = function() { return W && W.panel ? W.panel.id : ''; };

    // Builds the balloon UI for one host. p is the id prefix ('bb' on the page, 'cbb' in the Calm dialog).
    function build(p) {
        var panel = document.createElement('div');
        panel.className = 'bb-panel'; panel.id = p + 'Panel';
        panel.innerHTML =
            '<p id="' + p + 'Intro" style="font-size:13.5px;line-height:1.25;margin:0 0 2px;"></p>' +
            '<div id="' + p + 'Balloon" class="bb-balloon" role="button" tabindex="0"><div class="bb-inner">' + BALLOON_SVG + '</div></div>' +
            '<p id="' + p + 'Count" style="font-weight:800;font-size:14px;margin:1px 0;"></p>' +
            '<p id="' + p + 'Msg" role="status" aria-live="polite" style="font-size:14px;font-weight:700;line-height:1.25;margin:1px 0;min-height:1.25em;color:#276a2b;"></p>' +
            '<button id="' + p + 'Start" type="button" style="min-height:44px;padding:8px 22px;border:none;border-radius:26px;background:linear-gradient(145deg,#7E57C2,#5E35B1);color:#fff;font:inherit;font-size:15.5px;font-weight:600;cursor:pointer;margin:2px 0;"></button>' +
            '<p id="' + p + 'Priv" style="font-size:12px;margin:0 0 4px;color:#3f6723;"></p>';
        var q = function(n) { return panel.querySelector('#' + p + n); };
        var w = { panel: panel, intro: q('Intro'), balloon: q('Balloon'), inner: panel.querySelector('.bb-inner'), count: q('Count'), msg: q('Msg'), start: q('Start'), priv: q('Priv'), onLeave: null };
        var b = w.balloon;
        // Press and hold (mouse, touch, pen) = breathing out. Works with or without the mic.
        b.addEventListener('pointerdown', function(e) {
            e.preventDefault();
            try { b.setPointerCapture(e.pointerId); } catch (x) {}
            hold(true);
        });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach(function(n) { b.addEventListener(n, function() { hold(false); }); });
        b.addEventListener('contextmenu', function(e) { e.preventDefault(); });
        b.addEventListener('selectstart', function(e) { e.preventDefault(); });
        b.addEventListener('dragstart', function(e) { e.preventDefault(); });
        b.addEventListener('keydown', function(e) {
            if (e.key === ' ' || e.key === 'Enter' || e.key === 'Spacebar') { e.preventDefault(); if (!e.repeat) hold(true); }
        });
        b.addEventListener('keyup', function(e) { if (e.key === ' ' || e.key === 'Enter' || e.key === 'Spacebar') hold(false); });
        b.addEventListener('blur', function() { hold(false); });
        w.start.onclick = function() { if (W !== w) return; if (micOn) { stopMic(); setMsg(''); paint(); } else startMic(); };
        return w;
    }

    var toggle = document.createElement('button');
    toggle.id = 'bbToggle'; toggle.type = 'button';
    toggle.style.cssText = 'display:block;margin:0 auto 6px;min-height:44px;padding:8px 20px;border:2px solid var(--nu-green,#2e7d32);border-radius:26px;background:#fff;color:#276a2b;font:inherit;font-size:15.5px;font-weight:700;cursor:pointer;';
    var flowerWrap = flower.parentNode;
    flowerWrap.parentNode.insertBefore(toggle, flowerWrap);
    var pageW = build('bb');
    pageW.panel.style.display = 'none';
    flowerWrap.parentNode.insertBefore(pageW.panel, flowerWrap);

    function setMsg(t) { if (W) W.msg.textContent = t; }
    function paint() {
        var t = X(), onPage = W === pageW;
        toggle.textContent = onPage ? t.flowerBtn : t.toggle;
        toggle.setAttribute('aria-pressed', onPage ? 'true' : 'false');
        if (!W) return;
        W.intro.textContent = t.intro; W.priv.textContent = t.priv;
        W.count.textContent = t.balloons(state.count);
        W.balloon.setAttribute('aria-label', t.label);
        W.start.textContent = micOn ? t.stopBtn : t.start;
        render();
    }
    function render() { if (W) W.inner.style.transform = 'scale(' + (0.35 + 0.65 * state.fill).toFixed(3) + ')'; }

    function stopStream(s) { if (s && s.getTracks) s.getTracks().forEach(function(tr) { tr.stop(); }); }
    // Stops mic and loop. Bumping the token makes a pending getUserMedia give up (and stop its late stream).
    function stopMic() {
        run++; clearTimeout(timer); timer = 0;
        var s = stream, c = ctx; stream = null; ctx = null; analyser = null; buf = null;
        stopStream(s);
        if (c && c.close) { try { var p = c.close(); if (p && p.catch) p.catch(function() {}); } catch (e) {} }
        micOn = false; blowing = false;
        if (holding && W) loop(); // a hold in progress keeps working without the mic
        if (W) W.start.textContent = X().start;
    }
    function stopAll() { holding = false; stopMic(); }
    window.msiBalloonStop = stopAll;

    // Gives the engine to w. Whoever had it is stopped and told to restore its host.
    function mount(w) {
        if (W === w) return;
        var o = W; stopAll(); W = w;
        lastBlowAt = Date.now();
        if (o && o.onLeave) o.onLeave();
    }
    function unmount() { stopAll(); W = null; lastBlowAt = 0; if (window.msiClearActivityHint) window.msiClearActivityHint('balloon'); }

    // The Deep Breathing page: swap the flower for the balloon.
    function pageUI(v) {
        anchor.classList.toggle('bb-on', !!v);
        flowerWrap.style.display = v ? 'none' : '';
        var cue = $('breathCue'); if (cue) cue.style.display = v ? 'none' : '';
        $('startStopBtn').style.display = v ? 'none' : '';
        $('deepBreathingSubtitle').style.display = v ? 'none' : ''; // it talks about the flower
        pageW.panel.style.display = v ? '' : 'none';
    }
    pageW.onLeave = function() { pageUI(false); paint(); };
    function setMode(v) {
        if (v === (W === pageW)) return;
        if (v) {
            mount(pageW);
            if (window.breathingActive) window.breathingActive = false;
            if (window.stopBreathingCycle) stopBreathingCycle();
            pageUI(true);
            setMsg(''); paint();
            if (window.msiGuideScan) window.msiGuideScan();
        } else { unmount(); pageUI(false); setMsg(''); paint(); }
    }
    function resetBalloon() { state = { fill: 0, count: 0 }; lastSpeak = 0; lastPrompt = ''; }

    // Mounts the balloon into any host (e.g. the Calm dialog). opts.keep keeps the count (a repaint of the same dialog).
    window.msiBalloonMount = function(hostEl, opts) {
        var w = build('cbb');
        hostEl.appendChild(w.panel);
        mount(w);
        if (!(opts && opts.keep)) resetBalloon();
        setMsg(''); paint();
        if (window.msiGuideScan) window.msiGuideScan();
        return { stop: function() {
            if (W === w) unmount();
            if (w.panel.parentNode) w.panel.parentNode.removeChild(w.panel);
        } };
    };

    function friendly() { stopMic(); setMsg(X().fallback); paint(); }

    function startMic() {
        stopMic();
        var tok = run, t = X();
        setMsg(t.inhale);
        lastPrompt = t.inhale; // set here so the spoken prompt never plays during calibration
        var md = navigator.mediaDevices, AC = window.AudioContext || window.webkitAudioContext;
        if (!md || !md.getUserMedia || !AC) return friendly();
        // iOS/Safari: the context must be created and resumed inside the tap, before the permission prompt.
        try { ctx = new AC(); if (ctx.resume) { var rp = ctx.resume(); if (rp && rp.catch) rp.catch(function() {}); } } catch (e) { return friendly(); }
        var c = ctx;
        md.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function(s) {
            if (tok !== run) { stopStream(s); throw 0; } // late stream: the child already left
            stream = s;
            // a revoked permission or a phone call ends the track: fall back to press-and-hold
            s.getTracks().forEach(function(tr) { if (tr.addEventListener) tr.addEventListener('ended', function() { if (tok === run) friendly(); }); });
            var src = c.createMediaStreamSource(s);
            analyser = c.createAnalyser(); analyser.fftSize = 1024;
            src.connect(analyser);
            if (c.state !== 'running' && c.resume) { try { var rp2 = c.resume(); if (rp2 && rp2.catch) rp2.catch(function() {}); } catch (e) {} }
            buf = new Float32Array(analyser.fftSize);
            micOn = true; calibrated = false; quietUntil = 0; t0 = Date.now(); lastBlowAt = t0; floorSum = 0; floorN = 0; floor = 0; blowing = false;
            if (W) W.start.textContent = X().stopBtn;
            loop();
        }).catch(function(e) { if (e !== 0 && tok === run) friendly(); });
    }

    function loop() {
        if (timer) return;
        last = Date.now();
        (function tick() {
            timer = 0;
            if (!W || (!micOn && !holding)) return;
            var now = Date.now(), dt = Math.min(200, now - last); last = now;
            if (micOn && analyser) {
                analyser.getFloatTimeDomainData(buf);
                var r = window.msiBreathRms(buf);
                if (appSpeaking() && now - lastSayAt < window.msiBalloonSpeechWindowMs) quietUntil = now + 600; // our own voice leaks into the mic (echo cancellation is off)
                if (now < quietUntil) { // ignore the mic; calibration only counts quiet time
                    blowing = false; t0 += dt;
                    if (!holding) { timer = setTimeout(tick, 50); return; } // freeze: no step, no prompt change
                }
                else if (now - t0 < 1000) { floorSum += r; floorN++; floor = floorSum / floorN; blowing = false; } // first second: measure the room
                else {
                    if (!calibrated) { calibrated = true; if (!ctx || ctx.state !== 'running') return friendly(); } // e.g. Safari left it suspended
                    blowing = r > Math.min(Math.max(3 * floor, 0.02), 0.1);
                }
            }
            var before = state.count;
            state = window.msiBalloonStep(state, blowing || holding, dt);
            render();
            var active = blowing || holding;
            if (active) { lastBlowAt = now; if (window.msiClearActivityHint) window.msiClearActivityHint('balloon'); }
            if (state.count > before) celebrate();
            else if (active) prompt(X().blow); else if (micOn) prompt(X().inhale);
            timer = setTimeout(tick, 50);
        })();
    }
    function appSpeaking() {
        return !!(('speechSynthesis' in window && (speechSynthesis.speaking || speechSynthesis.pending)) || (window.msiVoicePlaying && msiVoicePlaying()));
    }
    function prompt(txt) {
        var now = Date.now();
        if (micOn && !calibrated) return; // quiet while measuring the room
        if (txt !== lastPrompt) { setMsg(txt); }
        if (txt !== lastPrompt && now - lastSpeak >= 6000) { lastSpeak = now; say(txt); }
        lastPrompt = txt;
    }
    function celebrate() {
        var t = X(), g = document.createElement('div');
        g.className = 'bb-ghost' + (calm() ? ' bb-fade' : ''); g.innerHTML = BALLOON_SVG;
        W.balloon.appendChild(g); setTimeout(function() { if (g.parentNode) g.parentNode.removeChild(g); }, 1500);
        lastSpeak = Date.now(); lastBlowAt = lastSpeak; lastPrompt = t.praise; setMsg(t.praise); say(t.praise);
        W.count.textContent = t.balloons(state.count);
    }

    function hold(v) { holding = v; if (v && W) { lastBlowAt = Date.now(); if (window.msiClearActivityHint) window.msiClearActivityHint('balloon'); loop(); } }

    toggle.onclick = function() { setMode(W !== pageW); };
    $('backFromDeepBreathingBtn').addEventListener('click', function() { stopAll(); });
    document.addEventListener('visibilitychange', function() { if (document.hidden) { stopAll(); paint(); } });
    // The Calm dialog covers the page: stop the page balloon's mic when it opens.
    window.addEventListener('msi:calmopen', function() { if (W === pageW) { stopAll(); paint(); } });

    var origShow = window.showPage;
    window.showPage = function(pageId) {
        var r = origShow.apply(this, arguments);
        stopAll();
        if (!W || W === pageW) { setMode(false); resetBalloon(); paint(); }
        return r;
    };
    var origLang = window.updateLanguage;
    window.updateLanguage = function() { var r = origLang.apply(this, arguments); stopAll(); setMsg(''); paint(); return r; };
    paint();
})();
