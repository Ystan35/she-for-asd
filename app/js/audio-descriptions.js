// Audio Descriptions (SpeechSynthesis) + Autism-Friendly Alternative Navigation
// Provides:
// 1. Page & card SpeechSynthesis audio descriptions (en / my / zh) for non-verbal & low-literacy users.
// 2. Picture-first Visual Quick Map modal with voice previews (respecting parent topic locks).
// 3. Sequential step Back / Next Assist Bar controls, keyboard shortcuts (Alt+L / Alt+M / Alt+Left / Alt+Right),
//    and guarded horizontal touch-swipe navigation on non-interactive reading pages.
(function() {
    var STR = {
        en: {
            hearPage: '🔊 Hear page',
            stopAudio: '⏹ Stop',
            hearCard: 'Hear description',
            mapTitle: 'Visual Map — Choose where to go',
            mapDesc: 'Tap a speaker icon to hear first, or tap a picture card to open.',
            quickJump: 'Quick places',
            home: 'Home',
            contents: 'All Modules',
            help: 'I need help',
            stepsHere: 'Pages in this topic',
            pageWord: 'Page',
            modulesHeading: 'Modules',
            topicsHeading: 'Topics & Games',
            gamesWord: 'Games',
            guidedTag: 'With parent',
            close: 'Close',
            assistLabel: 'Audio description and quick navigation',
            stepCount: 'Page {n} of {t}',
            welcomeDesc: 'Welcome to My Safety Island. Navigating health, growth and relationships. Tap Start to begin, or choose one of the five learning modules.',
            contentsDesc: 'Contents page. Choose one of the five modules to start learning. Tap a speaker button on any card to hear what it teaches.',
            bodyPartsLearnBoy: 'Identifying Private Body Parts, learning mode, boy figure. Tap the red circles to learn about private body parts, and the green circles to learn about public body parts.',
            bodyPartsLearnGirl: 'Identifying Private Body Parts, learning mode, girl figure. Tap the red circles to learn about private body parts, and the green circles to learn about public body parts.',
            bodyPartsPractice: 'Practice mode. Tap all the red circles on the body to point out the private body parts.',
            breathingDesc: 'Deep breathing calming tool. Follow the circle to breathe in slowly, hold, and breathe out. Take your time.',
            groundingDesc: '5-4-3-2-1 grounding tool. Notice five things you see, four things you touch, three things you hear, two things you smell, and one thing you taste.',
            quizOrderDesc: 'Step-by-step practice. Tap a picture card, then tap the matching numbered box to place it in order.',
            circlesDesc: 'Circles of relationships. You are in the middle, surrounded by family, friends, teachers and helpers, and strangers on the outside.',
            gamesListDesc: 'Tap-only games with no timer. Pick any game card to play, or tap its speaker icon to hear its rule.'
        },
        my: {
            hearPage: '🔊 Dengar halaman',
            stopAudio: '⏹ Henti',
            hearCard: 'Dengar penerangan',
            mapTitle: 'Peta Visual — Pilih tempat untuk pergi',
            mapDesc: 'Ketik ikon pembesar suara untuk mendengar dahulu, atau ketik kad gambar untuk membuka.',
            quickJump: 'Tempat pantas',
            home: 'Utama',
            contents: 'Semua Modul',
            help: 'Saya perlukan bantuan',
            stepsHere: 'Halaman dalam topik ini',
            pageWord: 'Halaman',
            modulesHeading: 'Modul',
            topicsHeading: 'Topik & Permainan',
            gamesWord: 'Permainan',
            guidedTag: 'Bersama ibu bapa',
            close: 'Tutup',
            assistLabel: 'Penerangan audio dan navigasi pantas',
            stepCount: 'Halaman {n} daripada {t}',
            welcomeDesc: 'Selamat datang ke Pulau Keselamatan Saya. Belajar tentang kesihatan, pembesaran dan perhubungan. Ketik Mula atau pilih salah satu daripada lima modul.',
            contentsDesc: 'Halaman Kandungan. Pilih salah satu daripada lima modul untuk mula belajar. Ketik ikon pembesar suara pada mana-mana kad untuk mendengar penerangan.',
            bodyPartsLearnBoy: 'Mengenal Bahagian Badan Peribadi, mod belajar, gambar budak lelaki. Ketik bulatan merah untuk bahagian peribadi, dan bulatan hijau untuk bahagian awam.',
            bodyPartsLearnGirl: 'Mengenal Bahagian Badan Peribadi, mod belajar, gambar budak perempuan. Ketik bulatan merah untuk bahagian peribadi, dan bulatan hijau untuk bahagian awam.',
            bodyPartsPractice: 'Mod latihan. Ketik semua bulatan merah pada badan untuk menunjukkan bahagian badan peribadi.',
            breathingDesc: 'Alat bertenang pernafasan dalam. Ikut bulatan untuk tarik nafas perlahan, tahan, dan hembus keluar.',
            groundingDesc: 'Latihan kesedaran deria 5-4-3-2-1. Perhatikan lima benda yang dilihat, empat yang disentuh, tiga yang didengar, dua yang dihidu, dan satu yang dirasa.',
            quizOrderDesc: 'Latihan langkah demi langkah. Ketik satu kad gambar, kemudian ketik kotak bernombor yang sepadan mengikut urutan.',
            circlesDesc: 'Bulatan perhubungan. Anda di tengah, dikelilingi keluarga, kawan, guru dan pembantu, serta orang yang tidak dikenali di luar.',
            gamesListDesc: 'Permainan ketik sahaja tanpa pemasa. Pilih mana-mana permainan untuk bermain, atau ketik ikon pembesar suara untuk mendengar peraturan.'
        },
        zh: {
            hearPage: '🔊 听本页介绍',
            stopAudio: '⏹ 停止',
            hearCard: '听取说明',
            mapTitle: '视觉导航图 — 选择要去的地方',
            mapDesc: '点喇叭按钮可以先听语音介绍，点卡片可以直接进入。',
            quickJump: '快捷入口',
            home: '首页',
            contents: '全部模块',
            help: '我需要帮助',
            stepsHere: '本主题页面',
            pageWord: '第',
            modulesHeading: '学习模块',
            topicsHeading: '主题与游戏',
            gamesWord: '游戏',
            guidedTag: '家长陪同',
            close: '关闭',
            assistLabel: '语音描述与快捷导航',
            stepCount: '第 {n} 页 / 共 {t} 页',
            welcomeDesc: '欢迎来到我的安全岛。在这里学习身体安全、成长和人际边界。点击开始，或选择一个模块进入学习。',
            contentsDesc: '目录页。选择五个学习模块中的任意一个开始学习。点击卡片上的喇叭按钮可以先听介绍。',
            bodyPartsLearnBoy: '认识私密部位，学习模式，男孩图示。点击红色圆圈了解私密部位，点击绿色圆圈了解公共部位。',
            bodyPartsLearnGirl: '认识私密部位，学习模式，女孩图示。点击红色圆圈了解私密部位，点击绿色圆圈了解公共部位。',
            bodyPartsPractice: '练习模式。点击身体上所有的红色圆圈，指出私密部位。',
            breathingDesc: '深呼吸平静练习。跟着提示慢慢吸气、屏住、再慢慢呼气。不用着急。',
            groundingDesc: '5-4-3-2-1 感官稳定练习。依次留意看到的五样东西、摸到的四样、听到的三样、闻到的两样和尝到的一样。',
            quizOrderDesc: '按步骤排序练习。先点击一张图片卡片，再点击对应的数字格子按顺序放好。',
            circlesDesc: '关系圈。你在最中间，周围依次是家人、朋友、老师和帮助者，最外圈是陌生人。',
            gamesListDesc: '纯点击小游戏，没有计时器。点任意游戏卡片开始玩，或点喇叭按钮听规则。'
        }
    };

    var MOD_DESC = {
        en: {
            1: 'Learn which body parts are private, and which places like bathrooms and bedrooms are private.',
            2: 'Learn green, yellow and red touch rules, and how to say no and tell a trusted adult.',
            3: 'Recognise happy, sad, angry and scared faces, body clues, and tools to calm down.',
            4: 'Learn about normal growing-up changes, daily hygiene routines, and caring for your body.',
            5: 'Understand circles of people around you and personal boundary rules for safe interactions.'
        },
        my: {
            1: 'Belajar bahagian badan mana yang peribadi, dan tempat peribadi seperti bilik air dan bilik tidur.',
            2: 'Belajar peraturan sentuhan hijau, kuning dan merah, serta cara berkata tidak dan memberitahu orang dewasa yang dipercayai.',
            3: 'Mengenal muka gembira, sedih, marah dan takut, petunjuk badan, dan cara untuk bertenang.',
            4: 'Belajar perubahan normal semasa membesar, rutin kebersihan harian, dan cara menjaga badan.',
            5: 'Memahami bulatan orang di sekeliling anda dan peraturan sempadan diri yang selamat.'
        },
        zh: {
            1: '学习哪些身体部位是私密的，以及浴室、卧室等需要关门的私密空间。',
            2: '学习绿灯、黄灯和红灯触碰规则，以及如何说“不”并告诉可信任的大人。',
            3: '认识开心、伤心、生气和害怕的表情、身体信号，以及让自己平静的方法。',
            4: '了解青春期的正常身体变化、每天的卫生习惯，以及如何照顾自己的身体。',
            5: '了解身边不同的人际关系圈，以及保护个人边界的安全规则。'
        }
    };

    var TOPIC_DESC = {
        en: {
            '1-1': 'Tap the boy or girl body picture to learn private and public parts, then practise.',
            '1-2': 'Choose whether changing clothes, using the toilet, or taking photos belongs in public or private places.',
            '1-3': 'Tap a picture, then tap the right room in the house. Close the door for private things.',
            '2-1': 'Learn four kinds of touch: friendly, caring, medical, and harmful.',
            '2-2': 'Learn the Green, Yellow, and Red touch traffic light examples.',
            '2-3': 'Look at real situations and choose Green, Yellow, or Red light.',
            '2-4': 'Practise the four safety steps: feel it, say No, move away, and tell an adult.',
            '2-5': 'Press Start camera, hold up your open hand like a stop sign, and say: Stop, I don\'t like that!',
            '3-1': 'Learn what happy, sad, angry, and scared faces look like and match the pictures.',
            '3-2': 'Notice how your heart, face, and body feel with each emotion.',
            '3-3': 'Practise calm, safe ways to handle big feelings like anger or frustration.',
            '3-4': 'Use deep breathing and the 5-4-3-2-1 senses tool to feel calm.',
            '3-5': 'Copy a feeling face in the camera and watch the meter fill.',
            '4-1': 'Learn normal puberty changes in height, hair, skin, and feelings.',
            '4-1a': 'Practise daily routines: washing hands, brushing teeth, using the toilet, and showering.',
            '4-2': 'Learn with a parent about boy puberty changes, hygiene, and privacy rules.',
            '4-3': 'Learn with a parent about girl body growth and caring for periods.',
            '5-1': 'Sort family, friends, teachers, helpers, and strangers into the right circle.',
            '5-2': 'Practise asking first and keeping safe boundaries with different people.'
        },
        my: {
            '1-1': 'Ketik gambar badan lelaki atau perempuan untuk belajar bahagian peribadi dan awam, kemudian berlatih.',
            '1-2': 'Pilih sama ada menukar baju, ke tandas atau mengambil gambar sesuai di tempat awam atau peribadi.',
            '1-3': 'Ketik gambar, kemudian ketik bilik yang betul di dalam rumah. Tutup pintu untuk perkara peribadi.',
            '2-1': 'Belajar empat jenis sentuhan: mesra, penyayang, perubatan dan merbahaya.',
            '2-2': 'Belajar contoh lampu isyarat sentuhan Hijau, Kuning dan Merah.',
            '2-3': 'Lihat situasi sebenar dan pilih lampu Hijau, Kuning atau Merah.',
            '2-4': 'Berlatih empat langkah keselamatan: rasa, kata Tidak, beredar dan beritahu orang dewasa.',
            '2-5': 'Tekan Mulakan kamera, angkat tapak tangan terbuka seperti papan berhenti, dan katakan: Berhenti, saya tidak suka itu!',
            '3-1': 'Belajar rupa muka gembira, sedih, marah dan takut serta padankan gambar.',
            '3-2': 'Perhatikan rasa jantung, muka dan badan anda bagi setiap emosi.',
            '3-3': 'Berlatih cara tenang dan selamat untuk mengurus perasaan yang kuat.',
            '3-4': 'Guna pernafasan dalam dan latihan deria 5-4-3-2-1 untuk rasa tenang.',
            '3-5': 'Tiru wajah perasaan di kamera dan lihat meter penuh.',
            '4-1': 'Belajar perubahan akil baligh yang normal pada ketinggian, bulu badan, kulit dan emosi.',
            '4-1a': 'Berlatih rutin harian: mencuci tangan, menggosok gigi, menggunakan tandas dan mandi.',
            '4-2': 'Belajar bersama ibu bapa tentang perubahan akil baligh lelaki, kebersihan dan privasi.',
            '4-3': 'Belajar bersama ibu bapa tentang pertumbuhan badan perempuan dan penjagaan haid.',
            '5-1': 'Susun keluarga, kawan, guru, pembantu dan orang asing ke dalam bulatan yang betul.',
            '5-2': 'Berlatih bertanya dahulu dan menjaga sempadan selamat dengan orang lain.'
        },
        zh: {
            '1-1': '点击男孩或女孩身体图示认识私密部位和公共部位，然后做练习。',
            '1-2': '判断换衣服、上厕所、洗澡或拍照应该在公共还是私密的地方。',
            '1-3': '点一张图片，再点房子里合适的房间。私密的事要关上门。',
            '2-1': '了解四种触碰：友好、关爱、医疗和有害的触碰。',
            '2-2': '学习绿灯、黄灯和红灯触碰交通灯的例子。',
            '2-3': '看生活情景图，判断它是绿灯、黄灯还是红灯。',
            '2-4': '练习四个安全步骤：感受情绪、大声说不、走开、告诉大人。',
            '2-5': '点“打开摄像头”，像停止标志一样举起张开的手，然后说：停，我不喜欢这样！',
            '3-1': '认识开心、伤心、生气和害怕的表情，并找出对应的脸。',
            '3-2': '了解每种情绪出现时心跳和身体的信号。',
            '3-3': '练习在生气或委屈时用平静、安全的方式应对。',
            '3-4': '用深呼吸和五感稳定练习让自己安静下来。',
            '3-5': '对着镜头模仿情绪表情，看进度条变满。',
            '4-1': '了解长高、体毛、皮肤和情绪等青春期的正常变化。',
            '4-1a': '练习每天的清洁步骤：洗手、刷牙、上厕所和洗澡。',
            '4-2': '和家长一起了解男孩成长变化、清洁和隐私规则。',
            '4-3': '和家长一起了解女孩身体发育和经期护理。',
            '5-1': '把家人、朋友、老师、帮助者和陌生人放进对应的关系圈。',
            '5-2': '练习先征求同意，并和不同的人保持安全的身体界限。'
        }
    };

    var QUIZ_SKIP_SWIPE = {
        welcome: 1, contents: 1, subModule: 1, bodyParts: 1, bodyPartsPage: 1,
        handWashingQuiz: 1, handWashingQuizPage: 1, toothBrushingQuiz: 1, toothBrushingQuizPage: 1,
        showeringQuiz: 1, showeringQuizPage: 1, gamePlay: 1, gamePlayPage: 1,
        emotionMatch: 1, emotionMatchPage: 1, emotionSadMatch: 1, emotionSadMatchPage: 1,
        emotionAngryMatch: 1, emotionAngryMatchPage: 1, emotionScaredMatch: 1, emotionScaredMatchPage: 1,
        relationshipPractice: 1, relationshipPracticePage: 1, deepBreathing: 1, deepBreathingPage: 1,
        grounding: 1, groundingPage: 1, helpBoard: 1, helpBoardPage: 1, parentPortal: 1
    };

    var NEXT_BTN_IDS = [
        'nextPageBtn', 'nextSituationBtn', 'nextToiletBtn', 'nextShowerBtn', 'nextUnderwearBtn',
        'nextDiscussBtn', 'nextPictureBtn', 'nextGreenLightBtn', 'nextGreenLightBtn2',
        'nextYellowLightBtn', 'nextYellowLightBtn2', 'nextRedLightBtn', 'nextRedLightBtn2',
        'nextEmotionHappyBtn', 'nextEmotionSadBtn', 'nextEmotionAngryBtn', 'nextEmotionScaredBtn',
        'nextBodyGrowthBtn', 'nextHairChangesBtn', 'nextSkinChangesBtn', 'nextEmotionalChangesBtn',
        'nextOtherChangesBtn', 'nextMorningHygieneBtn', 'nextMorningHygiene2Btn', 'nextToiletRoutineBtn',
        'nextHandWashingBtn', 'nextToothBrushingBtn', 'nextShowerStepsBtn', 'nextVoiceChangesBtn',
        'nextWetDreamBtn', 'nextMasturbationRulesBtn', 'nextMasturbationHygieneBtn',
        'nextBreastBtn', 'nextFeedbackBtn', 'nextScenarioBtn', 'boundariesNextBtn', 'rcNext'
    ];

    function lang() { return (typeof currentLang !== 'undefined' && STR[currentLang]) ? currentLang : 'en'; }
    function L() { return STR[lang()] || STR.en; }
    function tr() { return (window.translations && (translations[lang()] || translations.en)) || {}; }
    function T(k, fb) { var d = tr(); return d[k] || (window.translations && translations.en && translations.en[k]) || fb || ''; }

    function isShown(el) {
        if (!el || !el.isConnected) return false;
        if (el.hidden) return false;
        var cs = getComputedStyle(el);
        return cs.display !== 'none' && cs.visibility !== 'hidden';
    }

    function activePageElement() {
        var main = document.getElementById('main-content');
        if (!main) return null;
        var kids = main.children;
        for (var i = 0; i < kids.length; i++) {
            var el = kids[i];
            if (!el.id || el.id === 'msiCrumbs' || el.id === 'msiAssistBar' || el.id === 'setupWizard' || el.id === 'recBar' || el.id === 'feedbackPopup') continue;
            if (/Modal$/i.test(el.id) || el.classList.contains('modal-overlay')) continue;
            if (isShown(el)) return el;
        }
        return null;
    }

    // ---- Speech queue for long contextual audio descriptions ----
    var queueToken = 0;
    var pollTimer = null;
    var gapUntil = 0;

    function isReadingSpeech() {
        return !!(window.msiIsSpeaking && msiIsSpeaking()) || Date.now() < gapUntil;
    }

    function stripEmoji(s) {
        return String(s || '')
            .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, ' ')
            .replace(/[\u2600-\u27BF\uFE0E\uFE0F\u200D]/g, ' ')
            .replace(/[←→‹›▶⏹🔊🗺️✓✔✗]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function cleanNodeText(node) {
        if (!node) return '';
        if (node.nodeType === 3) return node.nodeValue || '';
        if (node.nodeType !== 1) return '';
        var tag = node.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'SVG' || tag === 'NOSCRIPT') return '';
        if (node.getAttribute('aria-hidden') === 'true') return '';
        if (node.classList && (node.classList.contains('ic') || node.classList.contains('msi-card-speak'))) return '';
        if (!isShown(node)) return '';
        // Skip small navigation buttons inside page text collection
        if (tag === 'BUTTON') {
            var bid = node.id || '';
            var txt = stripEmoji(node.textContent);
            if (!txt) return '';
            if (/^(back|next|prev|hbBack|speak|gamePlayBack)/i.test(bid) || /^(back|next|continue|listen|stop|kembali|seterusnya|teruskan|dengar|返回|下一步|继续|听)/i.test(txt)) {
                return '';
            }
        }
        var parts = [];
        for (var i = 0; i < node.childNodes.length; i++) {
            var t = cleanNodeText(node.childNodes[i]);
            if (t) parts.push(t);
        }
        return parts.join(' ');
    }

    function splitSentences(text, maxLen) {
        var clean = String(text || '').replace(/\s+/g, ' ').trim();
        if (!clean) return [];
        var raw = clean.match(/[^.!?。！？]+[.!?。！？]*/g) || [clean];
        var chunks = [], cur = '';
        raw.forEach(function(seg) {
            seg = seg.trim();
            if (!seg) return;
            if ((cur + ' ' + seg).trim().length <= (maxLen || 180)) {
                cur = (cur ? cur + ' ' : '') + seg;
            } else {
                if (cur) chunks.push(cur);
                cur = seg;
            }
        });
        if (cur) chunks.push(cur);
        return chunks;
    }

    function speakDescription(text) {
        var chunks = splitSentences(text, 180);
        if (!chunks.length) return;
        queueToken++;
        var tok = queueToken;
        var pageAtStart = window.currentPage;
        var idx = 0;
        function next() {
            if (tok !== queueToken || window.currentPage !== pageAtStart) {
                gapUntil = 0;
                syncReadBtn();
                return;
            }
            if (idx >= chunks.length) {
                gapUntil = 0;
                syncReadBtn();
                return;
            }
            gapUntil = 0;
            var line = chunks[idx++];
            speak(line, function() {
                if (tok !== queueToken || window.currentPage !== pageAtStart) {
                    gapUntil = 0;
                    syncReadBtn();
                    return;
                }
                gapUntil = Date.now() + 250;
                syncReadBtn();
                setTimeout(next, 120);
            });
            syncReadBtn();
        }
        next();
    }

    function stopAllSpeech() {
        queueToken++;
        gapUntil = 0;
        if (window.msiStopSpeech) window.msiStopSpeech();
        else if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
        syncReadBtn();
    }

    function describeCurrentPage() {
        var pid = (typeof currentPage === 'string' && currentPage) || '';
        var w = L(), l = lang();
        var pageEl = activePageElement();

        if (pid === 'welcome') return w.welcomeDesc;
        if (pid === 'contents') {
            var mods = [];
            document.querySelectorAll('#contents .menu-card').forEach(function(c) {
                if (!isShown(c)) return;
                var m = c.getAttribute('data-module');
                var lbl = c.querySelector('.menu-label');
                var name = stripEmoji(lbl ? lbl.textContent : T('module' + m));
                var desc = (MOD_DESC[l] && MOD_DESC[l][m]) || '';
                if (name) mods.push(name + (desc ? ': ' + desc : ''));
            });
            return w.contentsDesc + (mods.length ? ' ' + mods.join(' ') : '');
        }
        if (pid === 'subModule') {
            var mTitle = stripEmoji((document.getElementById('subModuleTitle') || {}).textContent);
            var mSub = stripEmoji((document.getElementById('subModuleSubtitle') || {}).textContent);
            var items = [];
            document.querySelectorAll('#subModuleList .submenu-card').forEach(function(c) {
                if (!isShown(c)) return;
                var lbl = c.querySelector('.submenu-label');
                var txt = stripEmoji(lbl ? lbl.textContent : c.textContent);
                if (txt) items.push(txt);
            });
            return [mTitle, mSub, items.join('. ')].filter(Boolean).join('. ');
        }
        if (pid === 'bodyParts' || pid === 'bodyPartsPage') {
            var pm = document.getElementById('practiceMode');
            if (pm && isShown(pm)) return w.bodyPartsPractice;
            var gImg = document.getElementById('bodyImage');
            var isGirl = gImg && /女孩|girl/i.test(gImg.getAttribute('src') || '');
            return isGirl ? w.bodyPartsLearnGirl : w.bodyPartsLearnBoy;
        }
        if (pid === 'deepBreathing' || pid === 'deepBreathingPage') {
            var dt = stripEmoji((document.getElementById('deepBreathingTitle') || {}).textContent);
            return (dt ? dt + '. ' : '') + w.breathingDesc;
        }
        if (pid === 'grounding' || pid === 'groundingPage') {
            var gt = stripEmoji((document.getElementById('groundingTitle') || {}).textContent);
            var gText = stripEmoji(cleanNodeText(pageEl));
            return (gt ? gt + '. ' : '') + w.groundingDesc + (gText ? ' ' + gText.slice(0, 260) : '');
        }
        if (/^(handWashingQuiz|toothBrushingQuiz|showeringQuiz)(Page)?$/.test(pid)) {
            var qt = pageEl && pageEl.querySelector('h1');
            var qs = pageEl && pageEl.querySelector('p[id$="Subtitle"]');
            return [stripEmoji(qt && qt.textContent), stripEmoji(qs && qs.textContent), w.quizOrderDesc].filter(Boolean).join('. ');
        }
        if (pid === 'relationshipCategorisation' || pid === 'relationshipCategorisationPage') {
            var rt = stripEmoji((document.getElementById('rcTitle') || pageEl && pageEl.querySelector('h1') || {}).textContent);
            var rcName = stripEmoji((document.getElementById('rcName') || {}).textContent);
            var rcWho = stripEmoji((document.getElementById('rcWho') || {}).textContent);
            return [rt, w.circlesDesc, rcName, rcWho].filter(Boolean).join('. ');
        }
        if (pid === 'gamesList') {
            var glt = stripEmoji((document.getElementById('gamesListTitle') || {}).textContent);
            var gnames = [];
            document.querySelectorAll('#gamesList .game-card').forEach(function(b) {
                var spans = b.querySelectorAll('span');
                if (spans[1]) gnames.push(stripEmoji(spans[1].textContent));
            });
            return [glt, w.gamesListDesc, gnames.join(', ')].filter(Boolean).join('. ');
        }
        if (pid === 'gamePlay') {
            var gpTitle = stripEmoji((document.getElementById('gamePlayTitle') || {}).textContent);
            var gpDots = stripEmoji((document.getElementById('gameDots') || {}).textContent);
            var gpPr = stripEmoji((document.getElementById('gamePrompt') || {}).textContent);
            var gpHint = stripEmoji((document.getElementById('gameHint') || {}).textContent);
            var gpRes = stripEmoji((document.getElementById('gameResult') || {}).textContent);
            return [gpTitle, gpDots, gpPr, gpHint, gpRes].filter(Boolean).join('. ');
        }

        if (!pageEl) return '';
        var seen = {};
        var segments = [];
        function addSeg(s) {
            var c = stripEmoji(s);
            if (!c || c.length < 2 || seen[c]) return;
            seen[c] = 1;
            segments.push(c);
        }
        var h1 = pageEl.querySelector('h1, h2');
        if (h1 && isShown(h1)) addSeg(h1.textContent);
        var sub = pageEl.querySelector('p[id$="Subtitle"], .hb-intro, #situationsQuestion, #scenarioQuestion, #boundariesQuestionText');
        if (sub && isShown(sub)) addSeg(sub.textContent);

        // Read visible focus-mode active card or visible lesson blocks / feedback
        var activeBlocks = pageEl.querySelectorAll('.instruction-box, .fm-card.on, [id$="Feedback"], #feedbackContainer, .situation-card > div:last-child, [id$="Card"]:not([style*="display: none"]), .rp-card, .pr-card');
        if (activeBlocks.length) {
            activeBlocks.forEach(function(blk) {
                if (isShown(blk)) addSeg(cleanNodeText(blk));
            });
        }
        if (segments.length < 2) {
            addSeg(cleanNodeText(pageEl));
        }
        return segments.join('. ');
    }

    // ---- Card Speaker Injection (Zero nested buttons) ----
    function makeSpeakBtn(labelText, onSpeak) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'msi-card-speak';
        b.textContent = '🔊';
        b.setAttribute('aria-label', L().hearCard + ': ' + labelText);
        b.setAttribute('title', L().hearCard);
        b.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            onSpeak();
        });
        return b;
    }

    function enhanceModuleCards() {
        var l = lang();
        document.querySelectorAll('#contents .menu-card').forEach(function(card) {
            var m = card.getAttribute('data-module');
            var old = card.querySelector('.msi-card-speak');
            if (old) old.remove();
            var lbl = card.querySelector('.menu-label');
            var title = stripEmoji(lbl ? lbl.textContent : T('module' + m));
            var desc = (MOD_DESC[l] && MOD_DESC[l][m]) || '';
            var btn = makeSpeakBtn(title, function() {
                speak(title + (desc ? '. ' + desc : ''));
            });
            card.appendChild(btn);
        });
    }

    function enhanceHomeTopics() {
        var grid = document.querySelector('#homeTopics .ht-grid');
        if (!grid) return;
        var l = lang();
        grid.querySelectorAll('.ht-card').forEach(function(btnCard) {
            var m = btnCard.getAttribute('data-module');
            var wrap = btnCard.parentElement;
            if (!wrap || !wrap.classList.contains('msi-ht-wrap')) {
                wrap = document.createElement('div');
                wrap.className = 'msi-ht-wrap';
                wrap.setAttribute('data-module', m);
                grid.insertBefore(wrap, btnCard);
                wrap.appendChild(btnCard);
            }
            wrap.hidden = !!btnCard.hidden;
            var old = wrap.querySelector('.msi-ht-speak');
            if (old) old.remove();
            var lbl = btnCard.querySelector('.ht-label');
            var title = stripEmoji(lbl ? lbl.textContent : T('module' + m));
            var desc = (MOD_DESC[l] && MOD_DESC[l][m]) || '';
            var sp = makeSpeakBtn(title, function() {
                speak(title + (desc ? '. ' + desc : ''));
            });
            sp.classList.add('msi-ht-speak');
            wrap.appendChild(sp);
        });
    }

    function enhanceSubModuleCards(moduleId) {
        var list = document.getElementById('subModuleList');
        if (!list) return;
        var l = lang();
        var items = (window.subModulesData && subModulesData[moduleId] && subModulesData[moduleId].items) || [];
        var cards = list.querySelectorAll('.submenu-card');
        cards.forEach(function(card, idx) {
            var old = card.querySelector('.msi-card-speak');
            if (old) old.remove();
            var isGames = card.id === 'gamesCard';
            var lbl = card.querySelector('.submenu-label') || card.querySelector('span');
            var title = stripEmoji(lbl ? lbl.textContent : card.textContent);
            var item = !isGames ? items[idx] : null;
            var desc = isGames ? L().gamesListDesc : ((item && TOPIC_DESC[l] && TOPIC_DESC[l][item.id]) || '');
            var sp = makeSpeakBtn(title, function() {
                speak(title + (desc ? '. ' + desc : ''));
            });
            card.appendChild(sp);
        });
    }

    function enhanceGameCards() {
        var host = document.getElementById('gamesList');
        if (!host) return;
        var rules = {
            '1-1-privacy': 'r11p', '1-2-place': 'r12', '1-2-order': 'r12o',
            '2-1-types': 'r21t', '2-1-sort': 'r21s', '2-2-order': 'r22', '2-3-match': 'r23', '2-4-pick': 'r24',
            '3-1-face': 'r31', '3-1a-match': 'r31m', '3-2-body': 'r32', '3-3-pick': 'r33', '3-4-meter': 'r34m', '3-5-calm': 'r35c',
            '4-1-change': 'r41', '4-1a-hygiene': 'r41a', '4-1b-care': 'r41b', '4-2-care': 'r42c',
            '5-1-people': 'r51', '5-1-touch': 'r53', '5-2-pick': 'r52', '5-3-consent': 'r53c'
        };
        var mod = (window.msiGames && msiGames.activeModule && Number(msiGames.activeModule())) ||
            (window.currentModuleId && Number(currentModuleId)) || 2;
        var list = (window.msiGames && msiGames.listFor) ? msiGames.listFor(mod) : [];
        var cards = [].slice.call(host.querySelectorAll('.game-card'));
        cards.forEach(function(card, idx) {
            var row = card.parentElement;
            if (!row || !row.classList.contains('msi-game-row')) {
                row = document.createElement('div');
                row.className = 'msi-game-row';
                host.insertBefore(row, card);
                row.appendChild(card);
            }
            var old = row.querySelector('.msi-card-speak');
            if (old) old.remove();
            var g = list[idx];
            var spans = card.querySelectorAll('span');
            var titleNode = card.querySelector('.game-title') || spans[1];
            var title = stripEmoji(titleNode ? titleNode.textContent : card.textContent);
            var ruleText = g && rules[g.id] ? T(rules[g.id]) : '';
            var sp = makeSpeakBtn(title, function() {
                speak(title + (ruleText ? '. ' + ruleText : ''));
            });
            row.appendChild(sp);
        });
    }

    // ---- Assist Bar (#msiAssistBar): Hear Page + Visual Map + Step info ----
    var bar = null, readBtn = null, stepInfo = null;

    function cleanupRedundantButtons() {
        var stale = document.querySelectorAll('#msiPrevStep, #msiNextStep, .msi-assist-steps, .msi-step-btns, #msiAssistPrev, #msiAssistNext');
        for (var i = 0; i < stale.length; i++) {
            stale[i].remove();
        }
    }

    function buildAssistBar() {
        cleanupRedundantButtons();
        if (bar && bar.isConnected) return bar;
        var crumbs = document.getElementById('msiCrumbs');
        if (!crumbs) return null;
        bar = crumbs.querySelector('#msiAssistBar') || document.getElementById('msiAssistBar');
        if (!bar) {
            bar = document.createElement('div');
            bar.id = 'msiAssistBar';
            bar.setAttribute('aria-label', L().assistLabel);

            readBtn = document.createElement('button');
            readBtn.id = 'msiReadPageBtn';
            readBtn.type = 'button';
            readBtn.className = 'msi-assist-btn msi-assist-read';
            readBtn.addEventListener('click', toggleReadPage);
            readBtn.textContent = L().hearPage;

            stepInfo = document.createElement('span');
            stepInfo.id = 'msiStepInfo';
            stepInfo.className = 'msi-step-info';

            bar.appendChild(readBtn);
            bar.appendChild(stepInfo);
            crumbs.appendChild(bar);
        } else {
            readBtn = bar.querySelector('#msiReadPageBtn') || readBtn;
            stepInfo = bar.querySelector('#msiStepInfo') || stepInfo;
            if (bar.parentNode !== crumbs) {
                crumbs.appendChild(bar);
            }
        }
        cleanupRedundantButtons();
        return bar;
    }

    function findTopicInfo(pageId) {
        var sp = window.msiSubPages || {};
        var norm = String(pageId || '');
        var keys = Object.keys(sp);
        for (var i = 0; i < keys.length; i++) {
            var sub = keys[i], arr = sp[sub];
            for (var j = 0; j < arr.length; j++) {
                var p = arr[j];
                if (p === norm || p.replace(/Page(\d*)$/, '$1') === norm) {
                    return { sub: sub, index: j, total: arr.length, pages: arr };
                }
            }
        }
        return null;
    }

    function findVisibleNextButton() {
        var pageEl = activePageElement();
        if (!pageEl) return null;
        // 1) Check focus-mode active card's Next if visible
        var fmNext = document.querySelector('.fm-next:not([disabled])');
        if (fmNext && isShown(fmNext) && !/done/i.test(fmNext.className)) return fmNext;
        // 2) Check known Next IDs on the active page
        for (var i = 0; i < NEXT_BTN_IDS.length; i++) {
            var btn = document.getElementById(NEXT_BTN_IDS[i]);
            if (btn && pageEl.contains(btn) && isShown(btn) && !btn.disabled) return btn;
        }
        // 3) Check game play Next button
        if (pageEl.id === 'gamePlayPage') {
            var gNextIds = ['sortNext', 'pickNext', 'matchNext', 'meterNext', 'orderNext'];
            for (var gi = 0; gi < gNextIds.length; gi++) {
                var sn = document.getElementById(gNextIds[gi]);
                if (sn && isShown(sn)) return sn;
            }
        }
        // 4) Check any visible Next / Continue button inside active page
        var btns = pageEl.querySelectorAll('button');
        for (var k = 0; k < btns.length; k++) {
            var b = btns[k];
            if (!isShown(b) || b.disabled) continue;
            if (/next|continue/i.test(b.id || '')) return b;
        }
        return null;
    }

    function triggerBack() {
        stopAllSpeech();
        if (window.msiBack && msiBack()) return;
        showPage('contents');
    }

    function triggerNext() {
        var btn = findVisibleNextButton();
        if (!btn) return false;
        stopAllSpeech();
        btn.click();
        return true;
    }

    function syncReadBtn() {
        if (!readBtn) return;
        var w = L();
        var speaking = isReadingSpeech();
        readBtn.textContent = speaking ? w.stopAudio : w.hearPage;
        readBtn.setAttribute('aria-pressed', speaking ? 'true' : 'false');
        readBtn.classList.toggle('speaking', speaking);
        readBtn.style.display = '';
        if (speaking && !pollTimer) {
            pollTimer = setInterval(function() {
                if (!isReadingSpeech()) {
                    clearInterval(pollTimer);
                    pollTimer = null;
                    syncReadBtn();
                }
            }, 300);
        } else if (!speaking && pollTimer) {
            clearInterval(pollTimer);
            pollTimer = null;
        }
    }

    function toggleReadPage() {
        if (isReadingSpeech()) {
            stopAllSpeech();
            return;
        }
        var text = describeCurrentPage();
        if (text) speakDescription(text);
    }

    function syncAssistBar() {
        cleanupRedundantButtons();
        buildAssistBar();
        if (!bar) return;
        var w = L();
        var pid = (typeof currentPage === 'string' && currentPage) || '';
        var wiz = document.getElementById('setupWizard');
        var wizardOpen = wiz && isShown(wiz);
        bar.style.display = wizardOpen ? 'none' : 'flex';
        bar.setAttribute('aria-label', w.assistLabel);

        if (stepInfo) {
            stepInfo.textContent = '';
            stepInfo.style.display = 'none';
        }
        cleanupRedundantButtons();
        syncReadBtn();
    }

    // ---- Visual Quick Map Modal (#msiNavModal) ----
    var modal = null, selectedMod = 1;

    function buildMapModal() {
        if (modal) return modal;
        modal = document.createElement('div');
        modal.id = 'msiNavModal';
        modal.className = 'ux-dlg';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.style.display = 'none';
        modal.addEventListener('click', function(e) {
            if (e.target === modal) closeMap();
        });
        document.body.appendChild(modal);
        return modal;
    }

    function visibleModuleIds() {
        var out = [];
        if (!window.subModulesData) return [1, 2, 3, 4, 5];
        Object.keys(subModulesData).forEach(function(mid) {
            var items = subModulesData[mid].items || [];
            var hasVisible = items.some(function(it) { return typeof msiTopicMode !== 'function' || msiTopicMode(it.id) !== 'hide'; });
            if (hasVisible) out.push(Number(mid));
        });
        return out;
    }

    function openPageBySubId(pageName) {
        closeMap();
        showPage(pageName.replace(/Page(\d*)$/, '$1'));
    }

    function renderMap(focusMod) {
        buildMapModal();
        var w = L(), l = lang();
        modal.setAttribute('aria-label', w.mapTitle);
        var mods = visibleModuleIds();
        if (mods.indexOf(selectedMod) < 0) selectedMod = mods[0] || 1;
        var topicInfo = findTopicInfo(window.currentPage);
        // the module the child is actually in right now (not just the one expanded in the map)
        var curMod = (window.currentModuleId && Number(currentModuleId)) ||
            (topicInfo ? Number(topicInfo.sub.split('-')[0]) : 0) || 0;
        // the submodule (topic) the child is on, when inside one
        var curSub = topicInfo ? topicInfo.sub : '';

        var card = document.createElement('div');
        card.className = 'ux-card msi-map-card';

        var head = document.createElement('div');
        head.className = 'msi-map-head';
        var titleWrap = document.createElement('div');
        var h2 = document.createElement('h2');
        h2.id = 'msiNavTitle';
        h2.textContent = '🗺️ ' + w.mapTitle;
        var p = document.createElement('p');
        p.className = 'msi-map-desc';
        p.textContent = w.mapDesc;
        titleWrap.appendChild(h2);
        titleWrap.appendChild(p);
        var closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.id = 'msiMapClose';
        closeBtn.className = 'msi-map-close';
        closeBtn.textContent = '✕ ' + w.close;
        closeBtn.onclick = closeMap;
        head.appendChild(titleWrap);
        head.appendChild(closeBtn);
        modal.setAttribute('aria-labelledby', 'msiNavTitle');
        card.appendChild(head);

        // Quick destinations: Home, All Modules, Help Board
        var qLabel = document.createElement('div');
        qLabel.className = 'msi-map-sec';
        qLabel.textContent = w.quickJump;
        card.appendChild(qLabel);

        var qRow = document.createElement('div');
        qRow.className = 'msi-map-quick';
        [
            { ico: '🏠', txt: w.home, fn: function() { closeMap(); showPage('welcome'); } },
            { ico: '📋', txt: w.contents, fn: function() { closeMap(); showPage('contents'); } },
            { ico: '🆘', txt: w.help, fn: function() { closeMap(); var hb = document.getElementById('helpBtn'); if (hb) hb.click(); else showPage('helpBoard'); } }
        ].forEach(function(q) {
            var qb = document.createElement('button');
            qb.type = 'button';
            qb.className = 'msi-map-qbtn';
            qb.innerHTML = '<span aria-hidden="true">' + q.ico + '</span><span>' + q.txt + '</span>';
            qb.onclick = q.fn;
            qRow.appendChild(qb);
        });
        card.appendChild(qRow);

        // Steps inside the current multi-page topic (if applicable)
        if (topicInfo && topicInfo.total > 1) {
            var sLabel = document.createElement('div');
            sLabel.className = 'msi-map-sec';
            sLabel.textContent = w.stepsHere + ' — ' + T('sub' + topicInfo.sub.replace('-', '_'));
            card.appendChild(sLabel);

            var sRow = document.createElement('div');
            sRow.className = 'msi-map-steps';
            topicInfo.pages.forEach(function(pgName, idx) {
                var sb = document.createElement('button');
                sb.type = 'button';
                sb.className = 'msi-map-step' + (idx === topicInfo.index ? ' active' : '');
                if (idx === topicInfo.index) sb.setAttribute('aria-current', 'page');
                sb.textContent = (idx + 1);
                sb.setAttribute('aria-label', w.stepCount.replace('{n}', idx + 1).replace('{t}', topicInfo.total));
                sb.onclick = function() { openPageBySubId(pgName); };
                sRow.appendChild(sb);
            });
            card.appendChild(sRow);
        }

        // 5 Visual Modules
        var mLabel = document.createElement('div');
        mLabel.className = 'msi-map-sec';
        mLabel.textContent = w.modulesHeading;
        card.appendChild(mLabel);

        var mGrid = document.createElement('div');
        mGrid.className = 'msi-map-mods';
        mods.forEach(function(mid) {
            var mTitle = stripEmoji(T('module' + mid, (subModulesData[mid] && subModulesData[mid].title) || ('Module ' + mid)));
            var mDesc = (MOD_DESC[l] && MOD_DESC[l][mid]) || '';
            var row = document.createElement('div');
            row.className = 'msi-map-row' + (mid === selectedMod ? ' on' : '') + (mid === curMod ? ' here' : '');
            var go = document.createElement('button');
            go.type = 'button';
            go.className = 'msi-map-go';
            go.setAttribute('data-map-mod', String(mid));
            go.innerHTML = '<span class="msi-map-ico" aria-hidden="true"><img class="msi-badge-img" src="icon-mod-' + mid + '.png" width="38" height="38" alt=""></span><span class="msi-map-lbl">' + mTitle + '</span>';
            go.setAttribute('aria-pressed', mid === selectedMod ? 'true' : 'false');
            go.onclick = function() {
                selectedMod = mid;
                renderMap(mid);
            };
            var sp = makeSpeakBtn(mTitle, function() {
                speak(mTitle + (mDesc ? '. ' + mDesc : ''));
            });
            row.appendChild(go);
            row.appendChild(sp);
            mGrid.appendChild(row);
        });
        card.appendChild(mGrid);

        // Topics & Games inside selected module
        var tLabel = document.createElement('div');
        tLabel.className = 'msi-map-sec';
        tLabel.textContent = w.topicsHeading + ' — ' + stripEmoji(T('module' + selectedMod));
        card.appendChild(tLabel);

        var tList = document.createElement('div');
        tList.className = 'msi-map-topics';
        var modData = window.subModulesData && subModulesData[selectedMod];
        if (modData && modData.items) {
            modData.items.forEach(function(item) {
                var mode = typeof msiTopicMode === 'function' ? msiTopicMode(item.id) : 'show';
                if (mode === 'hide') return;
                var title = stripEmoji(T(item.titleKey, item.title));
                var desc = (TOPIC_DESC[l] && TOPIC_DESC[l][item.id]) || '';
                var row = document.createElement('div');
                row.className = 'msi-map-row' + (item.id === curSub ? ' here' : '');
                var go = document.createElement('button');
                go.type = 'button';
                go.className = 'msi-map-go';
                if (item.id === curSub) go.setAttribute('aria-current', 'page');
                var topicBadge = (window.msiBadgeIcon && window.msiBadgeIcon(item.id, 38)) || item.icon;
                go.innerHTML = '<span class="msi-map-ico" aria-hidden="true">' + topicBadge + '</span><span class="msi-map-lbl">' + title + (mode === 'guided' ? ' <small class="msi-map-guided">👨‍👩‍👧 ' + w.guidedTag + '</small>' : '') + '</span>';
                go.onclick = function() {
                    closeMap();
                    openSubModule(item.id);
                };
                var sp = makeSpeakBtn(title, function() {
                    speak(title + (desc ? '. ' + desc : ''));
                });
                row.appendChild(go);
                row.appendChild(sp);
                tList.appendChild(row);
            });
        }
        if (window.msiGames && msiGames.listFor && msiGames.listFor(selectedMod).length) {
            var gTitle = w.gamesWord + ' — ' + stripEmoji(T('module' + selectedMod));
            var grow = document.createElement('div');
            grow.className = 'msi-map-row msi-map-game';
            var ggo = document.createElement('button');
            ggo.type = 'button';
            ggo.className = 'msi-map-go';
            ggo.innerHTML = '<span class="msi-map-ico" aria-hidden="true"><img class="msi-badge-img" src="icon-sub-games.jpg" width="38" height="38" alt=""></span><span class="msi-map-lbl">' + T('gamesCard', w.gamesWord) + '</span>';
            ggo.onclick = function() {
                closeMap();
                msiGames.showList(selectedMod);
            };
            var gsp = makeSpeakBtn(gTitle, function() {
                speak(gTitle + '. ' + w.gamesListDesc);
            });
            grow.appendChild(ggo);
            grow.appendChild(gsp);
            tList.appendChild(grow);
        }
        card.appendChild(tList);

        modal.innerHTML = '';
        modal.appendChild(card);
        if (focusMod != null) {
            var targetBtn = card.querySelector('[data-map-mod="' + focusMod + '"]');
            if (targetBtn) targetBtn.focus();
        }
    }

    var mapOpener = null;
    function openMap() {
        // no map on the home screen or during first-run setup: the home page IS the map
        if (typeof currentPage === 'string' && (currentPage === 'welcome' || currentPage === 'contents')) return;
        if (window.currentModuleId && Number(currentModuleId)) {
            selectedMod = Number(currentModuleId);
        } else {
            var info = findTopicInfo(window.currentPage);
            if (info) selectedMod = Number(info.sub.split('-')[0]) || selectedMod;
        }
        mapOpener = document.activeElement;
        renderMap();
        modal.style.display = 'flex';
        modal.setAttribute('data-msi-open', '1');
        setTimeout(function() {
            var close = document.getElementById('msiMapClose');
            if (close) close.focus();
        }, 40);
    }

    function closeMap() {
        if (!modal) return;
        modal.style.display = 'none';
        modal.removeAttribute('data-msi-open');
        if (mapOpener && mapOpener.isConnected) {
            try { mapOpener.focus(); } catch (e) {}
        }
        mapOpener = null;
    }

    // ---- Keyboard Shortcuts & Guarded Touch-Swipe Alternative Navigation ----
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal && modal.style.display !== 'none') {
            e.preventDefault();
            closeMap();
            return;
        }
        var active = document.activeElement;
        var inField = active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName);
        if (inField) return;
        if (e.altKey && !e.ctrlKey && !e.metaKey) {
            var k = (e.key || '').toLowerCase();
            if (k === 'l') {
                e.preventDefault();
                toggleReadPage();
            } else if (k === 'm') {
                e.preventDefault();
                if (modal && modal.style.display !== 'none') closeMap();
                else if (!document.querySelector('[data-msi-open]')) openMap();
            } else if (e.key === 'ArrowLeft') {
                if (document.querySelector('[data-msi-open]')) return;
                var pid = (typeof currentPage === 'string' && currentPage) || '';
                if (pid && pid !== 'welcome' && pid !== 'contents') { e.preventDefault(); triggerBack(); }
            } else if (e.key === 'ArrowRight') {
                if (document.querySelector('[data-msi-open]')) return;
                if (findVisibleNextButton()) { e.preventDefault(); triggerNext(); }
            }
        }
    });

    var touchStart = null;
    document.addEventListener('touchstart', function(e) {
        if (!e.touches || e.touches.length !== 1) { touchStart = null; return; }
        var pid = (typeof currentPage === 'string' && currentPage) || '';
        if (!pid || QUIZ_SKIP_SWIPE[pid]) { touchStart = null; return; }
        if (document.querySelector('[data-msi-open], .modal-overlay.active')) { touchStart = null; return; }
        var tEl = e.target;
        if (tEl && tEl.closest && tEl.closest('button, a, input, select, textarea, svg, [data-slot], [draggable="true"], #msiAssistBar')) {
            touchStart = null;
            return;
        }
        touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
    }, { passive: true });

    document.addEventListener('touchend', function(e) {
        if (!touchStart || !e.changedTouches || !e.changedTouches.length) return;
        var s = touchStart;
        touchStart = null;
        if (Date.now() - s.t > 650) return;
        if (window.getSelection && String(window.getSelection()).trim()) return;
        var dx = e.changedTouches[0].clientX - s.x;
        var dy = e.changedTouches[0].clientY - s.y;
        if (Math.abs(dx) < 95 || Math.abs(dx) < Math.abs(dy) * 2.2) return;
        var curPid = (typeof currentPage === 'string' && currentPage) || '';
        if (dx > 0 && curPid && curPid !== 'welcome' && curPid !== 'contents') triggerBack();
        else if (dx < 0 && findVisibleNextButton()) triggerNext();
    }, { passive: true });

    // ---- Hooks into existing page lifecycle ----
    window.__msiOnSpeechChange = syncReadBtn;

    var origShow = window.showPage;
    if (typeof origShow === 'function') {
        window.showPage = function(id) {
            queueToken++;
            gapUntil = 0;
            var r = origShow.apply(this, arguments);
            if (id === 'contents') enhanceModuleCards();
            if (id === 'welcome') enhanceHomeTopics();
            if (id === 'gamesList') enhanceGameCards();
            syncAssistBar();
            setTimeout(syncAssistBar, 80);
            return r;
        };
    }

    var origRenderSub = window.renderSubModules;
    if (typeof origRenderSub === 'function') {
        window.renderSubModules = function(moduleId) {
            var r = origRenderSub.apply(this, arguments);
            enhanceSubModuleCards(moduleId);
            syncAssistBar();
            return r;
        };
    }

    var origLang = window.updateLanguage;
    if (typeof origLang === 'function') {
        window.updateLanguage = function() {
            var r = origLang.apply(this, arguments);
            enhanceModuleCards();
            enhanceHomeTopics();
            if (window.currentPage === 'subModule' && window.currentModuleId) enhanceSubModuleCards(currentModuleId);
            if (window.currentPage === 'gamesList') enhanceGameCards();
            if (modal && modal.style.display !== 'none') renderMap();
            syncAssistBar();
            return r;
        };
    }

    // Refresh Assist Bar Next availability when lesson feedback or focus cards change
    var mainEl = document.getElementById('main-content');
    if (mainEl && window.MutationObserver) {
        var obsTimer = null;
        new MutationObserver(function(recs) {
            var external = recs.some(function(r) { return !bar || !bar.contains(r.target); });
            if (!external) return;
            recs.forEach(function(r) {
                if (r.type === 'attributes' && r.attributeName === 'hidden' && r.target && r.target.classList && r.target.classList.contains('ht-card')) {
                    var wrap = r.target.parentElement;
                    if (wrap && wrap.classList.contains('msi-ht-wrap')) wrap.hidden = !!r.target.hidden;
                }
            });
            if (obsTimer) return;
            obsTimer = setTimeout(function() {
                obsTimer = null;
                syncAssistBar();
            }, 120);
        }).observe(mainEl, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class', 'hidden'] });
    }

    function init() {
        buildAssistBar();
        enhanceModuleCards();
        enhanceHomeTopics();
        if (window.currentPage === 'subModule' && window.currentModuleId) enhanceSubModuleCards(currentModuleId);
        if (window.currentPage === 'gamesList') enhanceGameCards();
        syncAssistBar();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
