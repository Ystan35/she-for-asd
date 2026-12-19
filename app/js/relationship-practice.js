// ===== Relationship Practice: put each person in the right circle, from simple to hard =====
(function() {
    var page = document.getElementById('relationshipPracticePage'); if (!page) return;
    var wrap = page.querySelector('div[style*="max-width: 400px"]'); if (!wrap) return;
    ['questionCard', 'optionsContainer', 'progressText'].forEach(function(id) { var e = document.getElementById(id); if (e) e.classList.add('rp-old'); });
    var game = document.createElement('div'); game.id = 'rpGame'; wrap.insertBefore(game, wrap.firstChild);

    var S = {
        en: { title: 'My Circles - Practice', sub: 'Put each person in the right circle.', lvl: 'Level {n} of {t}', names: ['Simple', 'Medium', 'Hard'],
              ask: 'Where does {name} belong? Tap a circle.', right: 'Yes! {name} is in the {ring} circle.', wrong: 'Not this one. {ring}: {who}', again: 'Try another circle.', look: 'Look at the blue circle.',
              next: 'Next person', nextLevel: 'Next level', done: 'Level {n} complete!', all: 'You placed everyone!', replay: 'Play again', me: 'Me', listen: 'Listen' },
        my: { title: 'Bulatan Saya - Latihan', sub: 'Letakkan setiap orang dalam bulatan yang betul.', lvl: 'Tahap {n} daripada {t}', names: ['Mudah', 'Sederhana', 'Sukar'],
              ask: 'Di manakah {name} berada? Tekan satu bulatan.', right: 'Betul! {name} berada dalam bulatan {ring}.', wrong: 'Bukan yang ini. {ring}: {who}', again: 'Cuba bulatan lain.', look: 'Lihat bulatan biru.',
              next: 'Orang seterusnya', nextLevel: 'Tahap seterusnya', done: 'Tahap {n} selesai!', all: 'Anda telah meletakkan semua orang!', replay: 'Main lagi', me: 'Saya', listen: 'Dengar' },
        zh: { title: '我的圈子 - 练习', sub: '把每个人放进正确的圈里。', lvl: '第 {n} 关，共 {t} 关', names: ['简单', '中等', '较难'],
              ask: '{name}属于哪一个圈？请点一个圈。', right: '对了！{name}在“{ring}”圈里。', wrong: '不是这个。{ring}：{who}', again: '再试试别的圈。', look: '看看蓝色的圈。',
              next: '下一个人', nextLevel: '下一关', done: '第 {n} 关完成！', all: '你把大家都放好了！', replay: '再玩一次', me: '我', listen: '听' }
    };
    var WHO = {
        en: ['They live with you or are your family: Mom, Dad, grandparents, brothers and sisters.', 'You play with them and you like them.', 'You see them at school.', 'Teachers, doctors and coaches help you. It is their job.', 'People you do not know, like a delivery rider or a taxi driver.'],
        my: ['Mereka tinggal bersama anda atau keluarga anda: Emak, Ayah, datuk, nenek, adik-beradik.', 'Anda bermain dengan mereka dan anda suka mereka.', 'Anda berjumpa mereka di sekolah.', 'Guru, doktor dan jurulatih membantu anda. Itu kerja mereka.', 'Orang yang anda tidak kenal, seperti penghantar makanan atau pemandu teksi.'],
        zh: ['和你住在一起或是你的家人：妈妈、爸爸、爷爷奶奶、兄弟姐妹。', '你和他们一起玩，你喜欢他们。', '你在学校见到他们。', '老师、医生和教练帮助你，这是他们的工作。', '你不认识的人，比如送餐员或出租车司机。']
    };
    var TOUCH = {
        en: ['You can hug them.', 'A high five is OK. Ask before a hug.', 'Wave or say hi.', 'A handshake. A doctor checks you only with Mom or Dad there.', 'No touch. Keep a safe distance.'],
        my: ['Anda boleh memeluk mereka.', 'High five OK. Tanya dulu sebelum memeluk.', 'Lambai atau kata hai.', 'Berjabat tangan. Doktor memeriksa anda hanya dengan Emak atau Ayah ada bersama.', 'Jangan sentuh. Jaga jarak selamat.'],
        zh: ['可以拥抱他们。', '可以击掌。拥抱前先问一问。', '挥挥手或打招呼。', '可以握手。医生检查时，要有爸爸妈妈在场。', '不要触碰，保持安全距离。']
    };
    function T() { return S[window.currentLang] || S.en; }
    function tr() { return translations[window.currentLang] || translations.en; }
    function fmt(s, o) { return s.replace(/\{(\w+)\}/g, function(m, k) { return o[k]; }); }
    function ringName(i) { return tr()['relationshipTitle' + (i + 1)] || ''; }
    function lang() { return S[window.currentLang] ? window.currentLang : 'en'; }

    var COL = [{ f: '#F8BBD0', s: '#AD1457' }, { f: '#B2DFDB', s: '#00695C' }, { f: '#FFE0B2', s: '#a43a00' }, { f: '#D1C4E9', s: '#4527A0' }, { f: '#E0E0E0', s: '#424242' }];
    function rin(i) { var lv = LV[st.lvl], n = lv.rings.length, s = 180 / n; return 34 + lv.rings.indexOf(i) * s; }
    function rout(i) { return rin(i) + 180 / LV[st.lvl].rings.length; }

    // ---------- drawn people ----------
    function eyes(o) { return '<circle cx="51" cy="58" r="2.8" fill="#3E2723"/><circle cx="69" cy="58" r="2.8" fill="#3E2723"/><path d="M50 67 Q60 76 70 67" stroke="#8D4E3A" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="44" cy="65" r="4" fill="#FF8A80" opacity=".35"/><circle cx="76" cy="65" r="4" fill="#FF8A80" opacity=".35"/>'; }
    function glasses() { return '<circle cx="51" cy="58" r="8.5" fill="none" stroke="#37474F" stroke-width="2"/><circle cx="69" cy="58" r="8.5" fill="none" stroke="#37474F" stroke-width="2"/><path d="M59.5 58 H60.5" stroke="#37474F" stroke-width="2"/>'; }
    function bust(o) {
        var s = o.skin || '#F2C9A5', h = '';
        h += '<path d="M16 124 C16 94 38 86 60 86 C82 86 104 94 104 124 Z" fill="' + o.shirt + '"/>';
        if (o.stripes) h += '<rect x="34" y="96" width="52" height="5" fill="#FFF59D"/><rect x="34" y="108" width="52" height="5" fill="#FFF59D"/>';
        if (o.coat) h += '<path d="M60 86 L46 124 M60 86 L74 124" stroke="#CFD8DC" stroke-width="2.5" fill="none"/><path d="M42 90 Q42 112 60 112 Q78 112 78 90" stroke="#455A64" stroke-width="3" fill="none"/><circle cx="60" cy="114" r="4" fill="#90A4AE"/>';
        if (o.straps) h += '<path d="M40 88 L38 124 M80 88 L82 124" stroke="#37474F" stroke-width="5" fill="none"/>';
        h += '<rect x="52" y="74" width="16" height="16" rx="6" fill="' + s + '"/>';
        if (o.hair === 'long') h += '<path d="M30 58 C28 26 92 26 90 58 L96 100 L24 100 Z" fill="' + o.hc + '"/>';
        h += '<ellipse cx="60" cy="56" rx="24" ry="27" fill="' + s + '"/>';
        if (o.hair === 'short' || o.hair === 'bun' || o.hair === 'long') h += '<path d="M35 52 C33 26 87 26 85 52 C78 40 44 40 35 52 Z" fill="' + o.hc + '"/>';
        if (o.hair === 'bun') h += '<circle cx="60" cy="24" r="11" fill="' + o.hc + '"/>';
        if (o.hair === 'spiky') h += '<path d="M34 54 L38 30 L47 42 L55 24 L63 40 L74 26 L78 42 L86 34 L86 54 C78 42 44 42 34 54 Z" fill="' + o.hc + '"/>';
        if (o.hair === 'sides') h += '<path d="M35 58 C32 44 38 38 42 40 L42 62 Z M85 58 C88 44 82 38 78 40 L78 62 Z" fill="' + o.hc + '"/>';
        h += eyes(o);
        if (o.glasses) h += glasses();
        if (o.helmet) h += '<path d="M32 54 C32 20 88 20 88 54 Z" fill="#FBC02D"/><rect x="32" y="48" width="56" height="7" rx="3" fill="#F9A825"/>';
        if (o.cap) h += '<path d="M34 50 C34 22 86 22 86 50 Z" fill="' + o.cap + '"/><rect x="58" y="44" width="36" height="8" rx="4" fill="' + o.cap + '"/>';
        if (o.whistle) h += '<path d="M60 88 V98" stroke="#FDD835" stroke-width="2"/><circle cx="60" cy="102" r="5" fill="#FDD835" stroke="#F9A825" stroke-width="1.5"/>';
        if (o.taxi) h += '<rect x="68" y="98" width="42" height="20" rx="5" fill="#FDD835" stroke="#F9A825" stroke-width="1.5"/><text x="89" y="112" text-anchor="middle" font-size="12" font-weight="700" fill="#212121" font-family="sans-serif">TAXI</text>';
        if (o.box) h += '<rect x="66" y="98" width="42" height="24" rx="3" fill="#D7A86E" stroke="#A1887F" stroke-width="2"/><path d="M66 108 H108" stroke="#A1887F" stroke-width="2"/>';
        if (o.book) h += '<rect x="64" y="100" width="34" height="22" rx="2" fill="#095fa5"/><rect x="68" y="104" width="26" height="3" fill="#E3F2FD"/><rect x="68" y="110" width="20" height="3" fill="#E3F2FD"/>';
        return h;
    }
    function group(inner) { return '<g>' + inner + '</g>'; }
    function mini(o, tx, ty, sc) { return '<g transform="translate(' + tx + ' ' + ty + ') scale(' + sc + ')">' + bust(o) + '</g>'; }
    var ART = {
        dad: function() { return bust({ shirt: '#1E88E5', hair: 'short', hc: '#3E2723', skin: '#E8B98D' }); },
        mom: function() { return bust({ shirt: '#e2175b', hair: 'long', hc: '#3E2723', skin: '#F2C9A5' }); },
        grandparents: function() { return mini({ shirt: '#7E57C2', hair: 'bun', hc: '#BDBDBD', glasses: true }, -16, 14, 0.7) + mini({ shirt: '#455A64', hair: 'sides', hc: '#EEEEEE', glasses: true, skin: '#E8B98D' }, 38, 14, 0.7); },
        friend: function() { return bust({ shirt: '#FDD835', hair: 'spiky', hc: '#6D4C41', skin: '#F2C9A5' }); },
        classmates: function() { return mini({ shirt: '#3a833e', hair: 'short', hc: '#3E2723' }, -22, 24, 0.55) + mini({ shirt: '#b12a00', hair: 'long', hc: '#6D4C41', skin: '#E8B98D' }, 52, 24, 0.55) + mini({ shirt: '#095fa5', hair: 'spiky', hc: '#212121', skin: '#C98F63' }, 15, 8, 0.7); },
        teacher: function() { return bust({ shirt: '#37833a', hair: 'bun', hc: '#5D4037', glasses: true, book: true }); },
        doctor: function() { return bust({ shirt: '#FFFFFF', coat: true, hair: 'short', hc: '#212121', skin: '#E8B98D' }); },
        coach: function() { return bust({ shirt: '#FB8C00', cap: '#a43a00', whistle: true, skin: '#C98F63' }); },
        deliveryman: function() { return bust({ shirt: '#b12a00', stripes: true, helmet: true, box: true, skin: '#E8B98D' }); },
        taxi: function() { return bust({ shirt: '#546E7A', cap: '#37474F', taxi: true, skin: '#F2C9A5' }); },
        passerby: function() { return bust({ shirt: '#78909C', straps: true, hair: 'short', hc: '#4E342E', skin: '#E8B98D' }); }
    };
    var BG = { dad: '#E3F2FD', mom: '#FCE4EC', grandparents: '#EDE7F6', friend: '#FFFDE7', classmates: '#E8F5E9', teacher: '#E8F5E9', doctor: '#E0F7FA', coach: '#FFF3E0', deliveryman: '#FBE9E7', taxi: '#FFFDE7', passerby: '#ECEFF1' };
    function art(id, size) { return '<svg viewBox="0 0 120 120" width="' + size + '" height="' + size + '" aria-hidden="true"><defs><clipPath id="rpc' + id + size + '"><circle cx="60" cy="60" r="60"/></clipPath></defs><g clip-path="url(#rpc' + id + size + ')"><rect width="120" height="120" fill="' + BG[id] + '"/>' + ART[id]() + '</g></svg>'; }

    // ---------- people and levels ----------
    var P = { dad: ['questionDad', 0], mom: ['questionMom', 0], grandparents: ['questionGrandparents', 0], friend: ['questionFriend', 1], classmates: ['questionClassmates', 2],
              teacher: ['questionTeacher', 3], doctor: ['questionDoctor', 3], coach: ['questionCoach', 3], deliveryman: ['questionDeliveryman', 4], taxi: ['questionTaxi', 4], passerby: ['questionPasserby', 4] };
    var LV = [
        { rings: [0, 4], people: ['mom', 'taxi', 'dad', 'passerby'] },
        { rings: [0, 1, 2, 4], people: ['grandparents', 'friend', 'classmates', 'deliveryman'] },
        { rings: [0, 1, 2, 3, 4], people: ['teacher', 'friend', 'doctor', 'passerby', 'coach'] }
    ];
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function pname(id) { return tr()[P[id][0]] || id; }

    var st = { lvl: 0, order: [], idx: 0, tries: 0, done: false, placed: [], phase: 'play', out: null, flash: -1, help: -1, focusNext: false };
    function newLevel(l) { st.lvl = l; st.order = shuffle(LV[l].people); st.idx = 0; st.tries = 0; st.done = false; st.placed = []; st.phase = 'play'; st.flash = -1; st.help = -1; st.out = null; }
    function cur() { return st.order[st.idx]; }
    function curMsg() {
        var t = T(), L = lang(), id = cur(), o = st.out;
        if (!o) return fmt(t.ask, { name: pname(id) });
        if (o.k === 'right') return fmt(t.right, { name: pname(id), ring: ringName(o.ring) }) + ' ' + TOUCH[L][o.ring];
        return fmt(t.wrong, { ring: ringName(o.ring), who: WHO[L][o.ring] }) + ' ' + t.again + (st.help >= 0 ? ' ' + t.look : '');
    }
    function say(text) { try { if (window.speak) speak(text); } catch (e) {} }

    // ---------- drawing ----------
    function wheel() {
        var lv = LV[st.lvl], h = '<defs><clipPath id="rpMe"><circle cx="220" cy="220" r="30"/></clipPath><clipPath id="rpTok"><circle cx="60" cy="60" r="60"/></clipPath></defs>';
        for (var i = 4; i >= 0; i--) {
            if (lv.rings.indexOf(i) < 0) continue;
            var r = rout(i);
            var w = i === st.help ? 5 : (i === st.flash ? 5 : 2), stroke = i === st.help ? '#1565C0' : (i === st.flash ? '#F9A825' : COL[i].s);
            h += '<circle cx="220" cy="220" r="' + r + '" fill="' + COL[i].f + '" stroke="' + stroke + '" stroke-width="' + w + '" data-ring="' + i + '" aria-hidden="true" style="cursor:pointer"/>';
        }
        h += '<circle cx="220" cy="220" r="34" fill="#FFF59D" stroke="#F9A825" stroke-width="3" pointer-events="none"/><image href="5.1 me.jpg" x="190" y="190" width="60" height="60" clip-path="url(#rpMe)" pointer-events="none"/>';
        lv.rings.forEach(function(i) { var y = 220 - (rin(i) + rout(i)) / 2; h += '<text x="220" y="' + y + '" text-anchor="middle" dominant-baseline="central" font-size="15" font-weight="700" fill="' + COL[i].s + '" pointer-events="none">' + ringName(i) + '</text>'; });
        var ang = [40, 150, 220, 320, 100];
        st.placed.forEach(function(p, k) {
            var a = ang[k % ang.length] * Math.PI / 180, rr = (rin(p.ring) + rout(p.ring)) / 2, x = 220 + rr * Math.cos(a), y = 220 + rr * Math.sin(a);
            h += '<g transform="translate(' + (x - 17) + ' ' + (y - 17) + ')" pointer-events="none"><circle cx="17" cy="17" r="18" fill="#fff" stroke="' + COL[p.ring].s + '" stroke-width="2"/><svg x="2" y="2" width="30" height="30" viewBox="0 0 120 120"><g clip-path="url(#rpTok)">' + '<rect width="120" height="120" fill="' + BG[p.id] + '"/>' + ART[p.id]() + '</g></svg></g>';
        });
        return h;
    }
    function render() {
        var ae = document.activeElement, keep = null;
        if (ae && game.contains(ae)) keep = ae.id ? '#' + ae.id : (ae.parentNode.id === 'rpChips' ? '#rpChips [data-ring="' + ae.getAttribute('data-ring') + '"]' : null);
        var t = T(), lv = LV[st.lvl], id = cur(), L = lang();
        var dots = ''; lv.people.forEach(function(_, k) { dots += '<i class="' + (k < st.idx || (k === st.idx && st.done) ? 'on' : '') + '"></i>'; });
        var side = '<div class="rp-lvl"><b>' + fmt(t.lvl, { n: st.lvl + 1, t: LV.length }) + ' · ' + t.names[st.lvl] + '</b><span class="rp-dots" aria-hidden="true">' + dots + '</span></div>';
        if (st.phase === 'level') {
            var last = st.lvl === LV.length - 1;
            side += '<div class="rp-card rp-fin"><div class="rp-big" aria-hidden="true">🎉</div><h2>' + (last ? t.all : fmt(t.done, { n: st.lvl + 1 })) + '</h2><button type="button" id="rpGo" class="rp-btn">' + (last ? t.replay : t.nextLevel) + '</button></div>';
        } else {
            var tt = tr(), fb = st.out ? '<div class="rp-fb ' + (st.out.k === 'right' ? 'ok' : 'try') + '" role="status">' + (st.out.k === 'right' ? '✔ ' + (tt.feedbackCorrect || 'Correct!') : '↻ ' + (tt.feedbackWrong || 'Try again!')) + '</div>' : '';
            side += '<div class="rp-card' + (st.done ? ' ok' : (st.tries ? ' try' : '')) + '">' + fb + '<div class="rp-art">' + art(id, 150) + '</div>' +
                '<div class="rp-name"><h2>' + pname(id) + '</h2><button type="button" id="rpListen" aria-label="' + t.listen + '">🔊</button></div>' +
                '<p id="rpMsg" role="status">' + curMsg() + '</p></div>';
            side += '<div id="rpChips">' + lv.rings.map(function(i) { return '<button type="button" data-ring="' + i + '"' + (i === st.help ? ' class="rp-help"' : '') + ' style="border-color:' + COL[i].s + ';background:' + COL[i].f + ';color:' + COL[i].s + '">' + (i === st.help ? '👉 ' : '') + ringName(i) + '</button>'; }).join('') + '</div>';
        }
        game.innerHTML = '<div id="rpWheel"><svg id="rpSvg" viewBox="0 0 440 440" role="img" aria-label="' + t.title + '">' + wheel() + '</svg></div><div id="rpSide">' + side + '</div>';
        bind();
        var k = keep && game.querySelector(keep); if (k) k.focus();
        var f = st.focusNext && game.querySelector('#rpNext, #rpGo'); if (f) f.focus(); st.focusNext = false;
    }
    function bind() {
        var t = T(), id = cur();
        [].forEach.call(game.querySelectorAll('[data-ring]'), function(c) {
            c.onclick = function() { choose(+c.getAttribute('data-ring')); };
            c.onkeydown = function(e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(+c.getAttribute('data-ring')); } };
        });
        var l = document.getElementById('rpListen'); if (l) l.onclick = function() { say(curMsg()); };
        var g = document.getElementById('rpGo'); if (g) { g.onclick = function() { newLevel(st.lvl === LV.length - 1 ? 0 : st.lvl + 1); render(); say(fmt(t.ask, { name: pname(cur()) })); }; }
    }
    function choose(i) {
        if (st.done || st.phase !== 'play') return;
        var t = T(), L = lang(), id = cur(), right = P[id][1];
        if (i === right) {
            st.done = true; st.flash = -1; st.help = -1; st.placed.push({ id: id, ring: i }); st.out = { k: 'right', ring: i }; st.focusNext = true;
            if (window.msiRecord) msiRecord('5-1', id, true);
            render(); donePopup(false);
        } else {
            st.tries++; st.flash = i; st.out = { k: 'wrong', ring: i };
            if (window.msiRecord) msiRecord('5-1', id, false);
            if (st.tries >= 2) { // 2nd wrong tap: show the right answer instead of leaving the child stuck
                st.done = true; st.flash = -1; st.help = -1; st.placed.push({ id: id, ring: right }); st.out = { k: 'right', ring: right };
                render(); donePopup(true); return;
            }
            render(); say(curMsg());
            setTimeout(function() { if (st.flash === i && !st.done) { st.flash = -1; render(); } }, 1400);
        }
    }
    function donePopup(reveal) {
        var tt = tr(), t = T();
        msiChoicePopup.open({ tone: reveal ? 'reveal' : 'ok', title: reveal ? msiPopText('right') + ' ' + ringName(P[cur()][1]) : (tt.feedbackCorrect || 'Correct!'), say: curMsg(),
            choices: [{ id: 'rpNext', label: t.next + ' ›', primary: true, onPick: next }] });
    }
    function next() {
        st.idx++; st.tries = 0; st.done = false; st.flash = -1; st.help = -1; st.out = null;
        if (st.idx >= LV[st.lvl].people.length) { st.phase = 'level'; st.focusNext = true; if (st.lvl === LV.length - 1 && window.msiTaskDone) msiTaskDone('5-1'); }
        render();
        if (st.phase === 'play') say(fmt(T().ask, { name: pname(cur()) })); else say(st.lvl === LV.length - 1 ? T().all : fmt(T().done, { n: st.lvl + 1 }));
    }
    function labels() {
        var t = T(), tt = tr();
        var ti = document.getElementById('practiceTitle'), su = document.getElementById('practiceSubtitle'); if (ti) ti.textContent = t.title; if (su) su.textContent = t.sub;
        var b = page.querySelector('[data-key="back"]'); if (b) b.textContent = tt.back || 'Back';
        var m = page.querySelector('[data-key="backToModule"]'); if (m) m.textContent = tt.backToModule || 'Back to Module';
    }

    var fresh = true, started = false, osp = window.showPage;
    window.showPage = function(pg) { if (!/^relationshipPractice(Page)?$/.test(String(pg || ''))) fresh = true; return osp.apply(this, arguments); };
    window.updatePracticePage = function() {
        labels();
        if (fresh || !started) { fresh = false; started = true; newLevel(0); render(); setTimeout(function() { if (page.style.display !== 'none') say(fmt(T().ask, { name: pname(cur()) })); }, 600); }
        else render();
    };
})();
