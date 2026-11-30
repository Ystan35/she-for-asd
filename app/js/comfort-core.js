// ===== Autism-friendly core: comfort settings, Calm button, activity plan, feelings check-in, help levels =====
(function() {
    var KEY = 'msiUx';
    var S = { en: {
        calm: '🌿 Calm', calmT: 'Take a break', calmD: 'Nothing is lost. Breathe with the circle.', inh: 'Breathe in', exh: 'Breathe out', ready: "I'm ready", quiet: 'Softer screen', loud: 'Normal colours',
        plan: 'Activity {n} of {t} · then a break', lesson: 'Page {n} of {t} in this lesson', lessonShort: 'Page {n} of {t}', extra: 'Extra activity', brT: 'Great work!', brD: 'You did {n} activities. Time for a break.', brCalm: 'Calm break', brMore: 'One more activity', brMore3: 'Three more activities', brDone: "I'm finished",
        moodT: 'How do I feel right now?', moodSkip: 'Skip', moodBig: 'That is a big feeling. Do you want a calm break first?', moodGo: 'Keep going', endT: 'How do I feel now?',
        faces: ['Very good', 'Good', 'Okay', 'Worried', 'Upset'], confirm: '✓ This one?',
        cT: 'Comfort and routine', cD: 'Settings that make the app predictable and calm. Changes apply at once.', cPlan: 'Activities before a break', off: 'Off', cMood: 'Ask how I feel when I start', cConf: 'Ask me to confirm my answer', cSoft: 'Softer colours', cBig: 'Larger text and pictures',
        cHint: 'Show hints after mistakes (the right picture gets an outline)', cLevel: 'Help level', cLevelD: 'Adjusts by itself: 1 = most help, 3 = none.', cReset: 'Start with most help', cFelt: 'How I felt (latest)', cAuto: 'Read new pages aloud by themselves' },
    my: {
        calm: '🌿 Tenang', calmT: 'Berehat sebentar', calmD: 'Tiada apa yang hilang. Bernafas bersama bulatan.', inh: 'Tarik nafas', exh: 'Hembus nafas', ready: 'Saya sudah bersedia', quiet: 'Skrin lebih lembut', loud: 'Warna biasa',
        plan: 'Aktiviti {n} daripada {t} · kemudian rehat', lesson: 'Halaman {n} daripada {t} dalam pelajaran ini', lessonShort: 'Halaman {n} daripada {t}', extra: 'Aktiviti tambahan', brT: 'Bagus!', brD: 'Anda telah buat {n} aktiviti. Masa untuk berehat.', brCalm: 'Rehat tenang', brMore: 'Satu lagi aktiviti', brMore3: 'Tiga aktiviti lagi', brDone: 'Saya sudah selesai',
        moodT: 'Bagaimana perasaan saya sekarang?', moodSkip: 'Langkau', moodBig: 'Perasaan itu kuat. Mahu rehat tenang dahulu?', moodGo: 'Teruskan', endT: 'Bagaimana perasaan saya sekarang?',
        faces: ['Sangat baik', 'Baik', 'Biasa', 'Risau', 'Kecewa'], confirm: '✓ Yang ini?',
        cT: 'Keselesaan dan rutin', cD: 'Tetapan yang menjadikan aplikasi tenang dan boleh dijangka. Perubahan berlaku serta-merta.', cPlan: 'Aktiviti sebelum rehat', off: 'Mati', cMood: 'Tanya perasaan saya semasa bermula', cConf: 'Minta saya sahkan jawapan', cSoft: 'Warna lebih lembut', cBig: 'Teks dan gambar lebih besar',
        cHint: 'Tunjuk petunjuk selepas kesilapan (gambar yang betul diberi garis)', cLevel: 'Tahap bantuan', cLevelD: 'Melaras sendiri: 1 = paling banyak bantuan, 3 = tiada.', cReset: 'Mula dengan bantuan paling banyak', cFelt: 'Perasaan saya (terkini)', cAuto: 'Baca halaman baharu dengan kuat secara automatik' },
    zh: {
        calm: '🌿 平静', calmT: '休息一下', calmD: '什么都不会丢失。跟着圆圈一起呼吸。', inh: '吸气', exh: '呼气', ready: '我准备好了', quiet: '柔和画面', loud: '正常颜色',
        plan: '第 {n} 个活动，共 {t} 个 · 然后休息', lesson: '本课第 {n} 页，共 {t} 页', lessonShort: '第 {n} / {t} 页', extra: '额外活动', brT: '做得好！', brD: '你完成了 {n} 个活动。该休息了。', brCalm: '平静休息', brMore: '再做一个', brMore3: '再做三个', brDone: '我完成了',
        moodT: '我现在感觉怎么样？', moodSkip: '跳过', moodBig: '这是很强烈的感觉。要先平静地休息一下吗？', moodGo: '继续', endT: '我现在感觉怎么样？',
        faces: ['很好', '好', '一般', '担心', '难过'], confirm: '✓ 是这个吗？',
        cT: '舒适与日常安排', cD: '让应用更可预测、更平静的设置。更改立即生效。', cPlan: '休息前的活动数', off: '关闭', cMood: '开始时询问我的感受', cConf: '让我确认答案', cSoft: '柔和颜色', cBig: '更大的文字和图片',
        cHint: '答错后显示提示（正确的图片会加边框）', cLevel: '帮助级别', cLevelD: '会自动调整：1 = 帮助最多，3 = 无帮助。', cReset: '从最多帮助开始', cFelt: '我的感受（最近）', cAuto: '进入新页面时自动朗读' } };
    function L() { return S[window.currentLang] || S.en; }
    var FACES = ['😀', '🙂', '😐', '😟', '😣'];
    function cleanUx(v) {
        var d = { hints: false, plan: 3, mood: false, confirm: false, soft: false, big: false, autoRead: true, level: 3, streak: 0, moods: [] };
        if (!v || typeof v !== 'object' || Array.isArray(v)) return d;
        d.hints = v.hints === true;
        var p = (typeof v.plan === 'number' || (typeof v.plan === 'string' && /^\d+$/.test(v.plan.trim()))) ? parseInt(v.plan, 10) : NaN;
        d.plan = Number.isFinite(p) ? Math.min(20, Math.max(0, p)) : 3;
        d.mood = v.mood === true;
        d.confirm = v.confirm === true;
        d.soft = v.soft === true;
        d.big = v.big === true;
        d.autoRead = v.autoRead !== false;
        var lv = (typeof v.level === 'number' || (typeof v.level === 'string' && /^\d+$/.test(v.level.trim()))) ? parseInt(v.level, 10) : NaN;
        d.level = Number.isFinite(lv) ? Math.min(3, Math.max(1, lv)) : 3;
        var st = (typeof v.streak === 'number' || (typeof v.streak === 'string' && /^\d+$/.test(v.streak.trim()))) ? parseInt(v.streak, 10) : NaN;
        d.streak = Number.isFinite(st) ? Math.max(0, st) : 0;
        if (Array.isArray(v.moods)) {
            d.moods = v.moods.filter(function(m) {
                var mv = m && typeof m === 'object' && !Array.isArray(m) ? parseInt(m.v, 10) : NaN;
                return Number.isFinite(mv) && mv >= 1 && mv <= 5;
            }).slice(-60).map(function(m) {
                var mv = parseInt(m.v, 10);
                var mt = Number(m.t);
                return { v: mv, w: (m.w === 'start' || m.w === 'end') ? m.w : 'start', t: Number.isFinite(mt) && mt > 0 ? mt : Date.now() };
            });
        }
        return d;
    }
    function escHtml(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function(ch) {
            return ch === '&' ? '&amp;' : ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch === '"' ? '&quot;' : '&#39;';
        });
    }
    function get() {
        try { return cleanUx(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { return cleanUx(null); }
    }
    window.msiAutoRead = function() { return get().autoRead !== false; };
    function put(u) { try { localStorage.setItem(KEY, JSON.stringify(cleanUx(u))); } catch (e) {} }
    var ssMem = {};
    function ss(k, v) {
        if (v === undefined) {
            try { var r = sessionStorage.getItem(k); if (r !== null) return r; } catch (e) {}
            return Object.prototype.hasOwnProperty.call(ssMem, k) ? ssMem[k] : null;
        }
        ssMem[k] = String(v);
        try { sessionStorage.setItem(k, v); } catch (e) {}
        return null;
    }
    function el(tag, attrs, html) { var e = document.createElement(tag); for (var k in (attrs || {})) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; }
    function calmMotion() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }
    function fmt(s, o) { return s.replace(/\{(\w+)\}/g, function(m, k) { return o[k]; }); }

    // ---------- comfort: softer colours, larger text ----------
    function applyComfort() { var u = get(); document.documentElement.classList.toggle('msi-soft', !!u.soft); document.documentElement.classList.toggle('msi-large', !!u.big); }
    applyComfort();

    // ---------- which page is a lesson page ----------
    function lessonPage() {
        var els = document.querySelectorAll('main > div[id], body > div[id]');
        for (var i = 0; i < els.length; i++) {
            var e = els[i]; if (!e.getClientRects().length) continue;
            if (!/Page\d*$/.test(e.id) || /^(subModule|parent|progress|setup|contents)/i.test(e.id)) continue;
            return e.id;
        }
        return null;
    }

    // ---------- dialogs we build ourselves ----------
    var openers = typeof WeakMap === 'function' ? new WeakMap() : null, lastOpener = null;
    function openDlg(d) {
        var op = document.activeElement;
        if (openers) openers.set(d, op); else lastOpener = op;
        d.style.display = 'flex'; d.setAttribute('data-msi-open', '1');
        try { speechSynthesis.cancel(); } catch (e) {}
        var f = d.querySelector('button'); if (f) setTimeout(function() { f.focus(); }, 30);
    }
    function closeDlg(d) {
        d.style.display = 'none'; d.removeAttribute('data-msi-open');
        var op = openers ? openers.get(d) : lastOpener;
        if (openers) openers.delete(d);
        if (op && op.isConnected && op.getClientRects().length > 0) { try { op.focus(); } catch (e) {} }
    }
    function shell(id, label) { var d = el('div', { id: id, role: 'dialog', 'aria-modal': 'true', 'aria-label': label, class: 'ux-dlg' }); d.style.display = 'none'; document.body.appendChild(d); return d; }

    // ---------- Calm button and overlay ----------
    var calmBtn = el('button', { id: 'calmBtn', type: 'button' }); calmBtn.style.display = 'none'; document.body.appendChild(calmBtn);
    var calm = shell('calmNow', 'Calm'), tick = null, anim = null;
    function paintCalm() {
        var t = L(), soft = get().soft;
        calm.setAttribute('aria-label', t.calmT);
        calm.innerHTML = '<div class="ux-card"><h2>' + t.calmT + '</h2><p>' + t.calmD + '</p><div id="calmRing" aria-hidden="true"></div><div id="calmCue" role="status"></div>' +
            '<div class="ux-row"><button type="button" id="calmReady" class="ux-primary">' + t.ready + '</button><button type="button" id="calmSoft">' + (soft ? t.loud : t.quiet) + '</button></div></div>';
        document.getElementById('calmReady').onclick = closeCalm;
        document.getElementById('calmSoft').onclick = function() { var u = get(); u.soft = !u.soft; put(u); applyComfort(); paintCalm(); startRing(); var f = document.getElementById('calmSoft'); if (f) f.focus(); };
    }
    function startRing() {
        var ring = document.getElementById('calmRing'), cue = document.getElementById('calmCue'); if (!ring) return;
        clearInterval(tick); if (anim) { try { anim.cancel(); } catch (e) {} }
        var t0 = Date.now();
        function say() { var s = ((Date.now() - t0) / 1000) % 10; cue.textContent = s < 4 ? L().inh : L().exh; }
        say(); tick = setInterval(say, 500);
        if (!calmMotion()) anim = ring.animate([{ transform: 'scale(0.7)' }, { transform: 'scale(1.2)', offset: 0.4 }, { transform: 'scale(0.7)' }], { duration: 10000, iterations: Infinity, easing: 'ease-in-out' });
    }
    var onCalmDone = null;
    function openCalm(onDone) {
        onCalmDone = typeof onDone === 'function' ? onDone : null;
        var d = document.querySelector('.ld-stop'); if (d) d.click();
        paintCalm(); openDlg(calm); startRing();
    }
    function closeCalm() {
        var fn = onCalmDone; onCalmDone = null;
        clearInterval(tick); if (anim) { try { anim.cancel(); } catch (e) {} anim = null; }
        closeDlg(calm);
        if (fn) fn();
    }
    calmBtn.onclick = function() { openCalm(); };
    function paintBtn() { calmBtn.textContent = L().calm; calmBtn.setAttribute('aria-label', L().calmT); }
    paintBtn();

    // ---------- lesson page progress strip ----------
    var strip = el('div', { id: 'planStrip', role: 'status' }); strip.style.display = 'none'; document.body.appendChild(strip);
    function lessonPagePos(lp) {
        var sp = window.msiSubPages; if (!sp) return null;
        var candidates = [];
        if (typeof window.currentPage === 'string' && window.currentPage) candidates.push(window.currentPage);
        if (lp && candidates.indexOf(lp) === -1) candidates.push(lp);
        var keys = Object.keys(sp);
        for (var c = 0; c < candidates.length; c++) {
            var pid = candidates[c];
            for (var m = 0; m < keys.length; m++) {
                var arr = sp[keys[m]] || [];
                for (var j = 0; j < arr.length; j++) {
                    var p = arr[j];
                    if (p === pid || p.replace(/Page(\d*)$/, '$1') === pid) {
                        return arr.length > 1 ? { i: j, t: arr.length } : null;
                    }
                }
            }
        }
        return null;
    }
    function paintStrip() {
        var lp = lessonPage(), pos = lp ? lessonPagePos(lp) : null;
        calmBtn.style.display = lp ? 'block' : 'none';
        if (!lp || !pos) { strip.style.display = 'none'; return; }
        strip.innerHTML = '';
        var d = el('span', { class: 'ux-dots', role: 'img', 'aria-label': fmt(L().lesson, { n: pos.i + 1, t: pos.t }) });
        for (var k = 0; k < pos.t; k++) d.appendChild(el('i', k <= pos.i ? { class: 'on' } : {}));
        var lab = el('span', { class: 'ux-lab', 'aria-hidden': 'true' }, fmt(L().lessonShort, { n: pos.i + 1, t: pos.t }));
        strip.appendChild(lab); strip.appendChild(d);
        strip.style.display = 'inline-flex';
    }
    function faceRow(id, onPick) {
        var t = L(), row = el('div', { class: 'ux-faces', role: 'group', 'aria-label': t.moodT });
        FACES.forEach(function(f, i) {
            var b = el('button', { type: 'button', 'aria-label': t.faces[i] }, '<span aria-hidden="true">' + f + '</span><small>' + t.faces[i] + '</small>');
            b.onclick = function() { onPick(i + 1); }; row.appendChild(b);
        });
        return row;
    }
    function logMood(v, when) { var u = get(); u.moods = (u.moods || []).concat([{ v: v, w: when, t: Date.now() }]).slice(-60); put(u); }
    // ---------- feelings check-in when the child presses Start ----------
    var mood = shell('moodStart', 'Mood');
    function showMood() {
        var t = L();
        mood.setAttribute('aria-label', t.moodT);
        mood.innerHTML = '<div class="ux-card"><h2>' + t.moodT + '</h2><div id="mdFaces"></div><div id="mdMsg" role="status"></div><div class="ux-row"><button type="button" id="mdSkip">' + t.moodSkip + '</button></div></div>';
        var go = function() { ss('msiMoodAsked', '1'); closeDlg(mood); document.getElementById('startBtn').click(); };
        document.getElementById('mdSkip').onclick = go;
        document.getElementById('mdFaces').appendChild(faceRow('md', function(v) {
            logMood(v, 'start');
            if (v >= 4) {
                document.getElementById('mdFaces').style.display = 'none'; document.getElementById('mdSkip').style.display = 'none';
                var m = document.getElementById('mdMsg'); m.innerHTML = '<p>' + t.moodBig + '</p><div class="ux-row"><button type="button" id="mdCalm" class="ux-primary">' + t.brCalm + '</button><button type="button" id="mdGo">' + t.moodGo + '</button></div>';
                document.getElementById('mdCalm').onclick = function() {
                    ss('msiMoodAsked', '1');
                    closeDlg(mood);
                    openCalm(function() { var b = document.getElementById('startBtn'); if (b) b.click(); });
                };
                document.getElementById('mdGo').onclick = go; document.getElementById('mdCalm').focus();
            } else go();
        }));
        openDlg(mood);
    }
    document.getElementById('startBtn').addEventListener('click', function(e) {
        if (!get().mood || ss('msiMoodAsked') || mood.style.display === 'flex') return;
        e.stopImmediatePropagation(); e.preventDefault(); showMood();
    }, true);

    // ---------- help levels (prompt fading) and confirm-before-answer on the two-card questions ----------
    var RIGHT = '#bedroomCard, #doorClosedCard, #showerPrivateCard, #underwearBedroomCard, #secretCard, #tellingCard, #tidyCard, #socialScenarioOptionA, #socialScenario2OptionA, #socialScenario3OptionA, #socialScenario4OptionA';
    function pairOf(card) { var kids = [].filter.call(card.parentNode.children, function(c) { return c !== card && (c.matches('.situation-card') || /Option[AB]$/.test(c.id)); }); return kids[0] || null; }
    function cards() { return [].filter.call(document.querySelectorAll('.situation-card, [id^="socialScenario"][id$="OptionA"], [id^="socialScenario"][id$="OptionB"]'), function(c) { return c.id && (c.matches(RIGHT) || (pairOf(c) && pairOf(c).matches(RIGHT))); }); }
    function help() {
        var g = get(), lvl = g.hints ? g.level : 3;   // hints only when a grown-up turned them on
        cards().forEach(function(c) {
            var right = c.matches(RIGHT);
            c.classList.toggle('ux-help-right', lvl <= 2 && right);
            c.classList.toggle('ux-help-dim', lvl === 1 && !right);
        });
    }
    function record(card) {
        if (card.closest('[data-ux-tried]')) return;
        var pg = card.closest('main > div[id], body > div[id]'); if (pg) pg.setAttribute('data-ux-tried', '1');
        var u = get(), right = card.matches(RIGHT);
        if (right) { u.streak++; if (u.streak >= 2 && u.level < 3) { u.level++; u.streak = 0; } } else { u.streak = 0; if (u.level > 1) u.level--; }
        put(u);
    }
    function clearPending() {
        [].forEach.call(document.querySelectorAll('.ux-pending'), function(c) { c.classList.remove('ux-pending'); });
        [].forEach.call(document.querySelectorAll('.ux-ok'), function(b) { b.remove(); });
    }
    window.addEventListener('click', function(e) {   // on window so it runs before the progress tracker's document listener
        var card = e.target.closest && e.target.closest('.situation-card, [id^="socialScenario"][id$="OptionA"], [id^="socialScenario"][id$="OptionB"]');
        if (!card || !card.id || !cards().length || cards().indexOf(card) === -1) return;
        if (e.target.closest('button') && !e.target.closest('.ux-ok')) return;   // the speaker buttons keep working
        if (get().confirm && !card.hasAttribute('data-ux-yes')) {
            e.stopImmediatePropagation(); e.preventDefault();
            if (!card.classList.contains('ux-pending')) {
                clearPending();
                card.classList.add('ux-pending');
                var ok = el('button', { type: 'button', class: 'ux-ok' }, L().confirm);
                ok.onclick = function() {
                    card.setAttribute('data-ux-yes', '1');
                    clearPending();
                    card.click();
                    card.removeAttribute('data-ux-yes');
                };
                var row = card.parentNode;
                if (row && row.parentNode) row.parentNode.insertBefore(ok, row.nextSibling);
                else document.body.appendChild(ok);
                ok.focus();
                return;
            }
            card.setAttribute('data-ux-yes', '1'); clearPending(); card.click(); card.removeAttribute('data-ux-yes'); return;
        }
        record(card);
    }, true);

    // ---------- Parent Portal: comfort and routine ----------
    function renderPortal() {
        var portal = document.getElementById('parentPortal'); if (!portal) return;
        var u = get(), t = L(), c = document.getElementById('comfortCard');
        if (!c) { c = el('div', { id: 'comfortCard', class: 'pr-card' }); var a = portal.querySelector('label[for="focusToggle"]'); if (a) a.parentNode.insertBefore(c, a); else portal.appendChild(c); }
        function chk(id, on, label) { return '<label class="ux-set"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + '><span>' + label + '</span></label>'; }
        var felt = (Array.isArray(u.moods) ? u.moods : []).slice(-7).map(function(m) {
            var face = m && FACES[m.v - 1];
            if (!face) return '';
            var dStr = '';
            try { dStr = new Date(m.t).toLocaleDateString(); } catch (e) {}
            return '<span title="' + escHtml(dStr) + '">' + face + '</span>';
        }).filter(Boolean).join(' ') || '—';
        c.innerHTML = '<h2 class="pr-h2">🌿 ' + t.cT + '</h2><p style="margin:6px 0 12px;">' + t.cD + '</p>' +
            chk('uxMood', u.mood, t.cMood) + chk('uxConf', u.confirm, t.cConf) + chk('uxSoft', u.soft, t.cSoft) + chk('uxBig', u.big, t.cBig) + chk('uxAuto', u.autoRead !== false, t.cAuto) + chk('uxHints', u.hints, t.cHint) +
            '<p class="ux-lvl"><b></b> <small>' + t.cLevelD + '</small> <button type="button" id="uxReset">' + t.cReset + '</button></p>' +
            '<p class="ux-felt"><b>' + t.cFelt + ':</b> ' + felt + '</p>';
        var lvlEl = c.querySelector('.ux-lvl b');
        if (lvlEl) lvlEl.textContent = t.cLevel + ': ' + u.level;
        function save(fn) { var v = get(); fn(v); put(v); applyComfort(); help(); paintStrip(); }
        document.getElementById('uxMood').onchange = function() { var b = this.checked; save(function(v) { v.mood = b; }); };
        document.getElementById('uxConf').onchange = function() { var b = this.checked; save(function(v) { v.confirm = b; }); };
        document.getElementById('uxSoft').onchange = function() { var b = this.checked; save(function(v) { v.soft = b; }); };
        document.getElementById('uxAuto').onchange = function() { var b = this.checked; save(function(v) { v.autoRead = b; }); };
        document.getElementById('uxHints').onchange = function() { var b = this.checked; save(function(v) { v.hints = b; }); };
        document.getElementById('uxBig').onchange = function() { var b = this.checked; save(function(v) { v.big = b; }); };
        document.getElementById('uxReset').onclick = function() { save(function(v) { v.level = 1; v.streak = 0; }); renderPortal(); };
    }

    // ---------- hook into navigation ----------
    var prevLesson = null, os = window.showPage;
    window.showPage = function(pg) {
        var r = os.apply(this, arguments);
        [].forEach.call(document.querySelectorAll('[data-ux-tried]'), function(p) { p.removeAttribute('data-ux-tried'); }); clearPending();
        if (/^(welcome|contents|subModule)/i.test(String(pg || ''))) window.__msiTopic = null;
        var now = lessonPage();
        prevLesson = now;
        paintStrip(); help(); if (pg === 'parentPortal') renderPortal();
        return r;
    };
    var oo = window.openSubModule;
    window.openSubModule = function(id) { window.__msiTopic = id; var r = oo.apply(this, arguments); paintStrip(); return r; };
    var ol = window.updateLanguage;
    window.updateLanguage = function() { var r = ol.apply(this, arguments); paintBtn(); paintStrip(); if (document.getElementById('comfortCard')) renderPortal(); if (calm.hasAttribute('data-msi-open')) { paintCalm(); startRing(); } return r; };
    document.addEventListener('keydown', function(e) {
        if (e.key !== 'Escape') return;
        var d = [calm, mood].filter(function(x) { return x.hasAttribute('data-msi-open'); })[0]; if (!d) return;
        e.stopImmediatePropagation(); e.preventDefault(); if (d === calm) closeCalm(); else closeDlg(mood);
    }, true);
    document.addEventListener('keydown', function(e) {   // keep Tab inside whichever dialog is open
        if (e.key !== 'Tab') return;
        var d = [calm, mood].filter(function(x) { return x.hasAttribute('data-msi-open'); })[0]; if (!d) return;
        var f = [].filter.call(d.querySelectorAll('button'), function(b) { return b.getClientRects().length; }); if (!f.length) return;
        var i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (i === -1 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); }
    }, true);
    help(); paintStrip();
})();
