(function() {
    var G = '#B0BEC5';
    var P = {
        brows: { neutral: 'M17 22 L27 22 M37 22 L47 22', down: 'M16 18 L28 25 M48 18 L36 25', innerUp: 'M16 24 L28 18 M48 24 L36 18', up: 'M16 20 Q22 13 28 17 M48 20 Q42 13 36 17' },
        eyes: {
            neutral: function(c) { return '<circle cx="23" cy="31" r="2.6" fill="' + c + '"/><circle cx="41" cy="31" r="2.6" fill="' + c + '"/>'; },
            narrow: function(c) { return '<path d="M18 32 Q23 26 28 32 M36 32 Q41 26 46 32" stroke="' + c + '" stroke-width="3" fill="none" stroke-linecap="round"/>'; },
            wide: function(c) { return '<circle cx="23" cy="31" r="6" fill="white" stroke="' + c + '" stroke-width="2.5"/><circle cx="41" cy="31" r="6" fill="white" stroke="' + c + '" stroke-width="2.5"/><circle cx="23" cy="31" r="2" fill="' + c + '"/><circle cx="41" cy="31" r="2" fill="' + c + '"/>'; },
            droopy: function(c) { return '<path d="M18 30 Q23 34 28 30 M36 30 Q41 34 46 30" stroke="' + c + '" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M24 35 Q21.5 40 24 41.5 Q26.5 40 24 35 Z" fill="' + (c === G ? G : '#095fa5') + '"/>'; }
        },
        mouth: {
            neutral: function(c) { return '<path d="M24 47 L40 47" stroke="' + c + '" stroke-width="3" stroke-linecap="round"/>'; },
            up: function(c) { return '<path d="M21 43 Q32 54 43 43" stroke="' + c + '" stroke-width="3.2" fill="none" stroke-linecap="round"/>'; },
            down: function(c) { return '<path d="M22 50 Q32 41 42 50" stroke="' + c + '" stroke-width="3.2" fill="none" stroke-linecap="round"/>'; },
            teeth: function(c) { return '<rect x="21" y="42" width="22" height="9" rx="3" fill="white" stroke="' + c + '" stroke-width="2.5"/><path d="M21 46.5 L43 46.5 M26.5 42 L26.5 51 M32 42 L32 51 M37.5 42 L37.5 51" stroke="' + c + '" stroke-width="1.5"/>'; },
            open: function(c) { return '<ellipse cx="32" cy="47" rx="11" ry="5" fill="' + (c === G ? '#ECEFF1' : '#5D4037') + '" stroke="' + c + '" stroke-width="2.5"/>'; },
            drop: function(c) { return '<ellipse cx="32" cy="49" rx="5.5" ry="8" fill="' + (c === G ? '#ECEFF1' : '#5D4037') + '" stroke="' + c + '" stroke-width="2.5"/>'; }
        },
        extra: {
            quiver: function(c) { return '<path d="M25 56 q2.3 -2.5 4.6 0 t4.6 0 t4.6 0" stroke="' + c + '" stroke-width="2.5" fill="none" stroke-linecap="round"/>'; },
            jaw: function(c) { return '<path d="M17 50 Q32 64 47 50" stroke="' + c + '" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M50 56 L58 58 M55 54 L58 58 L54 61" stroke="' + c + '" stroke-width="2.5" fill="none" stroke-linecap="round"/>'; },
            dropArrow: function(c) { return '<path d="M54 44 L54 58 M50 54 L54 58 L58 54" stroke="' + c + '" stroke-width="2.5" fill="none" stroke-linecap="round"/>'; }
        }
    };
    // full grey face for each emotion, and which part each line highlights
    var FACE = {
        Happy: { brows: 'neutral', eyes: 'narrow', mouth: 'up', color: '#b12a00', lines: [['mouth', 'up'], ['eyes', 'narrow']] },
        Sad: { brows: 'innerUp', eyes: 'droopy', mouth: 'down', color: '#5C6BC0', lines: [['mouth', 'down'], ['brows', 'innerUp'], ['eyes', 'droopy'], ['extra', 'quiver']] },
        Angry: { brows: 'down', eyes: 'wide', mouth: 'teeth', color: '#c62828', lines: [['brows', 'down'], ['eyes', 'wide'], ['mouth', 'teeth'], ['extra', 'jaw']] },
        Scared: { brows: 'up', eyes: 'wide', mouth: 'open', color: '#7E57C2', lines: [['brows', 'up'], ['eyes', 'wide'], ['mouth', 'open'], ['mouth', 'drop', 'dropArrow']] }
    };
    function svg(face, line) {
        var hi = face.color, part = line[0], v = line[1];
        var browC = part === 'brows' ? hi : G, eyeC = part === 'eyes' ? hi : G, mouthC = part === 'mouth' ? hi : G;
        var brows = P.brows[part === 'brows' ? v : face.brows], eyes = P.eyes[part === 'eyes' ? v : face.eyes], mouth = P.mouth[part === 'mouth' ? v : face.mouth];
        var out = '<svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true">' +
            '<circle cx="32" cy="34" r="26" fill="#FFE8CC" stroke="#E8B88A" stroke-width="2"/>' +
            '<path d="' + brows + '" stroke="' + browC + '" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
            eyes(eyeC) + mouth(mouthC);
        if (part === 'extra') out += P.extra[v](hi);
        if (line[2]) out += P.extra[line[2]](hi);
        return out + '</svg>';
    }
    window.msiFaceSvg = function(emo) { return svg(FACE[emo], FACE[emo].lines[0]); };
    Object.keys(FACE).forEach(function(emo) {
        FACE[emo].lines.forEach(function(line, i) {
            var span = document.getElementById('emotion' + emo + 'Text' + (i + 1));
            if (!span || span.previousElementSibling && span.previousElementSibling.classList.contains('face-ico')) return;
            var ico = document.createElement('button');
            ico.type = 'button'; ico.className = 'face-ico'; ico.setAttribute('aria-hidden', 'true'); ico.tabIndex = -1;
            ico.innerHTML = svg(FACE[emo], line);
            ico.onclick = function() { speakEmotionText(span.id); };
            span.parentNode.insertBefore(ico, span);
            span.style.flex = '1';
        });
    });
})();

