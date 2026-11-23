// Mini-game engine for My Safety Island. A game is a data entry; a template draws it.
// Rules: tap only, no timers, no fail state. 1st wrong tap = hint, 2nd wrong tap = reveal the right answer.
// Design: docs/superpowers/specs/2026-11-23-more-games-design.md
(function() {
    var games = [], templates = {}, play = null, listModule = 2;

    var STR = {
        en: { changeStrong: 'Getting stronger', gamesTry: 'Try again.', r12: 'Private places have a door that closes, like a bathroom or a bedroom. Public places are for everyone.', r21t: 'Friendly and caring touch feels safe. Medical touch is from a doctor with a trusted adult. Harmful touch is never OK.', r21s: 'Green touch is OK. Yellow means check with a trusted adult. Red is not OK: say STOP and tell.', r31: 'Look at the eyes and the mouth. They show the feeling.', r32: 'The body gives clues. Look at the face and the body.', r41: 'Growing up changes our body. This is normal.', r51: 'Family live with you. Friends play with you. Teachers help you learn.', r22: 'First say no. Then move away. Then tell a trusted adult.', r23: 'We can tell Mom or Dad, a teacher, the police or a doctor.', r24: 'Say NO, move away, and tell a trusted adult.', r33: 'Take a deep breath first. Then ask for help.', r52: 'You can say no, thank you, and tell a trusted adult.', gamesCard: 'Games', gamesCardSub: 'Practise with fun games', gamesListTitle: 'Games', gamesBack: 'Back', gamesAgain: 'Play again', gamesContinue: 'Continue', gamesDone: 'Well done!', gamesCongrats: 'Great job! You finished the game.', gamesToModule: 'Back to module', gamesYes: 'Yes!', gamesReveal: 'This is the right answer.', gamesHint: 'Try again. Look at the picture.', gamesOf: 'of' },
        my: { changeStrong: 'Makin kuat', gamesTry: 'Cuba lagi.', r12: 'Tempat peribadi ada pintu yang boleh ditutup, seperti bilik air atau bilik tidur. Tempat awam untuk semua orang.', r21t: 'Sentuhan mesra dan penyayang terasa selamat. Sentuhan perubatan datang daripada doktor bersama orang dewasa yang dipercayai. Sentuhan merbahaya tidak pernah OK.', r21s: 'Sentuhan hijau OK. Kuning bermaksud tanya orang dewasa yang dipercayai. Merah tidak OK: kata BERHENTI dan beritahu.', r31: 'Lihat mata dan mulut. Ia menunjukkan perasaan.', r32: 'Badan memberi petunjuk. Lihat muka dan badan.', r41: 'Membesar mengubah badan kita. Ini normal.', r51: 'Keluarga tinggal bersama anda. Kawan bermain dengan anda. Guru membantu anda belajar.', r22: 'Mula-mula kata tidak. Kemudian beredar. Kemudian beritahu orang dewasa yang dipercayai.', r23: 'Kita boleh beritahu Emak atau Ayah, guru, polis atau doktor.', r24: 'Kata TIDAK, beredar, dan beritahu orang dewasa yang dipercayai.', r33: 'Tarik nafas dalam-dalam dahulu. Kemudian minta tolong.', r52: 'Anda boleh kata tidak, terima kasih, dan beritahu orang dewasa yang dipercayai.', gamesCard: 'Permainan', gamesCardSub: 'Berlatih dengan permainan yang menyeronokkan', gamesListTitle: 'Permainan', gamesBack: 'Kembali', gamesAgain: 'Main lagi', gamesContinue: 'Teruskan', gamesDone: 'Bagus!', gamesCongrats: 'Syabas! Anda telah menamatkan permainan ini.', gamesToModule: 'Kembali ke modul', gamesYes: 'Betul!', gamesReveal: 'Ini jawapan yang betul.', gamesHint: 'Cuba lagi. Lihat gambar itu.', gamesOf: 'daripada' },
        zh: { changeStrong: '变强壮', gamesTry: '再试一次。', r12: '私密的地方有可以关上的门，比如浴室或卧室。公共的地方是给大家用的。', r21t: '友好和关爱的触碰让人感觉安全。医疗触碰来自医生，并且有可信任的大人在场。有害的触碰永远不可以。', r21s: '绿灯的触碰可以。黄灯要问可信任的大人。红灯不可以：说“停”，然后告诉大人。', r31: '看眼睛和嘴巴，它们会显示感觉。', r32: '身体会给出线索。看看脸和身体。', r41: '长大会让身体发生变化。这是正常的。', r51: '家人和你住在一起。朋友和你一起玩。老师帮助你学习。', r22: '先说不。然后走开。再告诉可信任的大人。', r23: '我们可以告诉爸爸或妈妈、老师、警察或医生。', r24: '说不，走开，告诉可信任的大人。', r33: '先深呼吸。然后请人帮忙。', r52: '你可以说“不，谢谢”，并告诉可信任的大人。', gamesCard: '游戏', gamesCardSub: '用有趣的游戏来练习', gamesListTitle: '游戏', gamesBack: '返回', gamesAgain: '再玩一次', gamesContinue: '继续', gamesDone: '做得好！', gamesCongrats: '太棒了！你完成了这个游戏。', gamesToModule: '返回模块', gamesYes: '对！', gamesReveal: '这是正确答案。', gamesHint: '再试一次。看看图片。', gamesOf: '共' }
    };
    window.msiGamesAddStrings = function(s) { Object.keys(s).forEach(function(l) { Object.assign(translations[l], s[l]); }); };
    msiGamesAddStrings(STR);

    function t(k) { var T = translations[currentLang] || translations.en; return T[k] || translations.en[k] || k; }
    function el(id) { return document.getElementById(id); }

    function nextStep(wrongSoFar, correct) { return correct ? 'correct' : (wrongSoFar >= 1 ? 'reveal' : 'hint'); }
    function register(g) { games.push(g); }
    function listFor(m) { return games.filter(function(g) { return g.module === Number(m); }).sort(function(a, b) { return a.id < b.id ? -1 : 1; }); }
    function find(id) { return games.filter(function(g) { return g.id === id; })[0]; }

    function speakBtn(text) {
        var b = document.createElement('button');
        b.textContent = '🔊'; b.setAttribute('aria-label', t('msiListen'));
        b.style.cssText = 'min-width:48px;min-height:48px;border:none;border-radius:50%;background:white;font-size:20px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.15);';
        b.onclick = function(e) { e.stopPropagation(); speak(text); };
        return b;
    }

    function renderList() {
        var host = el('gamesList'), md = subModulesData[listModule];
        host.innerHTML = '';
        el('gamesListTitle').textContent = '🎮 ' + t('gamesListTitle') + ' · ' + (t(md.titleKey) || md.title);
        el('gamesBackText').textContent = t('gamesBack');
        listFor(listModule).forEach(function(g) {
            var b = document.createElement('button');
            b.className = 'game-card'; b.setAttribute('aria-label', t(g.titleKey));
            b.style.cssText = 'display:flex;align-items:center;gap:12px;min-height:64px;padding:14px 18px;border:none;border-radius:14px;background:white;font-size:16px;font-weight:700;color:#1565C0;text-align:left;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.1);';
            var i = document.createElement('span'); i.style.fontSize = '30px'; i.textContent = g.icon;
            var s = document.createElement('span'); s.textContent = t(g.titleKey);
            b.appendChild(i); b.appendChild(s);
            b.onclick = function() { open(g.id); };
            host.appendChild(b);
        });
    }

    function updateDots() {
        var n = play.round.items.length, d = Object.keys(play.done).length;
        el('gameDots').textContent = Math.min(d + 1, n) + ' ' + t('gamesOf') + ' ' + n;
    }

    function finish() {
        var r = el('gameResult');
        r.innerHTML = '';
        var h = document.createElement('div'); h.textContent = '⭐ ' + t('gamesDone'); h.style.cssText = 'font-size:24px;font-weight:800;color:#2E7D32;margin:16px 0;';
        var g = play.g, congrats = document.createElement('p');
        congrats.textContent = t('gamesCongrats'); congrats.style.cssText = 'font-size:17px;font-weight:700;color:#33691E;margin:0 0 14px;';
        function btn(id, label, primary, fn) {
            var b = document.createElement('button'); b.id = id; b.textContent = label; b.onclick = fn;
            b.style.cssText = 'min-height:48px;padding:12px 28px;border-radius:30px;font-size:16px;font-weight:700;cursor:pointer;' + (primary ? 'border:none;background:#1976D2;color:white;' : 'border:3px solid #1976D2;background:white;color:#1976D2;');
            return b;
        }
        var row = document.createElement('div'); row.style.cssText = 'display:flex;gap:12px;flex-wrap:wrap;justify-content:center;';
        row.appendChild(btn('gameToModule', t('gamesToModule'), true, function() { renderSubModules(g.module); }));
        row.appendChild(btn('gameAgain', t('gamesAgain'), false, function() { open(g.id); }));
        r.appendChild(h); r.appendChild(speakBtn(t('gamesDone') + ' ' + t('gamesCongrats'))); r.appendChild(congrats); r.appendChild(row);
        speak(t('gamesDone') + ' ' + t('gamesCongrats'));
    }

    var RULE = { '1-2-place': 'r12', '2-1-types': 'r21t', '2-1-sort': 'r21s', '3-1-face': 'r31', '3-2-body': 'r32', '4-1-change': 'r41', '5-1-people': 'r51', '5-1-touch': 'r53', '2-2-order': 'r22', '2-3-match': 'r23', '2-4-pick': 'r24', '3-3-pick': 'r33', '5-2-pick': 'r52' };
    function api(p) {
        return {
            isDone: function(id) { return !!p.done[id]; },
            answer: function(id, correct) {
                if (p.done[id]) return null; // double taps on a finished item count once
                var w = p.wrong[id] || 0, now = Date.now();
                // a fast double-tap on a wrong answer is one answer, so the child still gets the retry hint
                if (!correct && p.last[id] && now - p.last[id] < 400) return null;
                var step = nextStep(w, correct);
                if (!correct) { p.wrong[id] = w + 1; p.last[id] = now; }
                if (window.msiRecord) msiRecord('g:' + p.g.id, id, correct);
                var hintEl = el('gameHint'), rk = RULE[p.g.id], rule = rk ? ' ' + t(rk) : ''; // the rule is said calmly, never just "wrong"
                var msg = step === 'hint' ? '✗ ' + (rk ? t('gamesTry') + rule : t('gamesHint')) : step === 'correct' ? '✓ ' + t('gamesYes') : '✓ ' + t('gamesReveal') + rule;
                hintEl.textContent = msg; hintEl.style.color = step === 'hint' ? '#BF360C' : '#2E7D32'; hintEl.style.fontWeight = '800';
                if (!(step === 'correct' && Object.keys(p.done).length + 1 >= p.round.items.length)) speak(msg.slice(2)); // the last answer is followed by the Well done voice
                if (step !== 'hint') {
                    p.done[id] = 1; if (p.g.type !== 'pick' && p.g.type !== 'sort') updateDots(); // pick and sort move its counter on Next, so it never reads 2 of 3 under the old question
                    if (Object.keys(p.done).length >= p.round.items.length) finish();
                }
                return step;
            }
        };
    }

    function renderPlay() {
        var p = play, host = el('gamePlayHost');
        host.innerHTML = ''; host.className = '';
        el('gamePlayBackText').textContent = t('gamesBack');
        el('gameHint').textContent = ''; el('gameResult').innerHTML = '';
        if (!p) { el('gamePlayTitle').textContent = '🎮 ' + t('gamesListTitle'); el('gameDots').textContent = ''; el('gamePrompt').innerHTML = ''; return; }
        el('gamePlayTitle').textContent = p.g.icon + ' ' + t(p.g.titleKey);
        var pr = el('gamePrompt'); pr.innerHTML = '';
        var txt = document.createElement('span'); txt.textContent = t(p.round.promptKey);
        pr.appendChild(txt); pr.appendChild(speakBtn(t(p.round.promptKey)));
        updateDots();
        templates[p.g.type](host, p.round, api(p));
        if (Object.keys(p.done).length >= p.round.items.length) finish();
    }

    function open(id) {
        var g = find(id);
        play = { g: g, round: g.build(), wrong: {}, done: {}, last: {} };
        showPage('gamePlay');
        speak(t(play.round.promptKey)); // read the instruction once when a game opens
    }

    // Keep language switches live on the games pages.
    var origLang = window.updateLanguage;
    window.updateLanguage = function() {
        var r = origLang.apply(this, arguments);
        if (currentPage === 'gamesList') renderList(); else if (currentPage === 'gamePlay') renderPlay();
        return r;
    };

    window.msiGames = {
        games: games, templates: templates, nextStep: nextStep, register: register, listFor: listFor, open: open,
        current: function() { return play && play.g; },
        title: function(id) { var g = find(id); return g ? g.icon + ' ' + t(g.titleKey) : id; },
        showList: function(m) { listModule = Number(m); showPage('gamesList'); },
        renderList: renderList, renderPlay: renderPlay,
        backFromList: function() { renderSubModules(listModule); },
        backFromPlay: function() { play ? msiGames.showList(play.g.module) : msiGames.showList(listModule); },
        addCard: function(listEl, moduleId) {
            if (!listFor(moduleId).length) return;
            var c = document.createElement('div');
            c.id = 'gamesCard'; c.className = 'submenu-card';
            c.style.cssText = 'background:linear-gradient(145deg,#FFB300,#FFA000);padding:18px 20px;border-radius:14px;cursor:pointer;box-shadow:0 4px 15px rgba(255,160,0,.4);display:flex;align-items:center;gap:15px;';
            c.innerHTML = '<div style="font-size:30px;">🎮</div><div><span style="font-size:14px;font-weight:700;color:white;">' + t('gamesCard') + '</span><div style="font-size:12px;color:white;opacity:.9;">' + t('gamesCardSub') + '</div></div>';
            c.onclick = function() { msiGames.showList(moduleId); };
            listEl.appendChild(c);
        }
    };

    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
    var st = document.createElement('style');
    st.textContent = '@keyframes gshake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}' +
        '@keyframes gpulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}.g-shake{animation:gshake .35s}.g-pulse{animation:gpulse .8s 2}' +
        '.match-pic.done img{opacity:.35}.sort-card.g-wrong,.match-label.g-wrong{outline:5px solid #EF6C00}.sort-card,.match-pic,.match-label,.order-card{position:relative}.order-card.g-wrong{outline:5px solid #EF6C00}.sort-card.done::after,.match-pic.done::after{content:"✓";position:absolute;top:4px;right:10px;font-size:34px;font-weight:900;color:#2E7D32}.sort-card.g-wrong::after,.match-pic.g-wrong::after,.match-label.g-wrong::after,.order-card.g-wrong::after{content:"✗";position:absolute;top:4px;right:10px;font-size:34px;font-weight:900;color:#EF6C00}';
    // wide screens: bigger pictures, three or more per row
    st.textContent += '@media(min-width:900px){#gamePlayHost{max-width:780px!important}.g-grid{grid-template-columns:repeat(auto-fit,minmax(220px,1fr))!important}.sort-card img,.match-pic img{height:170px!important}.sort-bucket{max-width:none}}';
    // the floating Calm button would sit on top of the answers while a game is open
    st.textContent += 'body.g-playing #calmBtn{display:none!important}';
    var origShow = window.showPage;
    window.showPage = function(id) { var r = origShow.apply(this, arguments); document.body.classList.toggle('g-playing', id === 'gamePlay');
        var lb = document.getElementById('langBtn'); // phone: let the language button scroll away during a game so it never covers the title or prompt
        if (lb && lb.parentElement) lb.parentElement.style.position = (id === 'gamePlay' && window.matchMedia('(max-width:600px)').matches) ? 'absolute' : 'fixed';
        return r; };
    // laptop: everything of a game fits one screen (pictures in one row, picture beside the choices), no hard scrolling
    st.textContent += '@media(min-width:900px) and (min-height:640px){#gamePlayPage{padding-top:2px!important;padding-bottom:12px!important}.g-pickhost>.sort-card img{max-height:min(32vh,250px)!important}#gamePlayHost{max-width:1040px!important}' +
        '.g-grid{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))!important;gap:8px!important;margin-bottom:96px!important}.sort-card img{height:min(28vh,210px)!important}.match-pic img{height:min(16vh,130px)!important}.sort-card{min-height:0!important}' +
        '.g-pickhost{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px 24px;align-items:start}.g-pickhost>img{grid-column:1;grid-row:1/span 4;max-height:min(48vh,400px)!important;margin:0!important}.g-pickhost>.sort-card{grid-column:1;grid-row:1/span 4;margin:0!important}.g-pickhost>*:not(img):not(.sort-card){grid-column:2}' +
        '.g-matchhost{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start}.g-matchhost .g-grid{grid-template-columns:1fr 1fr!important;margin-bottom:0!important}}';
    document.head.appendChild(st);


    // ---- Sort: tap a picture, then tap its bucket ----
    msiGamesAddStrings({
        en: { changePrompt: 'What is this change? Tap the answer.', changeAcne: 'Pimples', changeSweat: 'Sweating', changeHair: 'Body hair', changeHeight: 'Growing taller', game41Title: 'Changes When I Grow', peoplePrompt: 'Who is this? Tap the answer.', peopleFamily: 'Family', peopleFriend: 'Friend', peopleTeacher: 'Teacher', peopleDelivery: 'Delivery person', game51Title: 'Who Is It?', bodyPrompt: 'What feeling goes with this body clue? Tap the answer.', feelHappy: 'Happy', feelSad: 'Sad', feelAngry: 'Angry', feelScared: 'Scared', game32Title: 'Body Clues', placePrompt: 'Is it a Public place or a Private place? Tap the answer.', placePublic: 'Public', placePrivate: 'Private', game12Title: 'Public or Private Place?', typesPrompt: 'What kind of touch is it? Tap the answer.', sortFriendly: 'Friendly', sortCaring: 'Caring', sortMedical: 'Medical', sortHarmful: 'Harmful', gameTypesTitle: 'Types of Touch', sortPrompt: 'Is it Green, Yellow or Red? Tap the answer.', sortGreen: 'Green', sortYellow: 'Yellow', sortRed: 'Red', gamesPicture: 'Picture', game21Title: 'Green, Yellow or Red?' },
        my: { changePrompt: 'Apa perubahan ini? Sentuh jawapan.', changeAcne: 'Jerawat', changeSweat: 'Berpeluh', changeHair: 'Bulu badan', changeHeight: 'Makin tinggi', game41Title: 'Perubahan Semasa Saya Membesar', peoplePrompt: 'Siapa ini? Sentuh jawapan.', peopleFamily: 'Keluarga', peopleFriend: 'Kawan', peopleTeacher: 'Guru', peopleDelivery: 'Penghantar barang', game51Title: 'Siapa Ini?', bodyPrompt: 'Perasaan apa yang sesuai dengan petunjuk badan ini? Sentuh jawapan.', feelHappy: 'Gembira', feelSad: 'Sedih', feelAngry: 'Marah', feelScared: 'Takut', game32Title: 'Petunjuk Badan', placePrompt: 'Adakah ini tempat Awam atau tempat Peribadi? Sentuh jawapan.', placePublic: 'Awam', placePrivate: 'Peribadi', game12Title: 'Tempat Awam atau Peribadi?', typesPrompt: 'Sentuhan jenis apakah ini? Sentuh jawapan.', sortFriendly: 'Mesra', sortCaring: 'Penyayang', sortMedical: 'Perubatan', sortHarmful: 'Merbahaya', gameTypesTitle: 'Jenis Sentuhan', sortPrompt: 'Hijau, Kuning atau Merah? Sentuh jawapan.', sortGreen: 'Hijau', sortYellow: 'Kuning', sortRed: 'Merah', gamesPicture: 'Gambar', game21Title: 'Hijau, Kuning atau Merah?' },
        zh: { changePrompt: '这是什么变化？点答案。', changeAcne: '痘痘', changeSweat: '出汗', changeHair: '体毛', changeHeight: '长高', game41Title: '我长大时的变化', peoplePrompt: '这是谁？点答案。', peopleFamily: '家人', peopleFriend: '朋友', peopleTeacher: '老师', peopleDelivery: '快递员', game51Title: '这是谁？', bodyPrompt: '这个身体线索是哪种感觉？点答案。', feelHappy: '开心', feelSad: '伤心', feelAngry: '生气', feelScared: '害怕', game32Title: '身体线索', placePrompt: '这是公共的地方还是私密的地方？点答案。', placePublic: '公共', placePrivate: '私密', game12Title: '公共还是私密的地方？', typesPrompt: '这是哪种触碰？点答案。', sortFriendly: '友好', sortCaring: '关爱', sortMedical: '医疗', sortHarmful: '有害', gameTypesTitle: '触碰的种类', sortPrompt: '是绿灯、黄灯还是红灯？点答案。', sortGreen: '绿灯', sortYellow: '黄灯', sortRed: '红灯', gamesPicture: '图片', game21Title: '绿灯、黄灯还是红灯？' }
    });
    var BUCKET = { green: ['🟢', '#2E7D32', 'sortGreen'], yellow: ['🟡', '#F9A825', 'sortYellow'], red: ['🔴', '#E53935', 'sortRed'],
        friendly: ['🤝', '#2E7D32', 'sortFriendly'], caring: ['🤗', '#1565C0', 'sortCaring'], medical: ['🩺', '#7B1FA2', 'sortMedical'], harmful: ['🚫', '#C62828', 'sortHarmful'],
        public: ['👥', '#1565C0', 'placePublic'], private: ['🔒', '#7B1FA2', 'placePrivate'],
        sweat: ['💦', '#1565C0', 'changeSweat'], height: ['📏', '#2E7D32', 'changeHeight'], strong: ['💪', '#7B1FA2', 'changeStrong'], family: ['👪', '#2E7D32', 'peopleFamily'], friend: ['🧑‍🤝‍🧑', '#1565C0', 'peopleFriend'], teacher: ['🧑‍🏫', '#7B1FA2', 'peopleTeacher'],
        happy: ['😊', '#F9A825', 'feelHappy'], sad: ['😢', '#1565C0', 'feelSad'], angry: ['😠', '#C62828', 'feelAngry'], scared: ['😨', '#6A1B9A', 'feelScared'] };
    // One picture at a time with big answer buttons under it: one tap answers, the child presses Next (nothing changes by itself)
    templates.sort = function(host, round, api) {
        var c = round.cards.filter(function(x) { return x.image === round.cur; })[0] || round.cards.filter(function(x) { return !api.isDone(x.image); })[0] || round.cards[round.cards.length - 1], idx = round.cards.indexOf(c);
        round.cur = c.image; // stays on the answered picture until the child presses Next, even after a language switch
        var card = document.createElement('div');
        card.className = 'sort-card' + (api.isDone(c.image) ? ' done' : '');
        card.dataset.id = c.image; card.dataset.answer = c.answer;
        card.style.cssText = 'position:relative;display:block;width:100%;padding:6px;border-radius:12px;background:white;margin-bottom:12px;';
        var img = document.createElement('img');
        img.src = c.image; img.alt = t('gamesPicture') + ' ' + (idx + 1); // shortcut: numbered only; describe each picture when per-image text exists
        img.style.cssText = 'display:block;width:100%;max-height:min(38vh,300px);object-fit:contain;';
        card.appendChild(img);
        if (c.captionKey) { var cap = document.createElement('div'); cap.textContent = t(c.captionKey); cap.style.cssText = 'text-align:center;font-size:18px;font-weight:800;color:#33691E;margin-top:4px;'; card.appendChild(cap); }
        var list = document.createElement('div'); list.style.cssText = 'display:flex;flex-direction:column;gap:10px;';
        var next = document.createElement('button');
        next.textContent = t('pickNext') + ' ›'; next.id = 'sortNext';
        next.style.cssText = 'display:none;min-height:48px;margin:14px auto 0;padding:12px 28px;border:none;border-radius:30px;background:#1976D2;color:white;font-size:16px;font-weight:700;cursor:pointer;';
        next.onclick = function() { updateDots(); el('gameHint').textContent = ''; round.cur = null; window.scrollTo(0, 0); host.innerHTML = ''; templates.sort(host, round, api); };
        var btns = {};
        round.buckets.forEach(function(k) {
            var d = BUCKET[k], row = document.createElement('div'), b = document.createElement('button');
            row.style.cssText = 'display:flex;gap:8px;align-items:center;';
            b.className = 'sort-bucket'; b.dataset.bucket = k;
            b.style.cssText = 'flex:1;min-height:60px;border:3px solid transparent;border-radius:12px;background:' + d[1] + ';color:' + (d[1] === '#F9A825' ? '#212121' : 'white') + ';font-size:17px;font-weight:800;cursor:pointer;';
            b.textContent = d[0] + ' ' + t(d[2]);
            b.onclick = function() {
                if (api.isDone(c.image) || b.dataset.out) return;
                speak(t(d[2])); // say the colour/kind that was tapped
                var step = api.answer(c.image, c.answer === k);
                if (step === 'hint') { b.dataset.out = '1'; b.style.opacity = '.55'; b.style.borderColor = '#EF6C00'; b.textContent = '✗ ' + b.textContent; card.classList.remove('g-shake'); void card.offsetWidth; card.classList.add('g-shake', 'g-wrong'); return; }
                if (!step) return;
                card.classList.remove('g-wrong'); card.classList.add('done');
                var rb = btns[c.answer]; rb.style.borderColor = '#fff'; rb.style.boxShadow = '0 0 0 4px #2E7D32'; if (rb.textContent.indexOf('✓') < 0) rb.textContent = '✓ ' + rb.textContent;
                if (step === 'reveal') { rb.classList.add('g-pulse', 'revealed'); if (b !== rb && b.textContent.indexOf('✗') < 0) b.textContent = '✗ ' + b.textContent; } // tick stays visible when animation is off
                rb.scrollIntoView({ block: 'center', behavior: 'auto' });
                if (round.cards.some(function(x) { return !api.isDone(x.image); })) { next.style.display = 'block'; next.focus(); }
            };
            btns[k] = b; row.appendChild(b); row.appendChild(speakBtn(t(d[2]))); list.appendChild(row);
        });
        host.classList.add('g-pickhost'); host.appendChild(card); host.appendChild(list); host.appendChild(next);
        if (api.isDone(c.image) && round.cards.some(function(x) { return !api.isDone(x.image); })) next.style.display = 'block';
        if (api.isDone(c.image)) { card.classList.add('done'); var rb0 = btns[c.answer]; rb0.style.boxShadow = '0 0 0 4px #2E7D32'; rb0.textContent = '✓ ' + rb0.textContent; }
    };
    register({
        id: '2-1-sort', module: 2, type: 'sort', titleKey: 'game21Title', icon: '🚦',
        build: function() {
            // Only pictures whose colour the picture itself shows (no timing or consent cues), and only mild red scenes; the private-part scenes stay in the lessons
            var SAFE = { green: ['2.2 suncream.jpg', '2.2 highfive.jpg', '2.2 standup.jpg', '2.1 dentist.jpg', '2.2 doctor.jpg'], yellow: ['2.2 pinch.jpg', '2.2 hug too long.jpg'], red: ['2.1 harm.jpg', '2.2 push.jpg', '2.2 lap.jpg'] };
            var pool = [];
            [['green', 2], ['yellow', 2], ['red', 1]].forEach(function(k) { pool = pool.concat(shuffle(scenarioData.filter(function(s) { return s.answer === k[0] && SAFE[k[0]].indexOf(s.image) >= 0; })).slice(0, k[1])); });
            return { promptKey: 'sortPrompt', items: pool.map(function(s) { return s.image; }), cards: shuffle(pool), buckets: ['green', 'yellow', 'red'] };
        }
    });

    // a picture and its name: same one-picture mode as the other sort games
    function nameGame(id, mod, titleKey, icon, promptKey, pairs) {
        register({ id: id, module: mod, type: 'sort', titleKey: titleKey, icon: icon,
            build: function() { var cards = pairs.map(function(p) { return { image: p.id, answer: p.key }; }); return { promptKey: promptKey, items: cards.map(function(c) { return c.image; }), cards: shuffle(cards), buckets: shuffle(pairs.map(function(p) { return p.key; })) }; } });
    }
    nameGame('4-1-change', 4, 'game41Title', '🌱', 'changePrompt', [{ id: '4.1 sweat.jpg', key: 'sweat' }, { id: '4.1 height.jpg', key: 'height' }, { id: '4.1 strength.jpg', key: 'strong' }]);
    nameGame('5-1-people', 5, 'game51Title', '👥', 'peoplePrompt', [{ id: '5.1 family.jpg', key: 'family' }, { id: '5.1 friend.jpg', key: 'friend' }, { id: '5.1 teacher.jpg', key: 'teacher' }]);
    register({
        id: '3-1-face', module: 3, type: 'sort', titleKey: 'game31Title', icon: '🙂',
        build: function() {
            // the same boy shows every feeling, so only the face differs; ambiguous faces are left out
            var SETS = { happy: ['3.1 happy 4.jpg', '3.1 happy 5.jpg', '3.1 happy 6.jpg'], sad: ['3.1 sad 3.jpg', '3.1 sad 4.jpg', '3.1 sad 5.jpg'], angry: ['3.1 angry 4.jpg', '3.1 angry 5.jpg'], scared: ['3.1 scared 3.jpg', '3.1 scared 5.jpg'] };
            var cards = Object.keys(SETS).map(function(k) { return { image: shuffle(SETS[k].slice())[0], answer: k }; });
            return { promptKey: 'facePrompt', items: cards.map(function(c) { return c.image; }), cards: shuffle(cards), buckets: ['happy', 'sad', 'angry', 'scared'] };
        }
    });
    register({
        id: '3-2-body', module: 3, type: 'sort', titleKey: 'game32Title', icon: '💪',
        build: function() {
            // one clear picture per feeling; frightening, ambiguous or watermarked pictures are left out on purpose
            var SETS = { happy: ['3.2 light.jpg', '3.2 relaxed.jpg', '3.2 yeah.jpg'], sad: ['3.2 cry.jpg'], angry: ['3.2 shout.jpg'], scared: ['3.2 hide.jpg', '3.2 spider.jpg'] };
            var cards = Object.keys(SETS).map(function(k) { return { image: shuffle(SETS[k].slice())[0], answer: k }; });
            return { promptKey: 'bodyPrompt', items: cards.map(function(c) { return c.image; }), cards: shuffle(cards), buckets: ['happy', 'sad', 'angry', 'scared'] };
        }
    });
    register({
        id: '1-2-place', module: 1, type: 'sort', titleKey: 'game12Title', icon: '🏠',
        build: function() {
            var cards = [['1.2 classtoom.jpg', 'public'], ['1.2 shower public.jpg', 'public'], ['1.2 bedroom.jpg', 'private'], ['1.2 shower private.jpg', 'private']].map(function(c) { return { image: c[0], answer: c[1] }; });
            return { promptKey: 'placePrompt', items: cards.map(function(c) { return c.image; }), cards: shuffle(cards), buckets: ['public', 'private'] };
        }
    });
    register({
        id: '2-1-types', module: 2, type: 'sort', titleKey: 'gameTypesTitle', icon: '🤝',
        build: function() {
            var cards = [['2.1 handshake.jpg', 'friendly'], ['2.1 hug.jpg', 'caring'], ['2.1 dentist.jpg', 'medical'], ['2.1 harm.jpg', 'harmful']].map(function(c) { return { image: c[0], answer: c[1] }; });
            return { promptKey: 'typesPrompt', items: cards.map(function(c) { return c.image; }), cards: shuffle(cards), buckets: ['friendly', 'caring', 'medical', 'harmful'] };
        }
    });

    // ---- Order: tap the pictures in the right order. A wrong tap counts against the step that was due ----
    msiGamesAddStrings({
        en: { orderPrompt: 'Put the steps in order. What do I do first? Tap the first picture.', orderSay: 'Say NO', orderRun: 'Move away', orderTell: 'Tell a trusted adult', game22Title: 'Say NO, Move away, Tell' },
        my: { orderPrompt: 'Susun langkah mengikut urutan. Apa yang saya buat dahulu? Sentuh gambar pertama.', orderSay: 'Katakan TIDAK', orderRun: 'Jauhkan diri', orderTell: 'Beritahu orang dewasa yang dipercayai', game22Title: 'Katakan TIDAK, Jauhkan diri, Beritahu' },
        zh: { orderPrompt: '把步骤按顺序排好。我先做什么？点第一张图片。', orderSay: '说“不”', orderRun: '走开', orderTell: '告诉可信任的大人', game22Title: '说“不”、走开、告诉大人' }
    });
    templates.order = function(host, round, api) {
        var slotsEl = document.createElement('div'), tray = document.createElement('div'), slotEl = {};
        slotsEl.style.cssText = 'display:flex;gap:8px;margin-bottom:16px;';
        tray.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;justify-content:center;';
        function card(id) {
            var b = document.createElement('button');
            b.className = 'order-card'; b.dataset.id = id; b.setAttribute('aria-label', t(round.labels[id]));
            b.style.cssText = 'flex:1;min-width:96px;min-height:140px;padding:6px;border:none;border-radius:12px;background:white;cursor:pointer;font-size:13px;font-weight:700;color:#33691E;';
            b.innerHTML = '<img src="' + id + '" alt="" style="width:100%;height:90px;object-fit:contain;"><div></div>';
            b.lastChild.textContent = t(round.labels[id]);
            b.onclick = function() { speak(t(round.labels[id])); tap(id, b); };
            return b;
        }
        function place(id, b) { slotEl[id].appendChild(b); b.classList.add('done'); b.style.pointerEvents = 'none'; }
        function tap(id, b) {
            var due = round.steps.filter(function(s) { return !api.isDone(s); })[0];
            if (!due) return;
            var step = api.answer(due, id === due);
            tray.querySelectorAll('.order-card').forEach(function(x) { x.style.outline = ''; x.classList.remove('g-wrong'); });
            if (step === 'hint') { b.classList.remove('g-shake'); void b.offsetWidth; b.classList.add('g-shake', 'g-wrong'); }
            else if (step === 'correct') place(id, b);
            else if (step === 'reveal') { var r = tray.querySelector('[data-id="' + due + '"]'); if (r) { place(due, r); r.classList.add('g-pulse'); } }
        }
        round.steps.forEach(function(id, i) {
            var s = document.createElement('div');
            s.style.cssText = 'flex:1;min-height:150px;border:3px dashed #81C784;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;font-weight:800;color:#2E7D32;';
            s.textContent = i + 1; slotEl[id] = s; slotsEl.appendChild(s);
        });
        round.tray.forEach(function(id) {
            var b = card(id);
            if (api.isDone(id)) place(id, b); else tray.appendChild(b);
        });
        host.appendChild(slotsEl); host.appendChild(tray);
    };
    // ---- Match: tap a picture, then tap the label that goes with it ----
    msiGamesAddStrings({
        en: { matchPrompt: 'Who can I tell? Tap a picture, then tap who it is.', matchMom: 'Mom or Dad', matchTeacher: 'Teacher', matchPolice: 'Police', matchDoctor: 'Doctor (with Mom or Dad)', game23Title: 'Who can I tell?' },
        my: { matchPrompt: 'Siapa yang boleh saya beritahu? Sentuh gambar, kemudian sentuh siapa orang itu.', matchMom: 'Emak atau Ayah', matchTeacher: 'Guru', matchPolice: 'Polis', matchDoctor: 'Doktor (bersama Emak atau Ayah)', game23Title: 'Siapa boleh saya beritahu?' },
        zh: { matchPrompt: '我可以告诉谁？先点图片，再点这是谁。', matchMom: '爸爸或妈妈', matchTeacher: '老师', matchPolice: '警察', matchDoctor: '医生（有爸爸妈妈在场）', game23Title: '我可以告诉谁？' }
    });
    templates.match = function(host, round, api) {
        var selected = null, pics = {}, labels = {};
        var picsEl = document.createElement('div'), labEl = document.createElement('div');
        picsEl.className = 'g-grid'; picsEl.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px;';
        labEl.style.cssText = 'display:flex;flex-direction:column;gap:8px;';
        round.pairs.forEach(function(p, i) {
            var b = document.createElement('button');
            b.className = 'match-pic' + (api.isDone(p.id) ? ' done' : ''); b.dataset.id = p.id; b.setAttribute('aria-label', t('gamesPicture') + ' ' + (i + 1)); b.setAttribute('aria-pressed', 'false');
            b.style.cssText = 'min-height:120px;padding:6px;border:none;border-radius:12px;background:white;cursor:pointer;';
            b.innerHTML = '<img src="' + p.id + '" alt="" style="width:100%;height:110px;object-fit:contain;">';
            b.onclick = function() {
                if (api.isDone(p.id)) return;
                Object.keys(pics).forEach(function(k) { pics[k].style.outline = ''; pics[k].classList.remove('g-wrong'); pics[k].setAttribute('aria-pressed', 'false'); });
                Object.keys(labels).forEach(function(k) { labels[k].classList.remove('g-wrong'); });
                selected = p; b.style.outline = '4px solid #1976D2'; b.setAttribute('aria-pressed', 'true');
            };
            pics[p.id] = b; picsEl.appendChild(b);
        });
        round.labelOrder.forEach(function(id) {
            var p = round.pairs.filter(function(x) { return x.id === id; })[0], row = document.createElement('div');
            row.style.cssText = 'display:flex;gap:8px;align-items:center;';
            var b = document.createElement('button');
            b.className = 'match-label' + (api.isDone(id) ? ' done' : ''); b.dataset.id = id;
            b.style.cssText = 'flex:1;min-height:56px;border:none;border-radius:12px;background:white;font-size:16px;font-weight:700;color:#1565C0;cursor:pointer;';
            b.textContent = t(p.labelKey);
            b.onclick = function() {
                if (!selected) return;
                var cur = selected, step = api.answer(cur.id, cur.id === id);
                if (step === 'hint') { b.classList.remove('g-shake'); void b.offsetWidth; b.classList.add('g-shake', 'g-wrong'); pics[cur.id].classList.add('g-wrong'); return; }
                if (!step) return;
                pics[cur.id].classList.remove('g-wrong'); labels[cur.id].classList.remove('g-wrong');
                pics[cur.id].classList.add('done'); pics[cur.id].style.outline = '';
                labels[cur.id].classList.add('done'); labels[cur.id].style.opacity = '.6'; selected = null;
                if (step === 'correct') labels[cur.id].textContent = '✓ ' + labels[cur.id].textContent;
                if (step === 'reveal') { labels[cur.id].classList.add('g-pulse', 'revealed'); labels[cur.id].textContent = '✓ ' + labels[cur.id].textContent; } // tick stays visible when animation is off
            };
            labels[id] = b; row.appendChild(b); row.appendChild(speakBtn(t(p.labelKey))); labEl.appendChild(row);
            if (api.isDone(id)) { b.style.opacity = '.6'; }
        });
        host.classList.add('g-matchhost'); host.appendChild(picsEl); host.appendChild(labEl);
    };
    register({
        id: '2-3-match', module: 2, type: 'match', titleKey: 'game23Title', icon: '🧑‍🤝‍🧑',
        build: function() {
            var pairs = [{ id: '2.4 tell mom.jpg', labelKey: 'matchMom' }, { id: '2.2 teacher.jpg', labelKey: 'matchTeacher' },
                { id: '2.4 tell police.jpg', labelKey: 'matchPolice' }, { id: '2.2 doctor.jpg', labelKey: 'matchDoctor' }];
            var ids = pairs.map(function(p) { return p.id; });
            return { promptKey: 'matchPrompt', items: ids, pairs: shuffle(pairs.slice()), labelOrder: shuffle(ids.slice()) };
        }
    });
    register({
        id: '2-2-order', module: 2, type: 'order', titleKey: 'game22Title', icon: '🛑',
        build: function() {
            var steps = ['2.4 say no.jpg', '2.4 run.jpg', '2.4 tell mom.jpg'], tray;
            do { tray = shuffle(steps.slice()); } while (tray.join() === steps.join()); // never start already in order
            return { promptKey: 'orderPrompt', items: steps, steps: steps, tray: tray,
                labels: { '2.4 say no.jpg': 'orderSay', '2.4 run.jpg': 'orderRun', '2.4 tell mom.jpg': 'orderTell' } };
        }
    });
    // ---- Pick: a picture and a question, tap the best of three choices. Next is a button, never a timer ----
    msiGamesAddStrings({
        en: { facePrompt: 'What feeling is this face? Tap the answer.', game31Title: 'Name the Feeling', game33Title: 'Staying Calm', calmS1: 'Someone grabs my toy. What do I do?', calmS2: 'My toy is lost and I feel sad. What do I do?', calmS3: 'Mom says no to a snack. What do I do?', calmBreathTell: 'Take a deep breath and tell a teacher', calmGrab: 'Grab it back', calmHit: 'Hit them', calmBreathAsk: 'Take a deep breath and ask for help', calmYell: 'Yell loudly', calmRun: 'Run away', calmBreathOk: 'Take a deep breath and say OK', calmGrabSnack: 'Grab the snack', game52Title: 'My Boundaries', bndS1: 'A stranger offers me candy. What do I do?', bndS2: 'Someone pulls my arm and I do not like it. What do I do?', bndS3: 'A friend wants to play but I do not want to. What do I say?', bndNoThanks: 'Say "No, thank you" and walk away', bndTake: 'Take the candy', bndGo: 'Go with them', bndStopTell: 'Say "STOP" and tell a trusted adult', bndFight: 'Pull back hard', bndQuiet: 'Stay quiet', bndNoKind: 'Say "No, thank you. Maybe later."', bndHit: 'Push them away', bndForce: 'Play even if I do not want to', pickPrompt: 'Look at the picture. Tap the best choice.', pickNext: 'Next', game24Title: 'What do I do?',
              pickS1: 'Someone I do not know wants to hug me. What do I do?', pickS2: 'A hug is too tight and I do not like it. What do I do?', pickS3: 'Someone pushed me and it hurt. What do I do?',
              pickSayNoMove: 'Say NO and move away', pickHug: 'Hug them', pickFreeze: 'Stay quiet', pickStop: 'Say "Stop, I do not like it"', pickKeep: 'Keep hugging', pickHit: 'Hit them',
              pickTellAdult: 'Move away and tell a trusted adult', pickPushBack: 'Push back', pickNothing: 'Say nothing' },
        my: { facePrompt: 'Apakah perasaan pada wajah ini? Sentuh jawapan.', game31Title: 'Namakan Perasaan', game33Title: 'Kekal Tenang', calmS1: 'Seseorang merampas mainan saya. Apa yang saya buat?', calmS2: 'Mainan saya hilang dan saya sedih. Apa yang saya buat?', calmS3: 'Emak kata tidak untuk snek. Apa yang saya buat?', calmBreathTell: 'Tarik nafas dalam-dalam dan beritahu guru', calmGrab: 'Rampas balik', calmHit: 'Pukul dia', calmBreathAsk: 'Tarik nafas dalam-dalam dan minta tolong', calmYell: 'Menjerit kuat-kuat', calmRun: 'Lari pergi', calmBreathOk: 'Tarik nafas dalam-dalam dan kata OK', calmGrabSnack: 'Ambil snek itu', game52Title: 'Sempadan Saya', bndS1: 'Orang yang tidak dikenali menawarkan gula-gula kepada saya. Apa yang saya buat?', bndS2: 'Seseorang menarik lengan saya dan saya tidak suka. Apa yang saya buat?', bndS3: 'Kawan mahu bermain tetapi saya tidak mahu. Apa yang saya kata?', bndNoThanks: 'Kata "Tidak, terima kasih" dan berjalan pergi', bndTake: 'Ambil gula-gula itu', bndGo: 'Ikut dia', bndStopTell: 'Kata "Berhenti" dan beritahu orang dewasa yang dipercayai', bndFight: 'Tarik balik dengan kuat', bndQuiet: 'Diam sahaja', bndNoKind: 'Kata "Tidak, terima kasih. Mungkin lain kali."', bndHit: 'Tolak dia', bndForce: 'Bermain walaupun saya tidak mahu', pickPrompt: 'Lihat gambar. Sentuh pilihan yang terbaik.', pickNext: 'Seterusnya', game24Title: 'Apa yang saya buat?',
              pickS1: 'Seseorang yang saya tidak kenal mahu memeluk saya. Apa yang saya buat?', pickS2: 'Pelukan terlalu ketat dan saya tidak suka. Apa yang saya buat?', pickS3: 'Seseorang menolak saya dan ia sakit. Apa yang saya buat?',
              pickSayNoMove: 'Katakan TIDAK dan jauhkan diri', pickHug: 'Peluk dia', pickFreeze: 'Diam sahaja', pickStop: 'Katakan "Berhenti, saya tidak suka"', pickKeep: 'Terus berpelukan', pickHit: 'Pukul dia',
              pickTellAdult: 'Jauhkan diri dan beritahu orang dewasa yang dipercayai', pickPushBack: 'Tolak balik', pickNothing: 'Tidak berkata apa-apa' },
        zh: { facePrompt: '这张脸是什么感觉？点答案。', game31Title: '说出感觉', game33Title: '保持平静', calmS1: '有人抢了我的玩具。我该怎么做？', calmS2: '我的玩具不见了，我很难过。我该怎么做？', calmS3: '妈妈说不能吃零食。我该怎么做？', calmBreathTell: '深呼吸，告诉老师', calmGrab: '抢回来', calmHit: '打他', calmBreathAsk: '深呼吸，请人帮忙', calmYell: '大声喊叫', calmRun: '跑开', calmBreathOk: '深呼吸，说“好的”', calmGrabSnack: '抢零食', game52Title: '我的界线', bndS1: '陌生人给我糖果。我该怎么做？', bndS2: '有人拉我的手臂，我不喜欢。我该怎么做？', bndS3: '朋友想玩，但我不想玩。我该说什么？', bndNoThanks: '说“不，谢谢”，然后走开', bndTake: '拿糖果', bndGo: '跟他走', bndStopTell: '说“停”，告诉可信任的大人', bndFight: '用力拉回来', bndQuiet: '不出声', bndNoKind: '说“不，谢谢，下次吧”', bndHit: '推开他', bndForce: '不想玩也要玩', pickPrompt: '看图片。点最好的选择。', pickNext: '下一个', game24Title: '我该怎么做？',
              pickS1: '一个我不认识的人想抱我。我该怎么做？', pickS2: '拥抱太紧，我不喜欢。我该怎么做？', pickS3: '有人推了我，我很痛。我该怎么做？',
              pickSayNoMove: '说“不”并走开', pickHug: '抱住他', pickFreeze: '不出声', pickStop: '说“停，我不喜欢”', pickKeep: '继续抱着', pickHit: '打他',
              pickTellAdult: '走开，告诉可信任的大人', pickPushBack: '推回去', pickNothing: '什么都不说' }
    });
    // ---- Which touch: one person per page, the five touches as answers (same mode as the other sort games) ----
    msiGamesAddStrings({
        en: { linkPrompt: 'Which touch is OK with this person? Tap the answer.', game53Title: 'Which Touch?', touchHug: 'Hug', touchHigh5: 'High five', touchWave: 'Wave', touchHand: 'Handshake', touchNone: 'No touch', r53: 'Family: hug. Friends: high five. Classmates: wave. Helpers: handshake. Strangers: no touch.' },
        my: { linkPrompt: 'Sentuhan mana yang OK dengan orang ini? Sentuh jawapan.', game53Title: 'Sentuhan Yang Mana?', touchHug: 'Peluk', touchHigh5: 'High five', touchWave: 'Lambai', touchHand: 'Jabat tangan', touchNone: 'Jangan sentuh', r53: 'Keluarga: peluk. Kawan: high five. Kawan sekelas: lambai. Pembantu: jabat tangan. Orang asing: jangan sentuh.' },
        zh: { linkPrompt: '这个人可以用哪种触碰？点答案。', game53Title: '哪种触碰？', touchHug: '拥抱', touchHigh5: '击掌', touchWave: '挥手', touchHand: '握手', touchNone: '不触碰', r53: '家人：拥抱。朋友：击掌。同学：挥手。帮助者：握手。陌生人：不触碰。' }
    });
    BUCKET.touchHug = ['🤗', '#AD1457', 'touchHug']; BUCKET.touchHigh5 = ['✋', '#00695C', 'touchHigh5']; BUCKET.touchWave = ['👋', '#BF360C', 'touchWave']; BUCKET.touchHand = ['🤝', '#4527A0', 'touchHand']; BUCKET.touchNone = ['🚫', '#424242', 'touchNone'];
    register({ id: '5-1-touch', module: 5, type: 'sort', titleKey: 'game53Title', icon: '🤝',
        build: function() {
            var cards = [['5.1 family.jpg', 'relationshipTitle1', 'touchHug'], ['5.1 friend.jpg', 'relationshipTitle2', 'touchHigh5'], ['5.1 classmate.jpg', 'relationshipTitle3', 'touchWave'], ['5.1 teacher.jpg', 'relationshipTitle4', 'touchHand'], ['5.1 deliveryman.jpg', 'relationshipTitle5', 'touchNone']]
                .map(function(x) { return { image: x[0], captionKey: x[1], answer: x[2] }; });
            return { promptKey: 'linkPrompt', items: cards.map(function(c) { return c.image; }), cards: shuffle(cards), buckets: ['touchHug', 'touchHigh5', 'touchWave', 'touchHand', 'touchNone'] };
        } });
    templates.pick = function(host, round, api) {
        var sc = round.scenes.filter(function(s) { return !api.isDone(s.id); })[0] || round.scenes[round.scenes.length - 1];
        var img = document.createElement('img');
        img.src = sc.id; img.alt = ''; img.style.cssText = 'display:block;width:100%;max-height:260px;object-fit:contain;border-radius:12px;background:white;margin-bottom:12px;';
        var q = document.createElement('div');
        q.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:10px;font-size:17px;font-weight:700;color:#33691E;text-align:center;margin-bottom:12px;';
        var qt = document.createElement('span'); qt.textContent = t(sc.sceneKey); q.appendChild(qt); q.appendChild(speakBtn(t(sc.sceneKey)));
        var list = document.createElement('div'); list.style.cssText = 'display:flex;flex-direction:column;gap:10px;';
        var next = document.createElement('button');
        next.textContent = t('pickNext') + ' ›'; next.id = 'pickNext';
        next.style.cssText = 'display:none;min-height:48px;margin:14px auto 0;padding:12px 28px;border:none;border-radius:30px;background:#1976D2;color:white;font-size:16px;font-weight:700;cursor:pointer;';
        next.onclick = function() { updateDots(); el('gameHint').textContent = ''; window.scrollTo(0, 0); host.innerHTML = ''; templates.pick(host, round, api); };
        var els = {};
        sc.choices.forEach(function(c) {
            var b = document.createElement('button');
            b.className = 'pick-choice'; b.dataset.key = c.key; b.setAttribute('aria-label', t(c.key));
            b.style.cssText = 'display:flex;align-items:center;gap:12px;min-height:60px;padding:12px 16px;border:3px solid transparent;border-radius:14px;background:white;font-size:16px;font-weight:700;color:#1565C0;text-align:left;cursor:pointer;';
            b.textContent = c.icon + ' ' + t(c.key);
            b.onclick = function() {
                if (api.isDone(sc.id)) return;
                var step = api.answer(sc.id, !!c.right);
                if (step === 'hint' || step === 'reveal') { b.style.borderColor = '#EF6C00'; b.style.background = '#FFF3E0'; if (c.right !== true && b.textContent.indexOf('✗') < 0) b.textContent = '✗ ' + b.textContent; }
                if (step === 'hint') { b.classList.remove('g-shake'); void b.offsetWidth; b.classList.add('g-shake'); return; }
                if (!step) return;
                var rb = els[sc.choices.filter(function(x) { return x.right; })[0].key];
                rb.style.borderColor = '#43A047'; rb.style.background = '#E8F5E9'; if (rb.textContent.indexOf('✓') < 0) rb.textContent = '✓ ' + rb.textContent;
                if (step === 'reveal') rb.classList.add('g-pulse');
                rb.scrollIntoView({ block: 'center', behavior: 'auto' }); // the right answer must not hide behind the bottom nav
                if (round.scenes.some(function(s) { return !api.isDone(s.id); })) next.style.display = 'block';
            };
            var row = document.createElement('div'); row.style.cssText = 'display:flex;gap:8px;align-items:center;';
            b.style.flex = '1'; row.appendChild(b); row.appendChild(speakBtn(t(c.key)));
            els[c.key] = b; list.appendChild(row);
        });
        host.classList.add('g-pickhost'); host.appendChild(img); host.appendChild(q); host.appendChild(list); host.appendChild(next);
        if (api.isDone(sc.id)) { var rr = els[sc.choices.filter(function(x) { return x.right; })[0].key]; rr.style.borderColor = '#43A047'; rr.style.background = '#E8F5E9'; }
    };
    // A pick game is data: [picture, question key, [right choice key, icon], [[wrong key, icon], [wrong key, icon]]] per scene
    function pickGame(id, mod, titleKey, icon, defs) {
        register({ id: id, module: mod, type: 'pick', titleKey: titleKey, icon: icon,
            build: function() {
                var scenes = defs.map(function(d) {
                    var choices = [{ key: d[2][0], icon: d[2][1], right: true }].concat(d[3].map(function(w) { return { key: w[0], icon: w[1], right: false }; }));
                    return { id: d[0], sceneKey: d[1], choices: shuffle(choices) };
                });
                return { promptKey: 'pickPrompt', items: scenes.map(function(s) { return s.id; }), scenes: scenes };
            } });
    }
    pickGame('2-4-pick', 2, 'game24Title', '🙋', [
        ['2.2 hug stranger.jpg', 'pickS1', ['pickSayNoMove', '🛑'], [['pickHug', '🤗'], ['pickFreeze', '🤐']]],
        ['2.2 hug too long.jpg', 'pickS2', ['pickStop', '✋'], [['pickKeep', '😬'], ['pickHit', '👊']]],
        ['2.2 push.jpg', 'pickS3', ['pickTellAdult', '🧑‍🏫'], [['pickPushBack', '💥'], ['pickNothing', '🤐']]]
    ]);
    pickGame('3-3-pick', 3, 'game33Title', '🌬️', [
        ['3.3 toy snatch.jpg', 'calmS1', ['calmBreathTell', '🌬️'], [['calmGrab', '🤲'], ['calmHit', '👊']]],
        ['3.3 toy lost.jpg', 'calmS2', ['calmBreathAsk', '🌬️'], [['calmYell', '😫'], ['calmRun', '🏃']]],
        ['3.3 market.jpg', 'calmS3', ['calmBreathOk', '🌬️'], [['calmYell', '😫'], ['calmGrabSnack', '🍪']]]
    ]);
    pickGame('5-2-pick', 5, 'game52Title', '🚧', [
        ['5.2 candy.jpg', 'bndS1', ['bndNoThanks', '🙅'], [['bndTake', '🍬'], ['bndGo', '🚶']]],
        ['5.2 pull.jpg', 'bndS2', ['bndStopTell', '✋'], [['bndFight', '💢'], ['bndQuiet', '🤐']]],
        ['5.2 back.jpg', 'bndS3', ['bndNoKind', '🙂'], [['bndHit', '💥'], ['bndForce', '😟']]]
    ]);
})();
