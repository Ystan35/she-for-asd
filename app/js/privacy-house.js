// ===== Privacy House (Module 1, topic 1-3): tap a picture, then tap the room it belongs in =====
(function() {
    // The rules live in one pure function (a decision table). Private things need a closed door; nothing is ever "wrong".
    window.msiPrivacyCheck = function(action, room, doorClosed) {
        var isPrivateRoom = room === 'bedroom' || room === 'bathroom';
        if (action && action.private) return !isPrivateRoom ? 'tryPrivate' : (doorClosed ? 'ok' : 'closeDoor');
        return isPrivateRoom ? 'anywhere' : 'ok';
    };
})();

(function() {
    var anchor = document.getElementById('deepBreathingPage');
    if (!anchor) return;
    var ROOMS = ['living', 'bedroom', 'bathroom'];
    // Pictures are the app's existing lesson images; where none is suitable an emoji stands in.
    var ACTIONS = [
        { id: 'eat', priv: false, img: '1.2 eating.jpg' },
        { id: 'read', priv: false, emoji: '📚' },
        { id: 'dress', priv: true, img: '4.2 get dressed.jpg' },
        { id: 'shower', priv: true, img: '1.2 shower private.jpg' },
        { id: 'toilet', priv: true, img: '4.2 toilet.jpg' },
        { id: 'underwear', priv: true, emoji: '🩲' }
    ];
    var TXT = {
        en: { title: 'Privacy House', back: 'Back', count: 'Cards', again: 'Play again', open: 'Door open', closed: 'Door closed', doorT: 'Tap the door',
              pick: 'Tap a picture first.', next: 'Now tap a room.', rooms: { living: 'Living room', bedroom: 'Bedroom', bathroom: 'Bathroom' },
              acts: { eat: 'Eating a meal', read: 'Reading a book', dress: 'Changing clothes', shower: 'Taking a shower', toilet: 'Using the toilet', underwear: 'Putting on underwear' },
              ok: 'Private things happen behind a closed door.', okPublic: 'Nice! The living room is for everyone.', close: 'Close the door first.',
              tryPrivate: 'The living room is for everyone. Try a private room.', anywhere: 'You can do this anywhere, even in a private room.',
              doneTitle: 'House done!', doneSay: 'House done! Private things stay behind a closed door.' },
        my: { title: 'Rumah Privasi', back: 'Kembali', count: 'Kad', again: 'Main lagi', open: 'Pintu terbuka', closed: 'Pintu tertutup', doorT: 'Ketik pintu',
              pick: 'Ketik gambar dahulu.', next: 'Sekarang ketik satu bilik.', rooms: { living: 'Ruang tamu', bedroom: 'Bilik tidur', bathroom: 'Bilik air' },
              acts: { eat: 'Makan', read: 'Membaca buku', dress: 'Menukar baju', shower: 'Mandi', toilet: 'Menggunakan tandas', underwear: 'Memakai seluar dalam' },
              ok: 'Perkara peribadi berlaku di sebalik pintu tertutup.', okPublic: 'Bagus! Ruang tamu untuk semua orang.', close: 'Tutup pintu dahulu.',
              tryPrivate: 'Ruang tamu untuk semua orang. Cuba bilik peribadi.', anywhere: 'Anda boleh buat ini di mana-mana, juga di bilik peribadi.',
              doneTitle: 'Rumah siap!', doneSay: 'Rumah siap! Perkara peribadi kekal di sebalik pintu tertutup.' },
        zh: { title: '隐私小屋', back: '返回', count: '卡片', again: '再玩一次', open: '门开着', closed: '门关上了', doorT: '点一点门',
              pick: '先点一张图片。', next: '现在点一个房间。', rooms: { living: '客厅', bedroom: '卧室', bathroom: '浴室' },
              acts: { eat: '吃饭', read: '看书', dress: '换衣服', shower: '洗澡', toilet: '上厕所', underwear: '穿内裤' },
              ok: '私密的事要在关上门的地方做。', okPublic: '很好！客厅是大家都能用的。', close: '先把门关上。',
              tryPrivate: '客厅是大家的。试试私密的房间。', anywhere: '这件事在哪里都可以做，私密房间也可以。',
              doneTitle: '小屋完成！', doneSay: '小屋完成！私密的事要关上门。' }
    };
    function X() { return TXT[currentLang] || TXT.en; }
    function say(t) { try { (window.msiAutoSpeak || speak)(t); } catch (e) {} }
    function $(id) { return document.getElementById(id); }

    var st = document.createElement('style');
    st.textContent =
        '#privacyHousePage button{font:inherit;color:var(--nu-ink,#333)}' +
        '#privacyHousePage .ph-room{min-height:64px;padding:5px;border:3px solid transparent;border-radius:16px;background:var(--nu-surface,#fff);cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-weight:700;font-size:14px;min-width:0;width:100%;box-sizing:border-box}' +
        '#privacyHousePage .ph-room[data-ready="true"]{border-color:var(--nu-green,#2e7d32)}' +
        '#privacyHousePage .ph-door{min-height:44px;min-width:44px;padding:5px 6px;border:2px solid #b39ddb;border-radius:14px;background:#fff;cursor:pointer;font-weight:700;font-size:12.5px;width:100%;box-sizing:border-box}' +
        '#privacyHousePage .ph-door[aria-pressed="true"]{background:#e8f5e9;border-color:var(--nu-green,#2e7d32)}' +
        '#privacyHousePage .ph-slot{min-height:16px;font-size:18px;line-height:1.1}' +
        '#phCard{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:44px;min-height:44px;padding:6px 10px;border:3px solid transparent;border-radius:18px;background:var(--nu-surface,#fff);cursor:pointer;font-weight:700;font-size:16px;margin:2px auto;max-width:100%;box-sizing:border-box}' +
        '#phCard[aria-pressed="true"]{border-color:var(--nu-green,#2e7d32)}' +
        '#phCard img{width:116px;max-width:100%;height:72px;object-fit:cover;border-radius:12px}#phCard .ph-emoji{font-size:48px;line-height:72px}' +
        '#phDone ul{list-style:none;margin:6px 0 0;padding:0;font-size:14px;text-align:left}' +
        '#phDone .ph-box{background:var(--nu-surface,#fff);border-radius:16px;padding:10px;margin:8px 0}' +
        '@media (prefers-reduced-motion:reduce){#privacyHousePage *{transition:none!important}}';
    document.head.appendChild(st);

    var page = document.createElement('div');
    page.id = 'privacyHousePage';
    page.style.cssText = 'display:none;position:absolute;top:0;left:0;right:0;min-height:100vh;padding:12px 16px 200px 16px;background:linear-gradient(180deg,#EDE7F6 0%,#D1C4E9 100%);overflow-y:auto;z-index:1;box-sizing:border-box;';
    page.innerHTML =
        '<button id="phBack" type="button" style="display:flex;align-items:center;gap:8px;min-height:44px;padding:8px 18px;background:white;border:none;border-radius:30px;cursor:pointer;font-weight:600;font-size:14px;color:#718096;box-shadow:0 2px 10px rgba(0,0,0,0.1);margin-bottom:8px;"><span>←</span><span id="phBackText"></span></button>' +
        '<div style="max-width:420px;margin:0 auto;text-align:center;">' +
            '<h1 id="phTitle" style="font-size:21px;margin:0 0 4px;color:#4527a0;"></h1>' +
            '<div id="phMain">' +
                '<div id="phCount" style="font-weight:700;font-size:14px;color:#4527a0;"></div>' +
                '<button id="phCard" type="button" aria-pressed="false"></button>' +
                '<p id="phMsg" role="status" aria-live="polite" style="font-size:14.5px;line-height:1.3;margin:2px 0;min-height:1.3em;"></p>' +
                '<div id="phRooms" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;align-items:start;"></div>' +
            '</div>' +
            '<div id="phDone" style="display:none;">' +
                '<h2 id="phDoneTitle" style="font-size:22px;margin:0 0 8px;color:#4527a0;"></h2>' +
                '<div id="phSummary"></div>' +
                '<button id="phAgain" type="button" style="min-height:48px;padding:12px 28px;border:none;border-radius:26px;background:#5e35b1;color:white;font-size:17px;font-weight:700;cursor:pointer;margin-top:10px;"></button>' +
            '</div>' +
        '</div>';
    anchor.parentNode.appendChild(page);

    var rooms = $('phRooms');
    ROOMS.forEach(function(r) {
        var col = document.createElement('div');
        col.innerHTML = '<button type="button" class="ph-room" id="phRoom-' + r + '"><span class="ph-icon" aria-hidden="true">' + (r === 'living' ? '🛋️' : r === 'bedroom' ? '🛏️' : '🛁') + '</span><span class="ph-name"></span><span class="ph-slot" aria-hidden="true"></span></button>' +
            (r === 'living' ? '' : '<button type="button" class="ph-door" id="phDoor-' + r + '" aria-pressed="false" style="margin-top:4px;"></button>');
        rooms.appendChild(col);
        $('phRoom-' + r).onclick = function() { tapRoom(r); };
        if (r !== 'living') $('phDoor-' + r).onclick = function() {
            doors[r] = !doors[r]; lastActAt = Date.now();
            if (window.msiClearActivityHint) window.msiClearActivityHint('privacy-house');
            paint();
        };
    });

    var queue = [], idx = 0, picked = false, doors = {}, placed = {}, finished = false, lastActAt = Date.now();
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function reset() {
        queue = shuffle(ACTIONS); idx = 0; picked = false; finished = false; lastActAt = Date.now();
        doors = { bedroom: false, bathroom: false }; placed = { living: [], bedroom: [], bathroom: [] };
        $('phDone').style.display = 'none'; $('phMain').style.display = '';
        if (window.msiClearActivityHint) window.msiClearActivityHint('privacy-house');
    }
    function cur() { return queue[idx]; }
    function privateDoorClosed() { return doors.bedroom || doors.bathroom; }
    // 0: no card picked, 1: private card picked and no private door is closed yet, 2: ready to tap a room (hook for the guide hint)
    window.msiPrivacyHouseStep = function() {
        if (finished || !picked || !cur()) return 0;
        return cur().priv && !privateDoorClosed() ? 1 : 2;
    };
    window.msiPrivacyHouseOpen = function() { return page.style.display !== 'none'; };
    window.msiPrivacyHouseLastActAt = function() { return (page.style.display !== 'none' && !finished) ? lastActAt : 0; };

    function setMsg(t) { $('phMsg').textContent = t; }
    function paint() {
        var t = X(), a = cur();
        $('phBackText').textContent = t.back; $('phTitle').textContent = t.title; $('phAgain').textContent = t.again;
        $('phCount').textContent = idx + ' / ' + ACTIONS.length;
        var card = $('phCard');
        if (a) {
            var imgSrc = a.img ? (window.msiGenderSrc ? window.msiGenderSrc(a.img) : a.img) : '';
            card.dataset.id = a.id; card.dataset.private = a.priv ? 'true' : 'false';
            card.setAttribute('aria-pressed', picked ? 'true' : 'false');
            card.setAttribute('aria-label', t.acts[a.id]);
            card.innerHTML = (a.img ? '<img src="' + imgSrc + '" alt="">' : '<span class="ph-emoji" aria-hidden="true">' + a.emoji + '</span>') + '<span class="ph-label"></span>';
            card.lastChild.textContent = t.acts[a.id];
        }
        ROOMS.forEach(function(r) {
            var b = $('phRoom-' + r);
            b.querySelector('.ph-name').textContent = t.rooms[r];
            b.querySelector('.ph-slot').textContent = placed[r].map(function(id) { return ACTIONS.filter(function(x) { return x.id === id; })[0].emoji || '✓'; }).join(' ');
            b.setAttribute('data-ready', picked ? 'true' : 'false');
            b.setAttribute('aria-label', t.rooms[r] + (r === 'living' ? '' : ', ' + (doors[r] ? t.closed : t.open)));
            if (r !== 'living') {
                var d = $('phDoor-' + r);
                d.textContent = '🚪 ' + (doors[r] ? t.closed : t.open);
                d.setAttribute('aria-pressed', doors[r] ? 'true' : 'false');
                d.setAttribute('aria-label', t.rooms[r] + ': ' + t.doorT + ', ' + (doors[r] ? t.closed : t.open));
            }
        });
        if (finished) renderDone();
    }
    function renderDone() {
        var t = X(), s = $('phSummary'); s.innerHTML = '';
        $('phDoneTitle').textContent = t.doneTitle;
        ROOMS.forEach(function(r) {
            var box = document.createElement('div'); box.className = 'ph-box'; box.setAttribute('data-room', r);
            var h = document.createElement('strong'); h.textContent = t.rooms[r]; box.appendChild(h);
            var ul = document.createElement('ul');
            placed[r].forEach(function(id) { var li = document.createElement('li'); li.textContent = '✓ ' + t.acts[id]; ul.appendChild(li); });
            box.appendChild(ul); s.appendChild(box);
        });
    }
    function finish() {
        finished = true; picked = false;
        $('phMain').style.display = 'none'; $('phDone').style.display = 'block';
        paint(); say(X().doneSay);
    }
    function pick() {
        if (finished) return;
        lastActAt = Date.now();
        if (window.msiClearActivityHint) window.msiClearActivityHint('privacy-house');
        picked = !picked; paint();
        setMsg(picked ? X().next : X().pick);
        if (picked) say(X().acts[cur().id] + '. ' + X().next);
    }
    function tapRoom(room) {
        var t = X();
        if (finished) return;
        lastActAt = Date.now();
        if (!picked) {
            setMsg(t.pick);
            if (window.msiGuideHint) window.msiGuideHint('privacy-house', 0);
            else say(t.pick);
            return; // no card yet: the hint, never an error
        }
        var a = cur(), door = room === 'living' ? false : !!doors[room];
        var res = window.msiPrivacyCheck({ private: a.priv }, room, door);
        if (res === 'tryPrivate') {
            setMsg(t.tryPrivate);
            if (window.msiGuideHint) window.msiGuideHint('privacy-house', privateDoorClosed() ? 2 : 1);
            else say(t.tryPrivate);
            return; // the card stays
        }
        if (window.msiClearActivityHint) window.msiClearActivityHint('privacy-house');
        if (res === 'closeDoor') doors[room] = true; // the door closes by itself and the action counts as placed
        placed[room].push(a.id);
        var msg = res === 'closeDoor' ? t.close + ' ' + t.ok : res === 'ok' ? (a.priv ? t.ok : t.okPublic) : t.anywhere;
        idx++; picked = false;
        if (idx >= queue.length) { finish(); return; }
        paint(); setMsg(msg); say(msg);
    }

    $('phCard').onclick = pick;
    $('phBack').onclick = function() { reset(); renderSubModules(1); };
    $('phAgain').onclick = function() { reset(); paint(); setMsg(X().pick); };

    var origShow = window.showPage;
    window.showPage = function(pageId) {
        var r = origShow.apply(this, arguments);
        if (pageId === 'privacyHouse') {
            page.style.display = 'block'; reset(); paint(); setMsg(X().pick); window.scrollTo(0, 0);
        } else if (page.style.display !== 'none') {
            page.style.display = 'none'; reset();
        }
        return r;
    };
    var origLang = window.updateLanguage;
    window.updateLanguage = function() { var r = origLang.apply(this, arguments); paint(); if (!picked && !finished) setMsg(X().pick); return r; };
    reset(); paint();
})();