// ===== Emotion matching: progress counter, auto-check when all found, clear Next =====
(function() {
    var PAGES = {
        emotionMatch: ['emotionMatchGrid', 'toggleEmotionSelection', 'checkEmotionMatch', 'nextEmotionMatchPageBtn', 'emotionMatchSubtitle'],
        emotionSadMatch: ['emotionSadMatchGrid', 'toggleEmotionSadSelection', 'checkEmotionSadMatch', 'nextEmotionSadMatchBtn', 'emotionSadMatchSubtitle'],
        emotionAngryMatch: ['emotionAngryMatchGrid', 'toggleEmotionAngrySelection', 'checkEmotionAngryMatch', 'nextEmotionAngryMatchBtn', 'emotionAngryMatchSubtitle'],
        emotionScaredMatch: ['emotionScaredMatchGrid', 'toggleEmotionScaredSelection', 'checkEmotionScaredMatch', 'nextEmotionScaredMatchBtn', 'emotionScaredMatchSubtitle']
    };
    var T = { en: ['Found {n} of {t}', 'You found them all! Tap Next.', 'You found them all!'], my: ['Dijumpai {n} daripada {t}', 'Anda jumpa semuanya! Tekan Seterusnya.', 'Anda jumpa semuanya!'], zh: ['已找到 {n} / {t}', '全部找到了！点击下一页。', '全部找到了！'] };
    function x() { return T[currentLang] || T.en; }
    Object.keys(PAGES).forEach(function(k) {
        var c = PAGES[k], orig = window[c[1]];
        if (typeof orig !== 'function') return;
        var m = /correctAnswers\s*=\s*\[([^\]]*)\]/.exec(orig.toString());
        var correct = m ? m[1].split(',').map(function(v) { return v.trim().replace(/^['"]|['"]$/g, ''); }) : [];
        var counter = document.createElement('div'); counter.className = 'match-count'; counter.id = k + 'Count';
        var sub = document.getElementById(c[4]);
        (document.getElementById('speakQuestion_' + k) || sub).insertAdjacentElement('afterend', counter);
        var check = document.getElementById(c[2] + 'Btn'); if (check) check.style.display = 'none'; // checked automatically now
        var nb = document.getElementById(c[3]); if (nb) nb.style.display = 'none'; // Next lives in the popup
        var done = false;
        var LIST = { emotionMatch: 'selectedEmotionImages', emotionSadMatch: 'selectedEmotionSadImages', emotionAngryMatch: 'selectedEmotionAngryImages', emotionScaredMatch: 'selectedEmotionScaredImages' }[k];
        function found() { return (window[LIST] || []).filter(function(i) { return correct.indexOf(i) !== -1; }).length; }
        function paint() {
            var n = found(), next = document.getElementById(c[3]);
            counter.textContent = n >= correct.length && correct.length ? '🎉 ' + x()[1] : '🔍 ' + x()[0].replace('{n}', n).replace('{t}', correct.length);
            counter.classList.toggle('all', n >= correct.length && correct.length > 0);
            
        }
        window[c[1]] = function() {
            var r = orig.apply(this, arguments);
            if (!done && correct.length && found() >= correct.length) {
                done = true;
                setTimeout(function settle() {
                    // an extra tap in the wait: an un-picked right face reopens the round; a wrong face clears itself, so check again shortly
                    if (found() < correct.length) { done = false; paint(); return; }
                    if ((window[LIST] || []).length !== correct.length) { setTimeout(settle, 300); return; }
                    window[c[2]](); // records the result and plays the correct chime/badge
                    if (window.msiEmotionMatchDone) msiEmotionMatchDone(k);
                    paint();
                    var next = document.getElementById(c[3]);
                    if (next) msiChoicePopup.open({ tone: 'ok', title: msiPopText('well'), say: x()[2],
                        choices: [{ id: c[3] + 'Pop', label: msiPopText('next') + ' ›', primary: true, onPick: function() { next.click(); } }] });
                }, 900);
            }
            paint();
            return r;
        };
        var origShow = window.showPage;
        window.showPage = function(pageId) {
            var r = origShow.apply(this, arguments);
            if (pageId === k) { done = false; setTimeout(paint, 50); }
            return r;
        };
        var origLang = window.updateLanguage;
        window.updateLanguage = function() { var r = origLang.apply(this, arguments); paint(); return r; };
    });
})();

// ===== Family photos: parents can replace everyday pictures with their own (stored on this device only) =====
