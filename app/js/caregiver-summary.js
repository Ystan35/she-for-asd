// Parent Portal: "Summary and coverage" card.
//  1. Progress summary: one printable page for a therapist or teacher (print / save as PDF, copy as text, download CSV).
//  2. Coverage: how many key phrases have the caregiver's own voice, and how many everyday scenes have the caregiver's own photo.
// Everything is built on this device from data already stored here. Nothing is sent anywhere.
(function() {
    var TX = {
        en: {
            card: 'Summary and coverage', cardD: 'Share progress with a therapist or teacher, and see how much of the app uses your own voice and photos.',
            share: 'Progress summary', shareBtn: 'Open one-page summary', cov: 'Your voice and photos',
            voice: 'Your voice', photos: 'Your photos', of: '{n} of {t}', phrases: 'key phrases recorded', scenes: 'everyday scenes with your photo',
            byTopic: 'By topic', recordMore: 'Record more phrases', addPhotos: 'Add photos', mod: 'Topic', noData: 'Nothing recorded yet', allDone: 'All done',
            title: 'Learning progress summary', date: 'Date', overview: 'Overview', rounds: 'Rounds played', tried: 'Games tried', indep: 'Independent accuracy (last 5 rounds)',
            indepNote: 'Independent accuracy = answers that were right the first time without a prompt.', games: 'Games', game: 'Game', plays: 'Rounds',
            level: 'Level', accIndep: 'Independent', accFirst: 'First try', last: 'Last played', stage: 'Prompt stage', pin: 'Level lock', auto: 'Auto',
            settings: 'Current settings', preset: 'Learner profile', prompt: 'Prompts', motor: 'Tap safety', notTried: 'Not tried yet', none: 'No rounds played yet.',
            print: 'Print or save as PDF', copy: 'Copy as text', csv: 'Download CSV', close: 'Close', copied: 'Copied to clipboard', copyFail: 'Could not copy. Select the text and copy it yourself.',
            privacy: 'Made on this device. It contains no name or photos.',
            presets: { standard: 'Standard', errorless: 'Errorless starter', nonReader: 'Picture-first', nonListener: 'Quiet', custom: 'Custom mix' },
            prompts: { off: 'Off', errorless0s: 'Always shown, then fade', delay2s: 'After 2 s', delay5s: 'After 5 s' },
            motors: { standard: 'Standard', debounce: 'Ignore accidental double taps', confirm: 'Ask to confirm', dwell: 'Hold to select' }
        },
        my: {
            card: 'Ringkasan dan liputan', cardD: 'Kongsi kemajuan dengan ahli terapi atau guru, dan lihat sejauh mana aplikasi menggunakan suara dan gambar anda sendiri.',
            share: 'Ringkasan kemajuan', shareBtn: 'Buka ringkasan satu halaman', cov: 'Suara dan gambar anda',
            voice: 'Suara anda', photos: 'Gambar anda', of: '{n} daripada {t}', phrases: 'ayat penting dirakam', scenes: 'babak harian dengan gambar anda',
            byTopic: 'Mengikut topik', recordMore: 'Rakam lagi ayat', addPhotos: 'Tambah gambar', mod: 'Topik', noData: 'Belum ada rakaman', allDone: 'Semua siap',
            title: 'Ringkasan kemajuan pembelajaran', date: 'Tarikh', overview: 'Gambaran keseluruhan', rounds: 'Pusingan dimainkan', tried: 'Permainan dicuba', indep: 'Ketepatan bebas (5 pusingan terakhir)',
            indepNote: 'Ketepatan bebas = jawapan yang betul kali pertama tanpa petunjuk.', games: 'Permainan', game: 'Permainan', plays: 'Pusingan',
            level: 'Tahap', accIndep: 'Bebas', accFirst: 'Kali pertama', last: 'Terakhir dimainkan', stage: 'Peringkat petunjuk', pin: 'Kunci tahap', auto: 'Auto',
            settings: 'Tetapan semasa', preset: 'Profil pelajar', prompt: 'Petunjuk', motor: 'Keselamatan ketikan', notTried: 'Belum dicuba', none: 'Belum ada pusingan dimainkan.',
            print: 'Cetak atau simpan PDF', copy: 'Salin sebagai teks', csv: 'Muat turun CSV', close: 'Tutup', copied: 'Disalin ke papan klip', copyFail: 'Tidak dapat menyalin. Pilih teks dan salin sendiri.',
            privacy: 'Dibuat pada peranti ini. Tiada nama atau gambar.',
            presets: { standard: 'Standard', errorless: 'Permulaan tanpa ralat', nonReader: 'Gambar dahulu', nonListener: 'Senyap', custom: 'Campuran sendiri' },
            prompts: { off: 'Mati', errorless0s: 'Sentiasa ditunjuk, kemudian pudar', delay2s: 'Selepas 2 s', delay5s: 'Selepas 5 s' },
            motors: { standard: 'Standard', debounce: 'Abaikan ketikan berganda tidak sengaja', confirm: 'Minta pengesahan', dwell: 'Tahan untuk memilih' }
        },
        zh: {
            card: '摘要与覆盖情况', cardD: '与治疗师或老师分享学习进度，并查看应用中有多少内容使用了您自己的声音和照片。',
            share: '学习进度摘要', shareBtn: '打开一页摘要', cov: '您的声音和照片',
            voice: '您的声音', photos: '您的照片', of: '{n} / {t}', phrases: '个重点句子已录音', scenes: '个日常场景使用了您的照片',
            byTopic: '按主题', recordMore: '继续录音', addPhotos: '添加照片', mod: '主题', noData: '还没有录音', allDone: '全部完成',
            title: '学习进度摘要', date: '日期', overview: '总览', rounds: '已玩回合数', tried: '已尝试游戏', indep: '独立正确率（最近 5 回合）',
            indepNote: '独立正确率 = 没有提示、第一次就答对的比例。', games: '游戏', game: '游戏', plays: '回合',
            level: '级别', accIndep: '独立', accFirst: '首次', last: '最近一次', stage: '提示阶段', pin: '级别锁定', auto: '自动',
            settings: '当前设置', preset: '学习者档案', prompt: '提示', motor: '点击保护', notTried: '尚未尝试', none: '还没有玩过任何回合。',
            print: '打印或存为 PDF', copy: '复制为文字', csv: '下载 CSV', close: '关闭', copied: '已复制到剪贴板', copyFail: '无法复制。请选中文字后自行复制。',
            privacy: '在本设备上生成，不含姓名或照片。',
            presets: { standard: '标准', errorless: '无错误起步', nonReader: '图片优先', nonListener: '安静模式', custom: '自定义组合' },
            prompts: { off: '关闭', errorless0s: '始终显示，之后逐渐减少', delay2s: '2 秒后', delay5s: '5 秒后' },
            motors: { standard: '标准', debounce: '忽略误触双击', confirm: '需要确认', dwell: '按住选择' }
        }
    };
    function T() { return TX[window.currentLang] || TX.en; }
    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function(ch) {
            return ch === '&' ? '&amp;' : ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch === '"' ? '&quot;' : '&#39;';
        });
    }
    function fmt(s, o) { return String(s).replace(/\{(\w+)\}/g, function(m, k) { return o[k] != null ? o[k] : m; }); }
    function pct(n, d) { return d ? Math.round(n / d * 100) : 0; }
    function ymd(ts) {
        var d = new Date(ts);
        return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    }
    function safe(fn, dflt) { try { var r = fn(); return r == null ? dflt : r; } catch (e) { return dflt; } }

    // ---------- data ----------
    function collect() {
        var G = window.msiGames, x = T();
        var hist = safe(function() { return G.history(); }, []);
        var rows = [], tried = 0;
        var games = safe(function() { return G.games; }, []);
        games.forEach(function(g) {
            var st = safe(function() { return G.stat(g.id); }, null) || {};
            var mine = hist.filter(function(h) { return h.id === g.id; });
            if (!mine.length && !(st.plays > 0)) return;
            tried++;
            var rec = mine.slice(-3);
            var avg = function(k) { return rec.length ? Math.round(rec.reduce(function(a, h) { return a + (Number(h[k]) || 0); }, 0) / rec.length) : null; };
            rows.push({
                id: g.id, name: safe(function() { return G.title(g.id, true); }, g.id), mod: g.module,
                plays: st.plays || mine.length,
                level: typeof st.lastTier === 'number' ? st.lastTier : (mine.length ? mine[mine.length - 1].tier : null),
                indep: avg('independentAcc'), first: avg('acc'),
                last: mine.length ? mine[mine.length - 1].t : null,
                stage: st.promptStage || 0,
                pin: typeof st.pinnedTier === 'number' ? st.pinnedTier : null
            });
        });
        rows.sort(function(a, b) { return a.id < b.id ? -1 : 1; });
        var recent = hist.slice(-5), indepRecent = recent.length ? Math.round(recent.reduce(function(a, h) { return a + (Number(h.independentAcc) || 0); }, 0) / recent.length) : null;
        var ux = safe(function() { return window.msiUxProfile(); }, {}) || {};
        return {
            rows: rows, rounds: hist.length, tried: tried, total: games.length, indepRecent: indepRecent,
            settings: { preset: x.presets[ux.gamePreset] || ux.gamePreset || '', prompt: x.prompts[ux.promptMode] || ux.promptMode || '', motor: x.motors[ux.motorGuard] || ux.motorGuard || '' },
            voice: safe(function() { return window.msiVoiceCoverage(); }, null),
            photos: safe(function() { return window.msiPhotoCoverage(); }, null)
        };
    }

    function levelLabel(v) { return v == null ? '–' : (v === 0 ? '0' : String(v)); }
    function accLabel(v) { return v == null ? '–' : v + '%'; }

    function toText(d) {
        var x = T(), L = [];
        L.push(x.title + ' – ' + ymd(Date.now()));
        L.push('');
        L.push(x.rounds + ': ' + d.rounds + ' · ' + x.tried + ': ' + d.tried + '/' + d.total + ' · ' + x.indep + ': ' + accLabel(d.indepRecent));
        L.push(x.indepNote);
        L.push('');
        d.rows.forEach(function(r) {
            L.push('- ' + r.name + ': ' + x.plays + ' ' + r.plays + ', ' + x.level + ' ' + levelLabel(r.level) + ', ' + x.accIndep + ' ' + accLabel(r.indep) + ', ' + x.accFirst + ' ' + accLabel(r.first) + (r.last ? ', ' + x.last + ' ' + ymd(r.last) : ''));
        });
        if (!d.rows.length) L.push(x.none);
        L.push('');
        L.push(x.settings + ': ' + x.preset + ' = ' + d.settings.preset + '; ' + x.prompt + ' = ' + d.settings.prompt + '; ' + x.motor + ' = ' + d.settings.motor);
        if (d.voice) L.push(x.voice + ': ' + fmt(x.of, { n: d.voice.done, t: d.voice.total }) + ' ' + x.phrases);
        if (d.photos) L.push(x.photos + ': ' + fmt(x.of, { n: d.photos.done, t: d.photos.total }) + ' ' + x.scenes);
        return L.join('\n');
    }
    function csvCell(v) { var s = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }
    function toCsv(d) {
        var x = T();
        var head = ['game_id', x.game, 'topic', x.plays, x.level, x.accIndep + ' %', x.accFirst + ' %', x.stage, x.pin, x.last];
        var out = [head.map(csvCell).join(',')];
        d.rows.forEach(function(r) {
            out.push([r.id, r.name, r.mod, r.plays, levelLabel(r.level), r.indep == null ? '' : r.indep, r.first == null ? '' : r.first, r.stage, r.pin == null ? 'auto' : r.pin, r.last ? ymd(r.last) : ''].map(csvCell).join(','));
        });
        return '﻿' + out.join('\r\n');
    }

    // ---------- summary dialog ----------
    var dlg = null, opener = null;
    function closeSummary() {
        if (!dlg) return;
        dlg.remove(); dlg = null;
        document.removeEventListener('keydown', onKey, true);
        if (opener && opener.isConnected) { try { opener.focus(); } catch (e) {} }
        opener = null;
    }
    function onKey(e) {
        if (!dlg) return;
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeSummary(); return; }
        if (e.key !== 'Tab') return;
        var f = dlg.querySelectorAll('button, [href], textarea, select, input');
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    function covLine(label, c, unit) {
        if (!c) return '';
        return '<tr><th scope="row">' + esc(label) + '</th><td>' + esc(fmt(T().of, { n: c.done, t: c.total })) + ' ' + esc(unit) + ' (' + pct(c.done, c.total) + '%)</td></tr>';
    }
    function openSummary() {
        closeSummary();
        var x = T(), d = collect();
        opener = document.activeElement;
        dlg = document.createElement('div');
        dlg.id = 'cgSummary'; dlg.className = 'modal-overlay cg-overlay';
        dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-labelledby', 'cgTitle');
        dlg.setAttribute('data-msi-open', '1');
        var rows = d.rows.map(function(r) {
            return '<tr><th scope="row">' + esc(r.name) + '</th><td>' + esc(r.plays) + '</td><td>' + esc(levelLabel(r.level)) + '</td><td>' + esc(accLabel(r.indep)) + '</td><td>' + esc(accLabel(r.first)) + '</td><td>' + esc(r.last ? ymd(r.last) : '–') + '</td></tr>';
        }).join('');
        dlg.innerHTML =
            '<div class="cg-sheet">' +
            '<div class="cg-actions" role="toolbar">' +
            '<button type="button" id="cgPrint">' + esc(x.print) + '</button>' +
            '<button type="button" id="cgCopy">' + esc(x.copy) + '</button>' +
            '<button type="button" id="cgCsv">' + esc(x.csv) + '</button>' +
            '<button type="button" id="cgClose" class="cg-close">' + esc(x.close) + '</button>' +
            '</div>' +
            '<div id="cgStatus" class="cg-status" role="status" aria-live="polite"></div>' +
            '<article class="cg-page">' +
            '<h2 id="cgTitle">' + esc(x.title) + '</h2>' +
            '<p class="cg-meta">' + esc(x.date) + ': ' + esc(ymd(Date.now())) + ' · My Safety Island</p>' +
            '<h3>' + esc(x.overview) + '</h3>' +
            '<table class="cg-table cg-kv"><tbody>' +
            '<tr><th scope="row">' + esc(x.rounds) + '</th><td>' + d.rounds + '</td></tr>' +
            '<tr><th scope="row">' + esc(x.tried) + '</th><td>' + d.tried + ' / ' + d.total + '</td></tr>' +
            '<tr><th scope="row">' + esc(x.indep) + '</th><td>' + esc(accLabel(d.indepRecent)) + '</td></tr>' +
            '</tbody></table>' +
            '<p class="cg-note">' + esc(x.indepNote) + '</p>' +
            '<h3>' + esc(x.games) + '</h3>' +
            (d.rows.length
                ? '<table class="cg-table"><thead><tr><th scope="col">' + esc(x.game) + '</th><th scope="col">' + esc(x.plays) + '</th><th scope="col">' + esc(x.level) + '</th><th scope="col">' + esc(x.accIndep) + '</th><th scope="col">' + esc(x.accFirst) + '</th><th scope="col">' + esc(x.last) + '</th></tr></thead><tbody>' + rows + '</tbody></table>'
                : '<p>' + esc(x.none) + '</p>') +
            '<h3>' + esc(x.settings) + '</h3>' +
            '<table class="cg-table cg-kv"><tbody>' +
            '<tr><th scope="row">' + esc(x.preset) + '</th><td>' + esc(d.settings.preset) + '</td></tr>' +
            '<tr><th scope="row">' + esc(x.prompt) + '</th><td>' + esc(d.settings.prompt) + '</td></tr>' +
            '<tr><th scope="row">' + esc(x.motor) + '</th><td>' + esc(d.settings.motor) + '</td></tr>' +
            covLine(x.voice, d.voice, x.phrases) + covLine(x.photos, d.photos, x.scenes) +
            '</tbody></table>' +
            '<p class="cg-note">' + esc(x.privacy) + '</p>' +
            '</article></div>';
        document.body.appendChild(dlg);
        document.addEventListener('keydown', onKey, true);
        var status = dlg.querySelector('#cgStatus');
        function say(m) { status.textContent = m; }
        dlg.addEventListener('click', function(e) { if (e.target === dlg) closeSummary(); });
        dlg.querySelector('#cgClose').onclick = closeSummary;
        dlg.querySelector('#cgPrint').onclick = function() { window.print(); };
        dlg.querySelector('#cgCopy').onclick = function() {
            var text = toText(d);
            var done = function() { say(x.copied); };
            var fallback = function() {
                var ta = document.createElement('textarea');
                ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0;';
                document.body.appendChild(ta); ta.select();
                var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
                ta.remove();
                say(ok ? x.copied : x.copyFail);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
        };
        dlg.querySelector('#cgCsv').onclick = function() {
            try {
                var blob = new Blob([toCsv(d)], { type: 'text/csv;charset=utf-8' });
                var a = document.createElement('a');
                a.href = URL.createObjectURL(blob); a.download = 'progress-summary-' + ymd(Date.now()) + '.csv';
                document.body.appendChild(a); a.click(); a.remove();
                setTimeout(function() { URL.revokeObjectURL(a.href); }, 2000);
            } catch (e) { say(x.copyFail); }
        };
        dlg.querySelector('#cgPrint').focus();
    }
    window.msiOpenProgressSummary = openSummary;
    window.msiProgressSummaryData = collect; // for testing

    // ---------- Parent Portal card ----------
    function bar(c) {
        var p = pct(c.done, c.total);
        return '<div class="cg-bar" role="img" aria-label="' + p + '%"><i style="width:' + p + '%"></i></div>';
    }
    function modRows(c) {
        var x = T();
        return Object.keys(c.byMod).sort().map(function(k) {
            var b = c.byMod[k];
            return '<li><span>' + esc(x.mod) + ' ' + esc(k) + '</span><span>' + b.done + ' / ' + b.total + '</span></li>';
        }).join('');
    }
    function covBlock(title, c, unit, btnId, btnText) {
        if (!c) return '';
        var x = T();
        return '<div class="cg-cov"><div class="cg-cov-h"><b>' + esc(title) + '</b> <span>' + esc(fmt(x.of, { n: c.done, t: c.total })) + ' ' + esc(unit) + '</span></div>' + bar(c) +
            '<details class="cg-det"><summary>' + esc(x.byTopic) + '</summary><ul class="cg-mods">' + modRows(c) + '</ul></details>' +
            '<button type="button" id="' + btnId + '" class="cg-btn">' + esc(btnText) + '</button></div>';
    }
    function renderCard() {
        var portal = document.getElementById('parentPortal');
        if (!portal) return;
        var ws = document.getElementById('portalWorkspace') || portal;
        var card = document.getElementById('caregiverSummaryCard');
        if (!card) {
            card = document.createElement('section');
            card.id = 'caregiverSummaryCard'; card.className = 'pr-card cg-card';
            card.setAttribute('aria-labelledby', 'cgCardTitle');
            var an = document.getElementById('portalAnalyticsCard');
            if (an && an.parentNode === ws) ws.insertBefore(card, an.nextSibling); else ws.appendChild(card);
        }
        var x = T(), v = safe(function() { return window.msiVoiceCoverage(); }, null), p = safe(function() { return window.msiPhotoCoverage(); }, null);
        var openDet = {};
        card.querySelectorAll('details.cg-det').forEach(function(d, i) { openDet[i] = d.open; });
        card.innerHTML =
            '<h2 class="pr-h2" id="cgCardTitle">📋 ' + esc(x.card) + '</h2><p class="cg-desc">' + esc(x.cardD) + '</p>' +
            '<button type="button" id="cgOpen" class="cg-btn cg-primary">' + esc(x.shareBtn) + '</button>' +
            '<h3 class="cg-h3">' + esc(x.cov) + '</h3>' +
            covBlock(x.voice, v, x.phrases, 'cgGoVoice', x.recordMore) +
            covBlock(x.photos, p, x.scenes, 'cgGoPhotos', x.addPhotos);
        card.querySelectorAll('details.cg-det').forEach(function(d, i) { if (openDet[i]) d.open = true; });
        card.querySelector('#cgOpen').onclick = openSummary;
        var gv = card.querySelector('#cgGoVoice'); if (gv) gv.onclick = function() { showPage('parentVoice'); };
        var gp = card.querySelector('#cgGoPhotos'); if (gp) gp.onclick = function() { showPage('parentPhotos'); };
    }
    window.msiRenderCaregiverSummary = renderCard;

    var origShow = window.showPage;
    if (typeof origShow === 'function') {
        window.showPage = function(id) {
            var r = origShow.apply(this, arguments);
            if (id === 'parentPortal') setTimeout(renderCard, 0);
            return r;
        };
    }
    var origLang = window.updateLanguage;
    if (typeof origLang === 'function') {
        window.updateLanguage = function() {
            var r = origLang.apply(this, arguments);
            if (document.getElementById('caregiverSummaryCard')) renderCard();
            if (dlg) { var keep = opener; openSummary(); opener = keep; }
            return r;
        };
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderCard); else renderCard();
})();
