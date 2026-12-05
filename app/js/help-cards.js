// ===== "I need help" cards: tap a card, show it to a trusted person. Nothing is sent or called. =====
// Names are edited in the Parent Portal (behind the parent password), never on the child's help page.
(function() {
    var KEY = 'msiTrusted', S = {
        en: { nav: 'Help', t: 'I need help', intro: 'Tap a card. Show it to someone you trust. These cards do not send a message or call anyone.',
            board: 'Show this to someone you trust', none: 'Choose a card below.', say: 'Read aloud', clear: 'Clear', back: 'Back',
            people: 'My trusted people', empty: 'A grown-up can add trusted people in the Parent Portal.',
            note: 'If the first person does not help, tell another trusted person. You are not in trouble for asking.',
            danger: 'If you are in danger now, go to a safer place if you can and ask a nearby adult to call local emergency services.',
            pT: 'Trusted people for the Help cards', pHint: 'One name per line, up to 6. No phone numbers needed.', save: 'Save', saved: 'Saved.', fail: 'Could not save. Please allow this site to store data on this device.',
            cards: ['Please stop.', 'I need a break.', 'Please stay with me.', 'I want to tell you something.', 'I feel uncomfortable.', 'I need help.'] },
        my: { nav: 'Bantuan', t: 'Saya perlukan bantuan', intro: 'Ketik satu kad. Tunjukkan kepada orang yang anda percayai. Kad ini tidak menghantar mesej atau menelefon sesiapa.',
            board: 'Tunjukkan ini kepada orang yang anda percayai', none: 'Pilih satu kad di bawah.', say: 'Baca kuat', clear: 'Kosongkan', back: 'Kembali',
            people: 'Orang yang saya percayai', empty: 'Orang dewasa boleh menambah orang yang anda percayai di Portal Ibu Bapa.',
            note: 'Jika orang pertama tidak membantu, beritahu orang lain yang anda percayai. Anda tidak bersalah kerana meminta bantuan.',
            danger: 'Jika anda dalam bahaya sekarang, pergi ke tempat yang lebih selamat jika boleh dan minta orang dewasa berhampiran menghubungi perkhidmatan kecemasan tempatan.',
            pT: 'Orang dipercayai untuk kad Bantuan', pHint: 'Satu nama setiap baris, sehingga 6. Tidak perlu nombor telefon.', save: 'Simpan', saved: 'Disimpan.', fail: 'Tidak dapat disimpan. Sila benarkan laman ini menyimpan data pada peranti ini.',
            cards: ['Tolong berhenti.', 'Saya perlu berehat.', 'Tolong temani saya.', 'Saya mahu beritahu sesuatu.', 'Saya rasa tidak selesa.', 'Saya perlukan bantuan.'] },
        zh: { nav: '帮助', t: '我需要帮助', intro: '点一张卡片，把它给你信任的人看。这些卡片不会发送消息，也不会联系任何人。',
            board: '把这个给你信任的人看', none: '请在下面选一张卡片。', say: '朗读', clear: '清除', back: '返回',
            people: '我信任的人', empty: '大人可以在家长专区添加你信任的人。',
            note: '如果第一个人没有帮到你，就告诉另一个你信任的人。你求助不会被责怪。',
            danger: '如果你现在有危险，可以的话先去更安全的地方，并请身边的大人拨打当地紧急电话。',
            pT: '“帮助”卡片的信任的人', pHint: '每行一个名字，最多6个，不需要电话号码。', save: '保存', saved: '已保存。', fail: '无法保存。请允许本网站在此设备上存储数据。',
            cards: ['请停下来。', '我需要休息一下。', '请陪着我。', '我想告诉你一件事。', '我觉得不舒服。', '我需要帮助。'] } };
    var ICONS = ['✋', '🌿', '🤝', '💬', '😟', '🙋'];
    var picked = -1, page, btn, live, prev = 'welcome', status = '';
    function X() { return S[currentLang] || S.en; }
    function people() { try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a.slice(0, 6) : []; } catch (e) { return []; } }
    function savePeople(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); return localStorage.getItem(KEY) === JSON.stringify(a); } catch (e) { return false; } }
    function esc(s) { return String(s).replace(/[&<>"]/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function say(t) { if (live) { live.textContent = ''; setTimeout(function() { live.textContent = t; }, 60); } }
    function render() {
        if (!page) return;
        var ae = document.activeElement, inPage = ae && page.contains(ae), keepI = inPage ? ae.getAttribute('data-i') : null, keepId = inPage ? ae.id : '';
        var x = X(), ppl = people(), msg = picked >= 0 ? x.cards[picked] : '';
        var cards = x.cards.map(function(c, i) { return '<button type="button" class="hb-card' + (i === picked ? ' on' : '') + '" data-i="' + i + '" aria-pressed="' + (i === picked) + '"><span aria-hidden="true">' + ICONS[i] + '</span>' + esc(c) + '</button>'; }).join('');
        var who = ppl.length ? '<ul>' + ppl.map(function(n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' : '<p class="hb-empty">' + esc(x.empty) + '</p>';
        page.innerHTML = '<button type="button" id="hbBack" class="hb-back">&larr; <span>' + esc(x.back) + '</span></button>'
            + '<h1>' + esc(x.t) + '</h1><p class="hb-intro">' + esc(x.intro) + '</p>'
            + '<div class="hb-grid"><div class="hb-main">'
            + '<div class="hb-board"><small>' + esc(x.board) + '</small><strong>' + esc(msg || x.none) + '</strong>'
            + (msg ? '<div class="hb-row"><button type="button" class="hb-btn hb-go" id="hbSay">🔊 ' + esc(x.say) + '</button><button type="button" class="hb-btn" id="hbClear">' + esc(x.clear) + '</button></div>' : '') + '</div>'
            + '<div class="hb-cards">' + cards + '</div></div>'
            + '<aside class="hb-side"><div class="hb-box"><h2>' + esc(x.people) + '</h2>' + who + '<p class="hb-note">' + esc(x.note) + '</p></div><p class="hb-danger">' + esc(x.danger) + '</p></aside></div>';
        var f = keepI !== null && keepI !== '' ? page.querySelector('[data-i="' + keepI + '"]') : (keepId ? document.getElementById(keepId) : null);
        if (!f && keepId === 'hbClear') f = page.querySelector('.hb-card');
        if (f) f.focus({ preventScroll: true });
    }
    function portalCard() {
        var host = document.getElementById('portalColRight') || document.getElementById('parentPortal'); if (!host) return;
        var c = document.getElementById('hbPortalCard'), x = X(), keep = c && c.querySelector('textarea') ? c.querySelector('textarea').value : people().join('\n');
        if (!c) { c = document.createElement('div'); c.id = 'hbPortalCard'; c.style.cssText = 'padding: 18px 20px; background: var(--nu-surface); border: 1px solid var(--nu-line); border-radius: 16px; text-align: left;'; host.appendChild(c); }
        c.innerHTML = '<h2 style="font-size: 17px; margin: 0 0 6px;">' + esc(x.pT) + '</h2><label for="hbNames" style="display: block; font-size: 14px; color: var(--nu-muted); margin-bottom: 8px;">' + esc(x.pHint) + '</label>'
            + '<textarea id="hbNames" rows="4" maxlength="240" style="width: 100%; box-sizing: border-box; font: inherit; font-size: 15px; padding: 10px; border: 1px solid var(--nu-line2); border-radius: 10px; background: #fff;"></textarea>'
            + '<div style="display: flex; align-items: center; gap: 12px; margin-top: 8px;"><button type="button" id="hbSave" class="hb-btn hb-go" style="min-height: 48px; padding: 0 20px; border-radius: 999px; border: 2px solid var(--nu-green); background: var(--nu-green); color: #fff; font: inherit; font-weight: 700; cursor: pointer;">' + esc(x.save) + '</button><span id="hbStatus" role="status" style="font-size: 14px; color: var(--nu-green);">' + esc(status) + '</span></div>';
        c.querySelector('textarea').value = keep;
        c.querySelector('#hbSave').addEventListener('click', function() {
            var a = c.querySelector('textarea').value.split('\n').map(function(s) { return s.trim(); }).filter(Boolean).slice(0, 6);
            status = savePeople(a) ? X().saved : X().fail; c.querySelector('textarea').value = a.join('\n'); c.querySelector('#hbStatus').textContent = status; render();
        });
    }
    function open() { picked = -1; prev = (typeof currentPage === 'string' && currentPage && currentPage !== 'helpBoard') ? currentPage : 'welcome'; render(); showPage('helpBoard'); }
    function build() {
        var main = document.querySelector('main'), nav = document.querySelector('body > nav'), parentBtn = document.getElementById('parentBtn');
        if (!main || !nav || !parentBtn) return;
        page = document.createElement('div'); page.id = 'helpBoardPage'; page.style.cssText = 'display: none; min-height: 100vh; padding: 20px 20px 100px 20px;';
        main.appendChild(page);
        live = document.createElement('div'); live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
        live.style.cssText = 'position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap;'; document.body.appendChild(live);
        btn = document.createElement('button'); btn.id = 'helpBtn'; btn.type = 'button';
        btn.style.cssText = 'display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 10px 20px; border: none; background: transparent; cursor: pointer;';
        btn.innerHTML = '<img src="icon-nav-help.png" width="28" height="28" alt="" aria-hidden="true" style="flex-shrink:0;"><span id="helpText" style="font-size: 14px; font-weight: 600; color: #718096;">' + esc(X().nav) + '</span>';
        nav.insertBefore(btn, parentBtn);
        btn.addEventListener('click', open);
        page.addEventListener('click', function(e) {
            var t = e.target.closest && e.target.closest('button'); if (!t) return;
            if (t.id === 'hbBack') showPage(prev || 'welcome');
            else if (t.hasAttribute('data-i')) { picked = +t.getAttribute('data-i'); render(); say(X().board + ': ' + X().cards[picked]); }
            else if (t.id === 'hbSay') speak(X().cards[picked]);
            else if (t.id === 'hbClear') { picked = -1; render(); say(X().none); }
        });
        var osp = window.showPage;
        window.showPage = function(id) {
            var show = id === 'helpBoard';
            page.style.display = 'none';
            var r = osp.apply(this, arguments);
            if (show) { render(); page.style.display = 'block'; window.scrollTo(0, 0); }
            if (id === 'parentPortal') portalCard();
            if (show) ['homeBtn', 'contentsBtn', 'parentBtn'].forEach(function(b) { var e = document.getElementById(b); if (e) e.style.background = 'transparent'; });
            btn.style.background = show ? '#E3F2FD' : 'transparent';
            return r;
        };
        var oul = window.updateLanguage;
        window.updateLanguage = function() { var r = oul.apply(this, arguments); var h = document.getElementById('helpText'); if (h) h.textContent = X().nav; render(); if (document.getElementById('hbPortalCard')) portalCard(); return r; };
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
