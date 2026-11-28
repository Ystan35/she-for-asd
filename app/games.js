// Mini-game engine for My Safety Island. A game is a data entry; a template draws it.
// Rules: tap only, no time limits (a hint may appear after a pause, never a countdown), no fail state. 1st wrong tap = hint, 2nd wrong tap = reveal the right answer.
// Design: docs/superpowers/specs/2026-11-23-more-games-design.md
(function() {
    var games = [], templates = {}, play = null, listModule = 2;

    var STR = {
        en: { changeStrong: 'Getting stronger', gamesTry: 'Try again.', gamesRule: 'Rule', gamesWatch: 'Watch first. The answer is shown for you.', gamesGotIt: 'Got it', r12: 'Private places have a door that closes, like a bathroom or a bedroom. Public places are for everyone.', r21t: 'Friendly and caring touch feels safe. Medical touch is from a doctor with a trusted adult. Harmful touch is never OK.', r21s: 'Green touch is OK. Yellow means check with a trusted adult. Red is not OK: say STOP and tell.', r31: 'Look at the eyes and the mouth. They show the feeling.', r32: 'The body gives clues. Look at the face and the body.', r41: 'Growing up changes our body. This is normal.', r51: 'Family live with you. Friends play with you. Teachers help you learn.', r22: 'First say no. Then move away. Then tell a trusted adult.', r23: 'We can tell Mom or Dad, a teacher, the police or a doctor.', r24: 'Say NO, move away, and tell a trusted adult.', r33: 'Take a deep breath first. Then ask for help.', r52: 'You can say no, thank you, and tell a trusted adult.', gamesCard: 'Games', gamesCardSub: 'Practise with fun games', gamesListTitle: 'Games', gamesBack: 'Back', gamesAgain: 'Play again', gamesContinue: 'Continue', gamesDone: 'Well done!', gamesCongrats: 'Great job! You finished the game.', gamesToModule: 'Back to module', gamesYes: 'Yes!', gamesReveal: 'This is the right answer.', gamesHint: 'Try again. Look at the picture.', gamesOf: 'of' },
        my: { changeStrong: 'Makin kuat', gamesTry: 'Cuba lagi.', gamesRule: 'Peraturan', gamesWatch: 'Tengok dulu. Jawapan ditunjukkan untuk anda.', gamesGotIt: 'Faham', r12: 'Tempat peribadi ada pintu yang boleh ditutup, seperti bilik air atau bilik tidur. Tempat awam untuk semua orang.', r21t: 'Sentuhan mesra dan penyayang terasa selamat. Sentuhan perubatan datang daripada doktor bersama orang dewasa yang dipercayai. Sentuhan merbahaya tidak pernah OK.', r21s: 'Sentuhan hijau OK. Kuning bermaksud tanya orang dewasa yang dipercayai. Merah tidak OK: kata BERHENTI dan beritahu.', r31: 'Lihat mata dan mulut. Ia menunjukkan perasaan.', r32: 'Badan memberi petunjuk. Lihat muka dan badan.', r41: 'Membesar mengubah badan kita. Ini normal.', r51: 'Keluarga tinggal bersama anda. Kawan bermain dengan anda. Guru membantu anda belajar.', r22: 'Mula-mula kata tidak. Kemudian beredar. Kemudian beritahu orang dewasa yang dipercayai.', r23: 'Kita boleh beritahu Emak atau Ayah, guru, polis atau doktor.', r24: 'Kata TIDAK, beredar, dan beritahu orang dewasa yang dipercayai.', r33: 'Tarik nafas dalam-dalam dahulu. Kemudian minta tolong.', r52: 'Anda boleh kata tidak, terima kasih, dan beritahu orang dewasa yang dipercayai.', gamesCard: 'Permainan', gamesCardSub: 'Berlatih dengan permainan yang menyeronokkan', gamesListTitle: 'Permainan', gamesBack: 'Kembali', gamesAgain: 'Main lagi', gamesContinue: 'Teruskan', gamesDone: 'Bagus!', gamesCongrats: 'Syabas! Anda telah menamatkan permainan ini.', gamesToModule: 'Kembali ke modul', gamesYes: 'Betul!', gamesReveal: 'Ini jawapan yang betul.', gamesHint: 'Cuba lagi. Lihat gambar itu.', gamesOf: 'daripada' },
        zh: { changeStrong: '变强壮', gamesTry: '再试一次。', gamesRule: '规则', gamesWatch: '先看一看。答案已经为你标出来了。', gamesGotIt: '明白了', r12: '私密的地方有可以关上的门，比如浴室或卧室。公共的地方是给大家用的。', r21t: '友好和关爱的触碰让人感觉安全。医疗触碰来自医生，并且有可信任的大人在场。有害的触碰永远不可以。', r21s: '绿灯的触碰可以。黄灯要问可信任的大人。红灯不可以：说“停”，然后告诉大人。', r31: '看眼睛和嘴巴，它们会显示感觉。', r32: '身体会给出线索。看看脸和身体。', r41: '长大会让身体发生变化。这是正常的。', r51: '家人和你住在一起。朋友和你一起玩。老师帮助你学习。', r22: '先说不。然后走开。再告诉可信任的大人。', r23: '我们可以告诉爸爸或妈妈、老师、警察或医生。', r24: '说不，走开，告诉可信任的大人。', r33: '先深呼吸。然后请人帮忙。', r52: '你可以说“不，谢谢”，并告诉可信任的大人。', gamesCard: '游戏', gamesCardSub: '用有趣的游戏来练习', gamesListTitle: '游戏', gamesBack: '返回', gamesAgain: '再玩一次', gamesContinue: '继续', gamesDone: '做得好！', gamesCongrats: '太棒了！你完成了这个游戏。', gamesToModule: '返回模块', gamesYes: '对！', gamesReveal: '这是正确答案。', gamesHint: '再试一次。看看图片。', gamesOf: '共' }
    };
    window.msiGamesAddStrings = function(s) { Object.keys(s).forEach(function(l) { Object.assign(translations[l], s[l]); }); };
    msiGamesAddStrings(STR);
    msiGamesAddStrings({
        en: { gamesNew: 'New', gamesPlayed: 'Played', gamesMastered: 'Mastered', gamesPracticeH: 'For the grown-up: practise it for real', gamesPracticeDone: 'We practised this for real', gamesOptions: 'Grown-up options', gamesRewardLabel: 'Picture after a game', rwStar: 'Star', rwTrain: 'Train', rwDog: 'Dog', rwRocket: 'Rocket', rwFish: 'Fish',
            p_r12: 'Walk around your home together. Point to a private place (a bedroom, or a bathroom with the door closed) and a public place (the living room). Ask: "Where can we change clothes?"',
            p_r21t: 'Practise a handshake and a hug the safe way: ask first, and let the child say yes or no. Then practise saying "No, stop" in a clear voice.',
            p_r21s: 'Pick three touches from daily life (a high five, a tight hug, a push). Ask the child to name the colour for each one and say what they would do.',
            p_r31: 'Make a happy, sad, angry and scared face in a mirror together. Let the child guess each one, then swap.',
            p_r32: 'Ask: "How does your body feel when you are scared, or happy?" Point to the place on the body together.',
            p_r41: 'Talk about one change you can see at home, such as getting taller. Look at old and new photos together.',
            p_r51: 'Look at a family photo. Name each person and say if they are family, a friend or a helper.',
            p_r53: 'Practise the right greeting for each person: a hug for family, a high five for a friend, a wave for a classmate, a handshake for a helper.',
            p_r22: 'Role-play it: you are a stranger who asks the child to come along. Practise saying "No", walking away and telling a trusted adult. Do it a few times in different places.',
            p_r23: 'Make a list of three trusted adults together. Practise how to find each one at home, at school and outside.',
            p_r24: 'Describe a pretend situation. Ask what the child could do, and practise the first step together.',
            p_r33: 'Practise a calm way to ask for something, or to say "I am upset". Role-play it with a toy.',
            p_r52: 'Practise asking before touching, and accepting "no". Role-play it with a soft toy.' },
        my: { gamesNew: 'Baru', gamesPlayed: 'Sudah main', gamesMastered: 'Sudah mahir', gamesPracticeH: 'Untuk orang dewasa: latih dalam hidup sebenar', gamesPracticeDone: 'Kami sudah berlatih dalam hidup sebenar', gamesOptions: 'Pilihan orang dewasa', gamesRewardLabel: 'Gambar selepas permainan', rwStar: 'Bintang', rwTrain: 'Kereta api', rwDog: 'Anjing', rwRocket: 'Roket', rwFish: 'Ikan',
            p_r12: 'Berjalan di sekeliling rumah bersama. Tunjuk tempat peribadi (bilik tidur, atau bilik air dengan pintu tertutup) dan tempat awam (ruang tamu). Tanya: "Di mana kita boleh tukar baju?"',
            p_r21t: 'Berlatih berjabat tangan dan berpeluk dengan cara yang selamat: tanya dahulu, dan biar anak berkata ya atau tidak. Kemudian latih sebut "Tidak, berhenti" dengan suara yang jelas.',
            p_r21s: 'Pilih tiga sentuhan dalam kehidupan harian (high five, pelukan yang ketat, tolakan). Minta anak menyebut warna bagi setiap satu dan apa yang akan dibuat.',
            p_r31: 'Buat muka gembira, sedih, marah dan takut di depan cermin bersama. Biar anak meneka setiap satu, kemudian bertukar.',
            p_r32: 'Tanya: "Bagaimana badan anda rasa apabila takut, atau gembira?" Tunjuk tempatnya pada badan bersama.',
            p_r41: 'Bercakap tentang satu perubahan yang boleh dilihat di rumah, seperti makin tinggi. Lihat gambar lama dan baru bersama.',
            p_r51: 'Lihat gambar keluarga. Sebut nama setiap orang dan katakan sama ada keluarga, kawan atau pembantu.',
            p_r53: 'Latih ucapan yang betul untuk setiap orang: peluk untuk keluarga, high five untuk kawan, lambai untuk kawan sekelas, jabat tangan untuk pembantu.',
            p_r22: 'Lakonkan: anda orang asing yang mengajak anak ikut. Latih sebut "Tidak", berjalan pergi dan beritahu orang dewasa yang dipercayai. Buat beberapa kali di tempat berbeza.',
            p_r23: 'Buat senarai tiga orang dewasa yang dipercayai bersama. Latih cara mencari setiap seorang di rumah, di sekolah dan di luar.',
            p_r24: 'Terangkan satu keadaan olok-olok. Tanya apa yang anak boleh buat, dan latih langkah pertama bersama.',
            p_r33: 'Latih cara yang tenang untuk meminta sesuatu, atau berkata "Saya sedih". Lakonkan dengan mainan.',
            p_r52: 'Latih bertanya sebelum menyentuh, dan menerima jawapan "tidak". Lakonkan dengan mainan lembut.' },
        zh: { gamesNew: '新的', gamesPlayed: '玩过', gamesMastered: '已掌握', gamesPracticeH: '给大人：在真实生活中练习', gamesPracticeDone: '我们在真实生活中练习过了', gamesOptions: '大人的选项', gamesRewardLabel: '游戏后的图片', rwStar: '星星', rwTrain: '火车', rwDog: '小狗', rwRocket: '火箭', rwFish: '小鱼',
            p_r12: '一起在家里走一走。指出私密的地方（卧室，或关上门的浴室）和公共的地方（客厅）。问：“我们可以在哪里换衣服？”',
            p_r21t: '用安全的方式练习握手和拥抱：先问，让孩子说好或不好。然后练习用清楚的声音说“不要，停下”。',
            p_r21s: '从日常生活中选三种触碰（击掌、很紧的拥抱、推人）。请孩子说出每一种是什么颜色，以及会怎么做。',
            p_r31: '一起对着镜子做开心、伤心、生气和害怕的表情。让孩子猜，然后换过来。',
            p_r32: '问：“你害怕或开心的时候，身体有什么感觉？”一起指出是身体的哪里。',
            p_r41: '聊一个在家里看得到的变化，比如长高了。一起看以前和现在的照片。',
            p_r51: '看一张家人的照片。说出每个人的名字，以及他是家人、朋友还是帮助者。',
            p_r53: '练习对每个人合适的打招呼方式：家人拥抱，朋友击掌，同学挥手，帮助者握手。',
            p_r22: '角色扮演：你扮演邀请孩子跟你走的陌生人。练习说“不”、走开，并告诉信任的大人。在不同的地方多练几次。',
            p_r23: '一起列出三位信任的大人。练习在家里、学校和外面怎么找到他们。',
            p_r24: '说一个假想的情况。问孩子可以怎么做，一起练习第一步。',
            p_r33: '练习用平静的方式请求，或者说“我很难过”。用玩具来演一演。',
            p_r52: '练习碰别人之前先问，并接受对方说“不”。用软软的玩具来演一演。' }
    });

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
        el('gamesListTitle').innerHTML = '<img class="msi-badge-img" src="icon-sub-games.jpg" width="40" height="40" alt="" aria-hidden="true" style="vertical-align:middle;margin-right:10px;">' + t('gamesListTitle') + ' · ' + (t(md.titleKey) || md.title);
        el('gamesBackText').textContent = t('gamesBack');
        listFor(listModule).forEach(function(g) {
            var b = document.createElement('button');
            b.className = 'game-card'; b.setAttribute('aria-label', t(g.titleKey));
            b.style.cssText = 'display:flex;align-items:center;gap:14px;min-height:64px;padding:14px 18px;border:none;border-radius:14px;background:white;font-size:16px;font-weight:700;color:#1565C0;text-align:left;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.1);';
            var i = document.createElement('span'); i.className = 'msi-badge-slot msi-badge-slot-sm'; i.innerHTML = gameIcon(g, 46);
            var s = document.createElement('span'); s.textContent = t(g.titleKey); s.style.flex = '1';
            var st = stat(g.id), chip = document.createElement('span'); // a status to see where you have been, never a rank
            chip.className = 'game-status'; chip.textContent = st.clean >= 2 ? '✓ ' + t('gamesMastered') : st.plays ? t('gamesPlayed') : t('gamesNew');
            chip.style.cssText = 'font-size:13px;font-weight:700;padding:4px 10px;border-radius:12px;white-space:nowrap;' + (st.clean >= 2 ? 'background:#C8E6C9;color:#1B5E20;' : st.plays ? 'background:#E3F2FD;color:#0D47A1;' : 'background:#FFF3E0;color:#7A3B00;');
            b.appendChild(i); b.appendChild(s); b.appendChild(chip);
            b.onclick = function() { open(g.id); };
            host.appendChild(b);
        });
        var det = document.createElement('details'); det.id = 'gamesOptions'; det.style.cssText = 'margin-top:18px;color:#37474F;';
        var sum = document.createElement('summary'); sum.textContent = t('gamesOptions'); sum.style.cssText = 'cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center;';
        var fs = document.createElement('fieldset'); fs.style.cssText = 'border:2px solid #C8E6C9;border-radius:12px;padding:10px 14px;';
        var lg = document.createElement('legend'); lg.textContent = t('gamesRewardLabel'); fs.appendChild(lg);
        Object.keys(REWARD).forEach(function(k) {
            var lab = document.createElement('label'), rd = document.createElement('input');
            lab.style.cssText = 'display:inline-flex;align-items:center;gap:6px;min-height:44px;margin-right:14px;font-weight:700;cursor:pointer;';
            rd.type = 'radio'; rd.name = 'gameReward'; rd.value = k; rd.checked = reward() === k; rd.style.cssText = 'width:22px;height:22px;';
            rd.onchange = function() { save('msi_reward', { k: k }); };
            lab.appendChild(rd); lab.appendChild(document.createTextNode(REWARD[k] + ' ' + t('rw' + k.charAt(0).toUpperCase() + k.slice(1))));
            fs.appendChild(lab);
        });
        det.appendChild(sum); det.appendChild(fs); host.appendChild(det);
    }

    var seenNow = {}; // same answer as the stored flag when localStorage is blocked
    function seen(id) { if (seenNow[id]) return true; try { return !!JSON.parse(localStorage.getItem('msi_watched') || '{}')[id]; } catch (e) { return false; } }
    function setSeen(id) { seenNow[id] = 1; try { var o = JSON.parse(localStorage.getItem('msi_watched') || '{}'); o[id] = 1; localStorage.setItem('msi_watched', JSON.stringify(o)); } catch (e) {} }
    // What this learner has done on this device (nothing leaves it). Memory first, so it still works when storage is blocked.
    var mem = {};
    function load(k) { if (mem[k]) return mem[k]; try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch (e) { return {}; } }
    function save(k, o) { mem[k] = o; try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }
    function stat(id) { var o = load('msi_games')[id] || {}; return { plays: o.plays || 0, clean: o.clean || 0, real: !!o.real }; }
    function setStat(id, f) { var all = load('msi_games'), o = all[id] || {}; f(o); all[id] = o; save('msi_games', all); }
    // Help fades with success: a new game gets a glow after a short pause, then the rule, then nothing (the Rule button is always there). A round with no wrong tap counts as clean.
    function level(id) { var c = stat(id).clean; return c >= 2 ? 'none' : c >= 1 ? 'rule' : 'help'; }
    var REWARD = { star: '⭐', train: '🚂', dog: '🐶', rocket: '🚀', fish: '🐟' }; // the picture after a game; the grown-up picks it, star by default
    function reward() { var k = load('msi_reward').k; return REWARD[k] ? k : 'star'; }
    // Two different pictures per answer where the pool allows it, the ones seen least recently first, so a child learns the rule and not one picture
    function draw(id, sets, per) {
        var rec = load('msi_recent'), recent = rec[id] || [], cards = [], picked = [];
        Object.keys(sets).forEach(function(k) {
            var pool = shuffle(sets[k].slice()).sort(function(a, b) { return recent.indexOf(a) - recent.indexOf(b); });
            pool.slice(0, Math.min(per, pool.length)).forEach(function(img) { cards.push({ image: img, answer: k }); picked.push(img); });
        });
        rec[id] = recent.concat(picked).slice(-12); save('msi_recent', rec);
        return cards;
    }
    function updateDots() {
        var n = play.round.items.length, d = Object.keys(play.done).length;
        el('gameDots').textContent = Math.min(d + 1, n) + ' ' + t('gamesOf') + ' ' + n;
    }

    // After the game: one role-play idea for the grown-up, because knowing a rule in a game does not show it works for real
    function practiceCard(g) {
        var rk = RULE[g.id], d = document.createElement('div');
        if (!rk) return d;
        d.id = 'gamePractice'; d.style.cssText = 'max-width:520px;margin:20px auto 0;padding:14px 16px;background:white;border:2px dashed #1976D2;border-radius:14px;text-align:left;';
        var h = document.createElement('div'); h.textContent = t('gamesPracticeH'); h.style.cssText = 'font-weight:800;color:#1565C0;margin-bottom:6px;';
        var pp = document.createElement('p'); pp.textContent = t('p_' + rk); pp.style.cssText = 'margin:0 0 10px;font-size:15px;color:#37474F;line-height:1.5;';
        var lab = document.createElement('label'); lab.style.cssText = 'display:flex;align-items:center;gap:10px;min-height:44px;font-weight:700;color:#37474F;cursor:pointer;';
        var cb = document.createElement('input'); cb.type = 'checkbox'; cb.id = 'gamePracticeDone'; cb.checked = stat(g.id).real; cb.style.cssText = 'width:24px;height:24px;';
        cb.onchange = function() { setStat(g.id, function(o) { o.real = cb.checked; }); };
        lab.appendChild(cb); lab.appendChild(document.createTextNode(t('gamesPracticeDone')));
        d.appendChild(h); d.appendChild(pp); d.appendChild(lab);
        return d;
    }

    function finish() {
        var r = el('gameResult');
        r.innerHTML = '';
        if (!play.recorded) { play.recorded = 1; var clean = !Object.keys(play.wrong).some(function(k) { return play.wrong[k]; }); setStat(play.g.id, function(o) { o.plays = (o.plays || 0) + 1; if (clean) o.clean = (o.clean || 0) + 1; }); }
        var h = document.createElement('div'); h.textContent = REWARD[reward()] + ' ' + t('gamesDone'); h.style.cssText = 'font-size:24px;font-weight:800;color:#2E7D32;margin:16px 0;';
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
        r.appendChild(h); r.appendChild(speakBtn(t('gamesDone') + ' ' + t('gamesCongrats'))); r.appendChild(congrats); r.appendChild(row); r.appendChild(practiceCard(g));
        speak(t('gamesDone') + ' ' + t('gamesCongrats'));
    }

    var RULE = { '1-2-place': 'r12', '2-1-types': 'r21t', '2-1-sort': 'r21s', '3-1-face': 'r31', '3-2-body': 'r32', '4-1-change': 'r41', '5-1-people': 'r51', '5-1-touch': 'r53', '2-2-order': 'r22', '2-3-match': 'r23', '2-4-pick': 'r24', '3-3-pick': 'r33', '5-2-pick': 'r52' };
    function api(p) {
        return {
            isDone: function(id) { return !!p.done[id]; },
            level: function() { return level(p.g.id); },
            answer: function(id, correct) {
                if (p.done[id]) return null; // double taps on a finished item count once
                var w = p.wrong[id] || 0, now = Date.now();
                // a fast double-tap on a wrong answer is one answer, so the child still gets the retry hint
                if (!correct && p.last[id] && now - p.last[id] < 400) return null;
                var step = nextStep(w, correct);
                if (!correct) { p.wrong[id] = w + 1; p.last[id] = now; }
                if (window.msiRecord) msiRecord('g:' + p.g.id, id, correct);
                var hintEl = el('gameHint'), rk = RULE[p.g.id], rule = rk ? ' ' + t(rk) : ''; // the rule is said calmly, never just "wrong"
                var say = step === 'hint' ? (rk ? t('gamesTry') + rule : t('gamesHint')) : step === 'correct' ? t('gamesYes') : t('gamesReveal') + rule, msg = (step === 'hint' ? '' : '✓ ') + say; // a wrong tap is never marked with a cross or red
                hintEl.textContent = msg; hintEl.style.color = step === 'hint' ? '#37474F' : '#2E7D32'; hintEl.style.fontWeight = '800';
                if (!(step === 'correct' && Object.keys(p.done).length + 1 >= p.round.items.length)) speak(say); // the last answer is followed by the Well done voice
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
        if (!p) { el('gamePlayTitle').innerHTML = '<img class="msi-badge-img" src="icon-sub-games.jpg" width="36" height="36" alt="" aria-hidden="true" style="vertical-align:middle;margin-right:8px;">' + t('gamesListTitle'); el('gameDots').textContent = ''; el('gamePrompt').innerHTML = ''; return; }
        el('gamePlayTitle').innerHTML = gameIcon(p.g, 34) + ' ' + t(p.g.titleKey);
        var pr = el('gamePrompt'); pr.innerHTML = '';
        var txt = document.createElement('span'); txt.textContent = t(p.round.promptKey);
        pr.appendChild(txt); pr.appendChild(speakBtn(t(p.round.promptKey)));
        var rk = RULE[p.g.id];
        if (rk) { // the rule is always one tap away, not only after a mistake
            var rb = document.createElement('button'); rb.id = 'gameRuleBtn'; rb.type = 'button'; rb.textContent = '? ' + t('gamesRule');
            rb.style.cssText = 'min-height:44px;padding:6px 16px;border:3px solid #1976D2;border-radius:24px;background:white;color:#1565C0;font-size:15px;font-weight:800;cursor:pointer;';
            rb.onclick = function() { var h = el('gameHint'); h.textContent = t(rk); h.style.color = '#37474F'; h.style.fontWeight = '800'; speak(t(rk)); };
            pr.appendChild(rb);
        }
        p.round.gid = p.g.id; p.round.watching = p.g.type === 'sort' && !seen(p.g.id) && !Object.keys(p.done).length; // first time in a game: see one solved example before trying
        updateDots();
        templates[p.g.type](host, p.round, api(p));
        if (Object.keys(p.done).length >= p.round.items.length) finish();
    }

    function open(id) {
        var g = find(id);
        play = { g: g, round: g.build(), wrong: {}, done: {}, last: {} };
        showPage('gamePlay');
        if (!play.round.watching) speak(t(play.round.promptKey)); // read the instruction once when a game opens (the example round speaks its own message)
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
        stat: stat, setStat: setStat, level: level, forget: function() { mem = {}; ['msi_games', 'msi_recent', 'msi_reward'].forEach(function(k) { try { localStorage.removeItem(k); } catch (e) {} }); },  hintMs: { help: 3000, rule: 6000 }, // hint delays in ms: a gentle help after a pause, never a countdown
        title: function(id, plain) { var g = find(id); if (!g) return id; var t0 = t(g.titleKey); if (plain) return t0; var ico = IMG[g.id] ? '<img class="msi-badge-img" src="' + IMG[g.id] + '" width="26" height="26" alt="" aria-hidden="true" style="vertical-align:-5px;margin-right:4px;">' : (window.msiBadgeIcon ? window.msiBadgeIcon('game-' + g.id, 26) + ' ' : (g.icon + ' ')); return ico + t0; },
        showList: function(m) { listModule = Number(m); showPage('gamesList'); },
        renderList: renderList, renderPlay: renderPlay,
        backFromList: function() { renderSubModules(listModule); },
        backFromPlay: function() { play ? msiGames.showList(play.g.module) : msiGames.showList(listModule); },
        addCard: function(listEl, moduleId) {
            if (!listFor(moduleId).length) return;
            var c = document.createElement('div');
            c.id = 'gamesCard'; c.className = 'submenu-card';
            c.style.cssText = 'background:linear-gradient(145deg,#FFB300,#FFA000);padding:18px 20px;border-radius:14px;cursor:pointer;box-shadow:0 4px 15px rgba(255,160,0,.4);display:flex;align-items:center;gap:15px;';
            c.innerHTML = '<div class="msi-badge-slot" aria-hidden="true"><img class="msi-badge-img" src="icon-sub-games.jpg" width="56" height="56" alt=""></div><div><span class="submenu-label" style="font-size:14px;font-weight:700;color:white;">' + t('gamesCard') + '</span><div class="msi-card-sub" style="font-size:12px;color:white;opacity:.9;">' + t('gamesCardSub') + '</div></div>';
            c.onclick = function() { msiGames.showList(moduleId); };
            listEl.appendChild(c);
        }
    };

    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
    var st = document.createElement('style');
    st.textContent = '@keyframes gshake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}' +
        '@keyframes gpulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}.g-shake{animation:gshake .35s}.g-pulse{animation:gpulse .8s 2}' +
        '.match-pic.done img{opacity:.35}.sort-card.g-wrong,.match-label.g-wrong{outline:5px solid #7986CB}.sort-card,.match-pic,.match-label,.order-card{position:relative}.order-card.g-wrong{outline:5px solid #7986CB}.sort-card.done::after,.match-pic.done::after{content:"✓";position:absolute;top:4px;right:10px;font-size:34px;font-weight:900;color:#2E7D32}';
    // wide screens: bigger pictures, three or more per row
    st.textContent += '@media(min-width:900px){#gamePlayHost{max-width:780px!important}.g-grid{grid-template-columns:repeat(auto-fit,minmax(220px,1fr))!important}.sort-card img,.match-pic img{height:170px!important}.sort-bucket{max-width:none}}';
    // Dock the Calm button in the top center during games so autistic learners keep their sensory escape route without overlapping answers or buckets
    st.textContent += 'body.g-playing #calmBtn{top:12px!important;bottom:auto!important;left:50%!important;right:auto!important;transform:translateX(-50%)!important;min-height:48px!important;padding:8px 16px!important;font-size:14px!important;}body.g-playing #gamePlayPage{padding-top:68px!important;}';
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
        en: { changePrompt: 'What is this change? Tap the answer.', changeAcne: 'Pimples', changeSweat: 'Sweating', changeHair: 'Body hair', changeHeight: 'Growing taller', game41Title: 'Changes When I Grow', peoplePrompt: 'Who is this? Tap the answer.', peopleFamily: 'Family', peopleFriend: 'Friend', peopleTeacher: 'Teacher', peopleDelivery: 'Delivery person', game51Title: 'Who Is It?', bodyPrompt: 'What feeling goes with this body clue? Tap the answer.', feelHappy: 'Happy', feelSad: 'Sad', feelAngry: 'Angry', feelScared: 'Scared', game32Title: 'Body Clues', placePrompt: 'Is it a Public place or a Private place? Tap the answer.', placePublic: 'Public', placePrivate: 'Private', game12Title: 'Public or Private Place?', typesPrompt: 'What kind of touch is it? Tap the answer.', sortFriendly: 'Friendly', sortCaring: 'Caring', sortMedical: 'Medical', sortHarmful: 'Harmful', gameTypesTitle: 'Types of Touch', sortPrompt: 'Is it Green, Yellow or Red? Tap the answer.', sortGreen: 'Green', sortYellow: 'Yellow', sortRed: 'Red', cqw_green: 'This touch is not green. Green is only for safe touch.', cqr_green: 'Safe touch. We can enjoy it.', cqw_yellow: 'This touch is not yellow. Yellow means wait and ask first.', cqr_yellow: 'Wait and ask first. We can say stop if we do not like it.', cqw_red: 'This touch is not red. Red is for touch that is not safe.', cqr_red: 'Say stop, move away and tell a trusted adult.', cqw_friendly: 'This is not a friendly touch.', cqr_friendly: 'A friendly touch is fine when we want it.', cqw_caring: 'This is not a caring touch.', cqr_caring: 'A caring touch from family helps us feel safe.', cqw_medical: 'This is not a medical touch.', cqr_medical: 'A doctor or dentist touches to help us, with a parent near.', cqw_harmful: 'This is not a harmful touch.', cqr_harmful: 'Say no, move away and tell a trusted adult.', cqw_public: 'We might do private things where other people can see.', cqr_public: 'Other people can see here, so private things stay for private places.', cqw_private: 'We might think nobody can see us when they can.', cqr_private: 'A closed door means private. Private things are done here.', gamesPicture: 'Picture', game21Title: 'Green, Yellow or Red?' },
        my: { changePrompt: 'Apa perubahan ini? Sentuh jawapan.', changeAcne: 'Jerawat', changeSweat: 'Berpeluh', changeHair: 'Bulu badan', changeHeight: 'Makin tinggi', game41Title: 'Perubahan Semasa Saya Membesar', peoplePrompt: 'Siapa ini? Sentuh jawapan.', peopleFamily: 'Keluarga', peopleFriend: 'Kawan', peopleTeacher: 'Guru', peopleDelivery: 'Penghantar barang', game51Title: 'Siapa Ini?', bodyPrompt: 'Perasaan apa yang sesuai dengan petunjuk badan ini? Sentuh jawapan.', feelHappy: 'Gembira', feelSad: 'Sedih', feelAngry: 'Marah', feelScared: 'Takut', game32Title: 'Petunjuk Badan', placePrompt: 'Adakah ini tempat Awam atau tempat Peribadi? Sentuh jawapan.', placePublic: 'Awam', placePrivate: 'Peribadi', game12Title: 'Tempat Awam atau Peribadi?', typesPrompt: 'Sentuhan jenis apakah ini? Sentuh jawapan.', sortFriendly: 'Mesra', sortCaring: 'Penyayang', sortMedical: 'Perubatan', sortHarmful: 'Merbahaya', gameTypesTitle: 'Jenis Sentuhan', sortPrompt: 'Hijau, Kuning atau Merah? Sentuh jawapan.', sortGreen: 'Hijau', sortYellow: 'Kuning', sortRed: 'Merah', cqw_green: 'Sentuhan ini bukan hijau. Hijau hanya untuk sentuhan selamat.', cqr_green: 'Sentuhan selamat. Kita boleh menikmatinya.', cqw_yellow: 'Sentuhan ini bukan kuning. Kuning bermaksud tunggu dan tanya dahulu.', cqr_yellow: 'Tunggu dan tanya dahulu. Kita boleh kata berhenti jika tidak suka.', cqw_red: 'Sentuhan ini bukan merah. Merah untuk sentuhan yang tidak selamat.', cqr_red: 'Katakan berhenti, menjauh dan beritahu orang dewasa yang dipercayai.', cqw_friendly: 'Ini bukan sentuhan mesra.', cqr_friendly: 'Sentuhan mesra tidak mengapa apabila kita mahu.', cqw_caring: 'Ini bukan sentuhan penyayang.', cqr_caring: 'Sentuhan penyayang daripada keluarga membuat kita berasa selamat.', cqw_medical: 'Ini bukan sentuhan perubatan.', cqr_medical: 'Doktor atau doktor gigi menyentuh untuk membantu kita, dengan ibu bapa berdekatan.', cqw_harmful: 'Ini bukan sentuhan yang merbahaya.', cqr_harmful: 'Katakan tidak, menjauh dan beritahu orang dewasa yang dipercayai.', cqw_public: 'Kita mungkin membuat perkara peribadi di tempat orang lain boleh nampak.', cqr_public: 'Orang lain boleh nampak di sini, jadi perkara peribadi dibuat di tempat peribadi.', cqw_private: 'Kita mungkin menyangka tiada siapa nampak, padahal mereka nampak.', cqr_private: 'Pintu tertutup bermaksud peribadi. Perkara peribadi dibuat di sini.', gamesPicture: 'Gambar', game21Title: 'Hijau, Kuning atau Merah?' },
        zh: { changePrompt: '这是什么变化？点答案。', changeAcne: '痘痘', changeSweat: '出汗', changeHair: '体毛', changeHeight: '长高', game41Title: '我长大时的变化', peoplePrompt: '这是谁？点答案。', peopleFamily: '家人', peopleFriend: '朋友', peopleTeacher: '老师', peopleDelivery: '快递员', game51Title: '这是谁？', bodyPrompt: '这个身体线索是哪种感觉？点答案。', feelHappy: '开心', feelSad: '伤心', feelAngry: '生气', feelScared: '害怕', game32Title: '身体线索', placePrompt: '这是公共的地方还是私密的地方？点答案。', placePublic: '公共', placePrivate: '私密', game12Title: '公共还是私密的地方？', typesPrompt: '这是哪种触碰？点答案。', sortFriendly: '友好', sortCaring: '关爱', sortMedical: '医疗', sortHarmful: '有害', gameTypesTitle: '触碰的种类', sortPrompt: '是绿灯、黄灯还是红灯？点答案。', sortGreen: '绿灯', sortYellow: '黄灯', sortRed: '红灯', cqw_green: '这个触碰不是绿灯。绿灯只给安全的触碰。', cqr_green: '安全的触碰。我们可以放心享受。', cqw_yellow: '这个触碰不是黄灯。黄灯是先等一等，先问一问。', cqr_yellow: '先等一等，先问一问。不喜欢可以说停。', cqw_red: '这个触碰不是红灯。红灯是不安全的触碰。', cqr_red: '说“停”，走开，告诉信任的大人。', cqw_friendly: '这不是友好的触碰。', cqr_friendly: '我们愿意时，友好的触碰没问题。', cqw_caring: '这不是关爱的触碰。', cqr_caring: '家人关爱的触碰让我们觉得安全。', cqw_medical: '这不是医疗的触碰。', cqr_medical: '医生或牙医是为了帮助我们才触碰，家长在旁边。', cqw_harmful: '这不是有害的触碰。', cqr_harmful: '说“不”，走开，告诉信任的大人。', cqw_public: '我们可能会在别人看得到的地方做私密的事。', cqr_public: '这里别人看得到，所以私密的事要在私密的地方做。', cqw_private: '我们可能以为没人看得到，其实别人看得到。', cqr_private: '门关上就是私密的地方。私密的事在这里做。', gamesPicture: '图片', game21Title: '绿灯、黄灯还是红灯？' }
    });
    var T_CQ = { green: 1, yellow: 1, red: 1, friendly: 1, caring: 1, medical: 1, harmful: 1, public: 1, private: 1 }; // buckets that have a consequence line
    var BUCKET = { green: ['🟢', '#2E7D32', 'sortGreen'], yellow: ['🟡', '#F9A825', 'sortYellow'], red: ['🔴', '#E53935', 'sortRed'],
        friendly: ['🤝', '#2E7D32', 'sortFriendly'], caring: ['🤗', '#1565C0', 'sortCaring'], medical: ['🩺', '#7B1FA2', 'sortMedical'], harmful: ['🚫', '#C62828', 'sortHarmful'],
        public: ['👥', '#1565C0', 'placePublic'], private: ['🔒', '#7B1FA2', 'placePrivate'],
        sweat: ['💦', '#1565C0', 'changeSweat'], height: ['📏', '#2E7D32', 'changeHeight'], strong: ['💪', '#7B1FA2', 'changeStrong'], family: ['👪', '#2E7D32', 'peopleFamily'], friend: ['🧑‍🤝‍🧑', '#1565C0', 'peopleFriend'], teacher: ['🧑‍🏫', '#7B1FA2', 'peopleTeacher'],
        happy: ['😊', '#F9A825', 'feelHappy'], sad: ['😢', '#1565C0', 'feelSad'], angry: ['😠', '#C62828', 'feelAngry'], scared: ['😨', '#6A1B9A', 'feelScared'] };
    // One picture at a time with big answer buttons under it: one tap answers, the child presses Next (nothing changes by itself)
    templates.sort = function(host, round, api) {
        var c = round.cards.filter(function(x) { return x.image === round.cur; })[0] || round.cards.filter(function(x) { return !api.isDone(x.image); })[0] || round.cards[round.cards.length - 1], idx = round.cards.indexOf(c);
        if (round.watching) { c = round.cards[0]; idx = 0; }
        round.cur = c.image; // stays on the answered picture until the child presses Next, even after a language switch
        var card = document.createElement('div');
        card.className = 'sort-card' + (api.isDone(c.image) ? ' done' : '');
        card.dataset.id = c.image; card.dataset.answer = c.answer;
        card.style.cssText = 'position:relative;display:block;width:100%;padding:6px;border-radius:12px;background:white;margin-bottom:12px;';
        var img = document.createElement('img');
        img.src = c.image; img.alt = c.captionKey ? (t(c.captionKey) + ' — ' + t('gamesPicture') + ' ' + (idx + 1)) : (t('gamesPicture') + ' ' + (idx + 1));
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
                if (round.watching || api.isDone(c.image) || b.dataset.out) return;
                speak(t(d[2])); // say the colour/kind that was tapped
                var step = api.answer(c.image, c.answer === k);
                if (step && T_CQ[k]) { clearTimeout(round.ht); var cq = step === 'hint' ? t('cqw_' + k) + ' ' + t('gamesTry') : t(step === 'reveal' ? 'gamesReveal' : 'gamesYes') + ' ' + t('cqr_' + c.answer); el('gameHint').textContent = cq; if (step === 'hint' || round.cards.some(function(x) { return !api.isDone(x.image); })) speak(cq); } // the result of the choice, then a nudge to try again; the last card keeps its Well done voice
                if (step === 'hint') { b.dataset.out = '1'; b.style.opacity = '.5'; b.style.borderColor = '#7986CB'; card.classList.add('g-wrong'); return; }
                if (!step) return;
                card.classList.remove('g-wrong'); card.classList.add('done');
                var rb = btns[c.answer]; rb.style.borderColor = '#fff'; rb.style.boxShadow = '0 0 0 4px #2E7D32'; if (rb.textContent.indexOf('✓') < 0) rb.textContent = '✓ ' + rb.textContent;
                if (step === 'reveal') { rb.classList.add('g-pulse', 'revealed'); } // tick stays visible when animation is off
                rb.scrollIntoView({ block: 'center', behavior: 'auto' });
                if (round.cards.some(function(x) { return !api.isDone(x.image); })) { next.style.display = 'block'; next.focus(); }
            };
            btns[k] = b; row.appendChild(b); row.appendChild(speakBtn(t(d[2]))); list.appendChild(row);
        });
        if (round.watching) { // example round: the right answer is shown and nothing is scored; Got it starts the real try with the same picture
            Object.keys(btns).forEach(function(k) { if (k === c.answer) { btns[k].style.boxShadow = '0 0 0 4px #2E7D32'; btns[k].classList.add('g-pulse'); if (btns[k].textContent.indexOf('✓') < 0) btns[k].textContent = '✓ ' + btns[k].textContent; } else btns[k].style.opacity = '.45'; });
            next.textContent = t('gamesGotIt') + ' ›'; next.style.display = 'block'; setTimeout(function() { next.focus(); }, 0);
            var hw = el('gameHint'), rk2 = RULE[round.gid]; hw.textContent = t('gamesWatch') + (rk2 ? ' ' + t(rk2) : ''); hw.style.color = '#37474F'; hw.style.fontWeight = '800'; speak(hw.textContent);
            next.onclick = function() { setSeen(round.gid); round.watching = false; round.cur = null; el('gameHint').textContent = ''; host.innerHTML = ''; templates.sort(host, round, api); var f = host.querySelector('.sort-bucket'); if (f) f.focus(); };
        }
        clearTimeout(round.ht);
        if (!round.watching && !api.isDone(c.image) && msiGames.hintMs[api.level()]) {
            var lv = api.level();
            round.ht = setTimeout(function() { // help only, nothing is lost or counted if the child waits
                if (currentPage !== 'gamePlay' || api.isDone(c.image) || round.cur !== c.image) return;
                if (lv === 'help') { btns[c.answer].classList.add('g-pulse'); btns[c.answer].style.boxShadow = '0 0 0 4px #2E7D32'; }
                else { var hh = el('gameHint'); hh.textContent = t(RULE[round.gid]); hh.style.color = '#37474F'; hh.style.fontWeight = '800'; }
            }, msiGames.hintMs[lv]);
        }
        host.classList.add('g-pickhost'); host.appendChild(card); host.appendChild(list); host.appendChild(next);
        if (api.isDone(c.image) && round.cards.some(function(x) { return !api.isDone(x.image); })) next.style.display = 'block';
        if (api.isDone(c.image)) { card.classList.add('done'); var rb0 = btns[c.answer]; rb0.style.boxShadow = '0 0 0 4px #2E7D32'; rb0.textContent = '✓ ' + rb0.textContent; }
    };
    // Illustrated circle icon per game (same set as the wizard/nav icons); emoji kept as fallback text.
    function gameIcon(g, size) {
        var s = size || 34;
        if (IMG[g.id]) return '<img class="msi-badge-img" src="' + IMG[g.id] + '" width="' + s + '" height="' + s + '" alt="" aria-hidden="true" style="flex-shrink:0;vertical-align:middle;">';
        if (window.msiBadgeIcon) {
            var svg = window.msiBadgeIcon('game-' + g.id, s);
            if (svg) return svg;
        }
        return g.icon || '';
    }
    var IMG = {
        '2-1-sort': 'icon-game-gyr.png',
        '2-1-types': 'icon-game-types.png',
        '2-3-match': 'icon-game-helps.png',
        '2-2-order': 'icon-game-sayno.png',
        '2-4-pick': 'icon-game-whatdo.png',
        '3-3-pick': 'icon-game-whatdo.png',
        '3-1-face': 'icon-game-feelname.png',
        '3-2-body': 'icon-game-bodyclues.png',
        '1-2-place': 'icon-game-place.png',
        '5-1-touch': 'icon-game-bounds.png',
        '5-2-pick': 'icon-game-bounds.png'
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
            var cards = draw('3-1-face', SETS, 2);
            return { promptKey: 'facePrompt', items: cards.map(function(c) { return c.image; }), cards: shuffle(cards), buckets: ['happy', 'sad', 'angry', 'scared'] };
        }
    });
    register({
        id: '3-2-body', module: 3, type: 'sort', titleKey: 'game32Title', icon: '💪',
        build: function() {
            // one clear picture per feeling; frightening, ambiguous or watermarked pictures are left out on purpose
            var SETS = { happy: ['3.2 light.jpg', '3.2 relaxed.jpg', '3.2 yeah.jpg'], sad: ['3.2 cry.jpg'], angry: ['3.2 shout.jpg'], scared: ['3.2 hide.jpg', '3.2 spider.jpg'] };
            var cards = draw('3-2-body', SETS, 2);
            return { promptKey: 'bodyPrompt', items: cards.map(function(c) { return c.image; }), cards: shuffle(cards), buckets: ['happy', 'sad', 'angry', 'scared'] };
        }
    });
    register({
        id: '1-2-place', module: 1, type: 'sort', titleKey: 'game12Title', icon: '🏠',
        build: function() {
            // one look per setting (home, school, other places) so a scene is remembered; each round stays 2 public + 2 private
            var pool = { public: ['1.2 school classroom photo.jpg', '1.2 school library photo.jpg', '1.2 school hallway photo.jpg', '1.2 shower public.jpg', '1.2 park photo.jpg', '1.2 playground photo.jpg', '1.2 supermarket photo.jpg', '1.2 bus photo.jpg'], private: ['1.2 home bedroom photo.jpg', '1.2 home bathroom photo.jpg', '1.2 home door photo.jpg', '1.2 school toilet photo.jpg', '1.2 fitting room photo.jpg'] };
            var cards = [];
            ['public', 'private'].forEach(function(k) { shuffle(pool[k].slice()).slice(0, 2).forEach(function(img) { cards.push({ image: img, answer: k }); }); });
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
            if (step === 'hint') { b.classList.add('g-wrong'); }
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
                if (step === 'hint') { b.classList.add('g-wrong'); pics[cur.id].classList.add('g-wrong'); return; }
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
                if (step === 'hint' || step === 'reveal') { b.style.borderColor = '#7986CB'; b.style.background = '#E8EAF6'; }
                if (step === 'hint') { return; }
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
