// Mini-game engine for My Safety Island. A game is a data entry; a template draws it.
// Rules: tap only, no time limits (a gentle pause hint may appear, never a countdown), no fail state. 1st wrong tap = hint, 2nd wrong tap = reveal the right answer.
// Design: docs/superpowers/specs/2026-11-23-more-games-design.md
(function() {
    var games = [], templates = {}, play = null, listModule = 2;

    var STR = {
        en: {
            changeStrong: 'Getting stronger', gamesTry: 'Try again.', gamesRule: 'Rule', gamesExample: 'Example',
            gamesWatch: 'Watch first. The answer is shown for you.', gamesGotIt: 'Got it',
            gamesExOrder: 'Example: Step 1 goes in box 1 first.', gamesExMatch: 'Example: Look at the picture, then tap what matches.',
            gamesExPick: 'Example: Look at the picture, then tap the safe choice.', gamesExMeter: 'Example: First pick how big the feeling is, then pick what helps.',
            tier1: 'Level 1 · Simple', tier2: 'Level 2 · Medium', tier3: 'Level 3 · Challenge',
            tierNext: 'Try Level {n}', tierBarLabel: 'Difficulty level', tierSummary: '{n} of 3 levels',
            gamesConfirm: 'Tap again to confirm.', orderStepCue: 'Step {n} of {t}: Tap what comes next.',
            matchGuide: 'Tap a picture and its matching word in any order.', matchPickPic: 'Now tap the matching picture.', matchPickWord: 'Now tap the matching word.',
            r11p: 'Keep private things behind a closed door. Never send private photos, and tell a trusted adult.',
            r12: 'Private places have a door that closes, like a bathroom or a bedroom. Public places are for everyone.',
            r12o: 'To get dressed privately: go to a private room, close the door, and put on clean clothes.',
            r21t: 'Friendly and caring touch feels safe. Medical touch is from a doctor with a trusted adult. Harmful touch is never OK.',
            r21s: 'Green touch is OK. Yellow means check with a trusted adult. Red is not OK: say STOP and tell.',
            r22: 'First say NO. Next move away fast. Then tell a trusted adult.',
            r23: 'Trusted adults keep you safe: Mom or Dad, Teacher, Police, and Doctor with your parent.',
            r24: 'When a touch feels unsafe, say NO or Stop, move away, and tell a trusted adult.',
            r31: 'Look at the eyes and the mouth. They show the feeling.',
            r31m: 'Look at the eyes, eyebrows and mouth to match each face to its feeling name.',
            r32: 'The body gives clues. Look at the face and the body.',
            r33: 'Stop, take a deep breath, use calm words, or ask a trusted adult for help.',
            r34m: 'Notice how big the feeling is first. Big feelings need a safe break or a trusted adult.',
            r35c: 'When upset: stop, take a deep breath, use calm words or ask for help.',
            r41: 'Growing up changes our body. This is normal.',
            r41a: 'Clean routines follow clear steps from start to finish.',
            r41b: 'Body changes are normal, and clean daily habits help us stay fresh and healthy.',
            r42c: 'Body changes during growing up are normal. Stay clean and ask a trusted adult if you need help.',
            r51: 'Family live with you. Friends play with you. Classmates learn with you. Helpers help you.',
            r52: 'You can say no, thank you, and tell a trusted adult.',
            r53c: 'Always ask before touching someone. If anyone says no, stop right away.',
            gamesCard: 'Games', gamesCardSub: 'Practise with fun games', gamesListTitle: 'Games', gamesBack: 'Back',
            gamesAgain: 'Play again', gamesContinue: 'Continue', gamesDone: 'Well done!',
            gamesCongrats: 'Great job! You finished the game.', gamesToModule: 'Back to module',
            gamesYes: 'Yes!', gamesReveal: 'This is the right answer.', gamesHint: 'Try again. Look at the picture.', gamesOf: 'of',
            pickFinish: 'Finish'
        },
        my: {
            changeStrong: 'Makin kuat', gamesTry: 'Cuba lagi.', gamesRule: 'Peraturan', gamesExample: 'Contoh',
            gamesWatch: 'Tengok dulu. Jawapan ditunjukkan untuk anda.', gamesGotIt: 'Faham',
            gamesExOrder: 'Contoh: Langkah 1 masuk ke kotak 1 dahulu.', gamesExMatch: 'Contoh: Lihat gambar, kemudian sentuh padanan yang betul.',
            gamesExPick: 'Contoh: Lihat gambar, kemudian sentuh pilihan yang selamat.', gamesExMeter: 'Contoh: Pilih saiz perasaan dahulu, kemudian pilih alat tenang.',
            tier1: 'Tahap 1 · Mudah', tier2: 'Tahap 2 · Sederhana', tier3: 'Tahap 3 · Cabaran',
            tierNext: 'Cuba Tahap {n}', tierBarLabel: 'Tahap kesukaran', tierSummary: '{n} daripada 3 tahap',
            gamesConfirm: 'Sentuh sekali lagi untuk sahkan.', orderStepCue: 'Langkah {n} daripada {t}: Sentuh langkah seterusnya.',
            matchGuide: 'Sentuh gambar dan perkataannya mengikut mana-mana urutan.', matchPickPic: 'Sekarang sentuh gambar yang sepadan.', matchPickWord: 'Sekarang sentuh perkataan yang sepadan.',
            r11p: 'Buat perkara peribadi di belakang pintu tertutup. Jangan hantar gambar peribadi, dan beritahu orang dewasa yang dipercayai.',
            r12: 'Tempat peribadi ada pintu yang boleh ditutup, seperti bilik air atau bilik tidur. Tempat awam untuk semua orang.',
            r12o: 'Untuk berpakaian secara peribadi: masuk bilik peribadi, tutup pintu, dan pakai baju bersih.',
            r21t: 'Sentuhan mesra dan penyayang terasa selamat. Sentuhan perubatan datang daripada doktor bersama orang dewasa yang dipercayai. Sentuhan merbahaya tidak pernah OK.',
            r21s: 'Sentuhan hijau OK. Kuning bermaksud tanya orang dewasa yang dipercayai. Merah tidak OK: kata BERHENTI dan beritahu.',
            r22: 'Mula-mula kata TIDAK. Kemudian lari atau jauhkan diri. Selepas itu beritahu orang dewasa yang dipercayai.',
            r23: 'Orang dewasa yang dipercayai menjaga keselamatan anda: Emak atau Ayah, Guru, Polis, dan Doktor bersama ibu bapa.',
            r24: 'Apabila sentuhan rasa tidak selamat, kata TIDAK atau Berhenti, jauhkan diri, dan beritahu orang dewasa yang dipercayai.',
            r31: 'Lihat mata dan mulut. Ia menunjukkan perasaan.',
            r31m: 'Lihat mata, kening dan mulut untuk padankan setiap wajah dengan nama perasaannya.',
            r32: 'Badan memberi petunjuk. Lihat muka dan badan.',
            r33: 'Berhenti, tarik nafas dalam-dalam, guna kata-kata tenang, atau minta bantuan orang dewasa yang dipercayai.',
            r34m: 'Perhatikan saiz perasaan dahulu. Perasaan besar perlukan rehat tenang atau orang dewasa yang dipercayai.',
            r35c: 'Apabila sedih atau marah: berhenti, tarik nafas dalam-dalam, cakap dengan tenang atau minta tolong.',
            r41: 'Membesar mengubah badan kita. Ini normal.',
            r41a: 'Rutin kebersihan mengikut langkah yang jelas dari awal hingga akhir.',
            r41b: 'Perubahan badan adalah normal, dan tabiat bersih harian membantu kita kekal segar dan sihat.',
            r42c: 'Perubahan semasa membesar adalah normal. Jaga kebersihan dan tanya orang dewasa yang dipercayai jika perlu.',
            r51: 'Keluarga tinggal bersama anda. Kawan bermain dengan anda. Rakan sekelas belajar bersama. Pembantu menolong anda.',
            r52: 'Anda boleh kata tidak, terima kasih, dan beritahu orang dewasa yang dipercayai.',
            r53c: 'Sentiasa tanya sebelum menyentuh seseorang. Jika ada yang kata tidak, berhenti serta-merta.',
            gamesCard: 'Permainan', gamesCardSub: 'Berlatih dengan permainan yang menyeronokkan', gamesListTitle: 'Permainan', gamesBack: 'Kembali',
            gamesAgain: 'Main lagi', gamesContinue: 'Teruskan', gamesDone: 'Bagus!',
            gamesCongrats: 'Syabas! Anda telah menamatkan permainan ini.', gamesToModule: 'Kembali ke modul',
            gamesYes: 'Betul!', gamesReveal: 'Ini jawapan yang betul.', gamesHint: 'Cuba lagi. Lihat gambar itu.', gamesOf: 'daripada',
            pickFinish: 'Tamat'
        },
        zh: {
            changeStrong: '变强壮', gamesTry: '再试一次。', gamesRule: '规则', gamesExample: '示范',
            gamesWatch: '先看一看。答案已经为你标出来了。', gamesGotIt: '明白了',
            gamesExOrder: '示范：第 1 步先放进第 1 个框。', gamesExMatch: '示范：先看图片，再点对应的答案。',
            gamesExPick: '示范：先看图，再点安全的做法。', gamesExMeter: '示范：先选感觉有多大，再选冷静方法。',
            tier1: '第 1 关 · 简单', tier2: '第 2 关 · 中等', tier3: '第 3 关 · 挑战',
            tierNext: '试试第 {n} 关', tierBarLabel: '难度关卡', tierSummary: '已完成 {n} / 3 关',
            gamesConfirm: '再点一次确认选择。', orderStepCue: '第 {n} 步，共 {t} 步：点下一步做什么。',
            matchGuide: '点一张图片和对应的词，顺序不限。', matchPickPic: '现在点对应的图片。', matchPickWord: '现在点对应的词。',
            r11p: '私密的事情要在关上门的私密空间做。绝对不要发私密照片，要告诉信任的大人。',
            r12: '私密的地方有可以关上的门，比如浴室或卧室。公共的地方是给大家用的。',
            r12o: '私密换衣服：去私密房间，关上门，穿好干净衣服。',
            r21t: '友好和关爱的触碰让人感觉安全。医疗触碰来自医生，并且有可信任的大人在场。有害的触碰永远不可以。',
            r21s: '绿灯的触碰可以。黄灯要问可信任的大人。红灯不可以：说“停”，然后告诉大人。',
            r22: '第一步说“不”，第二步快步离开，第三步告诉信任的大人。',
            r23: '信任的大人会保护你：爸爸妈妈、老师、警察，以及家长在场时的医生。',
            r24: '觉得触碰不安全时，说“不”或“停”，走开，并告诉信任的大人。',
            r31: '看眼睛和嘴巴，它们会显示感觉。',
            r31m: '看看眼睛、眉毛和嘴巴，把每张脸和对应的情绪名字配对起来。',
            r32: '身体会给出线索。看看脸和身体。',
            r33: '先停下来，深呼吸，用平静的话说出来，或找信任的大人帮忙。',
            r34m: '先看看感觉有多强烈。很强烈的感觉需要休息或找信任的大人帮忙。',
            r35c: '难过或生气时：停下来，深呼吸，用平静的话说，或请人帮忙。',
            r41: '长大会让身体发生变化。这是正常的。',
            r41a: '每天的清洁习惯按清晰的步骤一步一步完成。',
            r41b: '身体变化很正常，每天做好清洁习惯能让我们干净又健康。',
            r42c: '成长中的身体变化是正常的。保持清洁，需要时向信任的大人求助。',
            r51: '家人和你住在一起。朋友和你一起玩。同学和你一起学习。帮助者会帮助你。',
            r52: '你可以说“不，谢谢”，并告诉可信任的大人。',
            r53c: '碰别人之前一定要先问。如果别人说不，立刻停下来。',
            gamesCard: '游戏', gamesCardSub: '用有趣的游戏来练习', gamesListTitle: '游戏', gamesBack: '返回',
            gamesAgain: '再玩一次', gamesContinue: '继续', gamesDone: '做得好！',
            gamesCongrats: '太棒了！你完成了这个游戏。', gamesToModule: '返回模块',
            gamesYes: '对！', gamesReveal: '这是正确答案。', gamesHint: '再试一次。看看图片。', gamesOf: '共',
            pickFinish: '完成'
        }
    };
    window.msiGamesAddStrings = function(s) { Object.keys(s).forEach(function(l) { Object.assign(translations[l], s[l]); }); };
    msiGamesAddStrings(STR);
    msiGamesAddStrings({
        en: {
            gamesNew: 'New', gamesPlayed: 'Played', gamesMastered: 'Mastered',
            gamesPracticeH: 'For the grown-up: practise it for real', gamesPracticeDone: 'We practised this for real',
            gamesOptions: 'Grown-up options', gamesRewardLabel: 'Picture after a game',
            rwStar: 'Star', rwTrain: 'Train', rwDog: 'Dog', rwRocket: 'Rocket', rwFish: 'Fish',
            p_r11p: 'Practise knocking and closing the door before changing clothes, and remind your child: "No one ever shares private photos online."',
            p_r12: 'Walk around your home together. Point to a private place (a bedroom, or a bathroom with the door closed) and a public place (the living room). Ask: "Where can we change clothes?"',
            p_r12o: 'Before an online class or leaving the bedroom, practise the checklist: door closed → dressed neatly → tidy desk.',
            p_r21t: 'Practise a handshake and a hug the safe way: ask first, and let the child say yes or no. Then practise saying "No, stop" in a clear voice.',
            p_r21s: 'Pick three touches from daily life (a high five, a tight hug, a push). Ask the child to name the colour for each one and say what they would do.',
            p_r31: 'Make a happy, sad, angry and scared face in a mirror together. Let the child guess each one, then swap.',
            p_r31m: 'Look at two different expression cards together and ask: "Which face looks happy? Which looks scared?" Point gently to the eyes and mouth.',
            p_r32: 'Ask: "How does your body feel when you are scared, or happy?" Point to the place on the body together.',
            p_r34m: 'Draw a 1-2-3 feeling thermometer on paper and stick it on the fridge. Ask your child to point to a number and pick their calm tool.',
            p_r35c: 'Role-play waiting in line or a broken toy. Practise stopping, taking 3 slow breaths, and using a calm sentence.',
            p_r41: 'Talk about one change you can see at home, such as getting taller. Look at old and new photos together.',
            p_r41a: 'Put a visual step chart near the sink or shower and follow steps 1, 2, 3 together without rushing.',
            p_r41b: 'Check your child\'s daily hygiene basket together (soap, face wash, clean clothes) and match each item to when we use it.',
            p_r42c: 'Remind your child calmly who they can ask if they notice a body change or stain, and keep extra clean supplies easy to reach.',
            p_r51: 'Look at a family photo. Name each person and say if they are family, a friend, a classmate or a helper.',
            p_r53: 'Practise the right greeting for each person: a hug for family, a high five for a friend, a wave for a classmate, a handshake for a helper.',
            p_r22: 'Role-play it: you are a stranger who asks the child to come along. Practise saying "No", walking away and telling a trusted adult. Do it a few times in different places.',
            p_r23: 'Make a list of three trusted adults together. Practise how to find each one at home, at school and outside.',
            p_r24: 'Describe a pretend situation. Ask what the child could do, and practise the first step together.',
            p_r33: 'Practise a calm way to ask for something, or to say "I am upset". Role-play it with a toy.',
            p_r52: 'Practise asking before touching, and accepting "no". Role-play it with a soft toy.',
            p_r53c: 'Take turns asking "Can I hold your hand?" or "Can I play?" and practise accepting both "Yes" and "No" calmly.'
        },
        my: {
            gamesNew: 'Baru', gamesPlayed: 'Sudah main', gamesMastered: 'Sudah mahir',
            gamesPracticeH: 'Untuk orang dewasa: latih dalam hidup sebenar', gamesPracticeDone: 'Kami sudah berlatih dalam hidup sebenar',
            gamesOptions: 'Pilihan orang dewasa', gamesRewardLabel: 'Gambar selepas permainan',
            rwStar: 'Bintang', rwTrain: 'Kereta api', rwDog: 'Anjing', rwRocket: 'Roket', rwFish: 'Ikan',
            p_r11p: 'Latih mengetuk dan menutup pintu sebelum menukar baju, dan ingatkan anak: "Tiada siapa boleh kongsi gambar peribadi."',
            p_r12: 'Berjalan di sekeliling rumah bersama. Tunjuk tempat peribadi (bilik tidur, atau bilik air dengan pintu tertutup) dan tempat awam (ruang tamu). Tanya: "Di mana kita boleh tukar baju?"',
            p_r12o: 'Sebelum kelas dalam talian atau keluar dari bilik, latih senarai semak: pintu ditutup → berpakaian kemas → meja kemas.',
            p_r21t: 'Berlatih berjabat tangan dan berpeluk dengan cara yang selamat: tanya dahulu, dan biar anak berkata ya atau tidak. Kemudian latih sebut "Tidak, berhenti" dengan suara yang jelas.',
            p_r21s: 'Pilih tiga sentuhan dalam kehidupan harian (high five, pelukan yang ketat, tolakan). Minta anak menyebut warna bagi setiap satu dan apa yang akan dibuat.',
            p_r31: 'Buat muka gembira, sedih, marah dan takut di depan cermin bersama. Biar anak meneka setiap satu, kemudian bertukar.',
            p_r31m: 'Lihat dua kad ekspresi wajah bersama dan tanya: "Wajah mana yang gembira? Mana yang takut?" Tunjuk mata dan mulut dengan lembut.',
            p_r32: 'Tanya: "Bagaimana badan anda rasa apabila takut, atau gembira?" Tunjuk tempatnya pada badan bersama.',
            p_r34m: 'Lukis meter perasaan 1-2-3 di atas kertas. Minta anak tunjuk nombor dan pilih alat menenangkan diri.',
            p_r35c: 'Lakonkan situasi menunggu giliran atau mainan rosak. Latih berhenti, tarik nafas 3 kali, dan cakap dengan tenang.',
            p_r41: 'Bercakap tentang satu perubahan yang boleh dilihat di rumah, seperti makin tinggi. Lihat gambar lama dan baru bersama.',
            p_r41a: 'Letak carta langkah bergambar dekat singki atau bilik mandi dan ikut langkah 1, 2, 3 bersama tanpa tergesa-gesa.',
            p_r41b: 'Semak bakul kebersihan harian anak bersama (sabun, pencuci muka, baju bersih) dan padankan kegunaannya.',
            p_r42c: 'Ingatkan anak dengan tenang siapa yang boleh ditanya apabila berlaku perubahan badan, dan sediakan barang bersih yang mudah dicapai.',
            p_r51: 'Lihat gambar keluarga. Sebut nama setiap orang dan katakan sama ada keluarga, kawan, rakan sekelas atau pembantu.',
            p_r53: 'Latih ucapan yang betul untuk setiap orang: peluk untuk keluarga, high five untuk kawan, lambai untuk kawan sekelas, jabat tangan untuk pembantu.',
            p_r22: 'Lakonkan: anda orang asing yang mengajak anak ikut. Latih sebut "Tidak", berjalan pergi dan beritahu orang dewasa yang dipercayai. Buat beberapa kali di tempat berbeza.',
            p_r23: 'Buat senarai tiga orang dewasa yang dipercayai bersama. Latih cara mencari setiap seorang di rumah, di sekolah dan di luar.',
            p_r24: 'Terangkan satu keadaan olok-olok. Tanya apa yang anak boleh buat, dan latih langkah pertama bersama.',
            p_r33: 'Latih cara yang tenang untuk meminta sesuatu, atau berkata "Saya sedih". Lakonkan dengan mainan.',
            p_r52: 'Latih bertanya sebelum menyentuh, dan menerima jawapan "tidak". Lakonkan dengan mainan lembut.',
            p_r53c: 'Bergilir bertanya "Boleh saya pegang tangan?" atau "Boleh saya main?" dan latih menerima "Ya" dan "Tidak" dengan tenang.'
        },
        zh: {
            gamesNew: '新的', gamesPlayed: '玩过', gamesMastered: '已掌握',
            gamesPracticeH: '给大人：在真实生活中练习', gamesPracticeDone: '我们在真实生活中练习过了',
            gamesOptions: '大人的选项', gamesRewardLabel: '游戏后的图片',
            rwStar: '星星', rwTrain: '火车', rwDog: '小狗', rwRocket: '火箭', rwFish: '小鱼',
            p_r11p: '换衣服前先练习敲门和关门，并提醒孩子：“任何时候都不要在网上发送隐私照片。”',
            p_r12: '一起在家里走一走。指出私密的地方（卧室，或关上门的浴室）和公共的地方（客厅）。问：“我们可以在哪里换衣服？”',
            p_r12o: '上网课或走出房间前，一起按步骤检查：关好门 → 穿好衣服 → 桌面整洁。',
            p_r21t: '用安全的方式练习握手和拥抱：先问，让孩子说好或不好。然后练习用清楚的声音说“不要，停下”。',
            p_r21s: '从日常生活中选三种触碰（击掌、很紧的拥抱、推人）。请孩子说出每一种是什么颜色，以及会怎么做。',
            p_r31: '一起对着镜子做开心、伤心、生气和害怕的表情。让孩子猜，然后换过来。',
            p_r31m: '一起看两张不同的表情卡，问孩子：“哪一张是开心？哪一张是害怕？”轻轻指出眼睛和嘴巴的变化。',
            p_r32: '问：“你害怕或开心的时候，身体有什么感觉？”一起指出是身体的哪里。',
            p_r34m: '在纸上画一个 1-2-3 情绪温度计贴在冰箱上，让孩子指出数字并选一个冷静小工具。',
            p_r35c: '角色扮演排队或玩具坏了的情况。练习停下来、慢吸慢呼 3 次，再用平静的话请求帮忙。',
            p_r41: '聊一个在家里看得到的变化，比如长高了。一起看以前和现在的照片。',
            p_r41a: '在洗手台或浴室旁贴一张图文步骤表，不急不躁地按 1、2、3 步一起完成。',
            p_r41b: '一起整理孩子的日常清洁篮（香皂、洗面奶、干净衣服），配对什么时候用哪一样。',
            p_r42c: '平静地告诉孩子遇到身体变化时可以找哪位大人帮忙，并把干净的换洗用品放在好拿的地方。',
            p_r51: '看一张家人的照片。说出每个人的名字，以及他是家人、朋友、同学还是帮助者。',
            p_r53: '练习对每个人合适的打招呼方式：家人拥抱，朋友击掌，同学挥手，帮助者握手。',
            p_r22: '角色扮演：你扮演邀请孩子跟你走的陌生人。练习说“不”、走开，并告诉信任的大人。在不同的地方多练几次。',
            p_r23: '一起列出三位信任的大人。练习在家里、学校和外面怎么找到他们。',
            p_r24: '说一个假想的情况。问孩子可以怎么做，一起练习第一步。',
            p_r33: '练习用平静的方式请求，或者说“我很难过”。用玩具来演一演。',
            p_r52: '练习碰别人之前先问，并接受对方说“不”。用软软的玩具来演一演。',
            p_r53c: '轮流练习问“我可以牵你的手吗？”或“我可以一起玩吗？”，并平静接受“可以”或“不可以”。'
        }
    });
    msiGamesAddStrings({
        en: {
            tier0: 'Stage 0 · Errorless Starter',
            gamesPinLabel: 'Level lock (caregiver)',
            gamesPinAuto: 'Auto (80% independent)',
            gamesPin0: 'Stage 0 (Starter)',
            gamesPin1: 'Level 1 (Simple)',
            gamesPin2: 'Level 2 (Medium)',
            gamesPin3: 'Level 3 (Challenge)',
            gamesPromptBadge: 'Tap here',
            gamesHoldHint: 'Press and hold a little longer to choose.',
            gamesIndepStat: 'Independent first-try score: {n}%',
            gamesMasteryStay: 'Staying on this level until 80% independent',
            gamesEasier: 'Try easier set'
        },
        my: {
            tier0: 'Tahap 0 · Permulaan Tanpa Silap',
            gamesPinLabel: 'Kunci tahap (penjaga)',
            gamesPinAuto: 'Auto (80% kendiri)',
            gamesPin0: 'Tahap 0 (Permulaan)',
            gamesPin1: 'Tahap 1 (Mudah)',
            gamesPin2: 'Tahap 2 (Sederhana)',
            gamesPin3: 'Tahap 3 (Cabaran)',
            gamesPromptBadge: 'Sentuh sini',
            gamesHoldHint: 'Tekan dan tahan sedikit lebih lama untuk memilih.',
            gamesIndepStat: 'Skor kendiri cubaan pertama: {n}%',
            gamesMasteryStay: 'Kekal di tahap ini sehingga 80% kendiri',
            gamesEasier: 'Cuba set lebih mudah'
        },
        zh: {
            tier0: '第 0 阶 · 零挫败入门',
            gamesPinLabel: '关卡锁定（照护者）',
            gamesPinAuto: '自动晋级（独立≥80%）',
            gamesPin0: '第 0 阶（入门）',
            gamesPin1: '第 1 关（简单）',
            gamesPin2: '第 2 关（中等）',
            gamesPin3: '第 3 关（挑战）',
            gamesPromptBadge: '点这里',
            gamesHoldHint: '按住稍微久一点再松手即可选择。',
            gamesIndepStat: '独立首次选对率：{n}%',
            gamesMasteryStay: '独立正确率达到 80% 前保持当前关卡',
            gamesEasier: '试试更简单的一组'
        }
    });

    function t(k) { var T = translations[currentLang] || translations.en; return T[k] || translations.en[k] || k; }
    function el(id) { return document.getElementById(id); }
    function uxProfile() {
        try { if (window.msiUxProfile) return window.msiUxProfile(); } catch (e) {}
        try { return JSON.parse(localStorage.getItem('msiUx') || '{}'); } catch (e) { return {}; }
    }
    function gameSpeak(text, force) {
        if (!text || typeof speak !== 'function') return;
        if (!force && uxProfile().silentMode) return;
        speak(text);
    }
    function isSymbolMode() {
        var p = uxProfile();
        return p.textDensity === 'symbol' || p.textDensity === 'compact' || p.gamePreset === 'nonReader';
    }
    function choiceText(key) {
        var d = uxProfile().textDensity;
        if ((d === 'compact' || d === 'symbol') && window.msiGameFeedback && window.msiGameFeedback.shortLabel) {
            return window.msiGameFeedback.shortLabel(key);
        }
        return t(key);
    }
    function hasCustomPhoto(id) {
        try { return !!(window.msiPhotoFor && window.msiPhotoFor(id)); } catch (e) { return false; }
    }
    function photoFirst(arr) {
        return arr.slice().sort(function(a, b) {
            return (hasCustomPhoto(a) ? 0 : 1) - (hasCustomPhoto(b) ? 0 : 1);
        });
    }
    function setHint(text, state) {
        var h = el('gameHint');
        if (!h) return;
        h.textContent = text || '';
        if (!text) {
            h.removeAttribute('data-state');
            h.style.color = '';
            return;
        }
        h.dataset.state = state || 'hint';
        h.style.fontWeight = '800';
        h.style.color = state === 'ok' ? '#1b5e20' : state === 'guide' ? 'var(--nu-green-dark)' : '#5b3716';
    }
    function imgSrc(id) {
        var custom = hasCustomPhoto(id) ? window.msiPhotoFor(id) : null;
        if (custom) return custom;
        return window.msiGenderSrc ? window.msiGenderSrc(id) : id;
    }
    function isGirl() { try { return window.msiProfile && msiProfile() && msiProfile().child === 'girl'; } catch (e) { return false; } }
    function fmt(s, o) { return String(s).replace(/\{(\w+)\}/g, function(m, k) { return o[k] != null ? o[k] : m; }); }
    function needConfirm() {
        var p = uxProfile();
        return p.motorGuard === 'confirm' || !!p.confirm;
    }
    function isMotorDebounce() {
        var m = uxProfile().motorGuard;
        return m === 'debounce' || m === 'dwell';
    }
    function isMotorDwell() {
        return uxProfile().motorGuard === 'dwell';
    }
    function armTransitionLock() {
        if (!play || !isMotorDebounce()) return;
        play.transitionUntil = Date.now() + 350;
    }
    function transitionBlocked() {
        return !!(play && isMotorDebounce() && play.transitionUntil && Date.now() < play.transitionUntil);
    }
    function withConfirm(btn, fn) {
        if (!needConfirm() || btn.dataset.uxOk === '1') {
            btn.dataset.uxOk = ''; btn.classList.remove('g-confirm');
            fn();
            return;
        }
        document.querySelectorAll('#gamePlayHost .g-confirm').forEach(function(x) { x.classList.remove('g-confirm'); x.dataset.uxOk = ''; });
        btn.dataset.uxOk = '1'; btn.classList.add('g-confirm');
        setHint(t('gamesConfirm'), 'guide');
        gameSpeak(t('gamesConfirm'));
    }
    function wireInteractive(btn, fn) {
        if (!isMotorDwell()) {
            btn.onclick = function() {
                if (transitionBlocked()) return;
                withConfirm(btn, fn);
            };
            return;
        }
        var timer = null, fired = false;
        function clearDwell() {
            clearTimeout(timer);
            timer = null;
            btn.classList.remove('is-dwelling');
            var fill = btn.querySelector('.g-dwell-fill');
            if (fill) fill.remove();
        }
        btn.addEventListener('pointerdown', function(e) {
            if (e && typeof e.button === 'number' && e.button !== 0) return;
            if (btn.disabled || btn.getAttribute('aria-disabled') === 'true' || transitionBlocked()) return;
            clearDwell();
            fired = false;
            btn.dataset.dwellOk = '';
            btn.classList.add('is-dwelling');
            var f = document.createElement('span');
            f.className = 'g-dwell-fill';
            f.setAttribute('aria-hidden', 'true');
            btn.appendChild(f);
            timer = setTimeout(function() {
                fired = true;
                btn.dataset.dwellOk = '1';
                clearDwell();
                setTimeout(function() { if (btn.dataset.dwellOk === '1') btn.dataset.dwellOk = ''; }, 15000);
                withConfirm(btn, fn);
            }, 600);
        });
        btn.addEventListener('pointerup', function() {
            var wasHolding = !!timer;
            clearDwell();
            if (wasHolding && !fired && !btn.disabled && btn.getAttribute('aria-disabled') !== 'true') {
                setHint(t('gamesHoldHint'), 'hint');
            }
        });
        btn.addEventListener('pointerleave', clearDwell);
        btn.addEventListener('pointercancel', clearDwell);
        btn.onclick = function(e) {
            if (btn.dataset.dwellOk === '1') {
                btn.dataset.dwellOk = '';
                return;
            }
            if (e) e.preventDefault();
            if (transitionBlocked() || btn.disabled || btn.getAttribute('aria-disabled') === 'true') return;
            setHint(t('gamesHoldHint'), 'hint');
        };
        btn.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (!transitionBlocked() && !btn.disabled && btn.getAttribute('aria-disabled') !== 'true') withConfirm(btn, fn);
            }
        });
    }

    function nextStep(wrongSoFar, correct) { return correct ? 'correct' : (wrongSoFar >= 1 ? 'reveal' : 'hint'); }
    function register(g) { games.push(g); }
    function listFor(m) { return games.filter(function(g) { return g.module === Number(m); }).sort(function(a, b) { return a.id < b.id ? -1 : 1; }); }
    function find(id) { return games.filter(function(g) { return g.id === id; })[0]; }

    function speakBtn(text) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = '🔊'; b.setAttribute('aria-label', t('msiListen'));
        b.style.cssText = 'min-width:48px;min-height:48px;border:1px solid var(--nu-line);border-radius:50%;background:white;font-size:20px;cursor:pointer;box-shadow:0 2px 6px rgba(60,42,30,.08);flex:none;';
        b.onclick = function(e) { e.stopPropagation(); speak(text); };
        return b;
    }

    function renderList() {
        var host = el('gamesList'), md = subModulesData[listModule], prof = uxProfile();
        host.innerHTML = '';
        el('gamesListTitle').innerHTML = '<img class="msi-badge-img" src="icon-sub-games.jpg" width="40" height="40" alt="" aria-hidden="true" style="vertical-align:middle;margin-right:10px;">' + t('gamesListTitle') + ' · ' + (t(md.titleKey) || md.title);
        el('gamesBackText').textContent = t('gamesBack');
        var modGames = listFor(listModule);
        modGames.forEach(function(g) {
            var b = document.createElement('button');
            b.type = 'button'; b.className = 'game-card'; b.setAttribute('aria-label', t(g.titleKey));
            b.style.cssText = 'display:flex;align-items:center;gap:14px;min-height:68px;padding:14px 18px;border:none;border-radius:16px;background:white;font-size:16px;font-weight:700;color:var(--nu-ink);text-align:left;cursor:pointer;box-shadow:0 4px 12px rgba(60,42,30,.08);';
            var i = document.createElement('span'); i.className = 'msi-badge-slot msi-badge-slot-sm'; i.innerHTML = gameIcon(g, 46);
            var textWrap = document.createElement('span'); textWrap.style.cssText = 'flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;';
            var s = document.createElement('span'); s.className = 'game-title'; s.textContent = t(g.titleKey); s.style.cssText = 'font-weight:700;color:var(--nu-ink);';
            var st = stat(g.id);
            var meta = document.createElement('span');
            meta.className = 'game-meta' + (st.clean >= 2 ? ' done' : '');
            var tierNote = typeof st.pinnedTier === 'number' ? (' · ' + (st.pinnedTier === 0 ? t('gamesPin0') : t('tier' + st.pinnedTier))) : '';
            meta.textContent = (st.clean >= 2 ? ('✓ ' + t('gamesMastered')) : st.plays ? t('gamesPlayed') : t('gamesNew')) + tierNote;
            textWrap.appendChild(s); textWrap.appendChild(meta);
            b.appendChild(i); b.appendChild(textWrap);
            b.onclick = function() {
                var cur = stat(g.id), tiers = cur.tiers || {};
                var nextLv;
                if (typeof cur.pinnedTier === 'number') nextLv = cur.pinnedTier;
                else if (prof.tierControl === 'stage0' && !tiers[0]) nextLv = 0;
                else if (prof.tierControl === 'pinned' && typeof cur.lastTier === 'number') nextLv = cur.lastTier;
                else if (typeof cur.lastTier === 'number') nextLv = (cur.streakTier === cur.lastTier && (cur.masteryStreak || 0) >= 2) ? Math.min(3, cur.lastTier + 1) : cur.lastTier;
                else nextLv = 1;
                open(g.id, nextLv);
            };
            host.appendChild(b);
        });
        var det = document.createElement('details'); det.id = 'gamesOptions'; det.style.cssText = 'margin-top:18px;color:var(--nu-ink);';
        var sum = document.createElement('summary'); sum.textContent = t('gamesOptions'); sum.style.cssText = 'cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center;';
        var fs = document.createElement('fieldset'); fs.style.cssText = 'border:2px solid var(--nu-line);border-radius:12px;padding:10px 14px;';
        var lg = document.createElement('legend'); lg.textContent = t('gamesRewardLabel'); fs.appendChild(lg);
        Object.keys(REWARD).forEach(function(k) {
            var lab = document.createElement('label'), rd = document.createElement('input');
            lab.style.cssText = 'display:inline-flex;align-items:center;gap:6px;min-height:44px;margin-right:14px;font-weight:700;cursor:pointer;';
            rd.type = 'radio'; rd.name = 'gameReward'; rd.value = k; rd.checked = reward() === k; rd.style.cssText = 'width:22px;height:22px;';
            rd.onchange = function() { save('msi_reward', { k: k }); };
            lab.appendChild(rd); lab.appendChild(document.createTextNode(REWARD[k] + ' ' + t('rw' + k.charAt(0).toUpperCase() + k.slice(1))));
            fs.appendChild(lab);
        });
        det.appendChild(sum); det.appendChild(fs);

        var pinFs = document.createElement('fieldset');
        pinFs.className = 'games-pin-fs';
        var pinLg = document.createElement('legend'); pinLg.textContent = t('gamesPinLabel');
        pinFs.appendChild(pinLg);
        modGames.forEach(function(g) {
            var row = document.createElement('label');
            row.className = 'games-pin-row';
            var sp = document.createElement('span'); sp.textContent = t(g.titleKey);
            var sel = document.createElement('select');
            sel.className = 'games-pin-sel';
            sel.setAttribute('data-game', g.id);
            sel.setAttribute('aria-label', t(g.titleKey) + ' · ' + t('gamesPinLabel'));
            var curPin = stat(g.id).pinnedTier;
            [
                ['auto', t('gamesPinAuto')],
                ['0', t('gamesPin0')],
                ['1', t('gamesPin1')],
                ['2', t('gamesPin2')],
                ['3', t('gamesPin3')]
            ].forEach(function(op) {
                var o = document.createElement('option');
                o.value = op[0]; o.textContent = op[1];
                if ((curPin == null && op[0] === 'auto') || String(curPin) === op[0]) o.selected = true;
                sel.appendChild(o);
            });
            sel.onchange = function() {
                var val = sel.value;
                setStat(g.id, function(o) {
                    if (val === 'auto') delete o.pinnedTier;
                    else o.pinnedTier = Number(val);
                });
                renderList();
                var d2 = document.getElementById('gamesOptions');
                if (d2) { d2.open = true; var s2 = d2.querySelector('select[data-game="' + g.id + '"]'); if (s2) s2.focus(); }
            };
            row.appendChild(sp); row.appendChild(sel);
            pinFs.appendChild(row);
        });
        det.appendChild(pinFs);
        host.appendChild(det);
    }

    var seenNow = {};
    function seen(id) { if (seenNow[id]) return true; try { return !!JSON.parse(localStorage.getItem('msi_watched') || '{}')[id]; } catch (e) { return false; } }
    function setSeen(id) { seenNow[id] = 1; try { var o = JSON.parse(localStorage.getItem('msi_watched') || '{}'); o[id] = 1; localStorage.setItem('msi_watched', JSON.stringify(o)); } catch (e) {} }
    var mem = {}, HISTORY_KEY = 'msi_game_history';
    function load(k) { if (mem[k]) return mem[k]; try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch (e) { return {}; } }
    function save(k, o) { mem[k] = o; try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }
    function loadHistory() {
        try {
            var raw = localStorage.getItem(HISTORY_KEY);
            if (raw) {
                var parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) { mem[HISTORY_KEY] = parsed; return parsed; }
            }
        } catch (e) {}
        return Array.isArray(mem[HISTORY_KEY]) ? mem[HISTORY_KEY] : [];
    }
    function pushHistory(entry) {
        var list = loadHistory().slice();
        list.push(entry);
        if (list.length > 200) list = list.slice(-200);
        mem[HISTORY_KEY] = list;
        try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list)); } catch (e) {}
    }
    function stat(id) {
        var o = load('msi_games')[id] || {};
        return {
            plays: o.plays || 0,
            clean: o.clean || 0,
            real: !!o.real,
            tiers: o.tiers || {},
            pinnedTier: typeof o.pinnedTier === 'number' ? o.pinnedTier : null,
            lastTier: typeof o.lastTier === 'number' ? o.lastTier : null,
            promptStage: o.promptStage || 0,
            indepClean: o.indepClean || 0,
            promptedPlays: o.promptedPlays || 0,
            streakTier: typeof o.streakTier === 'number' ? o.streakTier : null,
            masteryStreak: o.masteryStreak || 0
        };
    }
    function setStat(id, f) { var all = load('msi_games'), o = all[id] || {}; f(o); all[id] = o; save('msi_games', all); }
    function level(id) { var c = stat(id).clean; return c >= 2 ? 'none' : c >= 1 ? 'rule' : 'help'; }
    var REWARD = { star: '⭐', train: '🚂', dog: '🐶', rocket: '🚀', fish: '🐟' };
    function reward() { var k = load('msi_reward').k; return REWARD[k] ? k : 'star'; }

    function draw(id, sets, per) {
        var rec = load('msi_recent'), recent = rec[id] || [], cards = [], picked = [];
        Object.keys(sets).forEach(function(k) {
            var pool = shuffle(sets[k].slice()).sort(function(a, b) {
                var ca = hasCustomPhoto(a) ? -1 : 0, cb = hasCustomPhoto(b) ? -1 : 0;
                if (ca !== cb) return ca - cb;
                return recent.indexOf(a) - recent.indexOf(b);
            });
            pool.slice(0, Math.min(per, pool.length)).forEach(function(img) { cards.push({ image: img, answer: k }); picked.push(img); });
        });
        rec[id] = recent.concat(picked).slice(-16); save('msi_recent', rec);
        return cards;
    }
    function updateDots() {
        var n = play.round.items.length, d = Object.keys(play.done).length;
        el('gameDots').textContent = Math.min(d + 1, n) + ' ' + t('gamesOf') + ' ' + n;
    }

    function practiceCard(g) {
        var rk = RULE[g.id], d = document.createElement('div');
        if (!rk) return d;
        d.id = 'gamePractice'; d.style.cssText = 'max-width:520px;margin:20px auto 0;padding:14px 16px;background:white;border:2px dashed var(--nu-green);border-radius:14px;text-align:left;';
        var h = document.createElement('div'); h.textContent = t('gamesPracticeH'); h.style.cssText = 'font-weight:800;color:var(--nu-green);margin-bottom:6px;';
        var pp = document.createElement('p'); pp.textContent = t('p_' + rk); pp.style.cssText = 'margin:0 0 10px;font-size:15px;color:var(--nu-ink);line-height:1.5;';
        var lab = document.createElement('label'); lab.style.cssText = 'display:flex;align-items:center;gap:10px;min-height:44px;font-weight:700;color:var(--nu-ink);cursor:pointer;';
        var cb = document.createElement('input'); cb.type = 'checkbox'; cb.id = 'gamePracticeDone'; cb.checked = stat(g.id).real; cb.style.cssText = 'width:24px;height:24px;';
        cb.onchange = function() { setStat(g.id, function(o) { o.real = cb.checked; }); };
        lab.appendChild(cb); lab.appendChild(document.createTextNode(t('gamesPracticeDone')));
        d.appendChild(h); d.appendChild(pp); d.appendChild(lab);
        return d;
    }

    function clearPromptTimer() {
        if (!play) return;
        clearTimeout(play.promptTimer);
        play.promptTimer = null;
        play.promptLeftMs = 0;
        play.promptStartedAt = 0;
        play.promptTargetFn = null;
    }
    function pausePromptTimer() {
        if (!play || !play.promptTimer) return;
        clearTimeout(play.promptTimer);
        play.promptTimer = null;
        var elapsed = Date.now() - (play.promptStartedAt || Date.now());
        play.promptLeftMs = Math.max(0, (play.promptLeftMs || 0) - elapsed);
    }
    function resumePromptTimer() {
        if (!play || play.finished || !play.promptTargetFn || play.promptTimer) return;
        var fn = play.promptTargetFn;
        var left = play.promptLeftMs || 0;
        play.promptStartedAt = Date.now();
        play.promptTimer = setTimeout(function() {
            play.promptTimer = null;
            play.promptLeftMs = 0;
            fn();
        }, left);
    }
    function applyPromptGlow(targetEls) {
        document.querySelectorAll('#gamePlayHost .g-prompt-target').forEach(function(el0) {
            el0.classList.remove('g-prompt-target');
            el0.removeAttribute('data-prompt-badge');
        });
        (Array.isArray(targetEls) ? targetEls : [targetEls]).filter(Boolean).forEach(function(el1) {
            el1.classList.add('g-prompt-target');
            el1.setAttribute('data-prompt-badge', t('gamesPromptBadge'));
        });
    }
    function schedulePrompt(itemId, getTargetsFn) {
        clearPromptTimer();
        if (!play || !itemId || play.done[itemId] || play.finished || (play.round && play.round.watching)) return;
        var prof = uxProfile();
        if (prof.promptMode === 'off') return;
        var ms = prof.promptMode === 'delay2s' ? 2000 : prof.promptMode === 'delay5s' ? 5000 : 0;
        if (prof.promptMode === 'errorless0s') {
            var stg = (stat(play.g.id).promptStage || 0);
            ms = stg >= 2 ? 5000 : stg === 1 ? 2000 : 0;
        }
        var run = function() {
            if (!play || play.finished || play.done[itemId] || currentPage !== 'gamePlay') return;
            var targets = getTargetsFn();
            if (!targets || (Array.isArray(targets) && !targets.length)) return;
            play.prompted[itemId] = 1;
            applyPromptGlow(targets);
        };
        if (ms === 0) {
            run();
            return;
        }
        play.promptLeftMs = ms;
        play.promptStartedAt = Date.now();
        play.promptTargetFn = run;
        play.promptTimer = setTimeout(function() {
            play.promptTimer = null;
            play.promptLeftMs = 0;
            run();
        }, ms);
    }

    function cancelDemo() {
        if (play && typeof play.demoCancel === 'function') {
            var fn = play.demoCancel;
            play.demoCancel = null;
            fn();
        }
        document.querySelectorAll('.g-demo-hand').forEach(function(h) { h.remove(); });
        document.querySelectorAll('#gamePlayHost .g-demo-target').forEach(function(el0) { el0.classList.remove('g-demo-target'); });
    }

    window.addEventListener('msi:calmopen', function() { pausePromptTimer(); cancelDemo(); });
    window.addEventListener('msi:calmclose', function() { resumePromptTimer(); });
    window.addEventListener('msi:consequenceopen', function() { pausePromptTimer(); cancelDemo(); });
    window.addEventListener('msi:consequenceclose', function() { resumePromptTimer(); });
    window.addEventListener('msi:uxchange', function() {
        if (typeof currentPage === 'undefined') return;
        if (currentPage === 'gamePlay' && play && !play.finished) renderPlay();
        else if (currentPage === 'gamesList') renderList();
    });

    function finish() {
        clearPromptTimer();
        cancelDemo();
        if (window.msiConsequence) msiConsequence.hide(true);
        if (play) play.finished = 1;
        var r = el('gameResult');
        r.innerHTML = '';
        var prof = uxProfile();
        var total = (play.round && play.round.items && play.round.items.length) || 0;
        var clean = !Object.keys(play.wrong || {}).some(function(k) { return play.wrong[k]; });
        var wrongItems = 0, wrongTaps = 0, indepCount = 0, promptedCount = 0;
        (play.round && play.round.items || []).forEach(function(itemId) {
            var hasW = (Number(play.wrong[itemId]) || 0) > 0;
            var isP = !!(play.prompted && play.prompted[itemId]);
            if (isP) promptedCount++;
            if (!hasW && !isP) indepCount++;
        });
        Object.keys(play.wrong || {}).forEach(function(k) {
            var n = Number(play.wrong[k]) || 0;
            if (n > 0) { wrongItems++; wrongTaps += n; }
        });
        var acc = total ? Math.round(Math.max(0, total - wrongItems) / total * 100) : (clean ? 100 : 0);
        var independentAcc = total ? Math.round(indepCount / total * 100) : acc;
        // Errorless starter: while prompts are always on (stage 0) every item is prompted by design,
        // so mastery is judged on error-free answers; the prompt then fades stage by stage.
        var errorlessStage0 = prof.promptMode === 'errorless0s' && !(stat(play.g.id).promptStage > 0);
        var masteryAcc = errorlessStage0 ? acc : independentAcc;

        if (!play.recorded) {
            play.recorded = 1;
            setStat(play.g.id, function(o) {
                o.plays = (o.plays || 0) + 1;
                if (clean) o.clean = (o.clean || 0) + 1;
                // Pace for ASD learners: move on only after TWO good rounds in a row at the same level.
                if (o.streakTier !== play.tier) { o.streakTier = play.tier; o.masteryStreak = 0; }
                if (masteryAcc >= 80) {
                    o.indepClean = (o.indepClean || 0) + 1;
                    o.masteryStreak = (o.masteryStreak || 0) + 1;
                    if (o.masteryStreak >= 2 && o.masteryStreak % 2 === 0) o.promptStage = Math.min(3, (o.promptStage || 0) + 1);
                } else {
                    o.masteryStreak = 0;
                }
                if (masteryAcc < 80 && promptedCount > 0) {
                    o.promptedPlays = (o.promptedPlays || 0) + 1;
                }
                o.lastTier = play.tier;
                o.tiers = o.tiers || {};
                o.tiers[play.tier] = true;
            });
            pushHistory({
                t: Date.now(),
                id: play.g.id,
                mod: play.g.module,
                tier: play.tier,
                items: total,
                wrong: wrongTaps,
                clean: clean,
                acc: acc,
                independentAcc: independentAcc,
                prompted: promptedCount,
                preset: prof.gamePreset
            });
            paintTierBar();
            if (window.msiRenderPortalAnalytics) window.msiRenderPortalAnalytics();
        }
        var g = play.g;
        var h = document.createElement('div'); h.textContent = REWARD[reward()] + ' ' + t('gamesDone'); h.style.cssText = 'font-size:24px;font-weight:800;color:var(--nu-green);margin:16px 0 8px;';
        var congrats = document.createElement('p');
        congrats.textContent = t('gamesCongrats'); congrats.style.cssText = 'font-size:17px;font-weight:700;color:var(--nu-ink);margin:0 0 10px;';
        r.appendChild(h);
        r.appendChild(speakBtn(t('gamesDone') + ' ' + t('gamesCongrats')));
        r.appendChild(congrats);

        if (promptedCount > 0 || independentAcc < 80 || play.tier === 0) {
            var statLine = document.createElement('p');
            statLine.id = 'gameIndepSummary';
            statLine.className = 'g-indep-summary';
            statLine.textContent = fmt(t('gamesIndepStat'), { n: independentAcc }) + (independentAcc < 80 && prof.tierControl === 'auto' ? ' · ' + t('gamesMasteryStay') : '');
            r.appendChild(statLine);
        }

        var rk = RULE[g.id];
        if (rk) {
            var recap = document.createElement('div');
            recap.id = 'gameRuleRecap';
            recap.textContent = t('gamesRule') + ': ' + t(rk);
            r.appendChild(recap);
        }

        function btn(id, label, primary, fn) {
            var b = document.createElement('button'); b.id = id; b.type = 'button'; b.textContent = label; b.onclick = fn;
            b.style.cssText = 'min-height:48px;padding:12px 24px;border-radius:14px;font-size:16px;font-weight:700;cursor:pointer;' +
                (primary ? 'border:none;background:var(--nu-green);color:white;' : 'border:2px solid var(--nu-green);background:white;color:var(--nu-green);');
            return b;
        }
        var pin = stat(g.id).pinnedTier;
        var nextTier;
        if (typeof pin === 'number' && pin >= 0 && pin <= 3) nextTier = pin;
        else if (prof.tierControl === 'pinned') nextTier = play.tier;
        else if (masteryAcc >= 80 && (stat(g.id).masteryStreak || 0) >= 2 && play.tier < 3) nextTier = play.tier + 1;
        else nextTier = play.tier;

        var row = document.createElement('div'); row.style.cssText = 'display:flex;gap:12px;flex-wrap:wrap;justify-content:center;';
        row.appendChild(btn('gameAgain', t('gamesAgain'), true, function() { open(g.id, nextTier); }));
        if (play.tier > 0) {
            row.appendChild(btn('gameEasier', t('gamesEasier'), false, function() { open(g.id, play.tier - 1); }));
        }
        row.appendChild(btn('gameToModule', t('gamesToModule'), false, function() { renderSubModules(g.module); }));
        r.appendChild(row); r.appendChild(practiceCard(g));
        gameSpeak(t('gamesDone') + ' ' + t('gamesCongrats'));
    }

    var RULE = {
        '1-1-privacy': 'r11p', '1-2-place': 'r12', '1-2-order': 'r12o',
        '2-1-types': 'r21t', '2-1-sort': 'r21s', '2-2-order': 'r22', '2-3-match': 'r23', '2-4-pick': 'r24',
        '3-1-face': 'r31', '3-1a-match': 'r31m', '3-2-body': 'r32', '3-3-pick': 'r33', '3-4-meter': 'r34m', '3-5-calm': 'r35c',
        '4-1-change': 'r41', '4-1a-hygiene': 'r41a', '4-1b-care': 'r41b', '4-2-care': 'r42c',
        '5-1-people': 'r51', '5-1-touch': 'r53', '5-2-pick': 'r52', '5-3-consent': 'r53c'
    };

    function itemCaptionText(p) {
        if (!p || !p.round || p.round.watching) return '';
        var round = p.round, g = p.g, fb = window.msiGameFeedback;
        if (g.type === 'sort' && round.cards) {
            var c = round.cards.filter(function(x) { return x.image === round.cur; })[0] ||
                round.cards.filter(function(x) { return !p.done[x.image]; })[0];
            if (!c) return '';
            return c.captionKey ? t(c.captionKey) : (fb ? fb.cardCaption(g.id, c.image, { answer: c.answer }) : '');
        }
        if (g.type === 'match' && round.pairs) {
            var pr = round.pairs.filter(function(x) { return x.id === round.cur; })[0] ||
                round.pairs.filter(function(x) { return !p.done[x.id]; })[0];
            if (!pr) return '';
            return fb ? fb.cardCaption(g.id, pr.id, { answer: matchAnswerKey(pr.labelKey) }) : '';
        }
        if ((g.type === 'pick' || g.type === 'meter') && round.scenes) {
            var sc = round.scenes.filter(function(s) { return !p.done[s.id]; })[0];
            return sc && sc.sceneKey ? t(sc.sceneKey) : '';
        }
        return '';
    }

    function matchAnswerKey(labelKey) {
        var MAP = { feelHappy: 'happy', feelSad: 'sad', feelAngry: 'angry', feelScared: 'scared', feelTired: 'tired' };
        return MAP[labelKey] || '';
    }

    function api(p) {
        return {
            isDone: function(id) { return !!p.done[id]; },
            isFinished: function() { return !!p.finished; },
            finish: function() { finish(); },
            level: function() { return level(p.g.id); },
            answer: function(id, correct, opts) {
                if (p.done[id]) return null;
                if (transitionBlocked()) return null;
                var w = p.wrong[id] || 0, now = Date.now();
                var debounceMs = isMotorDebounce() ? 850 : 400;
                if (!correct && p.last[id] && now - p.last[id] < debounceMs) return null;
                var step = nextStep(w, correct);
                if (!correct) { p.wrong[id] = w + 1; p.last[id] = now; }
                if (window.msiRecord) msiRecord('g:' + p.g.id, id, correct);
                var rk = RULE[p.g.id], rule = rk ? ' ' + t(rk) : '';
                var fb = window.msiGameFeedback;
                var ctx = (opts && opts.ctx) || {};
                var tapped = opts && opts.tapped;
                var say = '';
                if (fb) {
                    if (step === 'hint') {
                        say = fb.wrong(p.g.id, id, tapped, ctx);
                    } else {
                        var recap = fb.right(p.g.id, id, ctx);
                        if (recap) say = t(step === 'reveal' ? 'gamesReveal' : 'gamesYes') + ' ' + recap;
                    }
                }
                if (!say) {
                    say = step === 'hint' ? (rk ? t('gamesTry') + rule : t('gamesHint')) : step === 'correct' ? t('gamesYes') : t('gamesReveal') + rule;
                }
                p.lastSay = say;
                var msg = (step === 'hint' ? '' : '✓ ') + say;
                setHint(msg, step === 'hint' ? 'hint' : 'ok');
                gameSpeak(say);
                if (step !== 'hint') {
                    clearPromptTimer();
                    document.querySelectorAll('#gamePlayHost .g-prompt-target').forEach(function(e0) { e0.classList.remove('g-prompt-target'); e0.removeAttribute('data-prompt-badge'); });
                    p.done[id] = 1;
                    if (p.g.type !== 'pick' && p.g.type !== 'sort' && p.g.type !== 'meter' && p.g.type !== 'match') updateDots();
                }
                return step;
            }
        };
    }

    function paintTierBar() {
        var bar = el('gameTierBar');
        if (bar) bar.remove();
    }

    function runPointerDemo(host, srcEl, targetEl) {
        cancelDemo();
        if (!host || !targetEl) return;
        targetEl.classList.add('g-example-pulse', 'g-demo-target');
        if (srcEl && srcEl !== targetEl) srcEl.classList.add('g-example-pulse');
        var reduced = uxProfile().soft || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
        if (reduced || !srcEl || !host.getBoundingClientRect) return;
        var hr = host.getBoundingClientRect();
        var sr = srcEl.getBoundingClientRect();
        var tr = targetEl.getBoundingClientRect();
        if (!hr.width && !sr.width && !tr.width) return;
        var hand = document.createElement('div');
        hand.className = 'g-demo-hand';
        hand.setAttribute('aria-hidden', 'true');
        hand.textContent = '👆';
        var sx = sr.left - hr.left + sr.width * 0.5;
        var sy = sr.top - hr.top + sr.height * 0.5;
        var tx = tr.left - hr.left + tr.width * 0.5;
        var ty = tr.top - hr.top + tr.height * 0.5;
        hand.style.left = sx + 'px';
        hand.style.top = sy + 'px';
        host.style.position = host.style.position || 'relative';
        host.appendChild(hand);
        var anim = null;
        try {
            if (hand.animate) {
                anim = hand.animate([
                    { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
                    { transform: 'translate(' + (tx - sx) + 'px,' + (ty - sy) + 'px) translate(-50%, -50%) scale(1.12)', opacity: 1, offset: 0.72 },
                    { transform: 'translate(' + (tx - sx) + 'px,' + (ty - sy) + 'px) translate(-50%, -50%) scale(0.92)', opacity: 1, offset: 0.88 },
                    { transform: 'translate(' + (tx - sx) + 'px,' + (ty - sy) + 'px) translate(-50%, -50%) scale(1)', opacity: 0 }
                ], { duration: 1500, easing: 'ease-in-out', fill: 'forwards' });
            }
        } catch (e) {}
        var timer = setTimeout(cancelDemo, 1650);
        var onUserInput = function(e) {
            if (e && e.target && e.target.id === 'gameExampleBtn') return;
            cancelDemo();
        };
        host.addEventListener('pointerdown', onUserInput, { once: true });
        play.demoCancel = function() {
            clearTimeout(timer);
            if (anim) { try { anim.cancel(); } catch (e) {} }
            host.removeEventListener('pointerdown', onUserInput);
            if (hand.parentNode) hand.remove();
            if (targetEl) targetEl.classList.remove('g-demo-target', 'g-example-pulse');
            if (srcEl) srcEl.classList.remove('g-example-pulse');
        };
    }

    function showExample(host, round, opts) {
        var g = play && play.g, hintEl = el('gameHint');
        if (!g || !hintEl) return;
        var silent = opts && opts.silent;
        cancelDemo();
        document.querySelectorAll('#gamePlayHost .g-example-pulse').forEach(function(x) { x.classList.remove('g-example-pulse'); });
        if (g.type === 'sort') {
            if (opts && opts.pointerOnly) {
                var cardS = host.querySelector('.sort-card');
                var tgtS = cardS && host.querySelector('.sort-bucket[data-bucket="' + cardS.dataset.answer + '"]');
                runPointerDemo(host, cardS, tgtS);
                return;
            }
            round.watching = true;
            host.innerHTML = '';
            templates.sort(host, round, api(play));
            var c0 = host.querySelector('.sort-card');
            var b0 = c0 && host.querySelector('.sort-bucket[data-bucket="' + c0.dataset.answer + '"]');
            runPointerDemo(host, c0, b0);
            return;
        }
        if (g.type === 'order') {
            var due = round.steps.filter(function(s) { return s !== round.anchor && !play.done[s]; })[0];
            var card = due && host.querySelector('.order-card[data-id="' + due + '"]');
            var slot = host.querySelector('.order-slot.due');
            if (card) runPointerDemo(host, card, slot || card);
            setHint(t('gamesExOrder'), 'guide');
            if (!silent) gameSpeak(t('gamesExOrder'));
        } else if (g.type === 'match') {
            var pic = host.querySelector('.match-pic:not(.done)');
            var lbl = pic && host.querySelector('.match-label[data-id="' + pic.dataset.id + '"]');
            if (lbl) runPointerDemo(host, pic, lbl);
            setHint(t('gamesExMatch'), 'guide');
            if (!silent) gameSpeak(t('gamesExMatch'));
        } else if (g.type === 'pick') {
            var scImg = host.querySelector('img');
            var rc = host.querySelector('.pick-choice[data-right="1"]');
            if (rc) runPointerDemo(host, scImg || rc, rc);
            setHint(t('gamesExPick'), 'guide');
            if (!silent) gameSpeak(t('gamesExPick'));
        } else if (g.type === 'meter') {
            var sc = round.scenes.filter(function(s) { return !play.done[s.id]; })[0];
            var mImg = host.querySelector('img');
            var sz = sc && host.querySelector('.meter-size[data-size="' + sc.size + '"]');
            var tl = sc && host.querySelector('.meter-tool[data-right="1"]');
            var tgt = (sc && round.sizeDone && round.sizeDone[sc.id]) ? tl : sz;
            if (tgt) runPointerDemo(host, mImg || tgt, tgt);
            if (sz && tl) tl.classList.add('g-example-pulse');
            setHint(t('gamesExMeter'), 'guide');
            if (!silent) gameSpeak(t('gamesExMeter'));
        }
    }

    function renderPlay() {
        clearPromptTimer();
        cancelDemo();
        if (window.msiConsequence) msiConsequence.hide(true);
        var p = play, host = el('gamePlayHost');
        host.innerHTML = ''; host.className = '';
        el('gamePlayBackText').textContent = t('gamesBack');
        setHint('', ''); el('gameResult').innerHTML = '';
        if (!p) {
            paintTierBar();
            el('gamePlayTitle').innerHTML = '<img class="msi-badge-img" src="icon-sub-games.jpg" width="36" height="36" alt="" aria-hidden="true" style="vertical-align:middle;margin-right:8px;">' + t('gamesListTitle');
            el('gameDots').textContent = ''; el('gamePrompt').innerHTML = '';
            return;
        }
        paintTierBar();
        var tierBadge = p.tier === 0 ? (' · ' + t('gamesPin0')) : '';
        el('gamePlayTitle').innerHTML = gameIcon(p.g, 34) + ' ' + t(p.g.titleKey) + (tierBadge ? '<small class="g-tier-pill">' + tierBadge + '</small>' : '');
        var pr = el('gamePrompt'); pr.innerHTML = '';
        var txt = document.createElement('span'); txt.textContent = t(p.round.promptKey);
        pr.appendChild(txt); pr.appendChild(speakBtn(t(p.round.promptKey)));
        var rk = RULE[p.g.id];
        if (rk) {
            var rb = document.createElement('button'); rb.id = 'gameRuleBtn'; rb.type = 'button'; rb.textContent = '? ' + t('gamesRule');
            rb.onclick = function() { setHint(t(rk), 'hint'); speak(t(rk)); };
            pr.appendChild(rb);
        }
        var eb = document.createElement('button'); eb.id = 'gameExampleBtn'; eb.type = 'button'; eb.textContent = '👀 ' + t('gamesExample');
        eb.onclick = function() { showExample(host, p.round); };
        pr.appendChild(eb);

        p.round.gid = p.g.id;
        p.round.watching = p.g.type === 'sort' && !seen(p.g.id) && !Object.keys(p.done).length;
        updateDots();
        templates[p.g.type](host, p.round, api(p));
        if (!p.finished && !p.round.watching && p.g.type !== 'sort' && !seen(p.g.id)) {
            var prof = uxProfile();
            if (prof.silentMode || prof.gamePreset === 'errorless') {
                setSeen(p.g.id);
                setTimeout(function() { if (play === p && currentPage === 'gamePlay') showExample(host, p.round, { silent: true }); }, 80);
            }
        }
        if (p.finished) finish();
    }

    function open(id, tier) {
        clearPromptTimer();
        cancelDemo();
        if (window.msiConsequence) msiConsequence.hide(true);
        var g = find(id), prof = uxProfile();
        var lv;
        if (tier === 0) lv = 0;
        else if (Number(tier) >= 1 && Number(tier) <= 3) lv = Number(tier);
        else {
            var cur = stat(id);
            if (typeof cur.pinnedTier === 'number') lv = cur.pinnedTier;
            else if (prof.tierControl === 'stage0') lv = 0;
            else if (prof.tierControl === 'pinned' && typeof cur.lastTier === 'number') lv = cur.lastTier;
            else lv = 1;
        }
        play = {
            g: g, tier: lv, round: g.build(lv),
            wrong: {}, done: {}, last: {}, prompted: {}, lastSay: '',
            promptTimer: null, promptLeftMs: 0, promptStartedAt: 0, promptTargetFn: null,
            transitionUntil: 0, demoCancel: null
        };
        armTransitionLock();
        showPage('gamePlay');
        if (!play.round.watching) {
            var qCap = itemCaptionText(play);
            gameSpeak(t(play.round.promptKey) + (qCap ? ' ' + qCap : ''));
        }
    }

    var origLang = window.updateLanguage;
    window.updateLanguage = function() {
        var r = origLang.apply(this, arguments);
        if (currentPage === 'gamesList') renderList(); else if (currentPage === 'gamePlay') renderPlay();
        return r;
    };

    window.msiGames = {
        games: games, templates: templates, nextStep: nextStep, register: register, listFor: listFor, open: open,
        current: function() { return play && play.g; },
        stat: stat, setStat: setStat, level: level,
        history: function() { return loadHistory().slice(); },
        forget: function() { mem = {}; ['msi_games', 'msi_recent', 'msi_reward', 'msi_game_history'].forEach(function(k) { try { localStorage.removeItem(k); } catch (e) {} }); },
        hintMs: { help: 3000, rule: 6000 },
        title: function(id, plain) {
            var g = find(id); if (!g) return id;
            var t0 = t(g.titleKey); if (plain) return t0;
            var ico = IMG[g.id] ? '<img class="msi-badge-img" src="' + IMG[g.id] + '" width="26" height="26" alt="" aria-hidden="true" style="vertical-align:-5px;margin-right:4px;">' : (window.msiBadgeIcon ? window.msiBadgeIcon('game-' + g.id, 26) + ' ' : (g.icon + ' '));
            return ico + t0;
        },
        activeModule: function() { return listModule; },
        showList: function(m) { listModule = Number(m); showPage('gamesList'); },
        renderList: renderList, renderPlay: renderPlay,
        backFromList: function() { renderSubModules(listModule); },
        backFromPlay: function() { clearPromptTimer(); cancelDemo(); if (window.msiConsequence) msiConsequence.hide(true); play ? msiGames.showList(play.g.module) : msiGames.showList(listModule); },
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
        '.g-shake{animation:gshake .35s}.g-pulse{box-shadow:0 0 0 4px rgba(46,125,50,.28)}' +
        '.match-pic.done img{opacity:.68}.sort-card.g-wrong,.match-label.g-wrong{border-color:var(--nu-line2)}.sort-card,.match-pic,.match-label,.order-card{position:relative}.order-card.g-wrong{border-color:var(--nu-line2)}.sort-card.done::after{content:"✓";position:absolute;top:4px;right:10px;font-size:34px;font-weight:900;color:#2E7D32}';
    st.textContent += '@media(min-width:900px){#gamePlayHost{max-width:780px!important}.g-grid{grid-template-columns:repeat(auto-fit,minmax(220px,1fr))!important}.sort-card img,.match-pic img{height:170px!important}.sort-bucket{max-width:none}}';
    var origShow = window.showPage;
    window.showPage = function(id) {
        if (id !== 'gamePlay') { clearPromptTimer(); cancelDemo(); if (window.msiConsequence) msiConsequence.hide(true); }
        var r = origShow.apply(this, arguments);
        document.body.classList.toggle('g-playing', id === 'gamePlay');
        return r;
    };
    st.textContent += '@media(min-width:900px) and (min-height:640px){#gamePlayPage{padding-bottom:108px!important}.g-pickhost>.sort-card img{max-height:min(32vh,250px)!important}#gamePlayHost{max-width:1040px!important}' +
        '.g-grid{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))!important;gap:8px!important;margin-bottom:96px!important}.sort-card img{height:min(28vh,210px)!important}.match-pic img{height:min(28vh,220px)!important}.sort-card{min-height:0!important}' +
        '.g-pickhost{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px 24px;align-items:start}.g-pickhost>img{grid-column:1;grid-row:1/span 5;max-height:min(48vh,400px)!important;margin:0!important}.g-pickhost>.sort-card{grid-column:1;grid-row:1/span 5;margin:0!important}.g-pickhost>*:not(img):not(.sort-card){grid-column:2}}';
    document.head.appendChild(st);

    // ---- Sort: tap a picture's bucket ----
    msiGamesAddStrings({
        en: {
            changePrompt: 'What is this change? Tap the answer.', changeAcne: 'Pimples', changeSweat: 'Sweating', changeHair: 'Body hair', changeHeight: 'Growing taller', game41Title: 'Changes When I Grow',
            peoplePrompt: 'Who is this? Tap the answer.', peopleFamily: 'Family', peopleFriend: 'Friend', peopleClassmate: 'Classmate', peopleTeacher: 'Teacher', peopleDelivery: 'Delivery person', game51Title: 'Who Is It?',
            bodyPrompt: 'What feeling goes with this body clue? Tap the answer.', feelHappy: 'Happy', feelSad: 'Sad', feelAngry: 'Angry', feelScared: 'Scared', game32Title: 'Body Clues',
            placePrompt: 'Is it a Public place or a Private place? Tap the answer.', placePublic: 'Public', placePrivate: 'Private', game12Title: 'Public or Private Place?',
            typesPrompt: 'What kind of touch is it? Tap the answer.', sortFriendly: 'Friendly', sortCaring: 'Caring', sortMedical: 'Medical', sortHarmful: 'Harmful', gameTypesTitle: 'Types of Touch',
            sortPrompt: 'Is it Green, Yellow or Red? Tap the answer.', sortGreen: 'Green', sortYellow: 'Yellow', sortRed: 'Red',
            cqw_green: 'This touch is not green. Green is only for safe touch.', cqr_green: 'Safe touch. We can enjoy it.',
            cqw_yellow: 'This touch is not yellow. Yellow means wait and ask first.', cqr_yellow: 'Wait and ask first. We can say stop if we do not like it.',
            cqw_red: 'This touch is not red. Red is for touch that is not safe.', cqr_red: 'Say stop, move away and tell a trusted adult.',
            cqw_friendly: 'This is not a friendly touch.', cqr_friendly: 'A friendly touch is fine when we want it.',
            cqw_caring: 'This is not a caring touch.', cqr_caring: 'A caring touch from family helps us feel safe.',
            cqw_medical: 'This is not a medical touch.', cqr_medical: 'A doctor or dentist touches to help us, with a parent near.',
            cqw_harmful: 'This is not a harmful touch.', cqr_harmful: 'Say no, move away and tell a trusted adult.',
            cqw_public: 'We might do private things where other people can see.', cqr_public: 'Other people can see here, so private things stay for private places.',
            cqw_private: 'We might think nobody can see us when they can.', cqr_private: 'A closed door means private. Private things are done here.',
            gamesPicture: 'Picture', game21Title: 'Green, Yellow or Red?'
        },
        my: {
            changePrompt: 'Apa perubahan ini? Sentuh jawapan.', changeAcne: 'Jerawat', changeSweat: 'Berpeluh', changeHair: 'Bulu badan', changeHeight: 'Makin tinggi', game41Title: 'Perubahan Semasa Saya Membesar',
            peoplePrompt: 'Siapa ini? Sentuh jawapan.', peopleFamily: 'Keluarga', peopleFriend: 'Kawan', peopleClassmate: 'Rakan sekelas', peopleTeacher: 'Guru', peopleDelivery: 'Penghantar barang', game51Title: 'Siapa Ini?',
            bodyPrompt: 'Perasaan apa yang sesuai dengan petunjuk badan ini? Sentuh jawapan.', feelHappy: 'Gembira', feelSad: 'Sedih', feelAngry: 'Marah', feelScared: 'Takut', game32Title: 'Petunjuk Badan',
            placePrompt: 'Adakah ini tempat Awam atau tempat Peribadi? Sentuh jawapan.', placePublic: 'Awam', placePrivate: 'Peribadi', game12Title: 'Tempat Awam atau Peribadi?',
            typesPrompt: 'Sentuhan jenis apakah ini? Sentuh jawapan.', sortFriendly: 'Mesra', sortCaring: 'Penyayang', sortMedical: 'Perubatan', sortHarmful: 'Merbahaya', gameTypesTitle: 'Jenis Sentuhan',
            sortPrompt: 'Hijau, Kuning atau Merah? Sentuh jawapan.', sortGreen: 'Hijau', sortYellow: 'Kuning', sortRed: 'Merah',
            cqw_green: 'Sentuhan ini bukan hijau. Hijau hanya untuk sentuhan selamat.', cqr_green: 'Sentuhan selamat. Kita boleh menikmatinya.',
            cqw_yellow: 'Sentuhan ini bukan kuning. Kuning bermaksud tunggu dan tanya dahulu.', cqr_yellow: 'Tunggu dan tanya dahulu. Kita boleh kata berhenti jika tidak suka.',
            cqw_red: 'Sentuhan ini bukan merah. Merah untuk sentuhan yang tidak selamat.', cqr_red: 'Katakan berhenti, menjauh dan beritahu orang dewasa yang dipercayai.',
            cqw_friendly: 'Ini bukan sentuhan mesra.', cqr_friendly: 'Sentuhan mesra tidak mengapa apabila kita mahu.',
            cqw_caring: 'Ini bukan sentuhan penyayang.', cqr_caring: 'Sentuhan penyayang daripada keluarga membuat kita berasa selamat.',
            cqw_medical: 'Ini bukan sentuhan perubatan.', cqr_medical: 'Doktor atau doktor gigi menyentuh untuk membantu kita, dengan ibu bapa berdekatan.',
            cqw_harmful: 'Ini bukan sentuhan yang merbahaya.', cqr_harmful: 'Katakan tidak, menjauh dan beritahu orang dewasa yang dipercayai.',
            cqw_public: 'Kita mungkin membuat perkara peribadi di tempat orang lain boleh nampak.', cqr_public: 'Orang lain boleh nampak di sini, jadi perkara peribadi dibuat di tempat peribadi.',
            cqw_private: 'Kita mungkin menyangka tiada siapa nampak, padahal mereka nampak.', cqr_private: 'Pintu tertutup bermaksud peribadi. Perkara peribadi dibuat di sini.',
            gamesPicture: 'Gambar', game21Title: 'Hijau, Kuning atau Merah?'
        },
        zh: {
            changePrompt: '这是什么变化？点答案。', changeAcne: '痘痘', changeSweat: '出汗', changeHair: '体毛', changeHeight: '长高', game41Title: '我长大时的变化',
            peoplePrompt: '这是谁？点答案。', peopleFamily: '家人', peopleFriend: '朋友', peopleClassmate: '同学', peopleTeacher: '老师', peopleDelivery: '快递员', game51Title: '这是谁？',
            bodyPrompt: '这个身体线索是哪种感觉？点答案。', feelHappy: '开心', feelSad: '伤心', feelAngry: '生气', feelScared: '害怕', game32Title: '身体线索',
            placePrompt: '这是公共的地方还是私密的地方？点答案。', placePublic: '公共', placePrivate: '私密', game12Title: '公共还是私密的地方？',
            typesPrompt: '这是哪种触碰？点答案。', sortFriendly: '友好', sortCaring: '关爱', sortMedical: '医疗', sortHarmful: '有害', gameTypesTitle: '触碰的种类',
            sortPrompt: '是绿灯、黄灯还是红灯？点答案。', sortGreen: '绿灯', sortYellow: '黄灯', sortRed: '红灯',
            cqw_green: '这个触碰不是绿灯。绿灯只给安全的触碰。', cqr_green: '安全的触碰。我们可以放心享受。',
            cqw_yellow: '这个触碰不是黄灯。黄灯是先等一等，先问一问。', cqr_yellow: '先等一等，先问一问。不喜欢可以说停。',
            cqw_red: '这个触碰不是红灯。红灯是不安全的触碰。', cqr_red: '说“停”，走开，告诉信任的大人。',
            cqw_friendly: '这不是友好的触碰。', cqr_friendly: '我们愿意时，友好的触碰没问题。',
            cqw_caring: '这不是关爱的触碰。', cqr_caring: '家人关爱的触碰让我们觉得安全。',
            cqw_medical: '这不是医疗的触碰。', cqr_medical: '医生或牙医是为了帮助我们才触碰，家长在旁边。',
            cqw_harmful: '这不是有害的触碰。', cqr_harmful: '说“不”，走开，告诉信任的大人。',
            cqw_public: '我们可能会在别人看得到的地方做私密的事。', cqr_public: '这里别人看得到，所以私密的事要在私密的地方做。',
            cqw_private: '我们可能以为没人看得到，其实别人看得到。', cqr_private: '门关上就是私密的地方。私密的事在这里做。',
            gamesPicture: '图片', game21Title: '绿灯、黄灯还是红灯？'
        }
    });
    var T_CQ = { green: 1, yellow: 1, red: 1, friendly: 1, caring: 1, medical: 1, harmful: 1, public: 1, private: 1 };
    var BUCKET = {
        green: ['🟢', '#2E7D32', 'sortGreen'], yellow: ['🟡', '#F9A825', 'sortYellow'], red: ['🔴', '#E53935', 'sortRed'],
        friendly: ['🤝', '#2E7D32', 'sortFriendly'], caring: ['🤗', '#1565C0', 'sortCaring'], medical: ['🩺', '#7B1FA2', 'sortMedical'], harmful: ['🚫', '#C62828', 'sortHarmful'],
        public: ['👥', '#8a5a2b', 'placePublic'], private: ['🔒', '#6A1B9A', 'placePrivate'],
        sweat: ['💦', '#9a5b13', 'changeSweat'], height: ['📏', '#2E7D32', 'changeHeight'], strong: ['💪', '#6A1B9A', 'changeStrong'],
        acne: ['🫧', 'var(--nu-green)', 'changeAcne'], hair: ['✂️', '#AD1457', 'changeHair'],
        family: ['👪', '#2E7D32', 'peopleFamily'], friend: ['🧑‍🤝‍🧑', 'var(--nu-green)', 'peopleFriend'], classmate: ['🎒', '#9a5b13', 'peopleClassmate'], teacher: ['🧑‍🏫', '#6A1B9A', 'peopleTeacher'], delivery: ['📦', '#5D4037', 'peopleDelivery'],
        happy: ['😊', '#F9A825', 'feelHappy'], sad: ['😢', '#1565C0', 'feelSad'], angry: ['😠', '#C62828', 'feelAngry'], scared: ['😨', '#6A1B9A', 'feelScared']
    };

    templates.sort = function(host, round, api) {
        var c = round.cards.filter(function(x) { return x.image === round.cur; })[0] || round.cards.filter(function(x) { return !api.isDone(x.image); })[0] || round.cards[round.cards.length - 1], idx = round.cards.indexOf(c);
        if (round.watching) { c = round.cards[0]; idx = 0; }
        round.cur = c.image;
        var fb = window.msiGameFeedback;
        var capText = c.captionKey ? t(c.captionKey) : (fb ? fb.cardCaption(round.gid, c.image, { answer: c.answer }) : '');
        var card = document.createElement('div');
        card.className = 'sort-card' + (api.isDone(c.image) ? ' done' : '');
        card.dataset.id = c.image; card.dataset.answer = c.answer;
        card.style.cssText = 'position:relative;display:block;width:100%;padding:8px;border:1px solid var(--nu-line);border-radius:14px;background:white;margin-bottom:12px;';
        var img = document.createElement('img');
        img.src = imgSrc(c.image); img.alt = capText ? (capText + ' — ' + t('gamesPicture') + ' ' + (idx + 1)) : (t('gamesPicture') + ' ' + (idx + 1));
        img.style.cssText = 'display:block;width:100%;max-height:min(38vh,300px);object-fit:contain;';
        card.appendChild(img);
        if (capText) {
            var capWrap = document.createElement('div');
            capWrap.className = 'sort-cap';
            capWrap.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:8px;margin-top:8px;padding:0 4px;';
            var cap = document.createElement('span');
            cap.textContent = capText;
            cap.style.cssText = 'text-align:center;font-size:17px;font-weight:800;color:var(--nu-ink);line-height:1.35;';
            capWrap.appendChild(cap);
            capWrap.appendChild(speakBtn(capText));
            card.appendChild(capWrap);
        }
        var list = document.createElement('div'); list.style.cssText = 'display:flex;flex-direction:column;gap:10px;';
        var next = document.createElement('button');
        next.type = 'button'; next.textContent = t('pickNext') + ' ›'; next.id = 'sortNext';
        next.style.cssText = 'display:none;min-height:48px;margin:14px auto 0;padding:12px 28px;border:none;border-radius:14px;background:var(--nu-green);color:white;font-size:16px;font-weight:700;cursor:pointer;';
        function wireSortNext() {
            var hasMore = round.cards.some(function(x) { return !api.isDone(x.image); });
            if (hasMore) {
                next.textContent = t('pickNext') + ' ›';
                next.onclick = function() {
                    armTransitionLock();
                    updateDots(); setHint('', ''); round.cur = null; window.scrollTo(0, 0);
                    host.innerHTML = ''; templates.sort(host, round, api);
                    var nextCap = play ? itemCaptionText(play) : '';
                    if (nextCap) gameSpeak(nextCap);
                    var fbEl = host.querySelector('.sort-bucket'); if (fbEl) fbEl.focus();
                };
            } else {
                next.textContent = t('pickFinish') + ' ›';
                next.onclick = function() {
                    armTransitionLock();
                    next.style.display = 'none';
                    api.finish();
                };
            }
        }
        wireSortNext();
        var btns = {};
        round.buckets.forEach(function(k) {
            var d = BUCKET[k], row = document.createElement('div'), b = document.createElement('button');
            row.style.cssText = 'display:flex;gap:8px;align-items:center;';
            b.type = 'button'; b.className = 'sort-bucket'; b.dataset.bucket = k;
            b.style.cssText = 'flex:1;min-height:60px;border:3px solid transparent;border-radius:14px;background:' + d[1] + ';color:' + (d[1] === '#F9A825' ? '#212121' : 'white') + ';font-size:17px;font-weight:800;cursor:pointer;';
            b.textContent = d[0] + ' ' + t(d[2]);
            wireInteractive(b, function() {
                if (round.watching) { if (k === c.answer) next.click(); return; }
                if (api.isDone(c.image) || b.dataset.out) return;
                clearTimeout(round.ht);
                var step = api.answer(c.image, c.answer === k, { tapped: k, ctx: { answer: c.answer } });
                if (step === 'hint') { b.dataset.out = '1'; b.style.opacity = '.5'; b.style.borderColor = 'var(--nu-line2)'; card.classList.add('g-wrong'); return; }
                if (!step) return;
                card.classList.remove('g-wrong'); card.classList.add('done');
                var rb = btns[c.answer]; rb.style.borderColor = '#fff'; rb.style.boxShadow = '0 0 0 4px #2E7D32';
                if (rb.textContent.indexOf('✓') < 0) rb.textContent = '✓ ' + rb.textContent;
                if (step === 'reveal') { rb.classList.add('g-pulse', 'revealed'); }
                rb.scrollIntoView({ block: 'center', behavior: 'auto' });
                wireSortNext();
                next.style.display = 'block';
                next.focus();
            });
            btns[k] = b; row.appendChild(b); row.appendChild(speakBtn(t(d[2]))); list.appendChild(row);
        });
        if (round.watching) {
            Object.keys(btns).forEach(function(k) {
                if (k === c.answer) {
                    btns[k].style.boxShadow = '0 0 0 4px #2E7D32'; btns[k].classList.add('g-pulse');
                    if (btns[k].textContent.indexOf('✓') < 0) btns[k].textContent = '✓ ' + btns[k].textContent;
                } else btns[k].style.opacity = '.45';
            });
            next.textContent = t('gamesGotIt') + ' ›'; next.style.display = 'block'; setTimeout(function() { next.focus(); }, 0);
            var rk2 = RULE[round.gid], watchText = t('gamesWatch') + (rk2 ? ' ' + t(rk2) : '');
            setHint(watchText, 'hint');
            gameSpeak(watchText);
            next.onclick = function() {
                armTransitionLock();
                cancelDemo();
                setSeen(round.gid); round.watching = false; round.cur = null; setHint('', '');
                host.innerHTML = ''; templates.sort(host, round, api);
                var firstCap = play ? itemCaptionText(play) : '';
                if (firstCap) gameSpeak(firstCap);
                var f = host.querySelector('.sort-bucket'); if (f) f.focus();
            };
        }
        clearTimeout(round.ht);
        if (!round.watching && !api.isDone(c.image)) {
            if (uxProfile().promptMode !== 'off') {
                schedulePrompt(c.image, function() { return btns[c.answer]; });
            } else if (msiGames.hintMs[api.level()]) {
                var lv = api.level();
                round.ht = setTimeout(function() {
                    if (currentPage !== 'gamePlay' || api.isDone(c.image) || round.cur !== c.image) return;
                    if (lv === 'help') { btns[c.answer].classList.add('g-pulse'); btns[c.answer].style.boxShadow = '0 0 0 4px #2E7D32'; }
                    else { setHint(t(RULE[round.gid]), 'hint'); }
                }, msiGames.hintMs[lv]);
            }
        }
        host.classList.add('g-pickhost'); host.appendChild(card); host.appendChild(list); host.appendChild(next);
        if (round.watching && !play.demoCancel) {
            setTimeout(function() { if (round.watching && currentPage === 'gamePlay') runPointerDemo(host, card, btns[c.answer]); }, 60);
        }
        if (api.isDone(c.image) && !api.isFinished()) { wireSortNext(); next.style.display = 'block'; }
        if (api.isDone(c.image)) { card.classList.add('done'); var rb0 = btns[c.answer]; rb0.style.boxShadow = '0 0 0 4px #2E7D32'; if (rb0.textContent.indexOf('✓') < 0) rb0.textContent = '✓ ' + rb0.textContent; }
    };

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

    // ---- Upgraded Module 1..5 Sort Games ----
    register({
        id: '2-1-sort', module: 2, type: 'sort', titleKey: 'game21Title', icon: '🚦',
        build: function(tier) {
            var lv = tier === 0 ? 0 : (tier || 1);
            if (lv === 0) {
                var pool0 = [
                    { image: '2.2 suncream.jpg', answer: 'green' },
                    { image: '2.1 dentist.jpg', answer: 'green' },
                    { image: '2.1 harm.jpg', answer: 'red' },
                    { image: '2.2 push.jpg', answer: 'red' }
                ];
                return { promptKey: 'sortPrompt', items: pool0.map(function(s) { return s.image; }), cards: shuffle(pool0), buckets: ['green', 'red'] };
            }
            var SAFE_1 = {
                green: ['2.2 suncream.jpg', '2.2 highfive.jpg', '2.2 standup.jpg', '2.1 dentist.jpg', '2.2 doctor.jpg'],
                yellow: ['2.2 pinch.jpg', '2.2 hug too long.jpg'],
                red: ['2.1 harm.jpg', '2.2 push.jpg', '2.2 lap.jpg']
            };
            var SAFE_2 = {
                green: ['2.1 hug.jpg', '2.2 teacher.jpg', '2.2 haircut.jpg', '2.2 suncream.jpg', '2.2 highfive.jpg'],
                yellow: ['2.2 yellow hug.jpg', '2.2 bump.jpg', '2.2 stretch.jpg', '2.2 pinch.jpg'],
                red: ['2.1 harm.jpg', '2.2 push.jpg', '2.2 lap.jpg']
            };
            var SAFE_3 = {
                green: ['2.1 hug.jpg', '2.2 doctor.jpg', '2.2 haircut.jpg', '2.1 dentist.jpg'],
                yellow: ['2.2 market.jpg', '2.2 teach.jpg', '2.2 yellow hug.jpg', '2.2 bump.jpg'],
                red: ['2.2 look.jpg', '2.2 hush.jpg', '2.2 push.jpg', '2.2 lap.jpg']
            };
            var set = lv >= 3 ? SAFE_3 : lv === 2 ? SAFE_2 : SAFE_1;
            var counts = lv >= 3 ? [['green', 2], ['yellow', 3], ['red', 2]] : lv === 2 ? [['green', 2], ['yellow', 2], ['red', 2]] : [['green', 2], ['yellow', 2], ['red', 1]];
            var pool = [];
            counts.forEach(function(k) {
                var items = (set[k[0]] || []).map(function(img) { return { image: img, answer: k[0] }; });
                pool = pool.concat(shuffle(items).slice(0, k[1]));
            });
            return { promptKey: 'sortPrompt', items: pool.map(function(s) { return s.image; }), cards: shuffle(pool), buckets: ['green', 'yellow', 'red'] };
        }
    });

    register({
        id: '4-1-change', module: 4, type: 'sort', titleKey: 'game41Title', icon: '📏',
        build: function(tier) {
            var lv = tier === 0 ? 0 : (tier || 1);
            var pairs = lv === 0
                ? [{ id: '4.1 sweat.jpg', key: 'sweat' }, { id: '4.1 height.jpg', key: 'height' }]
                : [{ id: '4.1 sweat.jpg', key: 'sweat' }, { id: '4.1 height.jpg', key: 'height' }, { id: '4.1 strength.jpg', key: 'strong' }];
            if (lv >= 2) pairs.push({ id: '4.1 acne.jpg', key: 'acne' });
            if (lv >= 3) pairs.push({ id: isGirl() ? '4.1 hair girl.jpg' : '4.1 hair boy.jpg', key: 'hair' });
            var cards = pairs.map(function(p) { return { image: p.id, answer: p.key }; });
            return { promptKey: 'changePrompt', items: cards.map(function(c) { return c.image; }), cards: shuffle(cards), buckets: shuffle(pairs.map(function(p) { return p.key; })) };
        }
    });

    register({
        id: '5-1-people', module: 5, type: 'sort', titleKey: 'game51Title', icon: '👥',
        build: function(tier) {
            var lv = tier === 0 ? 0 : (tier || 1);
            var pairs = lv === 0
                ? [{ id: '5.1 family.jpg', key: 'family' }, { id: '5.1 teacher.jpg', key: 'teacher' }]
                : [{ id: '5.1 family.jpg', key: 'family' }, { id: '5.1 friend.jpg', key: 'friend' }, { id: '5.1 teacher.jpg', key: 'teacher' }];
            if (lv >= 2) pairs.push({ id: '5.1 classmate.jpg', key: 'classmate' });
            if (lv >= 3) pairs.push({ id: '5.1 deliveryman.jpg', key: 'delivery' });
            pairs.sort(function(a, b) { return (hasCustomPhoto(a.id) ? 0 : 1) - (hasCustomPhoto(b.id) ? 0 : 1); });
            var cards = pairs.map(function(p) { return { image: p.id, answer: p.key }; });
            return { promptKey: 'peoplePrompt', items: cards.map(function(c) { return c.image; }), cards: shuffle(cards), buckets: shuffle(pairs.map(function(p) { return p.key; })) };
        }
    });

    register({
        id: '3-1-face', module: 3, type: 'sort', titleKey: 'game31Title', icon: '🙂',
        build: function(tier) {
            var lv = tier === 0 ? 0 : (tier || 1);
            if (lv === 0) {
                var cards0 = draw('3-1-face-0', {
                    happy: ['3.1 happy 4.jpg', '3.1 happy 5.jpg'],
                    sad: ['3.1 sad 3.jpg', '3.1 sad 4.jpg']
                }, 2);
                return { promptKey: 'facePrompt', items: cards0.map(function(c) { return c.image; }), cards: shuffle(cards0), buckets: ['happy', 'sad'] };
            }
            var SETS = lv >= 3 ? {
                happy: ['3.1 happy 1.jpg', '3.1 happy 2.jpg', '3.1 happy 3.jpg', '3.1 happy 4.jpg', '3.1 happy 5.jpg', '3.1 happy 6.jpg'],
                sad: ['3.1 sad 1.jpg', '3.1 sad 2.jpg', '3.1 sad 3.jpg', '3.1 sad 6.jpg', '3.1 sad 7.jpg'],
                angry: ['3.1 angry 1.jpg', '3.1 angry 2.jpg', '3.1 angry 3.jpg', '3.1 angry 6.jpg', '3.1 angry 7.jpg'],
                scared: ['3.1 scared 1.jpg', '3.1 scared 2.jpg', '3.1 scared 4.jpg', '3.1 scared 6.jpg']
            } : lv === 2 ? {
                happy: ['3.1 happy 1.jpg', '3.1 happy 2.jpg', '3.1 happy 3.jpg'],
                sad: ['3.1 sad 1.jpg', '3.1 sad 2.jpg', '3.1 sad 6.jpg'],
                angry: ['3.1 angry 1.jpg', '3.1 angry 2.jpg', '3.1 angry 6.jpg'],
                scared: ['3.1 scared 1.jpg', '3.1 scared 2.jpg', '3.1 scared 4.jpg']
            } : {
                happy: ['3.1 happy 4.jpg', '3.1 happy 5.jpg', '3.1 happy 6.jpg'],
                sad: ['3.1 sad 3.jpg', '3.1 sad 4.jpg', '3.1 sad 5.jpg'],
                angry: ['3.1 angry 4.jpg', '3.1 angry 5.jpg'],
                scared: ['3.1 scared 3.jpg', '3.1 scared 5.jpg']
            };
            var per = lv >= 3 ? 3 : 2;
            var cards = draw('3-1-face-' + lv, SETS, per);
            return { promptKey: 'facePrompt', items: cards.map(function(c) { return c.image; }), cards: shuffle(cards), buckets: ['happy', 'sad', 'angry', 'scared'] };
        }
    });

    register({
        id: '3-2-body', module: 3, type: 'sort', titleKey: 'game32Title', icon: '💪',
        build: function(tier) {
            var lv = tier === 0 ? 0 : (tier || 1);
            if (lv === 0) {
                var cards0 = draw('3-2-body-0', {
                    happy: ['3.2 warm.jpg', '3.2 yeah.jpg'],
                    scared: ['3.2 heart beat.jpg', '3.2 hide.jpg']
                }, 2);
                return { promptKey: 'bodyPrompt', items: cards0.map(function(c) { return c.image; }), cards: shuffle(cards0), buckets: ['happy', 'scared'] };
            }
            var SETS = lv >= 3 ? {
                happy: ['3.2 warm.jpg', '3.2 relaxed.jpg', '3.2 light.jpg'],
                sad: ['3.2 tired.jpg', '3.2 alone 1.jpg', '3.2 alone 2.jpg'],
                angry: ['3.2 hot.jpg', '3.2 throw.jpg'],
                scared: ['3.2 heart beat.jpg', '3.2 sweat.jpg', '3.2 bed.jpg']
            } : lv === 2 ? {
                happy: ['3.2 light.jpg', '3.2 warm.jpg', '3.2 yeah.jpg'],
                sad: ['3.2 cry.jpg', '3.2 tired.jpg'],
                angry: ['3.2 shout.jpg', '3.2 hot.jpg'],
                scared: ['3.2 hide.jpg', '3.2 heart beat.jpg', '3.2 sweat.jpg']
            } : {
                happy: ['3.2 light.jpg', '3.2 relaxed.jpg', '3.2 yeah.jpg'],
                sad: ['3.2 cry.jpg'],
                angry: ['3.2 shout.jpg'],
                scared: ['3.2 hide.jpg', '3.2 spider.jpg']
            };
            var cards = draw('3-2-body-' + lv, SETS, 2);
            return { promptKey: 'bodyPrompt', items: cards.map(function(c) { return c.image; }), cards: shuffle(cards), buckets: ['happy', 'sad', 'angry', 'scared'] };
        }
    });

    register({
        id: '1-2-place', module: 1, type: 'sort', titleKey: 'game12Title', icon: '🏠',
        build: function(tier) {
            var lv = tier === 0 ? 0 : (tier || 1);
            var pool = lv >= 3 ? {
                public: ['1.2 door open.jpg', '1.2 shower public.jpg', '1.2 bus photo.jpg', '1.2 supermarket photo.jpg', '1.2 school hallway photo.jpg'],
                private: ['1.2 door closed.jpg', '1.2 shower private.jpg', '1.2 fitting room photo.jpg', '1.2 school toilet photo.jpg', '1.2 home door photo.jpg']
            } : lv === 2 ? {
                public: ['1.2 school classroom photo.jpg', '1.2 school library photo.jpg', '1.2 school hallway photo.jpg', '1.2 supermarket photo.jpg'],
                private: ['1.2 school toilet photo.jpg', '1.2 fitting room photo.jpg', '1.2 home bedroom photo.jpg', '1.2 home bathroom photo.jpg']
            } : lv === 0 ? {
                public: ['1.2 park photo.jpg', '1.2 school classroom photo.jpg'],
                private: ['1.2 home bedroom photo.jpg', '1.2 door closed.jpg']
            } : {
                public: ['1.2 school classroom photo.jpg', '1.2 school library photo.jpg', '1.2 school hallway photo.jpg', '1.2 shower public.jpg', '1.2 park photo.jpg', '1.2 playground photo.jpg', '1.2 supermarket photo.jpg', '1.2 bus photo.jpg'],
                private: ['1.2 home bedroom photo.jpg', '1.2 home bathroom photo.jpg', '1.2 home door photo.jpg', '1.2 school toilet photo.jpg', '1.2 fitting room photo.jpg']
            };
            var per = lv >= 3 ? 3 : lv === 0 ? 1 : 2;
            var cards = [];
            ['public', 'private'].forEach(function(k) {
                photoFirst(shuffle(pool[k].slice())).slice(0, per).forEach(function(img) { cards.push({ image: img, answer: k }); });
            });
            return { promptKey: 'placePrompt', items: cards.map(function(c) { return c.image; }), cards: shuffle(cards), buckets: ['public', 'private'] };
        }
    });

    register({
        id: '2-1-types', module: 2, type: 'sort', titleKey: 'gameTypesTitle', icon: '🤝',
        build: function(tier) {
            var lv = tier === 0 ? 0 : (tier || 1);
            if (lv === 0) {
                var c0 = [{ image: '2.1 handshake.jpg', answer: 'friendly' }, { image: '2.1 harm.jpg', answer: 'harmful' }];
                return { promptKey: 'typesPrompt', items: c0.map(function(c) { return c.image; }), cards: shuffle(c0), buckets: ['friendly', 'harmful'] };
            }
            var cards = lv >= 3 ? [
                ['2.2 highfive.jpg', 'friendly'], ['2.2 standup.jpg', 'friendly'],
                ['2.1 hug.jpg', 'caring'], ['2.2 suncream.jpg', 'caring'],
                ['2.1 dentist.jpg', 'medical'], ['2.2 doctor.jpg', 'medical'],
                ['2.1 harm.jpg', 'harmful'], ['2.2 push.jpg', 'harmful']
            ] : lv === 2 ? [
                ['2.2 highfive.jpg', 'friendly'], ['2.2 teacher.jpg', 'friendly'],
                ['2.2 suncream.jpg', 'caring'], ['2.2 doctor.jpg', 'medical'],
                ['2.2 push.jpg', 'harmful'], ['2.2 lap.jpg', 'harmful']
            ] : [
                ['2.1 handshake.jpg', 'friendly'], ['2.1 hug.jpg', 'caring'],
                ['2.1 dentist.jpg', 'medical'], ['2.1 harm.jpg', 'harmful']
            ];
            cards = cards.map(function(c) { return { image: c[0], answer: c[1] }; });
            return { promptKey: 'typesPrompt', items: cards.map(function(c) { return c.image; }), cards: shuffle(cards), buckets: ['friendly', 'caring', 'medical', 'harmful'] };
        }
    });

    // ---- Order: tap the pictures in the right order ----
    msiGamesAddStrings({
        en: {
            orderPrompt: 'Put the steps in order. What do I do first? Tap the first picture.',
            orderSay: 'Say NO', orderRun: 'Move away', orderTell: 'Tell a trusted adult', orderTellTeacher: 'Tell a teacher', orderPolice: 'Ask police or doctor for help',
            game22Title: 'Say NO, Move away, Tell',
            game12OrderTitle: 'Getting Dressed Privately', order12Prompt: 'Put the steps in order to get dressed privately.',
            o12Room: 'Go to bedroom', o12Bath: 'Go to private bathroom', o12Door: 'Close the door', o12Dress: 'Put on clean clothes', o12Tidy: 'Sit at tidy desk', o12Class: 'Join class',
            game35CalmTitle: 'My Calm Steps', order35Prompt: 'Put the calm steps in order from upset to ready.',
            o35Upset: 'Notice big feeling', o35Stop: 'Stop and breathe slowly', o35Ask: 'Ask calmly for help', o35Happy: 'Feel calm and ready',
            game41aTitle: 'Clean Every Day (Steps)', order41aPrompt: 'Put the hygiene routine steps in order.',
            o4h1: 'Turn on tap', o4h2: 'Get soap', o4h3: 'Rub hands', o4h4: 'Rinse bubbles', o4h5: 'Turn off tap', o4h6: 'Dry hands',
            o4b1: 'Put toothpaste on brush', o4b2: 'Brush teeth gently', o4b4: 'Rinse mouth', o4b6: 'Rinse brush', o4b7: 'Wipe mouth',
            o4s1: 'Wet body and hair', o4s2: 'Wash hair with shampoo', o4s3: 'Wash body with soap', o4s4: 'Rinse all soap', o4s5: 'Turn off shower', o4s6: 'Dry with towel'
        },
        my: {
            orderPrompt: 'Susun langkah mengikut urutan. Apa yang saya buat dahulu? Sentuh gambar pertama.',
            orderSay: 'Katakan TIDAK', orderRun: 'Jauhkan diri', orderTell: 'Beritahu orang dewasa yang dipercayai', orderTellTeacher: 'Beritahu guru', orderPolice: 'Minta bantuan polis atau doktor',
            game22Title: 'Katakan TIDAK, Jauhkan diri, Beritahu',
            game12OrderTitle: 'Berpakaian Secara Peribadi', order12Prompt: 'Susun langkah untuk berpakaian secara peribadi.',
            o12Room: 'Masuk bilik tidur', o12Bath: 'Masuk bilik air peribadi', o12Door: 'Tutup pintu', o12Dress: 'Pakai baju bersih', o12Tidy: 'Duduk di meja kemas', o12Class: 'Sertai kelas',
            game35CalmTitle: 'Langkah Tenang Saya', order35Prompt: 'Susun langkah bertenang dari awal hingga bersedia.',
            o35Upset: 'Perasan perasaan besar', o35Stop: 'Berhenti dan bernafas perlahan', o35Ask: 'Minta tolong dengan tenang', o35Happy: 'Rasa tenang dan bersedia',
            game41aTitle: 'Bersih Setiap Hari (Langkah)', order41aPrompt: 'Susun langkah kebersihan mengikut urutan.',
            o4h1: 'Buka paip', o4h2: 'Ambil sabun', o4h3: 'Gosok tangan', o4h4: 'Bilas buih', o4h5: 'Tutup paip', o4h6: 'Lap tangan',
            o4b1: 'Letak ubat gigi', o4b2: 'Berus gigi perlahan', o4b4: 'Kumur mulut', o4b6: 'Bilas berus gigi', o4b7: 'Lap mulut',
            o4s1: 'Basahkan badan dan rambut', o4s2: 'Cuci rambut dengan syampu', o4s3: 'Sabun badan', o4s4: 'Bilas semua sabun', o4s5: 'Tutup pancuran', o4s6: 'Lap dengan tuala'
        },
        zh: {
            orderPrompt: '把步骤按顺序排好。我先做什么？点第一张图片。',
            orderSay: '说“不”', orderRun: '走开', orderTell: '告诉可信任的大人', orderTellTeacher: '告诉老师', orderPolice: '向警察或医生求助',
            game22Title: '说“不”、走开、告诉大人',
            game12OrderTitle: '私密换衣服', order12Prompt: '把私密换衣服的步骤按顺序排好。',
            o12Room: '去卧室', o12Bath: '去私密浴室', o12Door: '关上门', o12Dress: '穿上干净衣服', o12Tidy: '坐在整洁的书桌前', o12Class: '开始上课',
            game35CalmTitle: '我的冷静步骤', order35Prompt: '按顺序排好，从难过到冷静下来。',
            o35Upset: '发现强烈的感觉', o35Stop: '停下来慢慢呼吸', o35Ask: '平静地请人帮忙', o35Happy: '感觉平静、准备好了',
            game41aTitle: '每天保持清洁（步骤）', order41aPrompt: '把每天的清洁步骤按顺序排好。',
            o4h1: '打开水龙头', o4h2: '挤洗手液', o4h3: '搓洗双手', o4h4: '冲掉泡泡', o4h5: '关掉水龙头', o4h6: '擦干双手',
            o4b1: '挤牙膏', o4b2: '轻轻刷牙', o4b4: '漱口', o4b6: '冲洗牙刷', o4b7: '擦干嘴巴',
            o4s1: '淋湿身体和头发', o4s2: '用洗发水洗头', o4s3: '用沐浴露洗身体', o4s4: '冲掉所有泡泡', o4s5: '关掉花洒', o4s6: '用毛巾擦干'
        }
    });

    templates.order = function(host, round, api) {
        var cue = document.createElement('div');
        cue.className = 'order-cue';
        var slotsEl = document.createElement('div'), tray = document.createElement('div'), slotEl = {};
        slotsEl.className = 'order-slots';
        tray.className = 'order-tray';
        tray.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;justify-content:center;';
        var next = document.createElement('button');
        next.type = 'button'; next.id = 'orderNext'; next.textContent = t('pickFinish') + ' ›';
        next.style.cssText = 'display:none;min-height:48px;margin:14px auto 0;padding:12px 28px;border:none;border-radius:14px;background:var(--nu-green);color:white;font-size:16px;font-weight:700;cursor:pointer;';
        next.onclick = function() { armTransitionLock(); next.style.display = 'none'; api.finish(); };

        function isStepDone(id) { return id === round.anchor || api.isDone(id); }

        function armOrderPrompt() {
            var due = round.steps.filter(function(s) { return !isStepDone(s); })[0];
            if (due) {
                schedulePrompt(due, function() {
                    return [tray.querySelector('.order-card[data-id="' + due + '"]'), slotEl[due]];
                });
            }
        }

        function paintCue() {
            var doneN = round.steps.filter(function(s) { return isStepDone(s); }).length;
            var due = round.steps[doneN];
            cue.textContent = due ? fmt(t('orderStepCue'), { n: doneN + 1, t: round.steps.length }) : '';
            round.steps.forEach(function(s) {
                if (slotEl[s]) slotEl[s].classList.toggle('due', s === due);
            });
            if (!due && !api.isFinished()) {
                next.style.display = 'block';
            }
            armOrderPrompt();
        }

        function card(id) {
            var b = document.createElement('button');
            var sym = isSymbolMode();
            b.type = 'button'; b.className = 'order-card' + (sym ? ' is-symbol-card' : ''); b.dataset.id = id; b.setAttribute('aria-label', t(round.labels[id]));
            b.style.cssText = 'flex:1 1 116px;min-width:110px;max-width:180px;min-height:146px;padding:8px;border:none;border-radius:14px;background:white;cursor:pointer;font-size:14px;font-weight:700;color:var(--nu-ink);';
            b.innerHTML = '<img src="' + imgSrc(id) + '" alt="" style="width:100%;height:96px;object-fit:contain;border-radius:8px;"><div></div>';
            b.lastChild.textContent = choiceText(round.labels[id]);
            wireInteractive(b, function() { tap(id, b); });
            return b;
        }
        function place(id, b) { slotEl[id].appendChild(b); b.classList.add('done'); b.disabled = true; b.tabIndex = -1; b.style.pointerEvents = 'none'; paintCue(); }
        function tap(id, b) {
            var due = round.steps.filter(function(s) { return !isStepDone(s); })[0];
            if (!due) return;
            var step = api.answer(due, id === due, { tapped: id, ctx: { tappedLabel: t(round.labels[id]) } });
            tray.querySelectorAll('.order-card').forEach(function(x) { x.style.outline = ''; x.classList.remove('g-wrong', 'g-example-pulse'); });
            if (step === 'hint') { b.classList.add('g-wrong'); }
            else if (step === 'correct') { place(id, b); var nx = tray.querySelector('.order-card:not([disabled])'); if (nx) nx.focus(); else next.focus(); }
            else if (step === 'reveal') { var r = tray.querySelector('[data-id="' + due + '"]'); if (r) { place(due, r); r.classList.add('g-pulse'); } var nx2 = tray.querySelector('.order-card:not([disabled])'); if (nx2) nx2.focus(); else next.focus(); }
        }
        round.steps.forEach(function(id, i) {
            var s = document.createElement('div');
            s.className = 'order-slot';
            s.textContent = i + 1; slotEl[id] = s; slotsEl.appendChild(s);
        });
        if (round.anchor) {
            var ab = card(round.anchor);
            ab.classList.add('done', 'is-anchor');
            ab.disabled = true; ab.tabIndex = -1; ab.style.pointerEvents = 'none';
            slotEl[round.anchor].appendChild(ab);
        }
        round.tray.forEach(function(id) {
            if (id === round.anchor) return;
            var b = card(id);
            if (api.isDone(id)) place(id, b); else tray.appendChild(b);
        });
        paintCue();
        host.appendChild(cue); host.appendChild(slotsEl); host.appendChild(tray); host.appendChild(next);
    };

    // ---- Visual Option Representations (.opt-viz) for ASD Clarity ----
    function vizSvg(body) {
        return '<svg viewBox="0 0 48 48" width="46" height="46" aria-hidden="true" focusable="false">' + body + '</svg>';
    }
    var VIZ = {
        // Facial expressions (3-1a-match, all levels)
        faceHappy: vizSvg('<circle cx="24" cy="24" r="20" fill="#FFE082" stroke="#8a4f12" stroke-width="2.2"/><circle cx="17" cy="20" r="2.6" fill="#3c2a1e"/><circle cx="31" cy="20" r="2.6" fill="#3c2a1e"/><path d="M15 28c2.6 5.2 15.4 5.2 18 0" fill="none" stroke="#3c2a1e" stroke-width="3" stroke-linecap="round"/><circle cx="12.5" cy="25" r="2.6" fill="#F48FB1" opacity=".6"/><circle cx="35.5" cy="25" r="2.6" fill="#F48FB1" opacity=".6"/>'),
        faceSad: vizSvg('<circle cx="24" cy="24" r="20" fill="#CFE2F3" stroke="#3B5B82" stroke-width="2.2"/><path d="M13 17l6 2M35 17l-6 2" stroke="#2C3E50" stroke-width="2.2" stroke-linecap="round"/><circle cx="17" cy="22" r="2.5" fill="#2C3E50"/><circle cx="31" cy="22" r="2.5" fill="#2C3E50"/><path d="M16 34c3-4.5 13-4.5 16 0" fill="none" stroke="#2C3E50" stroke-width="3" stroke-linecap="round"/><path d="M16 26c-1.5 2.4-1.5 4.2 0 4.6 1.5.4 1.5-2.2 0-4.6z" fill="#42A5F5"/>'),
        faceAngry: vizSvg('<circle cx="24" cy="24" r="20" fill="#F8C6BF" stroke="#A63228" stroke-width="2.2"/><path d="M12 16l8 4M36 16l-8 4" stroke="#5A1C16" stroke-width="2.8" stroke-linecap="round"/><circle cx="17.5" cy="22" r="2.5" fill="#5A1C16"/><circle cx="30.5" cy="22" r="2.5" fill="#5A1C16"/><path d="M16 33c3-4 13-4 16 0" fill="none" stroke="#5A1C16" stroke-width="3" stroke-linecap="round"/>'),
        faceScared: vizSvg('<circle cx="24" cy="24" r="20" fill="#E3D4EF" stroke="#6B3FA0" stroke-width="2.2"/><path d="M13 16c2.5-2 5-2 7 0M28 16c2-2 4.5-2 7 0" fill="none" stroke="#3c2a1e" stroke-width="2.2" stroke-linecap="round"/><circle cx="17" cy="21" r="3.4" fill="#fff" stroke="#3c2a1e" stroke-width="1.6"/><circle cx="31" cy="21" r="3.4" fill="#fff" stroke="#3c2a1e" stroke-width="1.6"/><circle cx="17" cy="21" r="1.5" fill="#3c2a1e"/><circle cx="31" cy="21" r="1.5" fill="#3c2a1e"/><ellipse cx="24" cy="32" rx="4.2" ry="5" fill="#3c2a1e"/>'),
        faceTired: vizSvg('<circle cx="24" cy="24" r="20" fill="#EFE4D6" stroke="#6f5846" stroke-width="2.2"/><path d="M13 21c2 2 5 2 7 0M28 21c2 2 5 2 7 0" fill="none" stroke="#3c2a1e" stroke-width="2.6" stroke-linecap="round"/><path d="M18 32h12" stroke="#3c2a1e" stroke-width="2.8" stroke-linecap="round"/><path d="M33 10h5l-5 5h5" fill="none" stroke="#6f5846" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),

        // Trusted adult roles (2-3-match)
        roleMomDad: vizSvg('<circle cx="17" cy="17" r="6" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.8"/><path d="M8 38c0-6 4-10 9-10s9 4 9 10z" fill="#d97b3e" stroke="#3c2a1e" stroke-width="1.8"/><circle cx="31" cy="16" r="6" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.8"/><path d="M22 38c0-6 4-10 9-10s9 4 9 10z" fill="#6f5846" stroke="#3c2a1e" stroke-width="1.8"/><path d="M24 27l-2.4-2.2a2.2 2.2 0 0 1 3.1-3.1L24 22.4l.3-.7a2.2 2.2 0 0 1 3.1 3.1z" fill="#C62828"/>'),
        roleTeacher: vizSvg('<rect x="6" y="7" width="36" height="20" rx="3" fill="#fffdf9" stroke="#6f5846" stroke-width="2"/><path d="M11 14h16M11 19h11" stroke="#b5532c" stroke-width="2.2" stroke-linecap="round"/><circle cx="24" cy="26" r="6" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.8"/><path d="M12 42c0-6 5-10 12-10s12 4 12 10z" fill="#b5532c" stroke="#3c2a1e" stroke-width="1.8"/>'),
        rolePolice: vizSvg('<path d="M15 14l9-4 9 4v3H15z" fill="#3b5b82" stroke="#1e293b" stroke-width="1.8"/><circle cx="24" cy="13" r="2" fill="#F9A825"/><circle cx="24" cy="22" r="6" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.8"/><path d="M12 41c0-6 5-10 12-10s12 4 12 10z" fill="#3b5b82" stroke="#1e293b" stroke-width="1.8"/><polygon points="29,34 31,37 29,40 27,37" fill="#F9A825"/>'),
        roleDoctor: vizSvg('<circle cx="24" cy="17" r="6.5" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.8"/><path d="M12 41c0-6.5 5-11 12-11s12 4.5 12 11z" fill="#fff" stroke="#3c2a1e" stroke-width="1.8"/><path d="M18 31v5a6 6 0 0 0 12 0v-5" fill="none" stroke="#6f5846" stroke-width="2.2" stroke-linecap="round"/><circle cx="30" cy="36" r="2.2" fill="#b5532c"/><path d="M22 8h4v4h-4z" fill="#C62828"/>'),
        roleFamily: vizSvg('<circle cx="13" cy="18" r="5" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.6"/><path d="M6 37c0-5 3-8 7-8s7 3 7 8z" fill="#d97b3e" stroke="#3c2a1e" stroke-width="1.6"/><circle cx="35" cy="18" r="5" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.6"/><path d="M28 37c0-5 3-8 7-8s7 3 7 8z" fill="#8a5a2b" stroke="#3c2a1e" stroke-width="1.6"/><circle cx="24" cy="24" r="4.5" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.6"/><path d="M17 41c0-4.5 3-7.5 7-7.5s7 3 7 7.5z" fill="#b5532c" stroke="#3c2a1e" stroke-width="1.6"/>'),

        // Concrete action illustrations (pick & meter — realistic neutral/literal colors so right choice is not leaked by green tint)
        stopOctagon: vizSvg('<polygon points="17,6 31,6 42,17 42,31 31,42 17,42 6,31 6,17" fill="#C62828" stroke="#fff" stroke-width="2"/><text x="24" y="28" text-anchor="middle" font-size="11" font-weight="800" font-family="sans-serif" fill="#fff">NO</text>'),
        stopHand: vizSvg('<path d="M16 25V12a2.2 2.2 0 0 1 4.4 0v10M20.4 22V9.5a2.2 2.2 0 0 1 4.4 0V22M24.8 22V11a2.2 2.2 0 0 1 4.4 0v11M29.2 24V15a2.2 2.2 0 0 1 4.4 0v13c0 6.5-4.5 11-10.5 11h-2c-5 0-8.5-3.5-10-8.2l-1.8-5.5a2.1 2.1 0 0 1 3.9-1.4L16 25z" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="2" stroke-linejoin="round"/>'),
        hugAction: vizSvg('<circle cx="17" cy="14" r="5" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.8"/><circle cx="31" cy="14" r="5" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.8"/><path d="M9 39c0-7 4-11 9-11h12c5 0 9 4 9 11z" fill="#E6A972" stroke="#3c2a1e" stroke-width="1.8"/><path d="M13 26c4 4 10 5 14 2M35 26c-4 4-10 5-14 2" fill="none" stroke="#3c2a1e" stroke-width="2" stroke-linecap="round"/>'),
        quietMouth: vizSvg('<circle cx="24" cy="24" r="18" fill="#F5DFC6" stroke="#3c2a1e" stroke-width="2"/><circle cx="18" cy="20" r="2.2" fill="#3c2a1e"/><circle cx="30" cy="20" r="2.2" fill="#3c2a1e"/><path d="M18 30h12" stroke="#3c2a1e" stroke-width="2.5" stroke-linecap="round"/><rect x="22" y="24" width="4" height="14" rx="2" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.8"/>'),
        hitFist: vizSvg('<rect x="13" y="16" width="22" height="19" rx="6" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="2"/><path d="M18 16v9M24 16v9M30 16v9" stroke="#3c2a1e" stroke-width="1.8"/><path d="M8 12l4 3M40 12l-4 3M24 6v5" stroke="#b5532c" stroke-width="2.4" stroke-linecap="round"/>'),
        tellAdult: vizSvg('<circle cx="14" cy="24" r="5.5" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.8"/><path d="M7 42c0-5 3-8 7-8s7 3 7 8z" fill="#d97b3e" stroke="#3c2a1e" stroke-width="1.8"/><circle cx="34" cy="17" r="6" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.8"/><path d="M25 42c0-7 4-11 9-11s9 4 9 11z" fill="#6f5846" stroke="#3c2a1e" stroke-width="1.8"/><path d="M17 11h12a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3h-5l-4 3v-3h-3a3 3 0 0 1-3-3v-4a3 3 0 0 1 3-3z" fill="#fffdf9" stroke="#3c2a1e" stroke-width="1.8"/>'),
        closedDoor: vizSvg('<rect x="12" y="6" width="24" height="36" rx="2.5" fill="#C88A55" stroke="#3c2a1e" stroke-width="2"/><rect x="16" y="10" width="16" height="11" rx="1" fill="#E3B282" stroke="#3c2a1e" stroke-width="1.4"/><circle cx="31" cy="25" r="2.3" fill="#F9A825" stroke="#3c2a1e" stroke-width="1.2"/><rect x="28" y="29" width="6" height="5" rx="1" fill="#3c2a1e"/>'),
        openDoor: vizSvg('<rect x="10" y="6" width="28" height="36" rx="2" fill="#FFFDF9" stroke="#3c2a1e" stroke-width="2"/><polygon points="10,6 25,11 25,37 10,42" fill="#C88A55" stroke="#3c2a1e" stroke-width="1.8"/><circle cx="31" cy="21" r="3" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.4"/><circle cx="31" cy="21" r="1" fill="#3c2a1e"/>'),
        noSecret: vizSvg('<rect x="7" y="11" width="20" height="14" rx="4" fill="#fffdf9" stroke="#3c2a1e" stroke-width="1.8"/><path d="M12 18h10" stroke="#b5532c" stroke-width="2.2" stroke-linecap="round"/><circle cx="33" cy="21" r="6" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.8"/><path d="M23 41c0-6 4-9 10-9s10 3 10 9z" fill="#8a5a2b" stroke="#3c2a1e" stroke-width="1.8"/>'),
        keepSecret: vizSvg('<circle cx="24" cy="24" r="17" fill="#E8DDD0" stroke="#6f5846" stroke-width="2"/><rect x="14" y="26" width="20" height="10" rx="2" fill="#8a5a2b" stroke="#3c2a1e" stroke-width="1.6"/><path d="M18 26v-4a6 6 0 0 1 12 0v4" fill="none" stroke="#3c2a1e" stroke-width="2.2"/>'),
        breathe: vizSvg('<circle cx="15" cy="23" r="8" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.8"/><circle cx="16.5" cy="21" r="1.4" fill="#3c2a1e"/><path d="M23 23c4 0 7-4 11-4a3.5 3.5 0 0 1 0 7H23M23 27c5 0 9 3 13 3a3 3 0 0 1 0 6" fill="none" stroke="#4A90C2" stroke-width="2.6" stroke-linecap="round"/>'),
        calmSpeak: vizSvg('<path d="M8 12h24a4 4 0 0 1 4 4v11a4 4 0 0 1-4 4H19l-7 6v-6H8a4 4 0 0 1-4-4V16a4 4 0 0 1 4-4z" fill="#fffdf9" stroke="#3c2a1e" stroke-width="2"/><path d="M12 19h16M12 24h11" stroke="#b5532c" stroke-width="2.4" stroke-linecap="round"/>'),
        waitTurn: vizSvg('<circle cx="24" cy="24" r="17" fill="#fffdf9" stroke="#3c2a1e" stroke-width="2.2"/><path d="M24 13v11l7 4" fill="none" stroke="#b5532c" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>'),
        quietSpot: vizSvg('<path d="M9 36h30M13 36V23a11 11 0 0 1 22 0v13" fill="#F6EAD9" stroke="#3c2a1e" stroke-width="2"/><circle cx="24" cy="24" r="5" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.6"/><path d="M17 36c0-4 3-6 7-6s7 2 7 6z" fill="#8a5a2b" stroke="#3c2a1e" stroke-width="1.6"/>'),
        grabHand: vizSvg('<path d="M9 28l9-8 4 3 4-4 5 5-4 4 4 4-8 8z" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="2" stroke-linejoin="round"/><rect x="27" y="10" width="12" height="12" rx="3" fill="#d97b3e" stroke="#3c2a1e" stroke-width="1.8"/><path d="M19 13l5 5" stroke="#b5532c" stroke-width="2.4" stroke-linecap="round"/>'),
        yellShout: vizSvg('<circle cx="17" cy="24" r="11" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="2"/><ellipse cx="21" cy="28" rx="3.5" ry="4.5" fill="#3c2a1e"/><path d="M31 15l8-4M33 24h9M31 33l8 4" stroke="#b5532c" stroke-width="2.8" stroke-linecap="round"/>'),
        runAway: vizSvg('<circle cx="27" cy="12" r="4.5" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.8"/><path d="M23 18l-4 10 8 4-2 9M25 20l9 2M19 28l-8 7" fill="none" stroke="#3c2a1e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 17h7M6 23h7" stroke="#6f5846" stroke-width="2" stroke-linecap="round"/>'),
        senses5: vizSvg('<circle cx="24" cy="24" r="17" fill="#FFFDF9" stroke="#3c2a1e" stroke-width="2"/><circle cx="24" cy="24" r="7" fill="#4A90C2" stroke="#3c2a1e" stroke-width="1.8"/><circle cx="24" cy="24" r="2.8" fill="#3c2a1e"/><text x="24" y="13" text-anchor="middle" font-size="9" font-weight="800" fill="#b5532c">5·4·3</text>'),
        walkNo: vizSvg('<circle cx="19" cy="12" r="4.2" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.8"/><path d="M18 17v11l-5 11M18 28l6 11M18 20l-6 5M18 20l7 3" fill="none" stroke="#3c2a1e" stroke-width="2.6" stroke-linecap="round"/><path d="M29 14l9-4v14l-9-4z" fill="#d97b3e" stroke="#3c2a1e" stroke-width="1.6"/>'),
        candy: vizSvg('<rect x="15" y="17" width="18" height="14" rx="7" fill="#E57373" stroke="#3c2a1e" stroke-width="2"/><polygon points="15,24 7,17 7,31" fill="#FFB74D" stroke="#3c2a1e" stroke-width="1.8"/><polygon points="33,24 41,17 41,31" fill="#FFB74D" stroke="#3c2a1e" stroke-width="1.8"/>'),
        pullArm: vizSvg('<path d="M8 26h17l4-5 5 5-5 5H8z" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="2" stroke-linejoin="round"/><path d="M36 14l6 10-6 10" fill="none" stroke="#b5532c" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>'),
        sadPlay: vizSvg('<circle cx="24" cy="24" r="17" fill="#E8DDD0" stroke="#3c2a1e" stroke-width="2"/><circle cx="18" cy="21" r="2.2" fill="#3c2a1e"/><circle cx="30" cy="21" r="2.2" fill="#3c2a1e"/><path d="M17 33c3-3.5 11-3.5 14 0" fill="none" stroke="#3c2a1e" stroke-width="2.6" stroke-linecap="round"/>'),
        houseAddr: vizSvg('<polygon points="24,8 7,22 41,22" fill="#d97b3e" stroke="#3c2a1e" stroke-width="2" stroke-linejoin="round"/><rect x="12" y="22" width="24" height="18" fill="#FFFDF9" stroke="#3c2a1e" stroke-width="2"/><rect x="20" y="28" width="8" height="12" fill="#C88A55" stroke="#3c2a1e" stroke-width="1.6"/>'),
        pokeFinger: vizSvg('<path d="M9 22h24a3 3 0 0 1 0 6H21l-1 7c0 2-2 3-5 3H9z" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="2" stroke-linejoin="round"/><path d="M39 18l3-3M40 25h4M39 32l3 3" stroke="#b5532c" stroke-width="2.2" stroke-linecap="round"/>'),
        askTalk: vizSvg('<circle cx="15" cy="18" r="5" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.8"/><path d="M8 38c0-5 3-9 7-9s7 4 7 9z" fill="#d97b3e" stroke="#3c2a1e" stroke-width="1.8"/><circle cx="33" cy="18" r="5" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.8"/><path d="M26 38c0-5 3-9 7-9s7 4 7 9z" fill="#8a5a2b" stroke="#3c2a1e" stroke-width="1.8"/><rect x="17" y="7" width="14" height="9" rx="3" fill="#fffdf9" stroke="#3c2a1e" stroke-width="1.6"/>'),
        followClose: vizSvg('<circle cx="17" cy="15" r="5" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.8"/><path d="M10 38c0-6 3-10 7-10s7 4 7 10z" fill="#6f5846" stroke="#3c2a1e" stroke-width="1.8"/><circle cx="31" cy="16" r="5" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.8"/><path d="M24 38c0-6 3-10 7-10s7 4 7 10z" fill="#b5532c" stroke="#3c2a1e" stroke-width="1.8"/>'),
        sofaLiving: vizSvg('<rect x="8" y="21" width="32" height="13" rx="4" fill="#d97b3e" stroke="#3c2a1e" stroke-width="2"/><rect x="12" y="14" width="24" height="9" rx="3" fill="#E6A972" stroke="#3c2a1e" stroke-width="1.8"/><path d="M12 34v5M36 34v5" stroke="#3c2a1e" stroke-width="2.4" stroke-linecap="round"/>'),
        publicShower: vizSvg('<circle cx="14" cy="18" r="4.5" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.6"/><path d="M8 38c0-5 2.5-8 6-8s6 3 6 8z" fill="#6f5846" stroke="#3c2a1e" stroke-width="1.6"/><circle cx="25" cy="18" r="4.5" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.6"/><path d="M19 38c0-5 2.5-8 6-8s6 3 6 8z" fill="#d97b3e" stroke="#3c2a1e" stroke-width="1.6"/><circle cx="36" cy="18" r="4.5" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.6"/><path d="M30 38c0-5 2.5-8 6-8s6 3 6 8z" fill="#8a5a2b" stroke="#3c2a1e" stroke-width="1.6"/>'),
        classroom: vizSvg('<rect x="8" y="10" width="32" height="18" rx="2" fill="#5D725B" stroke="#3c2a1e" stroke-width="2"/><rect x="11" y="32" width="12" height="8" rx="1" fill="#C88A55" stroke="#3c2a1e" stroke-width="1.6"/><rect x="25" y="32" width="12" height="8" rx="1" fill="#C88A55" stroke="#3c2a1e" stroke-width="1.6"/>'),
        tidyDesk: vizSvg('<rect x="8" y="25" width="32" height="5" rx="1.5" fill="#C88A55" stroke="#3c2a1e" stroke-width="1.8"/><path d="M12 30v10M36 30v10" stroke="#3c2a1e" stroke-width="2.2"/><rect x="13" y="10" width="22" height="15" rx="2" fill="#FFFDF9" stroke="#3c2a1e" stroke-width="1.8"/><circle cx="24" cy="16" r="3" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.2"/><path d="M19 24c0-3 2-5 5-5s5 2 5 5z" fill="#d97b3e"/>'),
        messyPajama: vizSvg('<rect x="9" y="10" width="30" height="28" rx="4" fill="#E8DDD0" stroke="#3c2a1e" stroke-width="2"/><path d="M14 20l6-5 6 5M24 28l9-5" stroke="#6f5846" stroke-width="2.4" stroke-linecap="round"/><rect x="13" y="28" width="9" height="6" rx="1" fill="#d97b3e" transform="rotate(-12 17 31)"/>'),
        noPhotoShield: vizSvg('<path d="M24 6l15 6v12c0 9-6.5 15.5-15 18C15.5 39.5 9 33 9 24V12z" fill="#FFFDF9" stroke="#3c2a1e" stroke-width="2"/><rect x="17" y="19" width="14" height="10" rx="2" fill="#6f5846"/><circle cx="24" cy="24" r="2.5" fill="#fff"/><path d="M15 31l18-14" stroke="#C62828" stroke-width="2.8" stroke-linecap="round"/>'),
        sendPhone: vizSvg('<rect x="15" y="7" width="18" height="34" rx="3" fill="#FFFDF9" stroke="#3c2a1e" stroke-width="2"/><rect x="18" y="12" width="12" height="19" fill="#CFE2F3" stroke="#3c2a1e" stroke-width="1.2"/><circle cx="24" cy="35" r="1.8" fill="#3c2a1e"/><path d="M35 16l6-4v8z" fill="#b5532c"/>'),
        shopAisle: vizSvg('<rect x="8" y="11" width="32" height="27" rx="2" fill="#FFFDF9" stroke="#3c2a1e" stroke-width="2"/><path d="M8 20h32M8 29h32" stroke="#6f5846" stroke-width="1.8"/><rect x="12" y="14" width="6" height="5" fill="#d97b3e"/><rect x="21" y="14" width="6" height="5" fill="#F9A825"/><rect x="30" y="23" width="6" height="5" fill="#8a5a2b"/>'),
        showerSoap: vizSvg('<path d="M14 14c0-4 4-6 10-6v4H18" fill="none" stroke="#6f5846" stroke-width="2.6" stroke-linecap="round"/><polygon points="20,12 28,12 31,17 17,17" fill="#C88A55" stroke="#3c2a1e" stroke-width="1.6"/><path d="M20 22v5M24 21v7M28 22v5M19 32v4M25 31v5M29 32v4" stroke="#42A5F5" stroke-width="2.4" stroke-linecap="round"/>'),
        dirtyShirt: vizSvg('<path d="M15 11l5-3h8l5 3 6 7-5 4-3-3v20H17V19l-3 3-5-4z" fill="#D7C3AE" stroke="#3c2a1e" stroke-width="2" stroke-linejoin="round"/><circle cx="22" cy="24" r="2.8" fill="#795548"/><circle cx="28" cy="30" r="2.2" fill="#795548"/>'),
        washFace: vizSvg('<circle cx="24" cy="22" r="13" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="2"/><circle cx="19" cy="20" r="1.8" fill="#3c2a1e"/><circle cx="29" cy="20" r="1.8" fill="#3c2a1e"/><path d="M19 27c2.5 2.5 7.5 2.5 10 0" fill="none" stroke="#3c2a1e" stroke-width="2"/><circle cx="14" cy="29" r="4" fill="#E3F2FD" stroke="#42A5F5" stroke-width="1.4"/><circle cx="34" cy="29" r="4" fill="#E3F2FD" stroke="#42A5F5" stroke-width="1.4"/>'),
        pinchPimple: vizSvg('<circle cx="24" cy="23" r="13" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="2"/><circle cx="24" cy="23" r="2.8" fill="#C62828"/><path d="M10 34l9-7M38 34l-9-7" stroke="#3c2a1e" stroke-width="2.6" stroke-linecap="round"/>'),
        coldWater: vizSvg('<path d="M10 14h20v6H10z" fill="#B0BEC5" stroke="#3c2a1e" stroke-width="1.8"/><path d="M27 20v3" stroke="#3c2a1e" stroke-width="3"/><path d="M27 26c-4 5-5 8-5 10.5a5 5 0 0 0 10 0c0-2.5-1-5.5-5-10.5z" fill="#42A5F5" stroke="#1E88E5" stroke-width="1.6"/>'),
        dirtySkip: vizSvg('<circle cx="24" cy="24" r="17" fill="#EFE4D6" stroke="#6f5846" stroke-width="2"/><path d="M14 24h20" stroke="#6f5846" stroke-width="3" stroke-linecap="round"/>'),
        padCare: vizSvg('<rect x="17" y="8" width="14" height="32" rx="7" fill="#FFFDF9" stroke="#AD1457" stroke-width="2"/><path d="M15 19h18M15 29h18" stroke="#F48FB1" stroke-width="2" stroke-linecap="round"/><rect x="20" y="13" width="8" height="22" rx="4" fill="#FCE4EC"/>'),
        padInUndies: vizSvg('<path d="M9 14h30v7l-9 18H18L9 21z" fill="#FCE4EC" stroke="#3c2a1e" stroke-width="2" stroke-linejoin="round"/><rect x="20" y="17" width="8" height="19" rx="4" fill="#FFFDF9" stroke="#AD1457" stroke-width="1.8"/>'),
        padOutside: vizSvg('<path d="M13 10h22v29h-8l-3-13-3 13h-8z" fill="#90A4AE" stroke="#3c2a1e" stroke-width="2" stroke-linejoin="round"/><rect x="19" y="15" width="10" height="17" rx="4" fill="#FFFDF9" stroke="#C62828" stroke-width="1.8" transform="rotate(14 24 23)"/>'),
        washHandsSoap: vizSvg('<circle cx="19" cy="25" r="7" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.8"/><circle cx="29" cy="25" r="7" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.8"/><circle cx="17" cy="14" r="3.5" fill="#E3F2FD" stroke="#42A5F5" stroke-width="1.5"/><circle cx="25" cy="11" r="4.5" fill="#E3F2FD" stroke="#42A5F5" stroke-width="1.5"/><circle cx="32" cy="15" r="3" fill="#E3F2FD" stroke="#42A5F5" stroke-width="1.5"/>'),
        cleanUndies: vizSvg('<path d="M9 14h30v7l-9 17H18L9 21z" fill="#FFFDF9" stroke="#3c2a1e" stroke-width="2" stroke-linejoin="round"/><path d="M9 17h30" stroke="#42A5F5" stroke-width="2.5"/><path d="M36 10l2 3 3-1-2 3 2 2-3 0-1 3-2-2-3 0 2-3-2-2 3 1z" fill="#F9A825"/>'),
        calmTellWet: vizSvg('<rect x="8" y="25" width="22" height="12" rx="2" fill="#FFFDF9" stroke="#3c2a1e" stroke-width="1.8"/><circle cx="34" cy="16" r="5.5" fill="#F4C7A1" stroke="#3c2a1e" stroke-width="1.8"/><path d="M27 38c0-5 3-8 7-8s7 3 7 8z" fill="#d97b3e" stroke="#3c2a1e" stroke-width="1.8"/><rect x="9" y="10" width="14" height="9" rx="3" fill="#fffdf9" stroke="#3c2a1e" stroke-width="1.6"/>'),
        oldPadWeek: vizSvg('<rect x="17" y="10" width="14" height="28" rx="6" fill="#D7C3AE" stroke="#6f5846" stroke-width="2"/><path d="M12 14l24 20M36 14L12 34" stroke="#6f5846" stroke-width="2.4" stroke-linecap="round"/>')
    };

    var KEY_VIZ = {
        pickSayNoMove: 'walkNo', pickHug: 'hugAction', pickFreeze: 'quietMouth',
        pickStop: 'stopHand', pickKeep: 'hugAction', pickHit: 'hitFist',
        pickTellAdult: 'tellAdult', pickPushBack: 'hitFist', pickNothing: 'quietMouth',
        pickCloseTell: 'closedDoor', pickKeepChanging: 'openDoor',
        pickNoSecret: 'noSecret', pickKeepSecret: 'keepSecret', pickStepAway: 'walkNo',
        calmBreathTell: 'breathe', calmGrab: 'grabHand', calmHit: 'hitFist',
        calmBreathAsk: 'tellAdult', calmYell: 'yellShout', calmRun: 'runAway',
        calmBreathOk: 'calmSpeak', calmGrabSnack: 'grabHand',
        calmBreathApologise: 'calmSpeak', calmBreakBack: 'hitFist',
        calmBreathLine: 'calmSpeak', calmPushLine: 'grabHand',
        calmBreathTurn: 'waitTurn', calmSnatch: 'grabHand',
        calmBreathSafe: 'breathe', calmThrowToy: 'hitFist',
        calmBreathQuiet: 'quietSpot', calmScreamShop: 'yellShout',
        calmBreathBreak: 'breathe', calmHideAllDay: 'hitFist',
        bndNoThanks: 'walkNo', bndTake: 'candy', bndGo: 'followClose',
        bndStopTell: 'stopHand', bndFight: 'pullArm', bndQuiet: 'quietMouth',
        bndNoKind: 'calmSpeak', bndHit: 'hitFist', bndForce: 'sadPlay',
        bndNoHand: 'stopHand', bndHoldForce: 'grabHand',
        bndNoShareInfo: 'noPhotoShield', bndTellAddr: 'houseAddr',
        bndAcceptNo: 'calmSpeak', bndForcePlay: 'grabHand',
        bndStopNow: 'stopOctagon', bndTouchMore: 'pokeFinger',
        bndTooTight: 'askTalk', bndSayNothing: 'quietMouth',
        bndAskBack: 'tellAdult', bndTakeBackHit: 'hitFist',
        privCloseDoor: 'closedDoor', privOpenDoor: 'openDoor', privLiving: 'sofaLiving',
        privShowerAlone: 'showerSoap', privShowerPublic: 'publicShower',
        privBedroom: 'closedDoor', privClassroom: 'classroom',
        privAskPrivate: 'askTalk', privDinnerTable: 'yellShout',
        privTidyDesk: 'tidyDesk', privMessyRoom: 'messyPajama',
        privNoPhoto: 'noPhotoShield', privSendOne: 'sendPhone',
        privFittingRoom: 'closedDoor', privShopAisle: 'shopAisle',
        privLockStall: 'closedDoor', privWaitOutside: 'openDoor',
        careShowerSoap: 'showerSoap', careStaySweaty: 'dirtyShirt', careHidePad: 'keepSecret',
        careWashFace: 'washFace', careSqueezePimple: 'pinchPimple', careHotWater: 'dirtySkip',
        careTalkCalm: 'breathe', careShoutBreak: 'hitFist',
        careUsePad: 'padCare', careSkipPad: 'dirtySkip',
        carePadCenter: 'padInUndies', carePadOutside: 'padOutside',
        carePadWash: 'washHandsSoap', carePadNever: 'oldPadWeek',
        careSameUndies: 'dirtyShirt', careWetCalm: 'calmTellWet',
        careWetHide: 'keepSecret', careWetIgnore: 'dirtyShirt',
        careColdWater: 'coldWater', careCleanUndies: 'cleanUndies',
        conAskFirst: 'askTalk', conGrabHand: 'grabHand', conPushIn: 'grabHand',
        conRespectStop: 'stopHand', conPullHand: 'pullArm', conPokeBack: 'pokeFinger',
        conAskJoin: 'askTalk', conGiveSpace: 'stopOctagon',
        conNoPolite: 'calmSpeak', conForceHug: 'hugAction',
        conStopAdult: 'tellAdult', conPullBack: 'pullArm',
        conAskBorrow: 'askTalk', conSnatchPencil: 'grabHand',
        conStepBack: 'quietSpot', conFollowCloser: 'followClose',
        conAskAlways: 'askTalk', conHugSurprise: 'runAway',
        meterToolAsk: 'calmSpeak', meterToolBreathe: 'breathe',
        meterToolAdult: 'tellAdult', meterToolSenses: 'senses5',
        meterToolYell: 'yellShout', meterToolHide: 'quietMouth'
    };

    function choiceVizHtml(item) {
        if (item && item.thumb) {
            return '<span class="opt-viz" aria-hidden="true"><img src="' + imgSrc(item.thumb) + '" alt=""></span>';
        }
        var vk = item && (item.viz || KEY_VIZ[item.key]);
        if (vk && VIZ[vk]) {
            return '<span class="opt-viz" aria-hidden="true">' + VIZ[vk] + '</span>';
        }
        return '<span class="opt-viz" aria-hidden="true">' + VIZ.calmSpeak + '</span>';
    }

    // ---- Match: bidirectional tap (picture <-> label) ----
    msiGamesAddStrings({
        en: {
            matchPrompt: 'Who can I tell? Tap a picture and who it is.',
            matchMom: 'Mom or Dad', matchTeacher: 'Teacher', matchPolice: 'Police', matchDoctor: 'Doctor (with Mom or Dad)', matchFamily: 'Trusted Family',
            game23Title: 'Who can I tell?',
            game31aTitle: 'Emotion Matching', matchEmotionPrompt: 'Match each facial expression with its feeling name.', feelTired: 'Tired',
            game41bTitle: 'Body Change & What Helps', match41bPrompt: 'Match each body change with what helps you stay healthy.',
            matchColPics: '1 · Picture', matchColMatch: '2 · What matches?',
            matchCol41bPics: '1 · Body change', matchCol41bHelps: '2 · What helps you stay healthy',
            m4Sweat: 'Take a shower', m4Acne: 'Wash face gently', m4Sleep: 'Rest in clean pajamas',
            m4Eat: 'Wash hands before eating', m4Toilet: 'Wash hands with soap'
        },
        my: {
            matchPrompt: 'Siapa yang boleh saya beritahu? Sentuh gambar dan siapa orang itu.',
            matchMom: 'Emak atau Ayah', matchTeacher: 'Guru', matchPolice: 'Polis', matchDoctor: 'Doktor (bersama Emak atau Ayah)', matchFamily: 'Keluarga yang Dipercayai',
            game23Title: 'Siapa boleh saya beritahu?',
            game31aTitle: 'Padanan Emosi', matchEmotionPrompt: 'Padankan setiap ekspresi wajah dengan nama perasaannya.', feelTired: 'Penat',
            game41bTitle: 'Perubahan Badan & Cara Menjaga', match41bPrompt: 'Padankan perubahan badan dengan cara menjaga kesihatan.',
            matchColPics: '1 · Gambar', matchColMatch: '2 · Padanan',
            matchCol41bPics: '1 · Perubahan badan', matchCol41bHelps: '2 · Cara menjaga kesihatan',
            m4Sweat: 'Mandi dengan bersih', m4Acne: 'Cuci muka dengan lembut', m4Sleep: 'Pakai baju tidur dan rehat',
            m4Eat: 'Cuci tangan sebelum makan', m4Toilet: 'Cuci tangan dengan sabun'
        },
        zh: {
            matchPrompt: '我可以告诉谁？点图片和对应的身份。',
            matchMom: '爸爸或妈妈', matchTeacher: '老师', matchPolice: '警察', matchDoctor: '医生（有爸爸妈妈在场）', matchFamily: '可信任的家人',
            game23Title: '我可以告诉谁？',
            game31aTitle: '情绪配对', matchEmotionPrompt: '把每张表情图片和对应的情绪名字配对起来。', feelTired: '累了',
            game41bTitle: '身体变化与好习惯', match41bPrompt: '把身体变化和对应的照顾方法配对起来。',
            matchColPics: '1 · 图片', matchColMatch: '2 · 对应哪一项？',
            matchCol41bPics: '1 · 身体变化', matchCol41bHelps: '2 · 健康的照顾方法',
            m4Sweat: '洗个澡', m4Acne: '轻轻洗脸', m4Sleep: '穿干净睡衣休息',
            m4Eat: '吃饭前先洗手', m4Toilet: '用肥皂洗手'
        }
    });

    templates.match = function(host, round, api) {
        var curPair = round.pairs.filter(function(p) { return p.id === round.cur; })[0] ||
            round.pairs.filter(function(p) { return !api.isDone(p.id); })[0] ||
            round.pairs[round.pairs.length - 1];
        round.cur = curPair.id;
        var idx = round.pairs.indexOf(curPair);
        var done = api.isDone(curPair.id);
        var labels = {};
        var fb = window.msiGameFeedback;
        var curAnsKey = matchAnswerKey(curPair.labelKey);
        var capText = fb ? fb.cardCaption(round.gid, curPair.id, { answer: curAnsKey }) : '';

        var wrap = document.createElement('div');
        wrap.className = 'g-matchhost g-match-single';
        var colLeft = document.createElement('div'); colLeft.className = 'g-match-col';
        var colRight = document.createElement('div'); colRight.className = 'g-match-col';
        var headLeft = document.createElement('div'); headLeft.className = 'g-match-colhead';
        headLeft.textContent = t(round.colPicsKey || 'matchColPics');
        var headRight = document.createElement('div'); headRight.className = 'g-match-colhead';
        headRight.textContent = t(round.colMatchKey || 'matchColMatch');

        var picEl = document.createElement('div');
        picEl.className = 'match-pic is-single' + (done ? ' done' : '');
        picEl.dataset.id = curPair.id;
        picEl.setAttribute('aria-label', capText || (t('gamesPicture') + ' ' + (idx + 1)));
        picEl.innerHTML = '<img src="' + imgSrc(curPair.id) + '" alt="' + String(capText || (t('gamesPicture') + ' ' + (idx + 1))).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;') + '">';

        var capEl = null;
        if (capText) {
            capEl = document.createElement('div');
            capEl.className = 'match-cap';
            capEl.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:8px;margin-top:8px;padding:6px 10px;background:white;border:1px solid var(--nu-line);border-radius:12px;';
            var capSpan = document.createElement('span');
            capSpan.textContent = capText;
            capSpan.style.cssText = 'font-size:15px;font-weight:700;color:var(--nu-ink);line-height:1.35;text-align:center;';
            capEl.appendChild(capSpan);
            capEl.appendChild(speakBtn(capText));
        }

        var labEl = document.createElement('div');
        labEl.style.cssText = 'display:flex;flex-direction:column;gap:10px;';

        var next = document.createElement('button');
        next.type = 'button'; next.id = 'matchNext'; next.textContent = t('pickNext') + ' ›';
        next.style.cssText = 'display:none;min-height:48px;margin:14px auto 0;padding:12px 28px;border:none;border-radius:14px;background:var(--nu-green);color:white;font-size:16px;font-weight:700;cursor:pointer;';
        function wireMatchNext() {
            var hasMore = round.pairs.some(function(x) { return !api.isDone(x.id); });
            if (hasMore) {
                next.textContent = t('pickNext') + ' ›';
                next.onclick = function() {
                    armTransitionLock();
                    updateDots(); setHint('', ''); round.cur = null; window.scrollTo(0, 0);
                    host.innerHTML = ''; templates.match(host, round, api);
                    var nextCap = play ? itemCaptionText(play) : '';
                    if (nextCap) gameSpeak(nextCap);
                    var ml = host.querySelector('.match-label:not([disabled])'); if (ml) ml.focus();
                };
            } else {
                next.textContent = t('pickFinish') + ' ›';
                next.onclick = function() {
                    armTransitionLock();
                    next.style.display = 'none';
                    api.finish();
                };
            }
        }
        wireMatchNext();

        round.labelOrder.forEach(function(id) {
            var p = round.pairs.filter(function(x) { return x.id === id; })[0];
            var row = document.createElement('div');
            var isRightDone = done && id === curPair.id;
            row.style.cssText = 'display:flex;gap:8px;align-items:center;';
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'match-label' + (isRightDone ? ' done' : '') + (isSymbolMode() ? ' is-symbol-card' : '');
            b.dataset.id = id;
            b.setAttribute('aria-label', t(p.labelKey));
            if (done) { b.disabled = true; b.setAttribute('aria-disabled', 'true'); }
            b.style.cssText = 'flex:1;display:flex;align-items:center;gap:12px;min-height:72px;padding:8px 14px;border-radius:14px;background:white;font-size:16px;font-weight:700;color:var(--nu-ink);cursor:pointer;text-align:left;';
            b.innerHTML = choiceVizHtml(p) + '<span class="opt-txt"></span>';
            b.querySelector('.opt-txt').textContent = (isRightDone ? '✓ ' : '') + choiceText(p.labelKey);
            wireInteractive(b, function() {
                if (api.isDone(curPair.id) || b.dataset.out) return;
                var step = api.answer(curPair.id, id === curPair.id, {
                    tapped: id,
                    ctx: { answer: curAnsKey, tappedKey: matchAnswerKey(p.labelKey) }
                });
                if (step === 'hint') {
                    b.dataset.out = '1';
                    b.style.opacity = '.55';
                    b.classList.add('g-wrong');
                    return;
                }
                if (!step) return;
                Object.keys(labels).forEach(function(k) {
                    labels[k].classList.remove('g-example-pulse');
                    labels[k].disabled = true;
                    labels[k].setAttribute('aria-disabled', 'true');
                });
                picEl.classList.remove('g-example-pulse');
                picEl.classList.add('done');
                var rb = labels[curPair.id];
                rb.classList.remove('g-wrong');
                rb.style.opacity = '';
                rb.classList.add('done');
                var txtEl = rb.querySelector('.opt-txt');
                if (txtEl && txtEl.textContent.indexOf('✓') < 0) txtEl.textContent = '✓ ' + txtEl.textContent;
                if (step === 'reveal') rb.classList.add('g-pulse', 'revealed');
                wireMatchNext();
                next.style.display = 'block';
                next.scrollIntoView({ block: 'nearest', behavior: 'auto' });
                next.focus();
            });
            labels[id] = b; row.appendChild(b); row.appendChild(speakBtn(t(p.labelKey))); labEl.appendChild(row);
        });

        colLeft.appendChild(headLeft); colLeft.appendChild(picEl);
        if (capEl) colLeft.appendChild(capEl);
        colRight.appendChild(headRight); colRight.appendChild(labEl); colRight.appendChild(next);
        wrap.appendChild(colLeft); wrap.appendChild(colRight);
        host.appendChild(wrap);
        if (!done) schedulePrompt(curPair.id, function() { return labels[curPair.id]; });
        if (done && !api.isFinished()) { wireMatchNext(); next.style.display = 'block'; }
    };

    register({
        id: '2-3-match', module: 2, type: 'match', titleKey: 'game23Title', icon: '🧑‍🤝‍🧑',
        build: function(tier) {
            var lv = tier === 0 ? 0 : (tier || 1);
            var pairs = lv === 0 ? [
                { id: '2.4 tell mom.jpg', labelKey: 'matchMom', viz: 'roleMomDad' },
                { id: '2.4 tell police.jpg', labelKey: 'matchPolice', viz: 'rolePolice' }
            ] : [
                { id: '2.4 tell mom.jpg', labelKey: 'matchMom', viz: 'roleMomDad' },
                { id: '2.2 teacher.jpg', labelKey: 'matchTeacher', viz: 'roleTeacher' },
                { id: '2.4 tell police.jpg', labelKey: 'matchPolice', viz: 'rolePolice' },
                { id: '2.2 doctor.jpg', labelKey: 'matchDoctor', viz: 'roleDoctor' }
            ];
            if (lv >= 3) pairs.push({ id: '5.1 family.jpg', labelKey: 'matchFamily', viz: 'roleFamily' });
            pairs.sort(function(a, b) { return (hasCustomPhoto(a.id) ? 0 : 1) - (hasCustomPhoto(b.id) ? 0 : 1); });
            var ids = pairs.map(function(p) { return p.id; });
            return { promptKey: 'matchPrompt', items: ids, pairs: shuffle(pairs.slice()), labelOrder: shuffle(ids.slice()) };
        }
    });

    register({
        id: '3-1a-match', module: 3, type: 'match', titleKey: 'game31aTitle', icon: '😊',
        build: function(tier) {
            var lv = tier === 0 ? 0 : (tier || 1);
            var LABELS = { happy: 'feelHappy', sad: 'feelSad', angry: 'feelAngry', scared: 'feelScared', tired: 'feelTired' };
            var VIZ_MAP = { happy: 'faceHappy', sad: 'faceSad', angry: 'faceAngry', scared: 'faceScared', tired: 'faceTired' };
            var pairs;
            if (lv === 0) {
                pairs = [
                    { id: '3.1 happy 1.jpg', labelKey: 'feelHappy', viz: 'faceHappy' },
                    { id: '3.1 sad 1.jpg', labelKey: 'feelSad', viz: 'faceSad' }
                ];
            } else if (lv >= 3) {
                var varied = draw('3-1a-match-3', {
                    happy: ['3.1 happy 2.jpg', '3.1 happy 6.jpg'],
                    sad: ['3.1 sad 2.jpg', '3.1 sad 3.jpg'],
                    angry: ['3.1 angry 3.jpg', '3.1 angry 7.jpg'],
                    scared: ['3.1 scared 6.jpg', '3.1 scared 2.jpg'],
                    tired: ['3.2 tired.jpg']
                }, 1);
                pairs = varied.map(function(c) { return { id: c.image, labelKey: LABELS[c.answer], viz: VIZ_MAP[c.answer] }; });
            } else if (lv === 2) {
                var mid = draw('3-1a-match-2', {
                    happy: ['3.1 happy 1.jpg', '3.1 happy 4.jpg', '3.1 happy 5.jpg'],
                    sad: ['3.1 sad 1.jpg', '3.1 sad 6.jpg', '3.1 sad 7.jpg'],
                    angry: ['3.1 angry 1.jpg', '3.1 angry 6.jpg', '3.1 angry 7.jpg'],
                    scared: ['3.1 scared 1.jpg', '3.1 scared 3.jpg', '3.1 scared 4.jpg']
                }, 1);
                pairs = mid.map(function(c) { return { id: c.image, labelKey: LABELS[c.answer], viz: VIZ_MAP[c.answer] }; });
            } else {
                pairs = [
                    { id: '3.1 happy 1.jpg', labelKey: 'feelHappy', viz: 'faceHappy' },
                    { id: '3.1 sad 1.jpg', labelKey: 'feelSad', viz: 'faceSad' },
                    { id: '3.1 angry 1.jpg', labelKey: 'feelAngry', viz: 'faceAngry' }
                ];
            }
            var ids = pairs.map(function(p) { return p.id; });
            return { promptKey: 'matchEmotionPrompt', items: ids, pairs: shuffle(pairs.slice()), labelOrder: shuffle(ids.slice()) };
        }
    });

    register({
        id: '4-1b-care', module: 4, type: 'match', titleKey: 'game41bTitle', icon: '🧼',
        build: function(tier) {
            var lv = tier === 0 ? 0 : (tier || 1);
            var pairs = lv === 0 ? [
                { id: '4.1 sweat.jpg', labelKey: 'm4Sweat', thumb: '4.2 shower.jpg' },
                { id: '4.1 sleep.jpg', labelKey: 'm4Sleep', thumb: '4.2 pajamas.jpg' }
            ] : [
                { id: '4.1 sweat.jpg', labelKey: 'm4Sweat', thumb: '4.2 shower.jpg' },
                { id: '4.1 acne.jpg', labelKey: 'm4Acne', thumb: '4.2 wash face.jpg' },
                { id: '4.1 sleep.jpg', labelKey: 'm4Sleep', thumb: '4.2 pajamas.jpg' }
            ];
            if (lv >= 2) pairs.push({ id: '4.1 eat.jpg', labelKey: 'm4Eat', thumb: '4.2 wash hand.jpg' });
            if (lv >= 3) pairs.push({ id: '4.2 toilet.jpg', labelKey: 'm4Toilet', thumb: '4.2 h3.jpg' });
            var ids = pairs.map(function(p) { return p.id; });
            return { promptKey: 'match41bPrompt', colPicsKey: 'matchCol41bPics', colMatchKey: 'matchCol41bHelps', items: ids, pairs: shuffle(pairs.slice()), labelOrder: shuffle(ids.slice()) };
        }
    });

    register({
        id: '2-2-order', module: 2, type: 'order', titleKey: 'game22Title', icon: '🛑',
        build: function(tier) {
            var lv = tier === 0 ? 0 : (tier || 1);
            var steps = lv >= 3
                ? ['2.4 say no.jpg', '2.4 run.jpg', '2.4 tell mom.jpg', '2.4 tell police.jpg']
                : lv === 2
                    ? ['2.4 say no.jpg', '2.4 run.jpg', '2.2 teacher.jpg']
                    : ['2.4 say no.jpg', '2.4 run.jpg', '2.4 tell mom.jpg'];
            var labels = {
                '2.4 say no.jpg': 'orderSay', '2.4 run.jpg': 'orderRun',
                '2.4 tell mom.jpg': 'orderTell', '2.2 teacher.jpg': 'orderTellTeacher', '2.4 tell police.jpg': 'orderPolice'
            };
            var anchor = lv === 0 ? steps[0] : null;
            var activeSteps = anchor ? steps.slice(1) : steps.slice();
            var tray;
            do { tray = shuffle(activeSteps.slice()); } while (activeSteps.length > 1 && tray.join() === activeSteps.join());
            return { promptKey: 'orderPrompt', items: activeSteps, steps: steps, anchor: anchor, tray: tray, labels: labels };
        }
    });

    register({
        id: '1-2-order', module: 1, type: 'order', titleKey: 'game12OrderTitle', icon: '🚪',
        build: function(tier) {
            var lv = tier === 0 ? 0 : (tier || 1);
            var steps = lv >= 3
                ? ['1.2 dress door.jpg', '4.2 get dressed.jpg', '1.2 tidy.jpg', '1.2 dress classroom.jpg']
                : lv === 2
                    ? ['1.2 dress bathroom.jpg', '1.2 dress door.jpg', '4.2 get dressed.jpg']
                    : ['1.2 dress bedroom.jpg', '1.2 dress door.jpg', '4.2 get dressed.jpg'];
            // One cartoon child across every step (see docs/art/character-ref-*.png)
            var labels = {
                '1.2 dress bedroom.jpg': 'o12Room', '1.2 dress bathroom.jpg': 'o12Bath',
                '1.2 dress door.jpg': 'o12Door',
                '4.2 get dressed.jpg': 'o12Dress', '1.2 tidy.jpg': 'o12Tidy', '1.2 dress classroom.jpg': 'o12Class'
            };
            var anchor = lv === 0 ? steps[0] : null;
            var activeSteps = anchor ? steps.slice(1) : steps.slice();
            var tray;
            do { tray = shuffle(activeSteps.slice()); } while (activeSteps.length > 1 && tray.join() === activeSteps.join());
            return { promptKey: 'order12Prompt', items: activeSteps, steps: steps, anchor: anchor, tray: tray, labels: labels };
        }
    });

    register({
        id: '3-5-calm', module: 3, type: 'order', titleKey: 'game35CalmTitle', icon: '🌬️',
        build: function(tier) {
            var lv = tier === 0 ? 0 : (tier || 1);
            var steps = lv >= 3
                ? ['3.2 heart beat.jpg', '3.2 relaxed.jpg', '3.3 ask.jpg', '3.2 light.jpg']
                : lv === 2
                    ? ['3.3 broken.jpg', '3.2 relaxed.jpg', '3.3 ask.jpg']
                    : ['3.2 hot.jpg', '3.2 relaxed.jpg', '3.2 yeah.jpg'];
            var labels = {
                '3.2 hot.jpg': 'o35Upset', '3.3 broken.jpg': 'o35Upset', '3.2 heart beat.jpg': 'o35Upset',
                '3.2 relaxed.jpg': 'o35Stop', '3.3 ask.jpg': 'o35Ask', '3.2 yeah.jpg': 'o35Happy', '3.2 light.jpg': 'o35Happy'
            };
            var anchor = lv === 0 ? steps[0] : null;
            var activeSteps = anchor ? steps.slice(1) : steps.slice();
            var tray;
            do { tray = shuffle(activeSteps.slice()); } while (activeSteps.length > 1 && tray.join() === activeSteps.join());
            return { promptKey: 'order35Prompt', items: activeSteps, steps: steps, anchor: anchor, tray: tray, labels: labels };
        }
    });

    register({
        id: '4-1a-hygiene', module: 4, type: 'order', titleKey: 'game41aTitle', icon: '🫧',
        build: function(tier) {
            var lv = tier === 0 ? 0 : (tier || 1);
            var steps = lv === 0
                ? ['4.2 h1.1.jpg', '4.2 h3.jpg', '4.2 h6.jpg']
                : lv >= 3
                    ? ['4.2 s1.jpg', '4.2 s2.jpg', '4.2 s3.jpg', '4.2 s4.jpg', '4.2 s5.jpg', '4.2 s6.jpg']
                    : lv === 2
                        ? ['4.2 b1.jpg', '4.2 b2.jpg', '4.2 b4.jpg', '4.2 b6.jpg', '4.2 b7.jpg']
                        : ['4.2 h1.1.jpg', '4.2 h2.1.jpg', '4.2 h3.jpg', '4.2 h4.jpg', '4.2 h5.jpg', '4.2 h6.jpg'];
            var labels = {
                '4.2 h1.1.jpg': 'o4h1', '4.2 h2.1.jpg': 'o4h2', '4.2 h3.jpg': 'o4h3', '4.2 h4.jpg': 'o4h4', '4.2 h5.jpg': 'o4h5', '4.2 h6.jpg': 'o4h6',
                '4.2 b1.jpg': 'o4b1', '4.2 b2.jpg': 'o4b2', '4.2 b4.jpg': 'o4b4', '4.2 b6.jpg': 'o4b6', '4.2 b7.jpg': 'o4b7',
                '4.2 s1.jpg': 'o4s1', '4.2 s2.jpg': 'o4s2', '4.2 s3.jpg': 'o4s3', '4.2 s4.jpg': 'o4s4', '4.2 s5.jpg': 'o4s5', '4.2 s6.jpg': 'o4s6'
            };
            var anchor = lv === 0 ? steps[0] : null;
            var activeSteps = anchor ? steps.slice(1) : steps.slice();
            var tray;
            do { tray = shuffle(activeSteps.slice()); } while (activeSteps.length > 1 && tray.join() === activeSteps.join());
            return { promptKey: 'order41aPrompt', items: activeSteps, steps: steps, anchor: anchor, tray: tray, labels: labels };
        }
    });

    // ---- Pick: picture + question + best choice ----
    msiGamesAddStrings({
        en: {
            facePrompt: 'What feeling is this face? Tap the answer.', game31Title: 'Name the Feeling',
            game33Title: 'Staying Calm', calmS1: 'Someone grabs my toy. What do I do?', calmS2: 'My toy is lost and I feel sad. What do I do?', calmS3: 'Mom says no to a snack. What do I do?',
            calmS4: 'My water bottle broke by accident. What do I do?', calmS5: 'Someone cuts in front of me in line. What do I do?', calmS6: 'A classmate is playing with the toy car I want. What do I do?',
            calmS7: 'I feel so angry I want to throw something. What do I do?', calmS8: 'I feel like shouting loudly inside a shop. What do I do?', calmS9: 'Everything feels too loud and I feel overwhelmed. What do I do?',
            calmBreathTell: 'Take a deep breath and tell a teacher', calmGrab: 'Grab it back', calmHit: 'Hit them',
            calmBreathAsk: 'Breathe slowly and ask for help', calmYell: 'Yell loudly', calmRun: 'Run away',
            calmBreathOk: 'Pause, take a breath, and say OK', calmGrabSnack: 'Grab the snack',
            calmBreathApologise: 'Take a deep breath and say "Please be careful"', calmBreakBack: 'Break their things too',
            calmBreathLine: 'Say calmly "Excuse me, I was here first"', calmPushLine: 'Push them out of line',
            calmBreathTurn: 'Wait and ask "Can I play next?"', calmSnatch: 'Snatch the toy away',
            calmBreathSafe: 'Put hands down, breathe slowly and tell a teacher', calmThrowToy: 'Throw the toy',
            calmBreathQuiet: 'Breathe slowly and step to a quiet spot', calmScreamShop: 'Keep screaming',
            calmBreathBreak: 'Ask a trusted adult for a calm break', calmHideAllDay: 'Hit the wall',
            game52Title: 'My Boundaries',
            bndS1: 'A stranger offers me candy. What do I do?', bndS2: 'Someone pulls my arm and I do not like it. What do I do?', bndS3: 'A friend wants to play but I do not want to. What do I say?',
            bndS4: 'A classmate wants to hold my hand, and I do not want to. What do I say?', bndS5: 'A stranger asks me for my name and where I live. What do I do?', bndS6: 'My friend says "No, I do not want to play now." What do I do?',
            bndS7: 'A friend says "Do not touch me." What do I do?', bndS8: 'A relative hugs me way too tight. What do I do?', bndS9: 'A classmate takes my eraser without asking. What do I do?',
            bndNoThanks: 'Say "No, thank you" and walk away', bndTake: 'Take the candy', bndGo: 'Go with them',
            bndStopTell: 'Say "STOP" and tell a trusted adult', bndFight: 'Pull back hard', bndQuiet: 'Stay quiet',
            bndNoKind: 'Say "No, thank you. Maybe later."', bndHit: 'Push them away', bndForce: 'Play even if I do not want to',
            bndNoHand: 'Say "No thanks, hands to myself"', bndHoldForce: 'Hold hands anyway',
            bndNoShareInfo: 'Say "No" and walk back to Mom or Dad', bndTellAddr: 'Tell them my address',
            bndAcceptNo: 'Say "Okay" and play something else', bndForcePlay: 'Make them play with me',
            bndStopNow: 'Stop touching right away and give space', bndTouchMore: 'Keep touching them',
            bndTooTight: 'Say "Too tight, please let go"', bndSayNothing: 'Stay silent',
            bndAskBack: 'Say "Please ask first" or tell the teacher', bndTakeBackHit: 'Hit them',
            pickPrompt: 'Look at the picture. Tap the best choice.', pickNext: 'Next', game24Title: 'What do I do?',
            pickS1: 'Someone I do not know wants to hug me. What do I do?', pickS2: 'A hug is too tight and I do not like it. What do I do?', pickS3: 'Someone pushed me and it hurt. What do I do?',
            pickS4: 'A stranger touches my hair at the market. What do I do?', pickS5: 'Someone pinches my cheek hard and it hurts. What do I do?', pickS6: 'An adult I barely know tells me to sit on their lap. What do I do?',
            pickS7: 'Someone peeks through the door while I am changing. What do I do?', pickS8: 'Someone says "Keep this touch a secret." What do I do?', pickS9: 'An adult keeps their hand on my shoulder too long. What do I do?',
            pickSayNoMove: 'Say NO and move away', pickHug: 'Hug them', pickFreeze: 'Stay quiet',
            pickStop: 'Say "Stop, I do not like it"', pickKeep: 'Keep hugging', pickHit: 'Hit them',
            pickTellAdult: 'Move away and tell a trusted adult', pickPushBack: 'Push back', pickNothing: 'Say nothing',
            pickCloseTell: 'Close the door and tell Mom or Dad right away', pickKeepChanging: 'Keep changing with door open',
            pickNoSecret: 'Never keep touch secrets: tell Mom, Dad or a teacher', pickKeepSecret: 'Keep it a secret',
            pickStepAway: 'Step away and say "Please stop"',
            game11PrivacyTitle: 'Privacy Rules: What Do I Do?',
            privS1: 'I need to change my clothes. What do I do?', privS2: 'I want to take a shower. Where is safe?', privS3: 'Where is a private place to change clothes?',
            privS4: 'I have a private body question. When should I ask Mom or Dad?', privS5: 'I have an online video class. How should I look?', privS6: 'Someone online asks for a private photo. What do I do?',
            privS7: 'I am trying on new clothes at a shop. Where do I change?', privS8: 'I use the toilet at school. What should I remember?', privS9: 'A stranger sends a message asking for my photo. What do I do?',
            privCloseDoor: 'Close the door in a private room', privOpenDoor: 'Leave the door open', privLiving: 'Change in the living room',
            privShowerAlone: 'In a bathroom with the door closed', privShowerPublic: 'Where others can see',
            privBedroom: 'In my bedroom with the door closed', privClassroom: 'In the classroom',
            privAskPrivate: 'Talk privately with Mom or Dad', privDinnerTable: 'Shout at the dinner table',
            privTidyDesk: 'Dressed neatly at a tidy desk', privMessyRoom: 'In pajamas in a messy room',
            privNoPhoto: 'Never send it and tell a trusted adult', privSendOne: 'Send just one photo',
            privFittingRoom: 'Inside a closed fitting room', privShopAisle: 'In the shop aisle',
            privLockStall: 'Close and lock the toilet stall door', privWaitOutside: 'Leave the stall door open',
            game42CareTitle: 'Growing Up: What Helps?',
            careB1: 'I wake up and notice my sheets or underwear are wet. What do I do?', careB2: 'After washing up, what water helps rinse stains?', careB3: 'What should I put on after washing?',
            careG1: 'My monthly period starts. What do I use?', careG2: 'Where do I stick the pad?', careG3: 'After putting on a pad, what else helps?',
            careN1: 'I sweated a lot after sports. What do I do?', careN2: 'I notice pimples on my face. What do I do?', careN3: 'My feelings go up and down while growing up. What helps?',
            careWetCalm: 'Stay calm, wash up, and tell Mom or Dad', careWetHide: 'Hide the sheets and worry', careWetIgnore: 'Stay in wet clothes',
            careColdWater: 'Rinse the stain with cold water', careHotWater: 'Leave it dirty',
            careCleanUndies: 'Put on clean underwear and clothes', careSameUndies: 'Wear the dirty ones again',
            careUsePad: 'Use a clean pad and tell Mom or a trusted adult', careHidePad: 'Keep quiet and tell no one', careSkipPad: 'Do nothing',
            carePadCenter: 'Stick it smoothly inside clean underwear', carePadOutside: 'Stick it on the outside of pants',
            carePadWash: 'Wash hands with soap and change pads regularly', carePadNever: 'Keep the same pad all week',
            careShowerSoap: 'Take a shower with soap and wear clean clothes', careStaySweaty: 'Never wash after sports',
            careWashFace: 'Wash face gently with mild soap and do not pick', careSqueezePimple: 'Pop and scratch the pimples',
            careTalkCalm: 'Breathe slowly and talk with a trusted adult', careShoutBreak: 'Throw things when moody',
            game53ConsentTitle: 'Ask First & Respect No',
            conS1: 'I want to hold my friend\'s hand. What should I do first?', conS2: 'My friend says "No, I do not want to hold hands." What do I do?', conS3: 'I want to join a classmate\'s game. What do I say?',
            conS4: 'A classmate says "Do not touch me." What do I do?', conS5: 'A friend wants a hug from me, but I feel tired and do not want one. What do I say?', conS6: 'Someone pulls my backpack to stop me. What do I do?',
            conS7: 'I want to borrow a friend\'s pencil. What do I do?', conS8: 'My friend looks upset and says "Leave me alone." What do I do?', conS9: 'Before hugging someone I know, what is the rule?',
            conAskFirst: 'Ask nicely: "Can I hold your hand?"', conGrabHand: 'Grab their hand without asking',
            conRespectStop: 'Say "Okay" and keep hands to myself', conPullHand: 'Pull their hand anyway',
            conAskJoin: 'Ask: "Can I play with you?"', conPushIn: 'Push into the game',
            conGiveSpace: 'Stop touching and step back to give space', conPokeBack: 'Poke them again',
            conNoPolite: 'Say "No thank you, maybe a high five or wave"', conForceHug: 'Hug even though I hate it',
            conStopAdult: 'Say "Please stop" and tell a teacher', conPullBack: 'Pull their bag harder',
            conAskBorrow: 'Ask first and wait for yes', conSnatchPencil: 'Take it off their desk',
            conStepBack: 'Give them quiet space and check with an adult if needed', conFollowCloser: 'Stand right in front of them',
            conAskAlways: 'Ask first, and only hug if both say yes', conHugSurprise: 'Run up and grab them from behind'
        },
        my: {
            facePrompt: 'Apakah perasaan pada wajah ini? Sentuh jawapan.', game31Title: 'Namakan Perasaan',
            game33Title: 'Kekal Tenang', calmS1: 'Seseorang merampas mainan saya. Apa yang saya buat?', calmS2: 'Mainan saya hilang dan saya sedih. Apa yang saya buat?', calmS3: 'Emak kata tidak untuk snek. Apa yang saya buat?',
            calmS4: 'Botol air saya pecah tanpa sengaja. Apa yang saya buat?', calmS5: 'Seseorang memotong barisan di hadapan saya. Apa yang saya buat?', calmS6: 'Rakan sekelas sedang bermain kereta mainan yang saya mahu. Apa yang saya buat?',
            calmS7: 'Saya rasa sangat marah hingga mahu membaling barang. Apa yang saya buat?', calmS8: 'Saya rasa mahu menjerit kuat di dalam kedai. Apa yang saya buat?', calmS9: 'Semua terasa terlalu bising dan saya rasa tertekan. Apa yang saya buat?',
            calmBreathTell: 'Tarik nafas dalam-dalam dan beritahu guru', calmGrab: 'Rampas balik', calmHit: 'Pukul dia',
            calmBreathAsk: 'Tarik nafas dalam-dalam dan minta tolong', calmYell: 'Menjerit kuat-kuat', calmRun: 'Lari pergi',
            calmBreathOk: 'Tarik nafas dalam-dalam dan kata OK', calmGrabSnack: 'Ambil snek itu',
            calmBreathApologise: 'Tarik nafas dan kata "Tolong lebih berhati-hati"', calmBreakBack: 'Rosakkan barang dia pula',
            calmBreathLine: 'Cakap dengan tenang "Maaf, saya di sini dahulu"', calmPushLine: 'Tolak dia keluar barisan',
            calmBreathTurn: 'Tunggu dan tanya "Boleh saya main selepas ini?"', calmSnatch: 'Rampas mainan itu',
            calmBreathSafe: 'Letak tangan ke bawah, bernafas perlahan dan beritahu guru', calmThrowToy: 'Baling mainan',
            calmBreathQuiet: 'Bernafas perlahan dan pergi ke tempat senyap', calmScreamShop: 'Terus menjerit',
            calmBreathBreak: 'Minta rehat tenang daripada orang dewasa yang dipercayai', calmHideAllDay: 'Pukul dinding',
            game52Title: 'Sempadan Saya',
            bndS1: 'Orang yang tidak dikenali menawarkan gula-gula kepada saya. Apa yang saya buat?', bndS2: 'Seseorang menarik lengan saya dan saya tidak suka. Apa yang saya buat?', bndS3: 'Kawan mahu bermain tetapi saya tidak mahu. Apa yang saya kata?',
            bndS4: 'Rakan sekelas mahu pegang tangan saya tetapi saya tidak mahu. Apa yang saya kata?', bndS5: 'Orang asing bertanya nama dan alamat rumah saya. Apa yang saya buat?', bndS6: 'Kawan kata "Tidak, saya tidak mahu bermain sekarang." Apa yang saya buat?',
            bndS7: 'Kawan kata "Jangan sentuh saya." Apa yang saya buat?', bndS8: 'Saudara memeluk saya terlalu ketat. Apa yang saya buat?', bndS9: 'Rakan ambil pemadam saya tanpa bertanya. Apa yang saya buat?',
            bndNoThanks: 'Kata "Tidak, terima kasih" dan berjalan pergi', bndTake: 'Ambil gula-gula itu', bndGo: 'Ikut dia',
            bndStopTell: 'Kata "Berhenti" dan beritahu orang dewasa yang dipercayai', bndFight: 'Tarik balik dengan kuat', bndQuiet: 'Diam sahaja',
            bndNoKind: 'Kata "Tidak, terima kasih. Mungkin lain kali."', bndHit: 'Tolak dia', bndForce: 'Bermain walaupun saya tidak mahu',
            bndNoHand: 'Kata "Tidak terima kasih, tangan pada diri sendiri"', bndHoldForce: 'Pegang tangan juga',
            bndNoShareInfo: 'Kata "Tidak" dan pergi ke Emak atau Ayah', bndTellAddr: 'Beritahu alamat saya',
            bndAcceptNo: 'Kata "Baiklah" dan main benda lain', bndForcePlay: 'Paksa dia bermain',
            bndStopNow: 'Berhenti menyentuh serta-merta dan beri ruang', bndTouchMore: 'Terus menyentuh dia',
            bndTooTight: 'Kata "Terlalu ketat, tolong lepaskan"', bndSayNothing: 'Diam sahaja',
            bndAskBack: 'Kata "Tolong tanya dahulu" atau beritahu guru', bndTakeBackHit: 'Pukul dia',
            pickPrompt: 'Lihat gambar. Sentuh pilihan yang terbaik.', pickNext: 'Seterusnya', game24Title: 'Apa yang saya buat?',
            pickS1: 'Seseorang yang saya tidak kenal mahu memeluk saya. Apa yang saya buat?', pickS2: 'Pelukan terlalu ketat dan saya tidak suka. Apa yang saya buat?', pickS3: 'Seseorang menolak saya dan ia sakit. Apa yang saya buat?',
            pickS4: 'Orang asing menyentuh rambut saya di pasar. Apa yang saya buat?', pickS5: 'Seseorang mencubit pipi saya dengan kuat dan sakit. Apa yang saya buat?', pickS6: 'Orang dewasa yang tidak dikenali suruh saya duduk di pangkuannya. Apa yang saya buat?',
            pickS7: 'Seseorang mengintai melalui pintu semasa saya menukar baju. Apa yang saya buat?', pickS8: 'Seseorang kata "Simpan rahsia sentuhan ini." Apa yang saya buat?', pickS9: 'Orang dewasa meletakkan tangan di bahu saya terlalu lama. Apa yang saya buat?',
            pickSayNoMove: 'Katakan TIDAK dan jauhkan diri', pickHug: 'Peluk dia', pickFreeze: 'Diam sahaja',
            pickStop: 'Katakan "Berhenti, saya tidak suka"', pickKeep: 'Terus berpelukan', pickHit: 'Pukul dia',
            pickTellAdult: 'Jauhkan diri dan beritahu orang dewasa yang dipercayai', pickPushBack: 'Tolak balik', pickNothing: 'Tidak berkata apa-apa',
            pickCloseTell: 'Tutup pintu dan beritahu Emak atau Ayah segera', pickKeepChanging: 'Terus tukar baju dengan pintu terbuka',
            pickNoSecret: 'Jangan simpan rahsia sentuhan: beritahu Emak, Ayah atau guru', pickKeepSecret: 'Simpan sebagai rahsia',
            pickStepAway: 'Jauhkan diri dan kata "Tolong berhenti"',
            game11PrivacyTitle: 'Peraturan Privasi: Apa Saya Buat?',
            privS1: 'Saya perlu menukar pakaian. Apa yang saya buat?', privS2: 'Saya mahu mandi. Di manakah selamat?', privS3: 'Di manakah tempat peribadi untuk menukar baju?',
            privS4: 'Saya ada soalan peribadi tentang badan. Bila patut saya tanya Emak atau Ayah?', privS5: 'Saya ada kelas video dalam talian. Bagaimanakah rupa saya patut kelihatan?', privS6: 'Seseorang dalam talian meminta gambar peribadi. Apa yang saya buat?',
            privS7: 'Saya sedang mencuba baju baharu di kedai. Di mana saya menukar baju?', privS8: 'Saya guna tandas di sekolah. Apa yang perlu saya ingat?', privS9: 'Orang asing menghantar mesej meminta gambar saya. Apa yang saya buat?',
            privCloseDoor: 'Tutup pintu di dalam bilik peribadi', privOpenDoor: 'Biarkan pintu terbuka', privLiving: 'Tukar baju di ruang tamu',
            privShowerAlone: 'Di dalam bilik air dengan pintu tertutup', privShowerPublic: 'Di tempat orang lain boleh nampak',
            privBedroom: 'Di bilik tidur saya dengan pintu tertutup', privClassroom: 'Di dalam bilik darjah',
            privAskPrivate: 'Bercakap secara peribadi dengan Emak atau Ayah', privDinnerTable: 'Menjerit di meja makan',
            privTidyDesk: 'Berpakaian kemas di meja yang kemas', privMessyRoom: 'Berbaju tidur di bilik bersepah',
            privNoPhoto: 'Jangan hantar dan beritahu orang dewasa yang dipercayai', privSendOne: 'Hantar satu gambar sahaja',
            privFittingRoom: 'Di dalam bilik cuba pakaian yang tertutup', privShopAisle: 'Di lorong kedai',
            privLockStall: 'Tutup dan kunci pintu tandas', privWaitOutside: 'Biarkan pintu tandas terbuka',
            game42CareTitle: 'Membesar: Apa yang Membantu?',
            careB1: 'Saya bangun pagi dan nampak seluar dalam atau cadar basah. Apa yang saya buat?', careB2: 'Selepas mencuci, air apakah yang membantu membilas kesan?', careB3: 'Apa yang perlu saya pakai selepas mencuci?',
            careG1: 'Haid bulanan saya bermula. Apa yang saya guna?', careG2: 'Di manakah saya lekatkan tuala wanita?', careG3: 'Selepas memakai tuala wanita, apa lagi yang membantu?',
            careN1: 'Saya berpeluh banyak selepas bersukan. Apa yang saya buat?', careN2: 'Saya nampak jerawat di muka saya. Apa yang saya buat?', careN3: 'Perasaan saya berubah-ubah semasa membesar. Apa yang membantu?',
            careWetCalm: 'Bertenang, cuci bersih, dan beritahu Emak atau Ayah', careWetHide: 'Sorok cadar dan rasa risau', careWetIgnore: 'Pakai sahaja baju basah',
            careColdWater: 'Bilas kesan dengan air sejuk', careHotWater: 'Biarkan kotor',
            careCleanUndies: 'Pakai seluar dalam dan baju yang bersih', careSameUndies: 'Pakai semula yang kotor',
            careUsePad: 'Guna tuala wanita bersih dan beritahu Emak atau orang dewasa dipercayai', careHidePad: 'Diam dan tidak beritahu sesiapa', careSkipPad: 'Tidak buat apa-apa',
            carePadCenter: 'Lekatkan dengan kemas di bahagian dalam seluar dalam bersih', carePadOutside: 'Lekat di luar seluar',
            carePadWash: 'Cuci tangan dengan sabun dan tukar tuala wanita secara berkala', carePadNever: 'Guna tuala wanita sama sepanjang minggu',
            careShowerSoap: 'Mandi dengan sabun dan pakai baju bersih', careStaySweaty: 'Jangan mandi selepas bersukan',
            careWashFace: 'Cuci muka dengan pencuci lembut dan jangan picit', careSqueezePimple: 'Picit dan garu jerawat',
            careTalkCalm: 'Bernafas perlahan dan bercakap dengan orang dewasa yang dipercayai', careShoutBreak: 'Baling barang apabila meragam',
            game53ConsentTitle: 'Tanya Dahulu & Hormati Tidak',
            conS1: 'Saya mahu pegang tangan kawan saya. Apa perlu saya buat dahulu?', conS2: 'Kawan kata "Tidak, saya tidak mahu pegang tangan." Apa saya buat?', conS3: 'Saya mahu sertai permainan rakan sekelas. Apa saya kata?',
            conS4: 'Rakan kata "Jangan sentuh saya." Apa saya buat?', conS5: 'Kawan mahu peluk saya tetapi saya penat dan tidak mahu. Apa saya kata?', conS6: 'Seseorang menarik beg galas saya. Apa saya buat?',
            conS7: 'Saya mahu pinjam pensel kawan. Apa saya buat?', conS8: 'Kawan nampak sedih dan kata "Tinggalkan saya." Apa saya buat?', conS9: 'Sebelum memeluk seseorang yang saya kenal, apakah peraturannya?',
            conAskFirst: 'Tanya dengan baik: "Boleh saya pegang tangan awak?"', conGrabHand: 'Tarik tangan tanpa bertanya',
            conRespectStop: 'Kata "Baiklah" dan jaga tangan sendiri', conPullHand: 'Tarik tangannya juga',
            conAskJoin: 'Tanya: "Boleh saya main bersama?"', conPushIn: 'Menolak masuk permainan',
            conGiveSpace: 'Berhenti menyentuh dan undur beri ruang', conPokeBack: 'Cucuk dia lagi',
            conNoPolite: 'Kata "Tidak terima kasih, kita high five atau lambai sahaja"', conForceHug: 'Peluk walaupun tidak suka',
            conStopAdult: 'Kata "Tolong berhenti" dan beritahu guru', conPullBack: 'Tarik begnya lebih kuat',
            conAskBorrow: 'Tanya dahulu dan tunggu jawapan ya', conSnatchPencil: 'Ambil terus dari mejanya',
            conStepBack: 'Beri ruang senyap dan beritahu orang dewasa jika perlu', conFollowCloser: 'Berdiri betul-betul di depannya',
            conAskAlways: 'Tanya dahulu, peluk hanya jika kedua-duanya setuju', conHugSurprise: 'Lari peluk dari belakang'
        },
        zh: {
            facePrompt: '这张脸是什么感觉？点答案。', game31Title: '说出感觉',
            game33Title: '保持平静', calmS1: '有人抢了我的玩具。我该怎么做？', calmS2: '我的玩具不见了，我很难过。我该怎么做？', calmS3: '妈妈说不能吃零食。我该怎么做？',
            calmS4: '同学不小心打翻了我的水壶。我该怎么做？', calmS5: '有人插队站到我前面。我该怎么做？', calmS6: '同学在玩我想要的小汽车。我该怎么做？',
            calmS7: '我气得想扔东西。我该怎么做？', calmS8: '我在商店里很想大声喊叫。我该怎么做？', calmS9: '周围太吵了，我觉得受不了。我该怎么做？',
            calmBreathTell: '深呼吸，告诉老师', calmGrab: '抢回来', calmHit: '打他',
            calmBreathAsk: '深呼吸，请人帮忙', calmYell: '大声喊叫', calmRun: '跑开',
            calmBreathOk: '深呼吸，说“好的”', calmGrabSnack: '抢零食',
            calmBreathApologise: '深呼吸，说“请小心一点”', calmBreakBack: '也弄坏他的东西',
            calmBreathLine: '平静地说“不好意思，我先排在这里的”', calmPushLine: '把他推开',
            calmBreathTurn: '等一等，问“下一个可以给我玩吗？”', calmSnatch: '直接抢过来',
            calmBreathSafe: '放下手，慢慢呼吸，然后告诉老师', calmThrowToy: '把玩具扔出去',
            calmBreathQuiet: '慢慢呼吸，走到安静一点的地方', calmScreamShop: '继续大喊',
            calmBreathBreak: '请信任的大人让我冷静休息一下', calmHideAllDay: '敲打墙壁',
            game52Title: '我的界线',
            bndS1: '陌生人给我糖果。我该怎么做？', bndS2: '有人拉我的手臂，我不喜欢。我该怎么做？', bndS3: '朋友想玩，但我不想玩。我该说什么？',
            bndS4: '同学想牵我的手，但我不想。我该说什么？', bndS5: '陌生人问我的名字和住在哪里。我该怎么做？', bndS6: '朋友说“不要，我现在不想玩。”我该怎么做？',
            bndS7: '朋友说“别碰我。”我该怎么做？', bndS8: '亲戚抱得太紧了。我该怎么做？', bndS9: '同学没问我就拿走了我的橡皮。我该怎么做？',
            bndNoThanks: '说“不，谢谢”，然后走开', bndTake: '拿糖果', bndGo: '跟他走',
            bndStopTell: '说“停”，告诉可信任的大人', bndFight: '用力拉回来', bndQuiet: '不出声',
            bndNoKind: '说“不，谢谢，下次吧”', bndHit: '推开他', bndForce: '不想玩也要玩',
            bndNoHand: '说“不用了，谢谢，管好自己的手”', bndHoldForce: '还是牵手',
            bndNoShareInfo: '说“不”，回到爸爸妈妈身边', bndTellAddr: '告诉他我家地址',
            bndAcceptNo: '说“好吧”，自己去玩别的', bndForcePlay: '硬拉着他一起玩',
            bndStopNow: '立刻停手，让出空间', bndTouchMore: '继续碰他',
            bndTooTight: '说“太紧了，请放开”', bndSayNothing: '什么都不说',
            bndAskBack: '说“请先问一问”或告诉老师', bndTakeBackHit: '动手打他',
            pickPrompt: '看图片。点最好的选择。', pickNext: '下一个', game24Title: '我该怎么做？',
            pickS1: '一个我不认识的人想抱我。我该怎么做？', pickS2: '拥抱太紧，我不喜欢。我该怎么做？', pickS3: '有人推了我，我很痛。我该怎么做？',
            pickS4: '在市场里，陌生人摸我的头发。我该怎么做？', pickS5: '有人用力捏我的脸颊，很痛。我该怎么做？', pickS6: '不太认识的大人让我坐到他的腿上。我该怎么做？',
            pickS7: '我换衣服时，有人从门缝偷看。我该怎么做？', pickS8: '有人说“别告诉别人我碰过你”。我该怎么做？', pickS9: '大人把手放在我肩膀上太久了。我该怎么做？',
            pickSayNoMove: '说“不”并走开', pickHug: '抱住他', pickFreeze: '不出声',
            pickStop: '说“停，我不喜欢”', pickKeep: '继续抱着', pickHit: '打他',
            pickTellAdult: '走开，告诉可信任的大人', pickPushBack: '推回去', pickNothing: '什么都不说',
            pickCloseTell: '关上门，马上告诉爸爸或妈妈', pickKeepChanging: '开着门继续换衣服',
            pickNoSecret: '绝不保守触碰的秘密：告诉爸爸妈妈或老师', pickKeepSecret: '帮他保密',
            pickStepAway: '退后一步，说“请停下来”',
            game11PrivacyTitle: '隐私规则：我该怎么做？',
            privS1: '我要换衣服了。我该怎么做？', privS2: '我要洗澡了。哪里才是安全的？', privS3: '哪里是可以换衣服的私密地方？',
            privS4: '我有关于身体的私密问题。什么时候问爸爸妈妈？', privS5: '我要上视频网课了。应该怎么做？', privS6: '网上有人要我发私密照片。我该怎么做？',
            privS7: '在商店试穿新衣服。去哪里换？', privS8: '在学校上厕所。要记住什么？', privS9: '陌生人发消息向我要照片。我该怎么做？',
            privCloseDoor: '在私密房间里关上门', privOpenDoor: '让门开着', privLiving: '在客厅里换衣服',
            privShowerAlone: '在关上门的浴室里', privShowerPublic: '在别人看得到的地方',
            privBedroom: '在关上门的卧室里', privClassroom: '在教室里',
            privAskPrivate: '私下和爸爸妈妈单独说', privDinnerTable: '在饭桌上大声喊',
            privTidyDesk: '穿戴整齐坐在整洁书桌前', privMessyRoom: '穿着睡衣在乱糟糟房间里',
            privNoPhoto: '绝对不发，并告诉信任的大人', privSendOne: '只发一张照片',
            privFittingRoom: '在关好门的试衣间里', privShopAisle: '在商店过道里',
            privLockStall: '关好并锁上厕所隔间的门', privWaitOutside: '让隔间门开着',
            game42CareTitle: '成长小帮手：怎么做更好？',
            careB1: '早上醒来发现内裤或床单湿了。我该怎么做？', careB2: '清洗污渍时，用什么水冲洗更好？', careB3: '洗干净后应该换上什么？',
            careG1: '每月的经期来了。我该用什么？', careG2: '卫生巾要贴在哪里？', careG3: '贴好卫生巾后，还要注意什么？',
            careN1: '运动后流了很多汗。我该怎么做？', careN2: '脸上长了小痘痘。我该怎么做？', careN3: '长大时心情有时起起伏伏。什么能帮到我？',
            careWetCalm: '保持冷静，清洗干净，并告诉爸爸或妈妈', careWetHide: '把床单藏起来自己担心', careWetIgnore: '一直穿着湿衣服',
            careColdWater: '用冷水冲洗污渍', careHotWater: '放着不管',
            careCleanUndies: '换上干净的内裤和衣服', careSameUndies: '继续穿脏的',
            careUsePad: '用干净的卫生巾，并告诉妈妈或信任的大人', careHidePad: '躲起来不告诉任何人', careSkipPad: '什么都不做',
            carePadCenter: '平整地贴在干净内裤中间', carePadOutside: '贴在裤子外面',
            carePadWash: '用肥皂洗手，并定时更换新的卫生巾', carePadNever: '一整周用同一片',
            careShowerSoap: '用沐浴露洗澡并换干净衣服', careStaySweaty: '运动完一直不洗澡',
            careWashFace: '用温和洁面轻轻洗脸，不要用手挤', careSqueezePimple: '用手去挤破痘痘',
            careTalkCalm: '慢慢呼吸，并和信任的大人聊一聊', careShoutBreak: '心情不好就摔东西',
            game53ConsentTitle: '先问一问，尊重“不”',
            conS1: '我想牵朋友的手。应该先做什么？', conS2: '朋友说“不要，我不想牵手。”我该怎么做？', conS3: '我想加入同学的游戏。我该怎么说？',
            conS4: '同学说“别碰我。”我该怎么做？', conS5: '朋友想抱我，但我累了不想抱。我该怎么说？', conS6: '有人一直拉扯我的书包。我该怎么做？',
            conS7: '我想借朋友的铅笔。我该怎么做？', conS8: '朋友看起来很难过，说“让我静一静”。我该怎么做？', conS9: '抱熟悉的人之前，规则是什么？',
            conAskFirst: '礼貌地问：“我可以牵你的手吗？”', conGrabHand: '不问就直接抓手',
            conRespectStop: '说“好的”，管好自己的手', conPullHand: '硬拉着他的手',
            conAskJoin: '问：“我可以和你们一起玩吗？”', conPushIn: '硬挤进游戏里',
            conGiveSpace: '立刻停手，退后让出空间', conPokeBack: '再戳他一下',
            conNoPolite: '说“不用了谢谢，我们可以击掌或挥手”', conForceHug: '不情愿也要抱',
            conStopAdult: '说“请停下来”，并告诉老师', conPullBack: '更用力拉他的书包',
            conAskBorrow: '先问一问，等对方说可以再拿', conSnatchPencil: '直接从桌上拿走',
            conStepBack: '给他安静的空间，必要时告诉大人', conFollowCloser: '一直站在他正面前',
            conAskAlways: '先问一问，双方都同意才拥抱', conHugSurprise: '从背后冲过去抱住'
        }
    });

    // ---- Which touch: 5 touches ----
    msiGamesAddStrings({
        en: { linkPrompt: 'Which touch is OK with this person? Tap the answer.', game53Title: 'Which Touch?', touchHug: 'Hug', touchHigh5: 'High five', touchWave: 'Wave', touchHand: 'Handshake', touchNone: 'No touch', r53: 'Family: hug. Friends: high five. Classmates: wave. Helpers: handshake. Strangers: no touch.' },
        my: { linkPrompt: 'Sentuhan mana yang OK dengan orang ini? Sentuh jawapan.', game53Title: 'Sentuhan Yang Mana?', touchHug: 'Peluk', touchHigh5: 'High five', touchWave: 'Lambai', touchHand: 'Jabat tangan', touchNone: 'Jangan sentuh', r53: 'Keluarga: peluk. Kawan: high five. Kawan sekelas: lambai. Pembantu: jabat tangan. Orang asing: jangan sentuh.' },
        zh: { linkPrompt: '这个人可以用哪种触碰？点答案。', game53Title: '哪种触碰？', touchHug: '拥抱', touchHigh5: '击掌', touchWave: '挥手', touchHand: '握手', touchNone: '不触碰', r53: '家人：拥抱。朋友：击掌。同学：挥手。帮助者：握手。陌生人：不触碰。' }
    });
    BUCKET.touchHug = ['🤗', '#AD1457', 'touchHug']; BUCKET.touchHigh5 = ['✋', '#00695C', 'touchHigh5']; BUCKET.touchWave = ['👋', '#BF360C', 'touchWave']; BUCKET.touchHand = ['🤝', '#4527A0', 'touchHand']; BUCKET.touchNone = ['🚫', '#424242', 'touchNone'];

    register({
        id: '5-1-touch', module: 5, type: 'sort', titleKey: 'game53Title', icon: '🤝',
        build: function(tier) {
            var lv = tier === 0 ? 0 : (tier || 1);
            if (lv === 0) {
                var c0 = [
                    { image: '5.1 family.jpg', captionKey: 'relationshipTitle1', answer: 'touchHug' },
                    { image: '5.1 deliveryman.jpg', captionKey: 'relationshipTitle5', answer: 'touchNone' }
                ];
                return { promptKey: 'linkPrompt', items: c0.map(function(c) { return c.image; }), cards: shuffle(c0), buckets: ['touchHug', 'touchNone'] };
            }
            var cards = lv >= 3 ? [
                ['2.1 hug.jpg', null, 'touchHug'],
                ['2.2 highfive.jpg', null, 'touchHigh5'],
                ['5.1 classmate.jpg', null, 'touchWave'],
                ['2.2 teacher.jpg', null, 'touchHand'],
                ['2.2 hug stranger.jpg', null, 'touchNone']
            ] : [
                ['5.1 family.jpg', 'relationshipTitle1', 'touchHug'],
                ['5.1 friend.jpg', 'relationshipTitle2', 'touchHigh5'],
                ['5.1 classmate.jpg', 'relationshipTitle3', 'touchWave'],
                ['5.1 teacher.jpg', 'relationshipTitle4', 'touchHand'],
                ['5.1 deliveryman.jpg', 'relationshipTitle5', 'touchNone']
            ];
            cards = cards.map(function(x) { return x[1] ? { image: x[0], captionKey: x[1], answer: x[2] } : { image: x[0], answer: x[2] }; });
            return { promptKey: 'linkPrompt', items: cards.map(function(c) { return c.image; }), cards: shuffle(cards), buckets: ['touchHug', 'touchHigh5', 'touchWave', 'touchHand', 'touchNone'] };
        }
    });

    templates.pick = function(host, round, api) {
        var sc = round.scenes.filter(function(s) { return !api.isDone(s.id); })[0] || round.scenes[round.scenes.length - 1];
        var img = document.createElement('img');
        img.src = imgSrc(sc.id); img.alt = t(sc.sceneKey);
        img.style.cssText = 'display:block;width:100%;max-height:260px;object-fit:contain;border-radius:14px;background:white;border:1px solid var(--nu-line);margin-bottom:12px;';
        var q = document.createElement('div');
        q.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:10px;font-size:17px;font-weight:700;color:var(--nu-ink);text-align:center;margin-bottom:12px;';
        var qt = document.createElement('span'); qt.textContent = t(sc.sceneKey); q.appendChild(qt); q.appendChild(speakBtn(t(sc.sceneKey)));
        var list = document.createElement('div'); list.style.cssText = 'display:flex;flex-direction:column;gap:10px;';
        var next = document.createElement('button');
        next.type = 'button'; next.textContent = t('pickNext') + ' ›'; next.id = 'pickNext';
        next.style.cssText = 'display:none;min-height:48px;margin:14px auto 0;padding:12px 28px;border:none;border-radius:14px;background:var(--nu-green);color:white;font-size:16px;font-weight:700;cursor:pointer;';
        function wirePickNext() {
            var hasMore = round.scenes.some(function(s) { return !api.isDone(s.id); });
            if (hasMore) {
                next.textContent = t('pickNext') + ' ›';
                next.onclick = function() {
                    if (window.msiConsequence) msiConsequence.hide(true);
                    armTransitionLock();
                    updateDots(); setHint('', ''); window.scrollTo(0, 0);
                    host.innerHTML = ''; templates.pick(host, round, api);
                    var nextCap = play ? itemCaptionText(play) : '';
                    if (nextCap) gameSpeak(nextCap);
                    var pc = host.querySelector('.pick-choice'); if (pc) pc.focus();
                };
            } else {
                next.textContent = t('pickFinish') + ' ›';
                next.onclick = function() {
                    if (window.msiConsequence) msiConsequence.hide(true);
                    armTransitionLock();
                    next.style.display = 'none';
                    api.finish();
                };
            }
        }
        wirePickNext();
        var els = {};
        sc.choices.forEach(function(c) {
            var b = document.createElement('button');
            b.type = 'button'; b.className = 'pick-choice' + (isSymbolMode() ? ' is-symbol-card' : ''); b.dataset.key = c.key;
            if (c.right) b.dataset.right = '1';
            b.setAttribute('aria-label', t(c.key));
            b.style.cssText = 'display:flex;align-items:center;gap:12px;min-height:68px;padding:8px 14px;border-radius:14px;background:white;font-size:16px;font-weight:700;color:var(--nu-ink);text-align:left;cursor:pointer;';
            b.innerHTML = choiceVizHtml(c) + '<span class="opt-txt"></span>';
            b.querySelector('.opt-txt').textContent = (api.isDone(sc.id) && c.right ? '✓ ' : '') + choiceText(c.key);
            wireInteractive(b, function() {
                if (api.isDone(sc.id)) return;
                var step = api.answer(sc.id, !!c.right, { tapped: c.key, ctx: { sceneKey: sc.sceneKey } });
                if (!step) return;
                if (step === 'hint' || step === 'reveal') {
                    b.classList.add('g-wrong-tried');
                    b.style.borderColor = 'var(--nu-line2)'; b.style.background = 'var(--nu-soft)';
                }
                var rightChoice = sc.choices.filter(function(x) { return x.right; })[0];
                if (step !== 'hint') {
                    var rb = els[rightChoice.key];
                    rb.style.borderColor = '#43A047'; rb.style.background = '#E8F5E9';
                    var txtEl = rb.querySelector('.opt-txt');
                    if (txtEl && txtEl.textContent.indexOf('✓') < 0) txtEl.textContent = '✓ ' + txtEl.textContent;
                    if (step === 'reveal') rb.classList.add('g-pulse');
                    rb.scrollIntoView({ block: 'center', behavior: 'auto' });
                    wirePickNext();
                    next.style.display = 'block';
                }
                if (window.msiConsequence) {
                    msiConsequence.show({
                        gameId: round.gid || (play && play.g && play.g.id),
                        sceneKey: sc.sceneKey,
                        choiceKey: c.key,
                        rightKey: rightChoice && rightChoice.key,
                        rightLabel: rightChoice ? choiceText(rightChoice.key) : '',
                        pickedLabel: choiceText(c.key),
                        step: step,
                        reason: (play && play.lastSay) || (el('gameHint') && el('gameHint').textContent) || '',
                        onClose: function(st) {
                            setTimeout(function() {
                                if (st === 'hint') {
                                    var rem = host.querySelector('.pick-choice:not(.g-wrong-tried)');
                                    if (rem) rem.focus();
                                } else if (next.style.display !== 'none') {
                                    next.scrollIntoView({ block: 'center', behavior: 'auto' });
                                    next.focus();
                                }
                            }, 15);
                        }
                    });
                } else if (step !== 'hint') {
                    next.focus();
                }
            });
            var row = document.createElement('div'); row.style.cssText = 'display:flex;gap:8px;align-items:center;';
            b.style.flex = '1'; row.appendChild(b); row.appendChild(speakBtn(t(c.key)));
            els[c.key] = b; list.appendChild(row);
        });
        host.classList.add('g-pickhost'); host.appendChild(img); host.appendChild(q); host.appendChild(list); host.appendChild(next);
        if (!api.isDone(sc.id)) {
            schedulePrompt(sc.id, function() { return host.querySelector('.pick-choice[data-right="1"]'); });
        }
        if (api.isDone(sc.id)) {
            var rr = els[sc.choices.filter(function(x) { return x.right; })[0].key];
            rr.style.borderColor = '#43A047'; rr.style.background = '#E8F5E9';
            if (!api.isFinished()) { wirePickNext(); next.style.display = 'block'; }
        }
    };

    function pickGame(id, mod, titleKey, icon, tiersDef) {
        register({
            id: id, module: mod, type: 'pick', titleKey: titleKey, icon: icon,
            build: function(tier) {
                var lv = tier === 0 ? 0 : (tier || 1);
                var baseLv = lv === 0 ? 1 : lv;
                var defs = typeof tiersDef === 'function' ? tiersDef(baseLv) : (tiersDef[baseLv] || tiersDef[1]);
                if (lv === 0) defs = defs.slice(0, 2);
                var scenes = defs.map(function(d) {
                    var wrongs = lv === 0 ? d[3].slice(0, 1) : d[3];
                    var choices = [{ key: d[2][0], icon: d[2][1], right: true }].concat(wrongs.map(function(w) { return { key: w[0], icon: w[1], right: false }; }));
                    return { id: d[0], sceneKey: d[1], choices: shuffle(choices) };
                });
                return { promptKey: 'pickPrompt', items: scenes.map(function(s) { return s.id; }), scenes: scenes };
            }
        });
    }

    pickGame('2-4-pick', 2, 'game24Title', '🙋', {
        1: [
            ['2.2 hug stranger.jpg', 'pickS1', ['pickSayNoMove', '🛑'], [['pickHug', '🤗'], ['pickFreeze', '🤐']]],
            ['2.2 hug too long.jpg', 'pickS2', ['pickStop', '✋'], [['pickKeep', '😬'], ['pickHit', '👊']]],
            ['2.2 push.jpg', 'pickS3', ['pickTellAdult', '🧑‍🏫'], [['pickPushBack', '💥'], ['pickNothing', '🤐']]]
        ],
        2: [
            ['2.2 market.jpg', 'pickS4', ['pickSayNoMove', '🛑'], [['pickHug', '🤗'], ['pickNothing', '🤐']]],
            ['2.2 pinch.jpg', 'pickS5', ['pickStop', '✋'], [['pickFreeze', '🤐'], ['pickHit', '👊']]],
            ['2.2 lap.jpg', 'pickS6', ['pickTellAdult', '🧑‍🏫'], [['pickKeep', '😬'], ['pickNothing', '🤐']]]
        ],
        3: [
            ['2.2 look.jpg', 'pickS7', ['pickCloseTell', '🚪'], [['pickKeepChanging', '😳'], ['pickNothing', '🤐']]],
            ['2.2 hush.jpg', 'pickS8', ['pickNoSecret', '🗣️'], [['pickKeepSecret', '🤫'], ['pickFreeze', '🤐']]],
            ['2.2 teach.jpg', 'pickS9', ['pickStepAway', '✋'], [['pickFreeze', '🤐'], ['pickHit', '👊']]]
        ]
    });

    pickGame('3-3-pick', 3, 'game33Title', '🌬️', {
        1: [
            ['3.3 toy snatch.jpg', 'calmS1', ['calmBreathTell', '🌬️'], [['calmGrab', '🤲'], ['calmHit', '👊']]],
            ['3.3 toy lost.jpg', 'calmS2', ['calmBreathAsk', '🌬️'], [['calmYell', '😫'], ['calmRun', '🏃']]],
            ['3.3 market.jpg', 'calmS3', ['calmBreathOk', '🌬️'], [['calmYell', '😫'], ['calmGrabSnack', '🍪']]]
        ],
        2: [
            ['3.3 broken.jpg', 'calmS4', ['calmBreathApologise', '🌬️'], [['calmBreakBack', '💥'], ['calmYell', '😫']]],
            ['3.3 line.jpg', 'calmS5', ['calmBreathLine', '🗣️'], [['calmPushLine', '💥'], ['calmYell', '😫']]],
            ['3.3 toy.jpg', 'calmS6', ['calmBreathTurn', '⏳'], [['calmSnatch', '🤲'], ['calmHit', '👊']]]
        ],
        3: [
            ['3.2 throw.jpg', 'calmS7', ['calmBreathSafe', '🌬️'], [['calmThrowToy', '💥'], ['calmHit', '👊']]],
            ['3.3 yell.jpg', 'calmS8', ['calmBreathQuiet', '🧘'], [['calmScreamShop', '😫'], ['calmRun', '🏃']]],
            ['3.2 alone 2.jpg', 'calmS9', ['calmBreathBreak', '🧘'], [['calmHideAllDay', '💥'], ['calmYell', '😫']]]
        ]
    });

    pickGame('5-2-pick', 5, 'game52Title', '🚧', {
        1: [
            ['5.2 candy.jpg', 'bndS1', ['bndNoThanks', '🙅'], [['bndTake', '🍬'], ['bndGo', '🚶']]],
            ['5.2 pull.jpg', 'bndS2', ['bndStopTell', '✋'], [['bndFight', '💢'], ['bndQuiet', '🤐']]],
            ['5.2 back.jpg', 'bndS3', ['bndNoKind', '🙂'], [['bndHit', '💥'], ['bndForce', '😟']]]
        ],
        2: [
            ['5.2 hold hands.jpg', 'bndS4', ['bndNoHand', '✋'], [['bndHoldForce', '🤝'], ['bndHit', '💥']]],
            ['5.2 ask.jpg', 'bndS5', ['bndNoShareInfo', '🛡️'], [['bndTellAddr', '🏠'], ['bndGo', '🚶']]],
            ['5.2 reject.jpg', 'bndS6', ['bndAcceptNo', '🙂'], [['bndForcePlay', '😠'], ['bndHit', '💥']]]
        ],
        3: [
            ['5.2 not touch.jpg', 'bndS7', ['bndStopNow', '✋'], [['bndTouchMore', '👉'], ['bndHit', '💥']]],
            ['2.2 yellow hug.jpg', 'bndS8', ['bndTooTight', '🗣️'], [['bndSayNothing', '🤐'], ['bndHit', '💥']]],
            ['2.2 bump.jpg', 'bndS9', ['bndAskBack', '🧑‍🏫'], [['bndTakeBackHit', '👊'], ['bndQuiet', '🤐']]]
        ]
    });

    pickGame('1-1-privacy', 1, 'game11PrivacyTitle', '🔒', {
        1: [
            ['1.2 door closed.jpg', 'privS1', ['privCloseDoor', '🚪'], [['privOpenDoor', '👀'], ['privLiving', '🛋️']]],
            ['1.2 shower private.jpg', 'privS2', ['privShowerAlone', '🚿'], [['privShowerPublic', '👥'], ['privOpenDoor', '👀']]],
            ['1.2 bedroom.jpg', 'privS3', ['privBedroom', '🛏️'], [['privClassroom', '🏫'], ['privLiving', '🛋️']]]
        ],
        2: [
            ['1.2 secret.jpg', 'privS4', ['privAskPrivate', '💬'], [['privDinnerTable', '🍽️'], ['privClassroom', '🏫']]],
            ['1.2 tidy.jpg', 'privS5', ['privTidyDesk', '👕'], [['privMessyRoom', '🧦'], ['privOpenDoor', '👀']]],
            ['1.2 telling.jpg', 'privS6', ['privNoPhoto', '🛡️'], [['privSendOne', '📱'], ['privOpenDoor', '🤐']]]
        ],
        3: [
            ['1.2 fitting room photo.jpg', 'privS7', ['privFittingRoom', '🚪'], [['privShopAisle', '🛒'], ['privOpenDoor', '👀']]],
            ['1.2 school toilet photo.jpg', 'privS8', ['privLockStall', '🔒'], [['privWaitOutside', '👀'], ['privLiving', '🛋️']]],
            ['1.2 sending.jpg', 'privS9', ['privNoPhoto', '🛡️'], [['privSendOne', '📱'], ['privMessyRoom', '🤐']]]
        ]
    });

    pickGame('4-2-care', 4, 'game42CareTitle', '🩺', function(lv) {
        if (lv === 1) {
            return [
                ['4.1 sweat.jpg', 'careN1', ['careShowerSoap', '🚿'], [['careStaySweaty', '👕'], ['careHidePad', '🤐']]],
                isGirl()
                    ? ['4.4 p1.jpg', 'careG1', ['careUsePad', '💗'], [['careHidePad', '🤐'], ['careSkipPad', '🙈']]]
                    : ['4.3 wet 1.jpg', 'careB1', ['careWetCalm', '💬'], [['careWetHide', '😟'], ['careWetIgnore', '💧']]],
                ['4.1 mood.jpg', 'careN3', ['careTalkCalm', '🌬️'], [['careShoutBreak', '💥'], ['careHidePad', '🤐']]]
            ];
        }
        if (isGirl()) {
            return lv === 2 ? [
                ['4.4 p1.jpg', 'careG1', ['careUsePad', '💗'], [['careHidePad', '🤐'], ['careSkipPad', '🙈']]],
                ['4.4 p4.jpg', 'careG2', ['carePadCenter', '🩲'], [['carePadOutside', '👖'], ['careSkipPad', '🙈']]],
                ['4.4 p7.jpg', 'careG3', ['carePadWash', '🧼'], [['carePadNever', '⏳'], ['careHidePad', '🤐']]]
            ] : [
                ['4.4 p2.jpg', 'careG2', ['carePadCenter', '🩲'], [['carePadOutside', '👖'], ['careSameUndies', '🙈']]],
                ['4.1 mood.jpg', 'careN3', ['careTalkCalm', '🌬️'], [['careShoutBreak', '💥'], ['careHidePad', '🤐']]],
                ['4.4 p7.jpg', 'careG3', ['carePadWash', '🧼'], [['carePadNever', '⏳'], ['careStaySweaty', '🙈']]]
            ];
        }
        return lv === 2 ? [
            ['4.3 wet 1.jpg', 'careB1', ['careWetCalm', '💬'], [['careWetHide', '😟'], ['careWetIgnore', '💧']]],
            ['4.3 wet 5.jpg', 'careB2', ['careColdWater', '🚰'], [['careHotWater', '🙈'], ['careWetHide', '😟']]],
            ['4.3 wet 4.jpg', 'careB3', ['careCleanUndies', '🩲'], [['careSameUndies', '💧'], ['careWetIgnore', '🙈']]]
        ] : [
            ['4.3 wet 3.jpg', 'careB1', ['careWetCalm', '💬'], [['careWetHide', '😟'], ['careWetIgnore', '💧']]],
            ['4.1 irritated.jpg', 'careN3', ['careTalkCalm', '🌬️'], [['careShoutBreak', '💥'], ['careWetHide', '🤐']]],
            ['4.3 wet 6.jpg', 'careB3', ['careCleanUndies', '🛏️'], [['careSameUndies', '💧'], ['careHotWater', '🙈']]]
        ];
    });

    pickGame('5-3-consent', 5, 'game53ConsentTitle', '💬', {
        1: [
            ['5.2 hold hands.jpg', 'conS1', ['conAskFirst', '💬'], [['conGrabHand', '🤲'], ['conPushIn', '💥']]],
            ['5.2 not touch.jpg', 'conS2', ['conRespectStop', '✋'], [['conPullHand', '💢'], ['conPokeBack', '👉']]],
            ['5.2 ask.jpg', 'conS3', ['conAskJoin', '🙋'], [['conPushIn', '💥'], ['conGrabHand', '🤲']]]
        ],
        2: [
            ['5.2 not touch.jpg', 'conS4', ['conGiveSpace', '🛑'], [['conPokeBack', '👉'], ['conPullHand', '💢']]],
            ['5.2 reject.jpg', 'conS5', ['conNoPolite', '🙂'], [['conForceHug', '😬'], ['conPokeBack', '💥']]],
            ['5.2 pull.jpg', 'conS6', ['conStopAdult', '🧑‍🏫'], [['conPullBack', '💢'], ['conForceHug', '🤐']]]
        ],
        3: [
            ['3.3 toy ask.jpg', 'conS7', ['conAskBorrow', '💬'], [['conSnatchPencil', '🤲'], ['conPushIn', '💥']]],
            ['3.2 alone 1.jpg', 'conS8', ['conStepBack', '🧘'], [['conFollowCloser', '😟'], ['conPokeBack', '👉']]],
            ['2.1 hug.jpg', 'conS9', ['conAskAlways', '🤝'], [['conHugSurprise', '🏃'], ['conGrabHand', '🤲']]]
        ]
    });

    // ---- Meter: 2-step emotion thermometer (1. How big is the feeling? -> 2. Pick a calm tool) ----
    msiGamesAddStrings({
        en: {
            game34MeterTitle: 'Calm Meter: How Big Is My Feeling?',
            meterPrompt: 'First pick how big the feeling is. Then pick what helps.',
            meterStep1: 'Step 1: How big is the feeling?', meterStep2: 'Step 2: What helps most?',
            meterSmall: '1 · Small (I feel a little bothered)', meterMedium: '2 · Medium (My body feels tight or hot)', meterBig: '3 · Big (Too much! Stop and get help)',
            meterToolBreathe: 'Take 3 slow deep breaths', meterToolSenses: 'Use 5-4-3-2-1 senses to settle', meterToolAdult: 'Ask a trusted adult for help',
            meterToolAsk: 'Use calm words to ask nicely', meterToolYell: 'Yell or throw things', meterToolHide: 'Keep it inside and say nothing',
            meterS1: 'My shoe lace came untied.', meterS2: 'I have to wait in a long line.', meterS3: 'Someone took my toy and pushed me.',
            meterS4: 'My classmate broke my water bottle by accident.', meterS5: 'It is very noisy in the supermarket.', meterS6: 'I feel scared because someone tried an unsafe touch.',
            meterS7: 'My hands feel sweaty and my heart beats fast.', meterS8: 'I feel frustrated because a puzzle is hard.', meterS9: 'I feel like shouting and throwing things at school.'
        },
        my: {
            game34MeterTitle: 'Meter Tenang: Sebesar Mana Perasaan Saya?',
            meterPrompt: 'Pilih saiz perasaan dahulu. Kemudian pilih cara yang membantu.',
            meterStep1: 'Langkah 1: Sebesar mana perasaan ini?', meterStep2: 'Langkah 2: Apa yang paling membantu?',
            meterSmall: '1 · Kecil (Sedikit terganggu sahaja)', meterMedium: '2 · Sederhana (Badan rasa tegang atau panas)', meterBig: '3 · Besar (Terlalu kuat! Berhenti dan minta tolong)',
            meterToolBreathe: 'Tarik nafas dalam-dalam 3 kali', meterToolSenses: 'Guna latihan deria 5-4-3-2-1', meterToolAdult: 'Minta bantuan orang dewasa yang dipercayai',
            meterToolAsk: 'Guna kata-kata tenang untuk bertanya', meterToolYell: 'Menjerit atau membaling barang', meterToolHide: 'Pendam sahaja dan diam',
            meterS1: 'Tali kasut saya terbuka.', meterS2: 'Saya perlu menunggu dalam barisan panjang.', meterS3: 'Seseorang ambil mainan saya dan menolak saya.',
            meterS4: 'Rakan terpecahkan botol air saya tanpa sengaja.', meterS5: 'Pasar raya sangat bising.', meterS6: 'Saya rasa takut kerana seseorang menyentuh secara tidak selamat.',
            meterS7: 'Tangan saya berpeluh dan jantung berdegup laju.', meterS8: 'Saya rasa kecewa kerana teka-teki ini susah.', meterS9: 'Saya rasa mahu menjerit dan membaling barang di sekolah.'
        },
        zh: {
            game34MeterTitle: '冷静温度计：我的感觉有多大？',
            meterPrompt: '先选感觉有多大，再选哪种做法有帮助。',
            meterStep1: '第 1 步：这个感觉有多大？', meterStep2: '第 2 步：什么最能帮到我？',
            meterSmall: '1 · 小（有一点点不舒服）', meterMedium: '2 · 中等（身体感觉紧绷或发热）', meterBig: '3 · 很大（太强烈了！停下来找大人帮忙）',
            meterToolBreathe: '慢慢深呼吸 3 次', meterToolSenses: '用 5-4-3-2-1 感官练习让自己稳定', meterToolAdult: '请信任的大人帮忙',
            meterToolAsk: '用平静的话礼貌请求', meterToolYell: '大喊大叫或扔东西', meterToolHide: '憋在心里什么都不说',
            meterS1: '我的鞋带松了。', meterS2: '我要在长长的队伍里等待。', meterS3: '有人抢我的玩具还推了我。',
            meterS4: '同学不小心摔坏了我的水壶。', meterS5: '超市里非常吵闹。', meterS6: '有人做了不安全的触碰，我觉得很害怕。',
            meterS7: '我手心出汗，心跳得很快。', meterS8: '拼图好难，我觉得有点烦躁。', meterS9: '在学校我气得想大喊和扔东西。'
        }
    });

    templates.meter = function(host, round, api) {
        var sc = round.scenes.filter(function(s) { return !api.isDone(s.id); })[0] || round.scenes[round.scenes.length - 1];
        if (!round.sizeDone) round.sizeDone = {};
        if (!round.sizeWrong) round.sizeWrong = {};
        var step1Ok = !!round.sizeDone[sc.id];

        var img = document.createElement('img');
        img.src = imgSrc(sc.id); img.alt = t(sc.sceneKey);
        img.style.cssText = 'display:block;width:100%;max-height:260px;object-fit:contain;border-radius:14px;background:white;border:1px solid var(--nu-line);margin-bottom:12px;';
        var q = document.createElement('div');
        q.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:10px;font-size:17px;font-weight:700;color:var(--nu-ink);text-align:center;margin-bottom:12px;';
        var qt = document.createElement('span'); qt.textContent = t(sc.sceneKey); q.appendChild(qt); q.appendChild(speakBtn(t(sc.sceneKey)));

        var deck = document.createElement('div');
        var h1 = document.createElement('div'); h1.className = 'meter-step-head'; h1.textContent = t('meterStep1');
        var sizesEl = document.createElement('div'); sizesEl.className = 'meter-sizes';

        var h2 = document.createElement('div'); h2.className = 'meter-step-head'; h2.textContent = t('meterStep2');
        var toolsEl = document.createElement('div'); toolsEl.className = 'meter-tools' + (step1Ok ? '' : ' locked');

        var next = document.createElement('button');
        next.type = 'button'; next.id = 'meterNext'; next.textContent = t('pickNext') + ' ›';
        next.style.cssText = 'display:none;min-height:48px;margin:14px auto 0;padding:12px 28px;border:none;border-radius:14px;background:var(--nu-green);color:white;font-size:16px;font-weight:700;cursor:pointer;';
        function wireMeterNext() {
            var hasMore = round.scenes.some(function(s) { return !api.isDone(s.id); });
            if (hasMore) {
                next.textContent = t('pickNext') + ' ›';
                next.onclick = function() {
                    if (window.msiConsequence) msiConsequence.hide(true);
                    armTransitionLock();
                    updateDots(); setHint('', ''); window.scrollTo(0, 0);
                    host.innerHTML = ''; templates.meter(host, round, api);
                    var nextCap = play ? itemCaptionText(play) : '';
                    if (nextCap) gameSpeak(nextCap);
                    var ms = host.querySelector('.meter-size'); if (ms) ms.focus();
                };
            } else {
                next.textContent = t('pickFinish') + ' ›';
                next.onclick = function() {
                    if (window.msiConsequence) msiConsequence.hide(true);
                    armTransitionLock();
                    next.style.display = 'none';
                    api.finish();
                };
            }
        }
        wireMeterNext();

        function armMeterPrompt() {
            if (api.isDone(sc.id)) return;
            schedulePrompt(sc.id, function() {
                return round.sizeDone[sc.id] ? toolBtns[sc.tools.filter(function(x) { return x.right; })[0].key] : sizeBtns[sc.size];
            });
        }

        var sizeBtns = {};
        var fb = window.msiGameFeedback;
        (round.sizes || [1, 2, 3]).forEach(function(sz) {
            var row = document.createElement('div'); row.className = 'meter-row';
            var b = document.createElement('button');
            b.type = 'button'; b.className = 'meter-btn meter-size' + (isSymbolMode() ? ' is-symbol-card' : ''); b.dataset.size = String(sz);
            var key = sz === 1 ? 'meterSmall' : sz === 2 ? 'meterMedium' : 'meterBig';
            b.setAttribute('aria-label', t(key));
            var bars = '<span class="meter-bars" aria-hidden="true">' +
                '<i style="height:8px" class="' + (sz >= 1 ? 'on s' + sz : '') + '"></i>' +
                '<i style="height:14px" class="' + (sz >= 2 ? 'on s' + sz : '') + '"></i>' +
                '<i style="height:20px" class="' + (sz >= 3 ? 'on s' + sz : '') + '"></i></span>';
            b.innerHTML = bars + '<span class="opt-txt">' + (step1Ok && sc.size === sz ? '✓ ' : '') + choiceText(key) + '</span>';
            if (step1Ok && sc.size === sz) b.classList.add('ok');
            wireInteractive(b, function() {
                if (round.sizeDone[sc.id] || api.isDone(sc.id)) return;
                var okMsg = fb ? fb.meterStep1Right(sc.sceneKey) : '';
                if (sc.size === sz) {
                    round.sizeDone[sc.id] = 1;
                    b.classList.add('ok'); b.querySelector('.opt-txt').textContent = '✓ ' + choiceText(key);
                    toolsEl.classList.remove('locked');
                    var msgOk = t('gamesYes') + (okMsg ? ' ' + okMsg : '') + ' ' + t('meterStep2');
                    setHint('✓ ' + msgOk, 'ok');
                    gameSpeak(msgOk);
                    armMeterPrompt();
                    var mt = toolsEl.querySelector('.meter-tool'); if (mt) mt.focus();
                } else {
                    var w = round.sizeWrong[sc.id] || 0;
                    round.sizeWrong[sc.id] = w + 1;
                    b.classList.add('g-wrong');
                    if (w >= 1) {
                        round.sizeDone[sc.id] = 1;
                        var rb = sizeBtns[sc.size];
                        rb.classList.add('ok', 'g-pulse'); rb.querySelector('.opt-txt').textContent = '✓ ' + rb.querySelector('.opt-txt').textContent;
                        toolsEl.classList.remove('locked');
                        var msgRev = t('gamesReveal') + (okMsg ? ' ' + okMsg : '') + ' ' + t('meterStep2');
                        setHint('✓ ' + msgRev, 'ok');
                        gameSpeak(msgRev);
                        armMeterPrompt();
                        var mt2 = toolsEl.querySelector('.meter-tool'); if (mt2) mt2.focus();
                    } else {
                        var wrMsg = (fb && fb.meterStep1Wrong(sc.sceneKey, sz)) || (t('gamesTry') + ' ' + t('r34m'));
                        setHint(wrMsg, 'hint');
                        gameSpeak(wrMsg);
                    }
                }
            });
            sizeBtns[sz] = b; row.appendChild(b); row.appendChild(speakBtn(t(key))); sizesEl.appendChild(row);
        });

        var toolBtns = {};
        sc.tools.forEach(function(tl) {
            var row = document.createElement('div'); row.className = 'meter-row';
            var b = document.createElement('button');
            b.type = 'button'; b.className = 'meter-btn meter-tool' + (isSymbolMode() ? ' is-symbol-card' : ''); b.dataset.key = tl.key;
            if (tl.right) b.dataset.right = '1';
            b.setAttribute('aria-label', t(tl.key));
            b.innerHTML = choiceVizHtml(tl) + '<span class="opt-txt"></span>';
            b.querySelector('.opt-txt').textContent = (api.isDone(sc.id) && tl.right ? '✓ ' : '') + choiceText(tl.key);
            wireInteractive(b, function() {
                if (!round.sizeDone[sc.id] || api.isDone(sc.id)) return;
                var step = api.answer(sc.id, !!tl.right, { tapped: tl.key, ctx: { sceneKey: sc.sceneKey } });
                if (!step) return;
                if (step === 'hint' || step === 'reveal') b.classList.add('g-wrong');
                var rightTool = sc.tools.filter(function(x) { return x.right; })[0];
                if (step !== 'hint') {
                    var rb = toolBtns[rightTool.key];
                    rb.classList.add('ok');
                    var txtEl = rb.querySelector('.opt-txt');
                    if (txtEl && txtEl.textContent.indexOf('✓') < 0) txtEl.textContent = '✓ ' + txtEl.textContent;
                    if (step === 'reveal') rb.classList.add('g-pulse');
                    wireMeterNext();
                    next.style.display = 'block';
                }
                if (window.msiConsequence) {
                    msiConsequence.show({
                        gameId: '3-4-meter',
                        sceneKey: sc.sceneKey,
                        choiceKey: tl.key,
                        rightKey: rightTool && rightTool.key,
                        rightLabel: rightTool ? choiceText(rightTool.key) : '',
                        pickedLabel: choiceText(tl.key),
                        step: step,
                        reason: (play && play.lastSay) || (el('gameHint') && el('gameHint').textContent) || '',
                        onClose: function(st) {
                            setTimeout(function() {
                                if (st === 'hint') {
                                    var rem = toolsEl.querySelector('.meter-tool:not(.g-wrong)');
                                    if (rem) rem.focus();
                                } else if (next.style.display !== 'none') {
                                    next.scrollIntoView({ block: 'nearest', behavior: 'auto' });
                                    next.focus();
                                }
                            }, 15);
                        }
                    });
                } else if (step !== 'hint') {
                    next.focus();
                }
            });
            toolBtns[tl.key] = b; row.appendChild(b); row.appendChild(speakBtn(t(tl.key))); toolsEl.appendChild(row);
        });

        if (api.isDone(sc.id)) {
            var rtb = toolBtns[sc.tools.filter(function(x) { return x.right; })[0].key];
            if (rtb) rtb.classList.add('ok');
            if (!api.isFinished()) { wireMeterNext(); next.style.display = 'block'; }
        }
        deck.appendChild(h1); deck.appendChild(sizesEl); deck.appendChild(h2); deck.appendChild(toolsEl); deck.appendChild(next);
        host.classList.add('g-pickhost'); host.appendChild(img); host.appendChild(q); host.appendChild(deck);
        armMeterPrompt();
    };

    register({
        id: '3-4-meter', module: 3, type: 'meter', titleKey: 'game34MeterTitle', icon: '🌡️',
        build: function(tier) {
            var lv = tier === 0 ? 0 : (tier || 1);
            var sets = {
                0: [
                    ['3.3 yes.jpg', 'meterS1', 1, ['meterToolAsk', '🙂'], [['meterToolYell', '😫']]],
                    ['3.3 toy snatch.jpg', 'meterS3', 3, ['meterToolAdult', '🧑‍🏫'], [['meterToolYell', '💥']]]
                ],
                1: [
                    ['3.3 yes.jpg', 'meterS1', 1, ['meterToolAsk', '🙂'], [['meterToolYell', '😫'], ['meterToolHide', '🤐']]],
                    ['3.3 line.jpg', 'meterS2', 2, ['meterToolBreathe', '🌬️'], [['meterToolYell', '😫'], ['meterToolHide', '🤐']]],
                    ['3.3 toy snatch.jpg', 'meterS3', 3, ['meterToolAdult', '🧑‍🏫'], [['meterToolYell', '💥'], ['meterToolHide', '🤐']]]
                ],
                2: [
                    ['3.3 broken.jpg', 'meterS4', 2, ['meterToolAsk', '💬'], [['meterToolYell', '💥'], ['meterToolHide', '🤐']]],
                    ['3.3 market.jpg', 'meterS5', 2, ['meterToolSenses', '👁️'], [['meterToolYell', '😫'], ['meterToolHide', '🤐']]],
                    ['2.2 push.jpg', 'meterS6', 3, ['meterToolAdult', '🛡️'], [['meterToolYell', '💥'], ['meterToolHide', '🤐']]]
                ],
                3: [
                    ['3.2 heart beat.jpg', 'meterS7', 2, ['meterToolSenses', '👁️'], [['meterToolYell', '😫'], ['meterToolHide', '🤐']]],
                    ['3.3 upset.jpg', 'meterS8', 1, ['meterToolBreathe', '🌬️'], [['meterToolYell', '💥'], ['meterToolHide', '🤐']]],
                    ['3.2 throw.jpg', 'meterS9', 3, ['meterToolAdult', '🧑‍🏫'], [['meterToolYell', '💥'], ['meterToolHide', '🤐']]]
                ]
            };
            var defs = sets[lv] !== undefined ? sets[lv] : sets[1];
            var scenes = defs.map(function(d) {
                var tools = [{ key: d[3][0], icon: d[3][1], right: true }].concat(d[4].map(function(w) { return { key: w[0], icon: w[1], right: false }; }));
                return { id: d[0], sceneKey: d[1], size: d[2], tools: shuffle(tools) };
            });
            return { promptKey: 'meterPrompt', sizes: lv === 0 ? [1, 3] : [1, 2, 3], items: scenes.map(function(s) { return s.id; }), scenes: scenes };
        }
    });
})();
