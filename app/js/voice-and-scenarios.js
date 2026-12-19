function msiAfterSpeech(fn, minMs) {
    var start = Date.now(), page = window.currentPage;
    (function check() {
        if (window.currentPage !== page) return; // the child left the page: no late pop-up or voice there
        var busy = ('speechSynthesis' in window && (speechSynthesis.speaking || speechSynthesis.pending)) || (window.msiVoicePlaying && msiVoicePlaying());
        if (Date.now() - start < (minMs || 0) || (busy && Date.now() - start < 15000)) { setTimeout(check, 200); return; }
        fn();
    })();
}

var __msiActiveUtterance = null;
var __msiSpeakSeq = 0;
var __msiVoices = [];

function __msiRefreshVoices() {
    if (!('speechSynthesis' in window) || typeof window.speechSynthesis.getVoices !== 'function') return [];
    try {
        __msiVoices = window.speechSynthesis.getVoices() || [];
    } catch (e) {
        __msiVoices = [];
    }
    return __msiVoices;
}
if ('speechSynthesis' in window) {
    __msiRefreshVoices();
    if (typeof window.speechSynthesis.addEventListener === 'function') {
        try { window.speechSynthesis.addEventListener('voiceschanged', __msiRefreshVoices); } catch (e) {}
    }
}

function msiNotifySpeech() {
    if (typeof window.__msiOnSpeechChange === 'function') {
        try { window.__msiOnSpeechChange(); } catch (e) {}
    }
}

window.msiIsSpeaking = function() {
    var synthBusy = false;
    try {
        synthBusy = ('speechSynthesis' in window) && !!(window.speechSynthesis.speaking || window.speechSynthesis.pending);
    } catch (e) {}
    var recBusy = !!(window.msiVoicePlaying && window.msiVoicePlaying());
    return synthBusy || recBusy;
};

window.msiStopSpeech = function() {
    __msiSpeakSeq++;
    __msiActiveUtterance = null;
    try {
        if ('speechSynthesis' in window && typeof window.speechSynthesis.cancel === 'function') {
            window.speechSynthesis.cancel();
        }
    } catch (e) {}
    msiNotifySpeech();
};

function __msiCleanSpeech(text) {
    var s = String(text == null ? '' : text);
    // Strip invisible variation selectors and decorative symbols so TTS reads smoothly
    s = s.replace(/[\uFE0E\uFE0F\u200D]/g, '');
    if (currentLang === 'zh') {
        s = s.replace(/\//g, '和');
        s = s.replace(/[""'']/g, '');
    }
    return s.replace(/\s+/g, ' ').trim();
}

function speak(text, onEnd) {
    var cleaned = __msiCleanSpeech(text);
    if (!cleaned) {
        if (typeof onEnd === 'function') onEnd();
        return;
    }
    if ('speechSynthesis' in window) {
        __msiSpeakSeq++;
        var seq = __msiSpeakSeq;
        __msiActiveUtterance = null;
        window.speechSynthesis.cancel();
        var utterance = new SpeechSynthesisUtterance(cleaned);
        utterance.lang = currentLang === 'zh' ? 'zh-CN' : currentLang === 'my' ? 'ms-MY' : 'en-US';
        var cfg = window.msiVoiceCfg ? msiVoiceCfg() : { pitch: 1, rate: 0.9 };
        utterance.rate = cfg.rate;
        utterance.pitch = cfg.pitch;
        var chosen = window.msiVoiceFor ? msiVoiceFor() : null;
        if (chosen) {
            utterance.voice = chosen;
        } else if (currentLang === 'zh') {
            var voices = __msiVoices.length ? __msiVoices : __msiRefreshVoices();
            var chineseVoice = voices.find(function(v) { return v.lang && v.lang.indexOf('zh') !== -1 && v.lang.indexOf('CN') !== -1; });
            if (chineseVoice) utterance.voice = chineseVoice;
        }
        var finished = false;
        function done() {
            if (finished) return;
            finished = true;
            if (seq === __msiSpeakSeq) __msiActiveUtterance = null;
            msiNotifySpeech();
            if (seq === __msiSpeakSeq && typeof onEnd === 'function') onEnd();
        }
        utterance.onend = done;
        utterance.onerror = done;
        __msiActiveUtterance = utterance;
        window.speechSynthesis.speak(utterance);
        msiNotifySpeech();
    }
}

function msiAutoSpeak(text, onEnd) {
    if (!window.msiAutoRead || msiAutoRead()) speak(text, onEnd);
}

function speakText(elementId) {
    var el = document.getElementById(elementId);
    if (el) speak(el.textContent);
}

function speakCard(titleId, textId) {
    var tEl = document.getElementById(titleId);
    var bEl = document.getElementById(textId);
    if (!tEl && !bEl) return;
    var title = tEl ? tEl.textContent : '';
    var text = bEl ? bEl.textContent : '';
    var combined = (title && text) ? (title + '. ' + text) : (title || text);
    speak(combined);
}

// Scenario data - 23 items from the traffic light pages
var scenarioData = [
    // Green Light items (9 items)
    { image: '2.1 hug.jpg', answer: 'green' },
    { image: '2.2 suncream.jpg', answer: 'green' },
    { image: '2.2 highfive.jpg', answer: 'green' },
    { image: '2.2 standup.jpg', answer: 'green' },
    { image: '2.2 teacher.jpg', answer: 'green' },
    { image: '2.2 haircut.jpg', answer: 'green' },
    { image: '2.1 dentist.jpg', answer: 'green' },
    { image: '2.2 doctor.jpg', answer: 'green' },
    // Yellow Light items (7 items)
    { image: '2.2 yellow hug.jpg', answer: 'yellow' },
    { image: '2.2 pinch.jpg', answer: 'yellow' },
    { image: '2.2 hug too long.jpg', answer: 'yellow' },
    { image: '2.2 bump.jpg', answer: 'yellow' },
    { image: '2.2 teach.jpg', answer: 'yellow' },
    { image: '2.2 stretch.jpg', answer: 'yellow' },
    { image: '2.2 market.jpg', answer: 'yellow' },
    // Red Light items (8 items)
    { image: '2.1 harm.jpg', answer: 'red' },
    { image: '2.2 push.jpg', answer: 'red' },
    { image: '2.2 lap.jpg', answer: 'red' },
    { image: '2.2 touch private.jpg', answer: 'red' },
    { image: '2.2 touch him.jpg', answer: 'red' },
    { image: '2.2 show himself.jpg', answer: 'red' },
    { image: '2.2 look.jpg', answer: 'red' },
    { image: '2.2 hush.jpg', answer: 'red' }
];

// Shuffle array function
function shuffleArray(array) {
    var shuffled = array.slice();
    for (var i = shuffled.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var temp = shuffled[i];
        shuffled[i] = shuffled[j];
        shuffled[j] = temp;
    }
    return shuffled;
}

// Scenario text data
var scenarioTexts = {
    en: {
        '2.1 hug.jpg': 'A hug you want.',
        '2.1 dentist.jpg': 'A dentist\'s check-up with a parent present.',
        '2.2 suncream.jpg': 'Mom puts sunscreen on your face.',
        '2.2 highfive.jpg': 'High-five to celebrate.',
        '2.2 standup.jpg': 'Friend helps you stand up.',
        '2.2 teacher.jpg': 'Teacher lightly taps your shoulder to remind you.',
        '2.2 haircut.jpg': 'Hair stylist cuts your hair.',
        '2.2 doctor.jpg': 'Doctor listens to your chest with a stethoscope.',
        '2.2 yellow hug.jpg': 'A relative\'s hug feels too tight and uncomfortable.',
        '2.2 pinch.jpg': 'A relative pinches your cheek hard.',
        '2.2 hug too long.jpg': 'Friend hugs you too long during play.',
        '2.2 bump.jpg': 'A classmate reaches across your desk and takes your eraser without asking, and you are not sure it is okay.',
        '2.2 teach.jpg': 'Teacher keeps his hand on your shoulder for too long.',
        '2.2 stretch.jpg': 'Coach stretches you too hard.',
        '2.2 market.jpg': 'Stranger touches your hair.',
        '2.1 harm.jpg': 'Someone hits you or kicks you.',
        '2.2 push.jpg': 'Someone pushes you and doesn\'t stop after you say stop.',
        '2.2 lap.jpg': 'An adult you don\'t know well tells you to sit on their lap.',
        '2.2 touch private.jpg': 'Someone touches your private parts.',
        '2.2 touch him.jpg': 'Someone tells you to touch their private parts.',
        '2.2 show himself.jpg': 'Someone shows you pictures of private parts.',
        '2.2 look.jpg': 'Someone peeks at you through a gap in the door while you change clothes.',
        '2.2 hush.jpg': 'Someone threatens you to keep a touching secret.'
    },
    my: {
        '2.1 hug.jpg': 'Pelukan yang anda mahu.',
        '2.1 dentist.jpg': 'Pemeriksaan doktor gigi dengan ibu bapa hadir.',
        '2.2 suncream.jpg': 'Emak sapu losyen matahari di muka anda.',
        '2.2 highfive.jpg': 'Tepukan tangan tinggi untuk meraikan.',
        '2.2 standup.jpg': 'Rakan membantu anda berdiri.',
        '2.2 teacher.jpg': 'Guru menepuk bahu anda dengan ringan untuk mengingatkan anda.',
        '2.2 haircut.jpg': 'Jurugunting memotong rambut anda.',
        '2.2 doctor.jpg': 'Doktor mendengar dada anda dengan stetoskop.',
        '2.2 yellow hug.jpg': 'Pelukan saudara terasa terlalu ketat dan tidak selesa.',
        '2.2 pinch.jpg': 'Saudara mencubit pipi anda dengan kuat.',
        '2.2 hug too long.jpg': 'Rakan memeluk anda terlalu lama semasa bermain.',
        '2.2 bump.jpg': 'Seorang rakan mencapai merentasi meja anda dan mengambil pemadam anda tanpa bertanya, dan anda tidak pasti sama ada ia dibenarkan.',
        '2.2 teach.jpg': 'Guru meletakkan tangannya di bahu anda terlalu lama.',
        '2.2 stretch.jpg': 'Jurulatih meregangkan anda terlalu kuat.',
        '2.2 market.jpg': 'Orang asing menyentuh rambut anda.',
        '2.1 harm.jpg': 'Seseorang memukul atau menendang anda.',
        '2.2 push.jpg': 'Seseorang menolak anda dan tidak berhenti selepas anda kata stop.',
        '2.2 lap.jpg': 'Orang dewasa yang anda tidak kenali dengan baik mengarahkan anda duduk di pangkuannya.',
        '2.2 touch private.jpg': 'Seseorang menyentuh bahagian sulit anda.',
        '2.2 touch him.jpg': 'Seseorang mengarahkan anda menyentuh bahagian sulit mereka.',
        '2.2 show himself.jpg': 'Seseorang menunjukkan gambar bahagian sulit.',
        '2.2 look.jpg': 'Seseorang mengintai anda melalui celah pintu semasa anda bertukar pakaian.',
        '2.2 hush.jpg': 'Seseorang mengancam anda untuk menjaga rahsia sentuhan.'
    },
    zh: {
        '2.1 hug.jpg': '你想要的一个拥抱。',
        '2.1 dentist.jpg': '有家长陪同的牙科检查。',
        '2.2 suncream.jpg': '妈妈在你的脸上涂防晒霜。',
        '2.2 highfive.jpg': '庆祝时击掌。',
        '2.2 standup.jpg': '朋友帮你站起来。',
        '2.2 teacher.jpg': '老师轻轻拍拍你的肩膀提醒你。',
        '2.2 haircut.jpg': '理发师给你剪头发。',
        '2.2 doctor.jpg': '医生用听诊器听你的胸部。',
        '2.2 yellow hug.jpg': '亲戚的拥抱感觉太紧不舒服。',
        '2.2 pinch.jpg': '亲戚用力捏你的脸颊。',
        '2.2 hug too long.jpg': '玩耍时朋友抱你太久了。',
        '2.2 bump.jpg': '同学没有问你就伸手越过桌子拿走了你的橡皮，你不确定这样可不可以。',
        '2.2 teach.jpg': '老师把手放在你肩膀上太久了。',
        '2.2 stretch.jpg': '教练拉伸你太用力了。',
        '2.2 market.jpg': '陌生人摸你的头发。',
        '2.1 harm.jpg': '有人打你或踢你。',
        '2.2 push.jpg': '有人说停后还继续推你。',
        '2.2 lap.jpg': '你不熟悉的大人让你坐在他的腿上。',
        '2.2 touch private.jpg': '有人触碰你的隐私部位。',
        '2.2 touch him.jpg': '有人让你触摸他们的隐私部位。',
        '2.2 show himself.jpg': '有人给你看隐私部位的图片。',
        '2.2 look.jpg': '你换衣服时，有人从门缝偷看你。',
        '2.2 hush.jpg': '有人威胁你对触碰保密。'
    }
};

var shuffledScenarios = [];

// Scenario feedback texts
var scenarioFeedbacks = {
    en: {
        '2.1 hug.jpg': 'You want this hug yourself. It feels warm and happy. This is a Green Light.',
        '2.2 suncream.jpg': 'Before swimming, Mom puts sunscreen on your face. This is for your health. It\'s a Green Light.',
        '2.2 highfive.jpg': 'You and your friend both got good grades. You smile and high-five. This feels happy. It\'s a Green Light.',
        '2.2 standup.jpg': 'You fall on the playground. Your friend reaches out a hand to help you up. This is helping. It\'s a Green Light.',
        '2.2 teacher.jpg': 'You are distracted in class. The teacher gently taps your shoulder and says, "Look at the board." This is a kind reminder. It\'s a Green Light.',
        '2.2 haircut.jpg': 'You sit in the barber chair. The stylist touches your hair and neck. This is their job, and you agreed. It\'s a Green Light.',
        '2.1 dentist.jpg': 'The doctor is checking you for your health. Mom or Dad is right there. This is a Green Light.',
        '2.2 doctor.jpg': 'During a check-up, the doctor puts the stethoscope on your chest, over your clothes. This is safe and for your health. It\'s a Green Light.',
        '2.2 yellow hug.jpg': 'The relative hugs you too tight. You feel uncomfortable but aren\'t sure if you can say anything. This is a Yellow Light.',
        '2.2 pinch.jpg': 'At a family gathering, a grandpa you don\'t see often pinches your cheek hard and says, "So cute!" You feel uncomfortable but aren\'t sure if you can say anything. This is a Yellow Light.',
        '2.2 hug too long.jpg': 'You are playing around, and your friend hugs you but doesn\'t let go. You feel stuck and a little scared. Even if it\'s playing, this is a Yellow Light.',
        '2.2 bump.jpg': 'A classmate reaches across your desk and takes your eraser without asking. You are not sure if it is okay. You can say "Please ask first." If it keeps happening, tell a safe adult, like your teacher. This is a Yellow Light.',
        '2.2 teach.jpg': 'A teacher is talking to you and keeps their hand on your shoulder without taking it off. You feel a bit weird. This is a Yellow Light.',
        '2.2 stretch.jpg': 'After sports, the coach helps you stretch your legs, but they push too hard and it hurts. You can say "Gentle, please." This is a Yellow Light.',
        '2.2 market.jpg': 'At the supermarket, someone you don\'t know suddenly touches your hair and says, "So pretty!" You don\'t know why and feel strange. This is a Yellow Light.',
        '2.1 harm.jpg': 'Anyone is angry and punches your arm with their fist. This is a Red Light. Say "Stop! Don\'t hit me!" loudly, then tell a teacher.',
        '2.2 push.jpg': 'A friend pushes you. You say "Stop! I really mean stop!" but they keep going. This is a Red Light. Say "I said stop!" seriously, then walk away.',
        '2.2 lap.jpg': 'An adult you don\'t know well tells you to sit on their lap. You feel scared. This is a Red Light. Say "No!" immediately, then walk away.',
        '2.2 touch private.jpg': 'Someone touches the areas covered by your underwear or swimsuit. This is a Red Light. Say "No!" loudly, walk away immediately, and tell Mom or Dad.',
        '2.2 touch him.jpg': 'Anyone grabs your hand and makes you touch their swimsuit area. This is a Red Light. Say "No!" loudly, leave right away, and tell your parents.',
        '2.2 show himself.jpg': 'Anyone shows you a photo on their phone of a person without clothes, and says "Don\'t tell anyone." This is a Red Light. Don\'t look, walk away immediately, and tell a teacher.',
        '2.2 look.jpg': 'You are changing in a locker room. Someone looks at you through a gap in the door. This is a Red Light. Say "Get out!" loudly, then tell an adult.',
        '2.2 hush.jpg': 'Someone says "If you tell anyone I touched you, I will make things bad for you." This is a Red Light. Any touch that comes with a secret must be told to Mom or Dad right away.'
    },
    my: {
        '2.1 hug.jpg': 'Anda mahu pelukan ini sendiri. Ia rasa hangat dan gembira. Ini adalah Lampu Hijau.',
        '2.2 suncream.jpg': 'Sebelum berenang, Emak sapu losyen matahari di muka anda. Ini untuk kesihatan anda. Ia adalah Lampu Hijau.',
        '2.2 highfive.jpg': 'Anda dan rakan anda kedua-duanya dapat keputusan baik. Anda tersenyum dan tepuk tangan tinggi. Ia rasa gembira. Ia adalah Lampu Hijau.',
        '2.2 standup.jpg': 'Anda jatuh di padang permainan. Rakan anda menghulurkan tangan untuk membantu anda bangun. Ini adalah bantuan. Ia adalah Lampu Hijau.',
        '2.2 teacher.jpg': 'Anda tidak fokus di kelas. Guru dengan lembut menepuk bahu anda dan berkata, "Lihat papan hitam." Ini adalah peringatan yang baik. Ia adalah Lampu Hijau.',
        '2.2 haircut.jpg': 'Anda duduk di kerusi jurugunting. Jurugunting menyentuh rambut dan leher anda. Ini adalah kerja mereka, dan anda bersetuju. Ia adalah Lampu Hijau.',
        '2.1 dentist.jpg': 'Doktor sedang memeriksa anda untuk kesihatan anda. Emak atau Ayah ada di sana. Ini adalah Lampu Hijau.',
        '2.2 doctor.jpg': 'Semasa pemeriksaan, doktor meletakkan stetoskop di dada anda, di atas pakaian anda. Ini adalah selamat dan untuk kesihatan anda. Ia adalah Lampu Hijau.',
        '2.2 yellow hug.jpg': 'Saudara memeluk anda terlalu ketat. Anda rasa tidak selesa tetapi tidak pasti boleh kata apa-apa. Ini adalah Lampu Kuning.',
        '2.2 pinch.jpg': 'Di mesyuarat keluarga, datuk yang jarang anda jumpa mencubit pipi anda dengan kuat dan berkata, "Comelnya!" Anda rasa tidak selesa tetapi tidak pasti boleh kata apa-apa. Ini adalah Lampu Kuning.',
        '2.2 hug too long.jpg': 'Anda bermain-main, dan rakan anda memeluk anda tetapi tidak melepaskan. Anda rasa terperangkap dan sedikit takut. walaupun bermain, ini adalah Lampu Kuning.',
        '2.2 bump.jpg': 'Seorang rakan mencapai merentasi meja anda dan mengambil pemadam anda tanpa bertanya. Anda tidak pasti sama ada ia dibenarkan. Anda boleh kata "Sila tanya dahulu." Jika ia berterusan, beritahu orang dewasa yang selamat, seperti guru anda. Ini adalah Lampu Kuning.',
        '2.2 teach.jpg': 'Guru sedang berbual dengan anda dan meletakkan tangan mereka di bahu anda tanpa melepaskannya. Anda rasa sedikit pelik. Ini adalah Lampu Kuning.',
        '2.2 stretch.jpg': 'Selepas sukan, jurulatih membantu anda meregangkan kaki anda, tetapi mereka menolak terlalu kuat dan ia menyakitkan. Anda boleh berkata "Lembut, tolong." Ini adalah Lampu Kuning.',
        '2.2 market.jpg': 'Di pasar raya, seseorang yang anda tidak kenal secara tiba-tiba menyentuh rambut anda dan berkata, "Cantiknya!" Anda tidak tahu kenapa dan rasa pelik. Ini adalah Lampu Kuning.',
        '2.1 harm.jpg': 'Sesiapa yang marah dan memukul lengan anda dengan tinju. Ini adalah Lampu Merah. Katakan "Berhenti! Jangan pukul saya!" dengan kuat, kemudian beritahu guru.',
        '2.2 push.jpg': 'Rakan menolak anda. Anda kata "Berhenti! Saya betul-betul maksudkan berhenti!" tetapi mereka teruskan. Ini adalah Lampu Merah. Katakan "Saya kata berhenti!" dengan serius, kemudian berjalan pergi.',
        '2.2 lap.jpg': 'Orang dewasa yang anda tidak kenali dengan baik mengarahkan anda duduk di pangkuannya. Anda rasa takut. Ini adalah Lampu Merah. Katakan "Tidak!" dengan segera, kemudian berjalan pergi.',
        '2.2 touch private.jpg': 'Seseorang menyentuh bahagian yang ditutupi pakaian dalam atau pakaian renang anda. Ini adalah Lampu Merah. Katakan "Tidak!" dengan kuat, berjalan pergi dengan segera, dan beritahu Emak atau Ayah.',
        '2.2 touch him.jpg': 'Sesiapa memegang tangan anda dan memaksa anda menyentuh bahagian pakaian renang mereka. Ini adalah Lampu Merah. Katakan "Tidak!" dengan kuat, pergi dengan segera, dan beritahu ibu bapa anda.',
        '2.2 show himself.jpg': 'Sesiapa menunjukkan kepada anda foto di telefon mereka tentang orang tanpa pakaian, dan berkata "Jangan beritahu sesiapa." Ini adalah Lampu Merah. Jangan lihat, berjalan pergi dengan segera, dan beritahu guru.',
        '2.2 look.jpg': 'Anda bertukar di bilik persalinan. Seseorang melihat anda melalui celah pintu. Ini adalah Lampu Merah. Katakan "Keluar!" dengan kuat, kemudian beritahu orang dewasa.',
        '2.2 hush.jpg': 'Seseorang berkata "Jika anda beritahu sesiapa yang saya sentuh anda, saya akan buat benda jadi buruk untuk anda." Ini adalah Lampu Merah. Sebarang sentuhan yang datang dengan rahsia harus diberitahu kepada Emak atau Ayah dengan segera.'
    },
    zh: {
        '2.1 hug.jpg': '你自己想要这个拥抱。感觉温暖又开心。这是绿灯。',
        '2.2 suncream.jpg': '游泳前，妈妈在你的脸上涂防晒霜。这是为了你的健康。这是绿灯。',
        '2.2 highfive.jpg': '你和朋友都取得了好成绩。你们笑着击掌。感觉很开心。这是绿灯。',
        '2.2 standup.jpg': '你在操场上摔倒了。朋友伸出手帮你站起来。这是帮助别人。这是绿灯。',
        '2.2 teacher.jpg': '你在课堂上走神了。老师轻轻拍拍你的肩膀说："看黑板"。这是善意的提醒。这是绿灯。',
        '2.2 haircut.jpg': '你坐在理发椅上。理发师触碰你的头发和脖子。这是他们的工作，而且你同意了。这是绿灯。',
        '2.1 dentist.jpg': '医生正在检查你的健康。妈妈或爸爸就在旁边。这是绿灯。',
        '2.2 doctor.jpg': '在检查时，医生把听诊器放在你的胸口、衣服上面。这是安全的，为了你的健康。这是绿灯。',
        '2.2 yellow hug.jpg': '亲戚抱你抱得太紧了。你感觉不舒服但不确定能不能说什么。这是黄灯。',
        '2.2 pinch.jpg': '在家庭聚会上，你不常见的爷爷用力捏你的脸颊说："好可爱！"你感觉不舒服但不确定能不能说什么。这是黄灯。',
        '2.2 hug too long.jpg': '你们在玩耍时，朋友抱住你不放手。你感觉被困住了有点害怕。即使是玩耍，这也是黄灯。',
        '2.2 bump.jpg': '同学没有问你就伸手越过桌子拿走了你的橡皮。你不确定这样可不可以。你可以说“请先问我。”如果他继续这样，就告诉一位安全的大人，比如老师。这是黄灯。',
        '2.2 teach.jpg': '老师正在和你说话，把手一直放在你肩膀上没拿开。你感觉有点奇怪。这是黄灯。',
        '2.2 stretch.jpg': '运动后教练帮你拉伸腿，但他推得太用力很疼。你可以说"请轻一点"。这是黄灯。',
        '2.2 market.jpg': '在超市里，你不认识的陌生人突然摸你的头发说："好漂亮！"你不知道为什么感觉很奇怪。这是黄灯。',
        '2.1 harm.jpg': '有人生气地用拳头打你的手臂。这是红灯。大声说"停！不要打我！"，然后告诉老师。',
        '2.2 push.jpg': '朋友推你。你说"停！我真的很认真地说停！"但他们继续。这是红灯。认真地说"我说停！"，然后走开。',
        '2.2 lap.jpg': '你不熟悉的成年人让你坐在他的腿上。你感觉很害怕。这是红灯。立刻说"不！"，然后走开。',
        '2.2 touch private.jpg': '有人触碰你内衣或泳衣覆盖的部位。这是红灯。大声说"不！"，立刻走开，然后告诉妈妈或爸爸。',
        '2.2 touch him.jpg': '有人抓住你的手强迫你触碰他们的泳衣部位。这是红灯。大声说"不！"，立刻离开，然后告诉爸爸妈妈。',
        '2.2 show himself.jpg': '有人在手机上给你看一张没穿衣服的人的照片，说"不要告诉任何人"。这是红灯。不要看，立刻走开，然后告诉老师。',
        '2.2 look.jpg': '你在更衣室换衣服。有人通过门缝看你。这是红灯。大声说"出去！"，然后告诉大人。',
        '2.2 hush.jpg': '有人说"如果你告诉任何人我碰了你，我会让你倒霉"。这是红灯。任何带有保密的触碰都必须立即告诉妈妈或爸爸。'
    }
};

function resetScenarioState() {
    shuffledScenarios = shuffleArray(scenarioData);
    currentScenarioIndex = 0;
}

function speakScenarioText() {
    var currentImage = shuffledScenarios[currentScenarioIndex].image;
    var text = scenarioTexts[currentLang][currentImage] || '';
    speak(text);
}

function updateScenarioPage() {
    var t = translations[currentLang];
    document.getElementById('backFromScenarioText').textContent = t.back || 'Back';
    document.getElementById('scenarioTitle').textContent = t.scenarioTitle;
    document.getElementById('scenarioSubtitle').textContent = t.scenarioSubtitle;
    document.getElementById('scenarioListenBtn').textContent = '🔊 ' + (t.scenarioListen || 'Listen');
    document.getElementById('greenOptionText').textContent = t.greenOption;
    document.getElementById('yellowOptionText').textContent = t.yellowOption;
    document.getElementById('redOptionText').textContent = t.redOption;
    document.getElementById('nextScenarioText').textContent = t.nextScenario;
    document.getElementById('scenarioText').textContent = t.scenarioDefaultText || 'Tap to hear the scenario';
    
    // Load current scenario
    loadCurrentScenario();
}

function loadCurrentScenario() {
    if (currentScenarioIndex >= shuffledScenarios.length) {
        currentScenarioIndex = 0;
        shuffledScenarios = shuffleArray(scenarioData);
    }
    
    var currentScenario = shuffledScenarios[currentScenarioIndex];
    document.getElementById('scenarioImage').src = currentScenario.image;
    document.getElementById('scenarioProgress').textContent = (currentScenarioIndex + 1) + ' / ' + shuffledScenarios.length;
    
    // Check if this is the last scenario
    var isLastScenario = (currentScenarioIndex === shuffledScenarios.length - 1);
    
    // Reset UI
    document.getElementById('feedbackContainer').style.display = 'none';
    document.getElementById('greenOption').style.borderColor = '#E0E0E0';
    document.getElementById('greenOption').style.background = 'white';
    document.getElementById('yellowOption').style.borderColor = '#E0E0E0';
    document.getElementById('yellowOption').style.background = 'white';
    document.getElementById('redOption').style.borderColor = '#E0E0E0';
    document.getElementById('redOption').style.background = 'white';
    
    // Show/hide Back to Module button based on position
    document.getElementById('backToModuleScenarioBtn').style.display = isLastScenario ? 'inline-block' : 'none';
    document.getElementById('nextScenarioBtn').style.display = isLastScenario ? 'none' : 'inline-flex';
    
    // Update button text for current language
    var t = translations[currentLang];
    document.getElementById('scenarioListenBtn').textContent = '🔊 ' + (t.scenarioListen || 'Listen');
    document.getElementById('greenOptionText').textContent = t.greenOption;
    document.getElementById('yellowOptionText').textContent = t.yellowOption;
    document.getElementById('redOptionText').textContent = t.redOption;
    document.getElementById('nextScenarioText').textContent = t.nextScenario;
    document.getElementById('backToModuleScenarioText').textContent = t.backToModule || 'Back to Module';
    
    // Load scenario text
    var text = scenarioTexts[currentLang][currentScenario.image] || t.scenarioDefaultText || 'Tap to hear the scenario';
    document.getElementById('scenarioText').textContent = text;
    
    // Auto-play scenario text
    setTimeout(function() { (window.msiAutoSpeak || speak)(text); }, 500);
}

function selectAnswer(answer) {
    var currentScenario = shuffledScenarios[currentScenarioIndex];
    var correct = answer === currentScenario.answer;
    var t = translations[currentLang];
    var feedbackContainer = document.getElementById('feedbackContainer');
    var feedbackText = document.getElementById('feedbackText');
    var scenarioCard = document.getElementById('scenarioCard');
    
    // Highlight selected answer
    if (answer === 'green') {
        document.getElementById('greenOption').style.borderColor = correct ? '#357a38' : '#e51b0d';
        document.getElementById('greenOption').style.background = correct ? '#E8F5E9' : '#FFEBEE';
    } else if (answer === 'yellow') {
        document.getElementById('yellowOption').style.borderColor = correct ? '#FFC107' : '#e51b0d';
        document.getElementById('yellowOption').style.background = correct ? '#FFF8E1' : '#FFEBEE';
    } else if (answer === 'red') {
        document.getElementById('redOption').style.borderColor = correct ? '#357a38' : '#e51b0d';
        document.getElementById('redOption').style.background = correct ? '#E8F5E9' : '#FFEBEE';
    }
    
    // Get detailed feedback
    var feedback = scenarioFeedbacks[currentLang][currentScenario.image] || (correct ? t.correctAnswer : t.wrongAnswer);
    
    // Show feedback
    feedbackText.textContent = feedback;
    feedbackText.style.color = correct ? '#357a38' : '#e51b0d';
    feedbackContainer.dataset.result = correct ? 'ok' : 'wrong';
    feedbackContainer.style.display = 'block';
    
    // Show celebration for correct answers
    if (correct) {
        var celebrationDiv = document.createElement('div');
        celebrationDiv.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);font-size:80px;z-index:1000;animation:celebrationPop 1.5s ease-out forwards;';
        
        var correctText = currentLang === 'zh' ? '正确！' : (currentLang === 'my' ? 'Betul!' : 'Correct!');
        celebrationDiv.innerHTML = '🎉<br><span style="font-size:36px;color:#357a38;">' + correctText + '</span>';
        
        if (!document.getElementById('celebrationStyle')) {
            var style = document.createElement('style');
            style.id = 'celebrationStyle';
            style.textContent = '@keyframes celebrationPop { 0% { opacity:0; transform:translate(-50%,-50%) scale(0); } 20% { opacity:1; transform:translate(-50%,-50%) scale(1.2); } 40% { transform:translate(-50%,-50%) scale(1); } 100% { opacity:0; transform:translate(-50%,-50%) scale(1); } }';
            document.head.appendChild(style);
        }
        
        document.body.appendChild(celebrationDiv);
        setTimeout(function() { celebrationDiv.remove(); }, 1500);
    }
    
    // Speak feedback
    speak(feedback);
}

function loadNextScenario() {
    currentScenarioIndex++;
    loadCurrentScenario();
}

function backToModuleFromScenario() {
    renderSubModules(2); // Return to Module 2
}

function showFeedback(partKey, isPrivate) {
    var bt = bodyPartsTrans[currentLang];
    var partName = bt.parts[partKey] || partKey;
    var typeText = isPrivate ? bt.private : bt.public;
    
    var fbPop = document.getElementById('feedbackPopup');
    fbPop.classList.remove('is-clue');
    document.getElementById('feedbackIcon').textContent = isPrivate ? '🔒' : '🌟';
    document.getElementById('feedbackPopupText').textContent = partName;
    document.getElementById('feedbackLabel').textContent = typeText;
    fbPop.style.display = 'block';
    
    speak(partName + '. ' + typeText);
    // stays until the child taps Got it
}

function updateLanguage(lang) {
    document.documentElement.lang = lang === 'my' ? 'ms' : lang;
    currentLang = lang;
    var t = translations[lang];
    
    document.getElementById('welcomeTitle').textContent = t.welcomeTitle;
    document.getElementById('welcomeSubtitle').textContent = t.welcomeSubtitle;
    document.getElementById('startBtnText').textContent = t.startBtn;
    document.getElementById('contentsTitle').textContent = t.contentsTitle;
    document.getElementById('contentsSubtitle').textContent = t.contentsSubtitle;
    document.getElementById('homeText').textContent = t.home;
    document.getElementById('contentsText').textContent = t.contents;
    document.getElementById('parentText').textContent = t.parent;
    document.getElementById('portalTitle').textContent = t.portalTitle;
    document.getElementById('portalSubtitle').textContent = t.portalSubtitle;
    var langBtnEl = document.getElementById('langBtn');
    langBtnEl.innerHTML = '🌐 <span>' + t.langBtn + '</span><svg class="lang-chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    document.querySelectorAll('#langDropdown .lang-option').forEach(function(opt) {
        var active = opt.getAttribute('data-lang') === lang;
        opt.classList.toggle('active', active);
        opt.setAttribute('aria-checked', active ? 'true' : 'false');
    });
    document.getElementById('backText').textContent = t.back;
    document.getElementById('backToSubText').textContent = t.back;
    document.getElementById('setPassTitle').textContent = t.setPassTitle;
    document.getElementById('setPassDesc').textContent = t.setPassDesc;
    document.getElementById('enterPassTitle').textContent = t.enterPassTitle;
    document.getElementById('enterPassDesc').textContent = t.enterPassDesc;
    document.getElementById('savePasswordBtn').textContent = t.savePassBtn;
    document.getElementById('verifyPasswordBtn').textContent = t.verifyPassBtn;
    document.querySelectorAll('.menu-label').forEach(function(el) { var key = el.getAttribute('data-key'); if (t[key]) el.textContent = t[key]; });
    document.querySelectorAll('.portal-label').forEach(function(el) { var key = el.getAttribute('data-key'); if (t[key]) el.textContent = t[key]; });
    
    // Update body parts page
    document.querySelector('.gender-tab[data-gender="boy"]').textContent = '👦 ' + t.boy;
    document.querySelector('.gender-tab[data-gender="girl"]').textContent = '👧 ' + t.girl;
    document.getElementById('bpLegendPrivate').textContent = t.legendPrivate;
    document.getElementById('bpLegendPublic').textContent = t.legendPublic || 'Public';
    document.getElementById('bpInstruction').innerHTML = t.bpInstruction;
    
    // Update gender select modal if visible
    if (document.getElementById('genderSelectModal').style.display === 'flex') {
        document.getElementById('genderSelectTitle').textContent = t.genderSelectTitle;
        document.getElementById('genderSelectDesc').textContent = t.genderSelectDesc;
        document.getElementById('selectBoyText').textContent = t.boy;
        document.getElementById('selectGirlText').textContent = t.girl;
        document.getElementById('cancelGenderSelect').textContent = t.genderCancel;
    }
    
    // Update practice mode elements
    if (document.getElementById('bpPracticeInstruction')) {
        document.getElementById('bpPracticeInstruction').innerHTML = t.practiceInstruction;
        document.getElementById('bpPracticeLegendPrivate').textContent = t.legendPrivate;
        document.getElementById('backToLearningText').textContent = { en: 'Learn again', my: 'Belajar semula', zh: '再学一次' }[lang] || 'Learn again';
        document.getElementById('backToHomeText').textContent = { en: 'Done', my: 'Selesai', zh: '完成' }[lang] || 'Done';
        document.getElementById('nextPageText').textContent = t.nextPage;
    }
    
    // Update situations page elements
    if (document.getElementById('situationsTitle')) {
        document.getElementById('situationsTitle').textContent = t.situationsTitle;
        document.getElementById('situationsQuestion').textContent = t.situationsQuestion;
        document.getElementById('feedbackCorrectText').textContent = t.feedbackCorrect;
        document.getElementById('feedbackWrongText').textContent = t.feedbackWrong;
        document.getElementById('feedbackExplanation').textContent = t.feedbackExplanation;
        document.getElementById('feedbackWrongExplanation').textContent = t.feedbackWrongExp;
        document.getElementById('livingRoomLabel').textContent = t.livingRoom;
        document.getElementById('bedroomLabel').textContent = t.bedroom;
        document.getElementById('backToSubModuleText').textContent = t.backToSubModule;
        document.getElementById('nextSituationText').textContent = t.nextPage || 'Next Page';
    }
    
    // Update toilet page elements
    if (document.getElementById('toiletTitle')) {
        document.getElementById('toiletTitle').textContent = t.toiletTitle;
        document.getElementById('toiletQuestion').textContent = t.toiletQuestion;
        document.getElementById('toiletFeedbackCorrect').textContent = t.toiletFeedbackCorrect;
        document.getElementById('toiletFeedbackWrong').textContent = t.toiletFeedbackWrong;
        document.getElementById('toiletFeedbackExplanation').textContent = t.toiletFeedbackExp;
        document.getElementById('toiletWrongExplanation').textContent = t.toiletWrongExp;
        document.getElementById('doorOpenLabel').textContent = t.doorOpen;
        document.getElementById('doorClosedLabel').textContent = t.doorClosed;
        document.getElementById('backFromToiletText').textContent = t.backFromToilet;
        document.getElementById('nextShowerText').textContent = t.nextPage || 'Next Page';
    }
    
    // Update shower page elements
    if (document.getElementById('showerTitle')) {
        document.getElementById('showerTitle').textContent = t.showerTitle;
        document.getElementById('showerQuestion').textContent = t.showerQuestion;
        document.getElementById('showerFeedbackCorrect').textContent = t.showerFeedbackCorrect;
        document.getElementById('showerFeedbackWrong').textContent = t.showerFeedbackWrong;
        document.getElementById('showerFeedbackExplanation').textContent = t.showerFeedbackExp;
        document.getElementById('showerWrongExplanation').textContent = t.showerWrongExp;
        document.getElementById('showerPublicLabel').textContent = t.showerPublic;
        document.getElementById('showerPrivateLabel').textContent = t.showerPrivate;
        document.getElementById('backFromShowerText').textContent = t.backFromShower;
    }
    
    // Update underwear page elements
    if (document.getElementById('underwearTitle')) {
        document.getElementById('underwearTitle').textContent = t.underwearTitle;
        document.getElementById('underwearQuestion').textContent = t.underwearQuestion;
        document.getElementById('underwearFeedbackCorrect').textContent = t.underwearFeedbackCorrect;
        document.getElementById('underwearFeedbackWrong').textContent = t.underwearFeedbackWrong;
        document.getElementById('underwearFeedbackExplanation').textContent = t.underwearFeedbackExp;
        document.getElementById('underwearWrongExplanation').textContent = t.underwearWrongExp;
        document.getElementById('classroomLabel').textContent = t.underwearClassroom;
        document.getElementById('underwearBedroomLabel').textContent = t.underwearBedroom;
        document.getElementById('backFromUnderwearText').textContent = t.backFromUnderwear;
        document.getElementById('nextUnderwearText').textContent = t.nextPage || 'Next Page';
    }
    
    // Update discuss page elements
    if (document.getElementById('discussTitle')) {
        document.getElementById('discussTitle').textContent = t.discussTitle;
        document.getElementById('discussQuestion').textContent = t.discussQuestion;
        document.getElementById('discussFeedbackCorrect').textContent = t.discussFeedbackCorrect;
        document.getElementById('discussFeedbackWrong').textContent = t.discussFeedbackWrong;
        document.getElementById('discussFeedbackExplanation').textContent = t.discussFeedbackExp;
        document.getElementById('discussWrongExplanation').textContent = t.discussWrongExp;
        document.getElementById('eatingLabel').textContent = t.eatingDuring;
        document.getElementById('secretLabel').textContent = t.secretPrivately;
        document.getElementById('backFromDiscussText').textContent = t.backFromDiscuss;
        document.getElementById('nextDiscussText').textContent = t.nextPage || 'Next Page';
    }
    
    // Update picture page elements
    if (document.getElementById('pictureTitle')) {
        document.getElementById('pictureTitle').textContent = t.pictureTitle;
        document.getElementById('pictureQuestion').textContent = t.pictureQuestion;
        document.getElementById('pictureFeedbackCorrect').textContent = t.pictureFeedbackCorrect;
        document.getElementById('pictureFeedbackWrong').textContent = t.pictureFeedbackWrong;
        document.getElementById('pictureFeedbackExplanation').textContent = t.pictureFeedbackExp;
        document.getElementById('pictureWrongExplanation').textContent = t.pictureWrongExp;
        document.getElementById('sendingLabel').textContent = t.sendingPicture;
        document.getElementById('tellingLabel').textContent = t.tellingAdult;
        document.getElementById('backFromPictureText').textContent = t.backFromPicture;
        document.getElementById('nextPictureText').textContent = t.nextPage || 'Next Page';
    }
    
    // Update video page elements
    if (document.getElementById('videoTitle')) {
        document.getElementById('videoTitle').textContent = t.videoTitle;
        document.getElementById('videoQuestion').textContent = t.videoQuestion;
        document.getElementById('videoFeedbackCorrect').textContent = t.videoFeedbackCorrect;
        document.getElementById('videoFeedbackWrong').textContent = t.videoFeedbackWrong;
        document.getElementById('videoFeedbackExplanation').textContent = t.videoFeedbackExp;
        document.getElementById('videoWrongExplanation').textContent = t.videoWrongExp;
        document.getElementById('messyLabel').textContent = t.messyRoom;
        document.getElementById('tidyLabel').textContent = t.tidyRoom;
        document.getElementById('backFromVideoText').textContent = t.backFromVideo;
        document.getElementById('completeVideoText').textContent = t.completeVideo;
    }
    
    // Update Types of Touch page elements
    if (document.getElementById('typesOfTouchPage') && document.getElementById('typesOfTouchPage').style.display !== 'none') {
        document.getElementById('backFromTypesText').textContent = t.back;
        document.getElementById('typesOfTouchTitle').textContent = t.typesOfTouchTitle;
        document.getElementById('typesOfTouchSubtitle').textContent = t.typesOfTouchSubtitle;
        document.getElementById('touchFriendlyTitle').textContent = t.touchFriendlyTitle;
        document.getElementById('touchFriendlyText').textContent = t.touchFriendlyText;
        document.getElementById('touchCaringTitle').textContent = t.touchCaringTitle;
        document.getElementById('touchCaringText').textContent = t.touchCaringText;
        document.getElementById('touchMedicalTitle').textContent = t.touchMedicalTitle;
        document.getElementById('touchMedicalText').textContent = t.touchMedicalText;
        document.getElementById('touchHarmfulTitle').textContent = t.touchHarmfulTitle;
        document.getElementById('touchHarmfulText').textContent = t.touchHarmfulText;
    }
    
    // Update Green Light page elements
    if (document.getElementById('greenLightPage') && document.getElementById('greenLightPage').style.display !== 'none') {
        document.getElementById('backFromGreenLightText').textContent = t.backFromGreenLight;
        document.getElementById('greenLightBadge').textContent = lang === 'zh' ? '绿灯' : (lang === 'my' ? 'LAMPU HIJAU' : 'GREEN LIGHT');
        document.getElementById('greenLightTitle').textContent = t.greenLightTitle;
        document.getElementById('greenLightSubtitle').textContent = t.greenLightSubtitle;
        document.getElementById('greenHugTitle').textContent = t.greenHugTitle;
        document.getElementById('greenHugText').textContent = t.greenHugText;
        document.getElementById('greenSunscreenTitle').textContent = t.greenSunscreenTitle;
        document.getElementById('greenSunscreenText').textContent = t.greenSunscreenText;
        document.getElementById('greenHighfiveTitle').textContent = t.greenHighfiveTitle;
        document.getElementById('greenHighfiveText').textContent = t.greenHighfiveText;
        document.getElementById('greenStandupTitle').textContent = t.greenStandupTitle;
        document.getElementById('greenStandupText').textContent = t.greenStandupText;
        document.getElementById('nextGreenLightText').textContent = t.nextGreenLight;
    }
    
    // Update Green Light page 2 elements
    if (document.getElementById('greenLightPage2') && document.getElementById('greenLightPage2').style.display !== 'none') {
        document.getElementById('backFromGreenLight2Text').textContent = t.backFromGreenLight2;
        document.getElementById('greenLight2Badge').textContent = lang === 'zh' ? '绿灯' : (lang === 'my' ? 'LAMPU HIJAU' : 'GREEN LIGHT');
        document.getElementById('greenLight2Title').textContent = t.green2Title;
        document.getElementById('greenLight2Subtitle').textContent = t.green2Subtitle;
        document.getElementById('greenTeacherTitle').textContent = t.greenTeacherTitle;
        document.getElementById('greenTeacherText').textContent = t.greenTeacherText;
        document.getElementById('greenHaircutTitle').textContent = t.greenHaircutTitle;
        document.getElementById('greenHaircutText').textContent = t.greenHaircutText;
        document.getElementById('greenDentistTitle').textContent = t.greenDentistTitle;
        document.getElementById('greenDentistText').textContent = t.greenDentistText;
        document.getElementById('greenDoctorTitle').textContent = t.greenDoctorTitle;
        document.getElementById('greenDoctorText').textContent = t.greenDoctorText;
        document.getElementById('nextGreenLight2Text').textContent = t.nextYellowLight;
    }
    
    // Update Yellow Light page elements
    if (document.getElementById('yellowLightPage') && document.getElementById('yellowLightPage').style.display !== 'none') {
        document.getElementById('backFromYellowLightText').textContent = t.backFromYellowLight;
        document.getElementById('yellowLightBadge').textContent = lang === 'zh' ? '黄灯' : (lang === 'my' ? 'LAMPU KUNING' : 'YELLOW LIGHT');
        document.getElementById('yellowLightTitle').textContent = t.yellowLightTitle;
        document.getElementById('yellowLightSubtitle').textContent = t.yellowLightSubtitle;
        document.getElementById('yellowTightHugTitle').textContent = t.yellowTightHugTitle;
        document.getElementById('yellowTightHugText').textContent = t.yellowTightHugText;
        document.getElementById('yellowPinchTitle').textContent = t.yellowPinchTitle;
        document.getElementById('yellowPinchText').textContent = t.yellowPinchText;
        document.getElementById('yellowLongHugTitle').textContent = t.yellowLongHugTitle;
        document.getElementById('yellowLongHugText').textContent = t.yellowLongHugText;
        document.getElementById('yellowBumpTitle').textContent = t.yellowBumpTitle;
        document.getElementById('yellowBumpText').textContent = t.yellowBumpText;
        document.getElementById('nextYellowLightBtnText').textContent = t.nextYellowLight;
    }
    
    // Update Yellow Light page 2 elements
    if (document.getElementById('yellowLightPage2') && document.getElementById('yellowLightPage2').style.display !== 'none') {
        document.getElementById('backFromYellowLight2Text').textContent = t.backFromYellowLight2;
        document.getElementById('nextYellowLight2BtnText').textContent = t.nextYellowLight2;
        document.getElementById('yellowLight2Badge').textContent = lang === 'zh' ? '黄灯' : (lang === 'my' ? 'LAMPU KUNING' : 'YELLOW LIGHT');
        document.getElementById('yellowLight2Title').textContent = t.yellow2Title;
        document.getElementById('yellowLight2Subtitle').textContent = t.yellow2Subtitle;
        document.getElementById('yellowTeachTitle').textContent = t.yellowTeachTitle;
        document.getElementById('yellowTeachText').textContent = t.yellowTeachText;
        document.getElementById('yellowStretchTitle').textContent = t.yellowStretchTitle;
        document.getElementById('yellowStretchText').textContent = t.yellowStretchText;
        document.getElementById('yellowHairTitle').textContent = t.yellowHairTitle;
        document.getElementById('yellowHairText').textContent = t.yellowHairText;
    }
    
    // Update Red Light page elements
    if (document.getElementById('redLightPage') && document.getElementById('redLightPage').style.display !== 'none') {
        document.getElementById('backFromRedLightText').textContent = t.backFromRedLight;
        document.getElementById('redLightBadge').textContent = lang === 'zh' ? '红灯' : (lang === 'my' ? 'LAMPU MERAH' : 'RED LIGHT');
        document.getElementById('redLightTitle').textContent = t.redLightTitle;
        document.getElementById('redLightSubtitle').textContent = t.redLightSubtitle;
        document.getElementById('redHitTitle').textContent = t.redHitTitle;
        document.getElementById('redHitText').textContent = t.redHitText;
        document.getElementById('redPushTitle').textContent = t.redPushTitle;
        document.getElementById('redPushText').textContent = t.redPushText;
        document.getElementById('redLapTitle').textContent = t.redLapTitle;
        document.getElementById('redLapText').textContent = t.redLapText;
        document.getElementById('redPrivateTitle').textContent = t.redPrivateTitle;
        document.getElementById('redPrivateText').textContent = t.redPrivateText;
    }
    
    // Update Red Light page 2 elements
    if (document.getElementById('redLightPage2') && document.getElementById('redLightPage2').style.display !== 'none') {
        document.getElementById('backFromRedLight2Text').textContent = t.backFromRedLight2;
        document.getElementById('backToModuleRedLightText').textContent = t.backToModuleRedLight;
        document.getElementById('redLight2Badge').textContent = lang === 'zh' ? '红灯' : (lang === 'my' ? 'LAMPU MERAH' : 'RED LIGHT');
        document.getElementById('redLight2Title').textContent = t.redLight2Title;
        document.getElementById('redLight2Subtitle').textContent = t.redLight2Subtitle;
        document.getElementById('redTouchPrivateTitle').textContent = t.redTouchPrivateTitle;
        document.getElementById('redTouchPrivateText').textContent = t.redTouchPrivateText;
        document.getElementById('redShowPictureTitle').textContent = t.redShowPictureTitle;
        document.getElementById('redShowPictureText').textContent = t.redShowPictureText;
        document.getElementById('redLookChangeTitle').textContent = t.redLookChangeTitle;
        document.getElementById('redLookChangeText').textContent = t.redLookChangeText;
        document.getElementById('redSecretTitle').textContent = t.redSecretTitle;
        document.getElementById('redSecretText').textContent = t.redSecretText;
        document.getElementById('backToModuleRedLightText').textContent = t.backToModuleRedLight;
    }
    
    // Update Scenario page elements
    if (document.getElementById('scenarioPage') && document.getElementById('scenarioPage').style.display !== 'none') {
        updateScenarioPage();
        document.getElementById('backToModuleScenarioText').textContent = t.backToModule || 'Back to Module';
    }
    
    // Update Skill Trainer page elements
    if (document.getElementById('skillTrainerPage') && document.getElementById('skillTrainerPage').style.display !== 'none') {
        updateSkillTrainerPage();
    }
    
    // Update Emotion Happy page elements
    if (document.getElementById('emotionHappyPage') && document.getElementById('emotionHappyPage').style.display !== 'none') {
        updateEmotionHappyPage();
    }
    
    // Update Body Emotion Happy page elements
    if (document.getElementById('bodyEmotionHappyPage') && document.getElementById('bodyEmotionHappyPage').style.display !== 'none') {
        updateBodyEmotionHappyPage();
    }
    
    // Update Body Emotion Sad page elements
    if (document.getElementById('bodyEmotionSadPage') && document.getElementById('bodyEmotionSadPage').style.display !== 'none') {
        updateBodyEmotionSadPage();
    }
    
    // Update Body Emotion Angry page elements
    if (document.getElementById('bodyEmotionAngryPage') && document.getElementById('bodyEmotionAngryPage').style.display !== 'none') {
        updateBodyEmotionAngryPage();
    }
    
    // Update Body Emotion Scared page elements
    if (document.getElementById('bodyEmotionScaredPage') && document.getElementById('bodyEmotionScaredPage').style.display !== 'none') {
        updateBodyEmotionScaredPage();
    }
    
    // Update Social Scenario page elements
    if (document.getElementById('socialScenarioPage') && document.getElementById('socialScenarioPage').style.display !== 'none') {
        updateSocialScenarioPage();
    }
    
    // Update Social Scenario 2 page elements
    if (document.getElementById('socialScenario2Page') && document.getElementById('socialScenario2Page').style.display !== 'none') {
        updateSocialScenario2Page();
    }
    
    // Update Social Scenario 3 page elements
    if (document.getElementById('socialScenario3Page') && document.getElementById('socialScenario3Page').style.display !== 'none') {
        updateSocialScenario3Page();
    }
    
    // Update Social Scenario 4 page elements
    if (document.getElementById('socialScenario4Page') && document.getElementById('socialScenario4Page').style.display !== 'none') {
        updateSocialScenario4Page();
    }
    
    // Update Deep Breathing page elements
    if (document.getElementById('deepBreathingPage') && document.getElementById('deepBreathingPage').style.display !== 'none') {
        updateDeepBreathingPage();
    }
    
    // Update Emotion Match page elements
    if (document.getElementById('emotionMatchPage') && document.getElementById('emotionMatchPage').style.display !== 'none') {
        updateEmotionMatchPage();
    }
    
    // Update Emotion Sad page elements
    if (document.getElementById('emotionSadPage') && document.getElementById('emotionSadPage').style.display !== 'none') {
        updateEmotionSadPage();
    }
    
    // Update Emotion Sad Match page elements
    if (document.getElementById('emotionSadMatchPage') && document.getElementById('emotionSadMatchPage').style.display !== 'none') {
        updateEmotionSadMatchPage();
    }
    
    // Update Emotion Angry page elements
    if (document.getElementById('emotionAngryPage') && document.getElementById('emotionAngryPage').style.display !== 'none') {
        updateEmotionAngryPage();
    }
    
    // Update Emotion Angry Match page elements
    if (document.getElementById('emotionAngryMatchPage') && document.getElementById('emotionAngryMatchPage').style.display !== 'none') {
        updateEmotionAngryMatchPage();
    }
    
    // Update Emotion Scared page elements
    if (document.getElementById('emotionScaredPage') && document.getElementById('emotionScaredPage').style.display !== 'none') {
        updateEmotionScaredPage();
    }
    
    // Update Emotion Scared Match page elements
    if (document.getElementById('emotionScaredMatchPage') && document.getElementById('emotionScaredMatchPage').style.display !== 'none') {
        updateEmotionScaredMatchPage();
    }
    
    // Update Grounding page elements
    if (document.getElementById('groundingPage') && document.getElementById('groundingPage').style.display !== 'none') {
        updateGroundingPage();
    }
    
    // Update Common Changes Body Growth page elements
    if (document.getElementById('commonChangesBodyGrowthPage') && document.getElementById('commonChangesBodyGrowthPage').style.display !== 'none') {
        updateCommonChangesBodyGrowthPage();
    }
    
    // Update Common Changes Hair Changes page elements
    if (document.getElementById('commonChangesHairChangesPage') && document.getElementById('commonChangesHairChangesPage').style.display !== 'none') {
        updateCommonChangesHairChangesPage();
    }
    
    // Update Common Changes Skin Changes page elements
    if (document.getElementById('commonChangesSkinChangesPage') && document.getElementById('commonChangesSkinChangesPage').style.display !== 'none') {
        updateCommonChangesSkinChangesPage();
    }
    
    // Update Common Changes Emotional Changes page elements
    if (document.getElementById('commonChangesEmotionalChangesPage') && document.getElementById('commonChangesEmotionalChangesPage').style.display !== 'none') {
        updateCommonChangesEmotionalChangesPage();
    }
    
    // Update Common Changes Other Changes page elements
    if (document.getElementById('commonChangesOtherChangesPage') && document.getElementById('commonChangesOtherChangesPage').style.display !== 'none') {
        updateCommonChangesOtherChangesPage();
    }
    
    // Update Morning Hygiene page elements
    if (document.getElementById('morningHygienePage') && document.getElementById('morningHygienePage').style.display !== 'none') {
        updateMorningHygienePage();
    }
    
    // Update Morning Hygiene page 2 elements
    if (document.getElementById('morningHygienePage2') && document.getElementById('morningHygienePage2').style.display !== 'none') {
        updateMorningHygienePage2();
    }
    
    // Update Toilet Routine page elements
    if (document.getElementById('toiletRoutinePage') && document.getElementById('toiletRoutinePage').style.display !== 'none') {
        updateToiletRoutinePage();
    }
    
    // Update Hand Washing page elements
    if (document.getElementById('handWashingPage') && document.getElementById('handWashingPage').style.display !== 'none') {
        updateHandWashingPage();
    }
    
    // Update Hand Washing Quiz page elements
    if (document.getElementById('handWashingQuizPage') && document.getElementById('handWashingQuizPage').style.display !== 'none') {
        updateHandWashingQuizPage();
    }
    
    // Update Voice Changes page elements
    if (document.getElementById('voiceChangesPage') && document.getElementById('voiceChangesPage').style.display !== 'none') {
        updateVoiceChangesPage();
    }
    
    // Update Tooth Brushing page elements
    if (document.getElementById('toothBrushingPage') && document.getElementById('toothBrushingPage').style.display !== 'none') {
        updateToothBrushingPage();
    }
    
    // Update Tooth Brushing Quiz page elements
    if (document.getElementById('toothBrushingQuizPage') && document.getElementById('toothBrushingQuizPage').style.display !== 'none') {
        updateToothBrushingQuizPage();
    }
    
    // Update Shower Steps page elements
    if (document.getElementById('showerStepsPage') && document.getElementById('showerStepsPage').style.display !== 'none') {
        updateShowerStepsPage();
    }
    
    // Update Complete Learning page elements
    if (document.getElementById('completeLearningPage') && document.getElementById('completeLearningPage').style.display !== 'none') {
        updateCompleteLearningPage();
    }
    
    // Update Wet Dream page elements
    if (document.getElementById('wetDreamPage') && document.getElementById('wetDreamPage').style.display !== 'none') {
        updateWetDreamPage();
    }
    
    // Update Masturbation Rules page elements
    if (document.getElementById('masturbationRulesPage') && document.getElementById('masturbationRulesPage').style.display !== 'none') {
        updateMasturbationRulesPage();
    }
    
    // Update Masturbation Hygiene page elements
    if (document.getElementById('masturbationHygienePage') && document.getElementById('masturbationHygienePage').style.display !== 'none') {
        updateMasturbationHygienePage();
    }
    
    // Update Masturbation Privacy page elements
    if (document.getElementById('masturbationPrivacyPage') && document.getElementById('masturbationPrivacyPage').style.display !== 'none') {
        updateMasturbationPrivacyPage();
    }
    
    // Update Breast Development page elements
    if (document.getElementById('breastDevelopmentPage') && document.getElementById('breastDevelopmentPage').style.display !== 'none') {
        updateBreastDevelopmentPage();
    }
    
    // Update Menstruation page elements
    if (document.getElementById('menstruationPage') && document.getElementById('menstruationPage').style.display !== 'none') {
        updateMenstruationPage();
    }
    
    // Update Relationship Categorisation page elements
    if (document.getElementById('relationshipCategorisationPage') && document.getElementById('relationshipCategorisationPage').style.display !== 'none') {
        updateRelationshipCategorisationPage();
    }
    
    // Update Relationship Practice page elements
    if (document.getElementById('relationshipPracticePage') && document.getElementById('relationshipPracticePage').style.display !== 'none') {
        updatePracticePage();
    }
    
    // Update Boundaries Rules page elements
    if (document.getElementById('boundariesRulesPage') && document.getElementById('boundariesRulesPage').style.display !== 'none') {
        updateBoundariesRulesPage();
    }
    
    // Update Parent Handbook page elements
    if (document.getElementById('parentHandbookPage') && document.getElementById('parentHandbookPage').style.display !== 'none') {
        updateParentHandbookPage();
    }
    
    // Update Parent Handbook page 2 elements
    if (document.getElementById('parentHandbookPage2') && document.getElementById('parentHandbookPage2').style.display !== 'none') {
        updateParentHandbookPage2();
    }
    
    // Update Parent Handbook page 3 elements
    if (document.getElementById('parentHandbookPage3') && document.getElementById('parentHandbookPage3').style.display !== 'none') {
        updateParentHandbookPage3();
    }
    
    // Update Parent Handbook page 4 elements
    if (document.getElementById('parentHandbookPage4') && document.getElementById('parentHandbookPage4').style.display !== 'none') {
        updateParentHandbookPage4();
    }
    
    // Update Showering Quiz page elements
    if (document.getElementById('showeringQuizPage') && document.getElementById('showeringQuizPage').style.display !== 'none') {
        updateShoweringQuizPage();
    }
    
    if (currentPage === 'subModule' && currentModuleId) {
        renderSubModules(currentModuleId);
    }
}

function updateContentsPage() {
    var t = translations[currentLang];
    document.getElementById('contentsTitle').textContent = t.contentsTitle;
    document.getElementById('contentsSubtitle').textContent = t.contentsSubtitle;
    document.querySelectorAll('.menu-label').forEach(function(el) { var key = el.getAttribute('data-key'); if (t[key]) el.textContent = t[key]; });
}

function showPage(pageId) {
    
    // Track previous page before switching
    if (currentPage && currentPage !== pageId) {
        previousPage = currentPage;
        previousPageParams = { moduleId: currentModuleId };
    }
    
    document.getElementById('welcome').style.display = 'none';
    document.getElementById('contents').style.display = 'none';
    document.getElementById('subModulePage').style.display = 'none';
    document.getElementById('bodyPartsPage').style.display = 'none';
    document.getElementById('parentPortal').style.display = 'none';
    document.getElementById('progressReportPage').style.display = 'none';
    document.getElementById('situationsPage').style.display = 'none';
    document.getElementById('toiletPage').style.display = 'none';
    document.getElementById('showerPage').style.display = 'none';
    document.getElementById('underwearPage').style.display = 'none';
    document.getElementById('discussPage').style.display = 'none';
    document.getElementById('picturePage').style.display = 'none';
    document.getElementById('videoPage').style.display = 'none';
    document.getElementById('typesOfTouchPage').style.display = 'none';
    document.getElementById('greenLightPage').style.display = 'none';
    document.getElementById('greenLightPage2').style.display = 'none';
    document.getElementById('yellowLightPage').style.display = 'none';
    document.getElementById('yellowLightPage2').style.display = 'none';
    document.getElementById('redLightPage').style.display = 'none';
    document.getElementById('redLightPage2').style.display = 'none';
    document.getElementById('skillTrainerPage').style.display = 'none';
    document.getElementById('scenarioPage').style.display = 'none';
    document.getElementById('emotionHappyPage').style.display = 'none';
    document.getElementById('emotionMatchPage').style.display = 'none';
    document.getElementById('emotionSadPage').style.display = 'none';
    document.getElementById('emotionSadMatchPage').style.display = 'none';
    document.getElementById('emotionAngryPage').style.display = 'none';
    document.getElementById('emotionAngryMatchPage').style.display = 'none';
    document.getElementById('emotionScaredPage').style.display = 'none';
    document.getElementById('emotionScaredMatchPage').style.display = 'none';
    document.getElementById('bodyEmotionHappyPage').style.display = 'none';
    document.getElementById('bodyEmotionSadPage').style.display = 'none';
    document.getElementById('bodyEmotionAngryPage').style.display = 'none';
    document.getElementById('bodyEmotionScaredPage').style.display = 'none';
    document.getElementById('socialScenarioPage').style.display = 'none';
    document.getElementById('socialScenario2Page').style.display = 'none';
    document.getElementById('socialScenario3Page').style.display = 'none';
    document.getElementById('socialScenario4Page').style.display = 'none';
    document.getElementById('deepBreathingPage').style.display = 'none';
    document.getElementById('groundingPage').style.display = 'none';
    document.getElementById('commonChangesBodyGrowthPage').style.display = 'none';
    document.getElementById('commonChangesHairChangesPage').style.display = 'none';
    document.getElementById('commonChangesSkinChangesPage').style.display = 'none';
    document.getElementById('commonChangesEmotionalChangesPage').style.display = 'none';
    document.getElementById('commonChangesOtherChangesPage').style.display = 'none';
    document.getElementById('parentHandbookPage').style.display = 'none';
    document.getElementById('parentHandbookPage2').style.display = 'none';
    document.getElementById('parentHandbookPage3').style.display = 'none';
    document.getElementById('parentHandbookPage4').style.display = 'none';
    document.getElementById('morningHygienePage').style.display = 'none';
    document.getElementById('morningHygienePage2').style.display = 'none';
    document.getElementById('toiletRoutinePage').style.display = 'none';
    document.getElementById('handWashingPage').style.display = 'none';
    document.getElementById('handWashingQuizPage').style.display = 'none';
    document.getElementById('toothBrushingPage').style.display = 'none';
    document.getElementById('toothBrushingQuizPage').style.display = 'none';
    document.getElementById('showeringQuizPage').style.display = 'none';
    document.getElementById('voiceChangesPage').style.display = 'none';
    document.getElementById('wetDreamPage').style.display = 'none';
    document.getElementById('masturbationRulesPage').style.display = 'none';
    document.getElementById('masturbationHygienePage').style.display = 'none';
    document.getElementById('masturbationPrivacyPage').style.display = 'none';
    document.getElementById('breastDevelopmentPage').style.display = 'none';
    document.getElementById('menstruationPage').style.display = 'none';
    document.getElementById('relationshipCategorisationPage').style.display = 'none';
    document.getElementById('relationshipPracticePage').style.display = 'none';
    document.getElementById('boundariesRulesPage').style.display = 'none';
    document.getElementById('showerStepsPage').style.display = 'none';
    document.getElementById('completeLearningPage').style.display = 'none';
    document.getElementById('gamesListPage').style.display = 'none';
    document.getElementById('gamePlayPage').style.display = 'none';
    document.getElementById('voiceNextPasswordModal').style.display = 'none';
    document.getElementById('girlPasswordModal').style.display = 'none';
    if (window.msiConsequence) msiConsequence.hide(true);
    document.getElementById('homeBtn').style.background = 'transparent';
    document.getElementById('contentsBtn').style.background = 'transparent';
    document.getElementById('parentBtn').style.background = 'transparent';
    currentPage = pageId;
    
    if (pageId === 'welcome') { 
        document.getElementById('welcome').style.display = 'flex'; 
        document.getElementById('homeBtn').style.background = '#E3F2FD'; 
    }
    else if (pageId === 'contents') { 
        document.getElementById('contents').style.display = 'block'; 
        document.getElementById('contentsBtn').style.background = '#E3F2FD'; 
        updateContentsPage();
    }
    else if (pageId === 'subModule') { 
        document.getElementById('subModulePage').style.display = 'block'; 
    }
    else if (pageId === 'bodyParts') { 
        document.getElementById('bodyPartsPage').style.display = 'block';
        // Auto-play the instruction
        var t = translations[currentLang];
        msiAutoSpeak(t.bpInstruction.replace(/<[^>]*>/g, ''));
    }
    else if (pageId === 'situations') { 
        document.getElementById('situationsPage').style.display = 'block';
        document.getElementById('situationsPage').scrollTop = 0;
        document.getElementById('toiletPage').style.display = 'none';
        document.getElementById('showerPage').style.display = 'none';
        document.getElementById('underwearPage').style.display = 'none';
        document.getElementById('discussPage').style.display = 'none';
        document.getElementById('picturePage').style.display = 'none';
        document.getElementById('videoPage').style.display = 'none';
        // Auto-play the question
        var t = translations[currentLang];
        msiAutoSpeak(t.situationsQuestion);
    }
    else if (pageId === 'toilet') { 
        document.getElementById('situationsPage').style.display = 'none';
        document.getElementById('toiletPage').style.display = 'block';
        document.getElementById('showerPage').style.display = 'none';
        document.getElementById('underwearPage').style.display = 'none';
        document.getElementById('discussPage').style.display = 'none';
        document.getElementById('picturePage').style.display = 'none';
        document.getElementById('videoPage').style.display = 'none';
        // Auto-play the question
        var t = translations[currentLang];
        msiAutoSpeak(t.toiletQuestion);
    }
    else if (pageId === 'shower') { 
        document.getElementById('situationsPage').style.display = 'none';
        document.getElementById('toiletPage').style.display = 'none';
        document.getElementById('showerPage').style.display = 'block';
        document.getElementById('underwearPage').style.display = 'none';
        document.getElementById('discussPage').style.display = 'none';
        document.getElementById('picturePage').style.display = 'none';
        document.getElementById('videoPage').style.display = 'none';
        // Auto-play the question
        var t = translations[currentLang];
        msiAutoSpeak(t.showerQuestion);
    }
    else if (pageId === 'underwear') { 
        document.getElementById('situationsPage').style.display = 'none';
        document.getElementById('toiletPage').style.display = 'none';
        document.getElementById('showerPage').style.display = 'none';
        document.getElementById('underwearPage').style.display = 'block';
        document.getElementById('discussPage').style.display = 'none';
        document.getElementById('picturePage').style.display = 'none';
        document.getElementById('videoPage').style.display = 'none';
        // Auto-play the question
        var t = translations[currentLang];
        msiAutoSpeak(t.underwearQuestion);
    }
    else if (pageId === 'showerSteps') { 
        document.getElementById('showerStepsPage').style.display = 'block';
        updateShowerStepsPage();
        // Auto-play subtitle
        setTimeout(function() { msiAutoSpeak(translations[currentLang].showerStepsSubtitle); }, 500);
    }
    else if (pageId === 'showeringQuiz') { 
        document.getElementById('showeringQuizPage').style.display = 'block';
        updateShoweringQuizPage();
        initShowerQuiz();
        // Auto-play subtitle
        setTimeout(function() { msiAutoSpeak(translations[currentLang].showeringQuizSubtitle); }, 500);
    }
    else if (pageId === 'voiceChanges') {
        document.getElementById('voiceChangesPage').style.display = 'block';
        updateVoiceChangesPage();
        // Auto-play subtitle
        setTimeout(function() { msiAutoSpeak(translations[currentLang].voiceChangesSubtitle); }, 500);
    }
    else if (pageId === 'wetDream') {
        document.getElementById('wetDreamPage').style.display = 'block';
        updateWetDreamPage();
        // Auto-play subtitle
        setTimeout(function() { msiAutoSpeak(translations[currentLang].wetDreamSubtitle); }, 500);
    }
    else if (pageId === 'masturbationRules') {
        document.getElementById('masturbationRulesPage').style.display = 'block';
        updateMasturbationRulesPage();
        // Auto-play subtitle
        setTimeout(function() { msiAutoSpeak(translations[currentLang].masturbationRulesSubtitle); }, 500);
    }
    else if (pageId === 'masturbationHygiene') {
        document.getElementById('masturbationHygienePage').style.display = 'block';
        updateMasturbationHygienePage();
        // Auto-play subtitle
        setTimeout(function() { msiAutoSpeak(translations[currentLang].masturbationHygieneSubtitle); }, 500);
    }
    else if (pageId === 'masturbationPrivacy') {
        document.getElementById('masturbationPrivacyPage').style.display = 'block';
        updateMasturbationPrivacyPage();
        // Auto-play subtitle
        setTimeout(function() { msiAutoSpeak(translations[currentLang].masturbationPrivacySubtitle); }, 500);
    }
    else if (pageId === 'breastDevelopment') {
        document.getElementById('breastDevelopmentPage').style.display = 'block';
        updateBreastDevelopmentPage();
        // Auto-play subtitle
        setTimeout(function() { msiAutoSpeak(translations[currentLang].breastDevelopmentSubtitle); }, 500);
    }
    else if (pageId === 'menstruation') {
        document.getElementById('menstruationPage').style.display = 'block';
        updateMenstruationPage();
        // Auto-play subtitle
        setTimeout(function() { msiAutoSpeak(translations[currentLang].menstruationSubtitle); }, 500);
    }
    else if (pageId === 'relationshipCategorisation') {
        document.getElementById('relationshipCategorisationPage').style.display = 'block';
        updateRelationshipCategorisationPage();
    }
    else if (pageId === 'relationshipPractice') {
        document.getElementById('relationshipPracticePage').style.display = 'block';
        updatePracticePage();
    }
    else if (pageId === 'gamesList') {
        document.getElementById('gamesListPage').style.display = 'block';
        msiGames.renderList();
    }
    else if (pageId === 'gamePlay') {
        document.getElementById('gamePlayPage').style.display = 'block';
        msiGames.renderPlay();
    }
    else if (pageId === 'boundariesRules') {
        document.getElementById('boundariesRulesPage').style.display = 'block';
        updateBoundariesRulesPage();
    }
    else if (pageId === 'discuss') { 
        document.getElementById('situationsPage').style.display = 'none';
        document.getElementById('toiletPage').style.display = 'none';
        document.getElementById('showerPage').style.display = 'none';
        document.getElementById('underwearPage').style.display = 'none';
        document.getElementById('discussPage').style.display = 'block';
        document.getElementById('picturePage').style.display = 'none';
        document.getElementById('videoPage').style.display = 'none';
        // Auto-play the question
        var t = translations[currentLang];
        (window.msiAutoSpeak || speak)(t.discussQuestion);
    }
    else if (pageId === 'picture') { 
        document.getElementById('situationsPage').style.display = 'none';
        document.getElementById('toiletPage').style.display = 'none';
        document.getElementById('showerPage').style.display = 'none';
        document.getElementById('underwearPage').style.display = 'none';
        document.getElementById('discussPage').style.display = 'none';
        document.getElementById('picturePage').style.display = 'block';
        document.getElementById('videoPage').style.display = 'none';
        // Auto-play the question
        var t = translations[currentLang];
        (window.msiAutoSpeak || speak)(t.pictureQuestion);
    }
    else if (pageId === 'video') { 
        document.getElementById('situationsPage').style.display = 'none';
        document.getElementById('toiletPage').style.display = 'none';
        document.getElementById('showerPage').style.display = 'none';
        document.getElementById('underwearPage').style.display = 'none';
        document.getElementById('discussPage').style.display = 'none';
        document.getElementById('picturePage').style.display = 'none';
        document.getElementById('videoPage').style.display = 'block';
        // Auto-play the question
        var t = translations[currentLang];
        (window.msiAutoSpeak || speak)(t.videoQuestion);
    }
    else if (pageId === 'typesOfTouch') { 
        document.getElementById('typesOfTouchPage').style.display = 'block';
        updateTypesOfTouchPage();
    }
    else if (pageId === 'greenLight') { 
        document.getElementById('greenLightPage').style.display = 'block';
        updateGreenLightPage();
    }
    else if (pageId === 'greenLight2') { 
        document.getElementById('greenLightPage2').style.display = 'block';
        updateGreenLightPage2();
    }
    else if (pageId === 'yellowLight') { 
        document.getElementById('yellowLightPage').style.display = 'block';
        updateYellowLightPage();
    }
    else if (pageId === 'yellowLight2') { 
        document.getElementById('yellowLightPage2').style.display = 'block';
        updateYellowLightPage2();
    }
    else if (pageId === 'redLight') { 
        document.getElementById('redLightPage').style.display = 'block';
        updateRedLightPage();
    }
    else if (pageId === 'redLight2') { 
        document.getElementById('redLightPage2').style.display = 'block';
        updateRedLightPage2();
    }
    else if (pageId === 'skillTrainer') { 
        document.getElementById('skillTrainerPage').style.display = 'block';
        updateSkillTrainerPage();
    }
    else if (pageId === 'scenario') { 
        document.getElementById('scenarioPage').style.display = 'block';
        updateScenarioPage();
    }
    else if (pageId === 'emotionHappy') { 
        document.getElementById('emotionHappyPage').style.display = 'block';
        updateEmotionHappyPage();
    }
    else if (pageId === 'bodyEmotionHappy') { 
        document.getElementById('bodyEmotionHappyPage').style.display = 'block';
        updateBodyEmotionHappyPage();
    }
    else if (pageId === 'bodyEmotionSad') { 
        document.getElementById('bodyEmotionSadPage').style.display = 'block';
        updateBodyEmotionSadPage();
    }
    else if (pageId === 'bodyEmotionAngry') { 
        document.getElementById('bodyEmotionAngryPage').style.display = 'block';
        updateBodyEmotionAngryPage();
    }
    else if (pageId === 'bodyEmotionScared') { 
        document.getElementById('bodyEmotionScaredPage').style.display = 'block';
        updateBodyEmotionScaredPage();
    }
    else if (pageId === 'emotionMatch') { 
        document.getElementById('emotionMatchPage').style.display = 'block';
        updateEmotionMatchPage();
    }
    else if (pageId === 'emotionSad') { 
        document.getElementById('emotionSadPage').style.display = 'block';
        updateEmotionSadPage();
    }
    else if (pageId === 'emotionSadMatch') { 
        document.getElementById('emotionSadMatchPage').style.display = 'block';
        updateEmotionSadMatchPage();
    }
    else if (pageId === 'emotionAngry') { 
        document.getElementById('emotionAngryPage').style.display = 'block';
        updateEmotionAngryPage();
    }
    else if (pageId === 'emotionAngryMatch') { 
        document.getElementById('emotionAngryMatchPage').style.display = 'block';
        updateEmotionAngryMatchPage();
    }
    else if (pageId === 'emotionScared') { 
        document.getElementById('emotionScaredPage').style.display = 'block';
        updateEmotionScaredPage();
    }
    else if (pageId === 'emotionScaredMatch') { 
        document.getElementById('emotionScaredMatchPage').style.display = 'block';
        updateEmotionScaredMatchPage();
    }
    else if (pageId === 'socialScenario') { 
        document.getElementById('socialScenarioPage').style.display = 'block';
        updateSocialScenarioPage();
    }
    else if (pageId === 'socialScenario2') {
        document.getElementById('socialScenario2Page').style.display = 'block';
        updateSocialScenario2Page();
    }
    else if (pageId === 'socialScenario3') {
        document.getElementById('socialScenario3Page').style.display = 'block';
        updateSocialScenario3Page();
    }
    else if (pageId === 'socialScenario4') {
        document.getElementById('socialScenario4Page').style.display = 'block';
        updateSocialScenario4Page();
    }
    else if (pageId === 'deepBreathing') { 
        document.getElementById('deepBreathingPage').style.display = 'block';
        updateDeepBreathingPage();
    }
    else if (pageId === 'grounding') { 
        document.getElementById('groundingPage').style.display = 'block';
        updateGroundingPage();
    }
    else if (pageId === 'commonChangesBodyGrowth') { 
        document.getElementById('commonChangesBodyGrowthPage').style.display = 'block';
        updateCommonChangesBodyGrowthPage();
    }
    else if (pageId === 'commonChangesHairChanges') { 
        document.getElementById('commonChangesHairChangesPage').style.display = 'block';
        updateCommonChangesHairChangesPage();
    }
    else if (pageId === 'commonChangesSkinChanges') { 
        document.getElementById('commonChangesSkinChangesPage').style.display = 'block';
        updateCommonChangesSkinChangesPage();
    }
    else if (pageId === 'commonChangesEmotionalChanges') { 
        document.getElementById('commonChangesEmotionalChangesPage').style.display = 'block';
        updateCommonChangesEmotionalChangesPage();
    }
    else if (pageId === 'commonChangesOtherChanges') { 
        document.getElementById('commonChangesOtherChangesPage').style.display = 'block';
        updateCommonChangesOtherChangesPage();
    }
    else if (pageId === 'completeLearning') { 
        document.getElementById('completeLearningPage').style.display = 'block';
        updateCompleteLearningPage();
    }
    else if (pageId === 'parentPortal') { 
        document.getElementById('parentPortal').style.display = 'block'; 
        document.getElementById('parentBtn').style.background = '#E3F2FD'; 
    }
    else if (pageId === 'progressReport') {
        document.getElementById('progressReportPage').style.display = 'block';
        document.getElementById('parentBtn').style.background = '#E3F2FD';
        renderProgressReport();
        window.scrollTo(0, 0);
    }
    else if (pageId === 'parentHandbook') { 
        document.getElementById('parentHandbookPage').style.display = 'block';
        updateParentHandbookPage();
    }
    else if (pageId === 'parentHandbookPage2') { 
        document.getElementById('parentHandbookPage2').style.display = 'block';
        updateParentHandbookPage2();
    }
    else if (pageId === 'parentHandbookPage3') { 
        document.getElementById('parentHandbookPage3').style.display = 'block';
        updateParentHandbookPage3();
    }
    else if (pageId === 'parentHandbookPage4') { 
        document.getElementById('parentHandbookPage4').style.display = 'block';
        updateParentHandbookPage4();
    }
    else if (pageId === 'morningHygiene') { 
        document.getElementById('morningHygienePage').style.display = 'block';
        updateMorningHygienePage();
    }
    else if (pageId === 'morningHygienePage2') { 
        document.getElementById('morningHygienePage2').style.display = 'block';
        updateMorningHygienePage2();
        // Auto-play subtitle
        setTimeout(function() { msiAutoSpeak(translations[currentLang].eveningHygieneSubtitle); }, 500);
    }
    else if (pageId === 'toiletRoutinePage') { 
        document.getElementById('toiletRoutinePage').style.display = 'block';
        updateToiletRoutinePage();
        // Auto-play subtitle
        setTimeout(function() { msiAutoSpeak(translations[currentLang].toiletHygieneSubtitle); }, 500);
    }
    else if (pageId === 'handWashingPage') { 
        document.getElementById('handWashingPage').style.display = 'block';
        updateHandWashingPage();
        // Auto-play subtitle
        setTimeout(function() { msiAutoSpeak(translations[currentLang].handWashingSubtitle); }, 500);
    }
    else if (pageId === 'handWashingQuizPage') { 
        document.getElementById('handWashingQuizPage').style.display = 'block';
        updateHandWashingQuizPage();
        initHandWashingQuiz();
        // Auto-play subtitle
        setTimeout(function() { msiAutoSpeak(translations[currentLang].handWashingQuizSubtitle); }, 500);
    }
    else if (pageId === 'toothBrushingPage') {
        document.getElementById('toothBrushingPage').style.display = 'block';
        updateToothBrushingPage();
        // Auto-play subtitle
        setTimeout(function() { msiAutoSpeak(translations[currentLang].toothBrushingSubtitle); }, 500);
    }
    else if (pageId === 'toothBrushingQuizPage') {
        document.getElementById('toothBrushingQuizPage').style.display = 'block';
        updateToothBrushingQuizPage();
        initToothBrushingQuiz();
        // Auto-play subtitle
        setTimeout(function() { msiAutoSpeak(translations[currentLang].toothBrushingQuizSubtitle); }, 500);
    }
}

function renderSubModules(moduleId) {
    currentModuleId = moduleId;
    var moduleData = subModulesData[moduleId];
    var t = translations[currentLang];
    var listContainer = document.getElementById('subModuleList');
    listContainer.innerHTML = '';
    
    document.getElementById('subModuleTitle').textContent = t[moduleData.titleKey] || moduleData.title;
    document.getElementById('subModuleSubtitle').textContent = t['modSub' + moduleId] || moduleData.subtitle;
    
    moduleData.items.forEach(function(item) {
        var card = document.createElement('div');
        card.className = 'submenu-card';
        card.style.cssText = 'background: linear-gradient(145deg, ' + item.color + ', ' + item.color + 'cc); padding: 18px 20px; border-radius: 14px; cursor: pointer; box-shadow: 0 4px 15px ' + item.color + '40; transition: transform 0.2s; display: flex; align-items: center; gap: 12px;';
        var iconHtml = (window.msiBadgeIcon && window.msiBadgeIcon(item.id, 56)) || item.icon;
        card.innerHTML = '<div class="msi-badge-slot" aria-hidden="true">' + iconHtml + '</div><div><span class="submenu-label" data-key="' + item.titleKey + '" style="font-size: 14px; font-weight: 700; color: white;">' + (t[item.titleKey] || item.title) + '</span></div>';
        
        card.addEventListener('click', function() { openSubModule(item.id); });
        card.addEventListener('mouseover', function() { this.style.transform = 'scale(1.03)'; });
        card.addEventListener('mouseout', function() { this.style.transform = 'scale(1)'; });
        
        listContainer.appendChild(card);
    });
    
    if (window.msiGames) msiGames.addCard(listContainer, moduleId);
    // showPage hides every other page (the old list here missed some, e.g. the body parts page)
    showPage('subModule');
}

function updateTypesOfTouchPage() {
    var t = translations[currentLang];
    document.getElementById('backFromTypesText').textContent = t.back;
    document.getElementById('typesOfTouchTitle').textContent = t.typesOfTouchTitle;
    document.getElementById('typesOfTouchSubtitle').textContent = t.typesOfTouchSubtitle;
    document.getElementById('touchFriendlyTitle').textContent = t.touchFriendlyTitle;
    document.getElementById('touchFriendlyText').textContent = t.touchFriendlyText;
    document.getElementById('touchCaringTitle').textContent = t.touchCaringTitle;
    document.getElementById('touchCaringText').textContent = t.touchCaringText;
    document.getElementById('touchMedicalTitle').textContent = t.touchMedicalTitle;
    document.getElementById('touchMedicalText').textContent = t.touchMedicalText;
    document.getElementById('touchHarmfulTitle').textContent = t.touchHarmfulTitle;
    document.getElementById('touchHarmfulText').textContent = t.touchHarmfulText;
}

function updateGreenLightPage() {
    var t = translations[currentLang];
    document.getElementById('backFromGreenLightText').textContent = t.backFromGreenLight;
    document.getElementById('greenLightBadge').textContent = currentLang === 'zh' ? '绿灯' : (currentLang === 'my' ? 'LAMPU HIJAU' : 'GREEN LIGHT');
    document.getElementById('greenLightTitle').textContent = t.greenLightTitle;
    document.getElementById('greenLightSubtitle').textContent = t.greenLightSubtitle;
    document.getElementById('greenHugTitle').textContent = t.greenHugTitle;
    document.getElementById('greenHugText').textContent = t.greenHugText;
    document.getElementById('greenSunscreenTitle').textContent = t.greenSunscreenTitle;
    document.getElementById('greenSunscreenText').textContent = t.greenSunscreenText;
    document.getElementById('greenHighfiveTitle').textContent = t.greenHighfiveTitle;
    document.getElementById('greenHighfiveText').textContent = t.greenHighfiveText;
    document.getElementById('greenStandupTitle').textContent = t.greenStandupTitle;
    document.getElementById('greenStandupText').textContent = t.greenStandupText;
    document.getElementById('nextGreenLightText').textContent = t.nextGreenLight;
}

function updateGreenLightPage2() {
    var t = translations[currentLang];
    document.getElementById('backFromGreenLight2Text').textContent = t.backFromGreenLight2;
    document.getElementById('greenLight2Badge').textContent = currentLang === 'zh' ? '绿灯' : (currentLang === 'my' ? 'LAMPU HIJAU' : 'GREEN LIGHT');
    document.getElementById('greenLight2Title').textContent = t.green2Title;
    document.getElementById('greenLight2Subtitle').textContent = t.green2Subtitle;
    document.getElementById('greenTeacherTitle').textContent = t.greenTeacherTitle;
    document.getElementById('greenTeacherText').textContent = t.greenTeacherText;
    document.getElementById('greenHaircutTitle').textContent = t.greenHaircutTitle;
    document.getElementById('greenHaircutText').textContent = t.greenHaircutText;
    document.getElementById('greenDentistTitle').textContent = t.greenDentistTitle;
    document.getElementById('greenDentistText').textContent = t.greenDentistText;
    document.getElementById('greenDoctorTitle').textContent = t.greenDoctorTitle;
    document.getElementById('greenDoctorText').textContent = t.greenDoctorText;
    document.getElementById('nextGreenLight2Text').textContent = t.nextYellowLight;
}

function updateYellowLightPage() {
    var t = translations[currentLang];
    document.getElementById('backFromYellowLightText').textContent = t.backFromYellowLight;
    document.getElementById('yellowLightBadge').textContent = currentLang === 'zh' ? '黄灯' : (currentLang === 'my' ? 'LAMPU KUNING' : 'YELLOW LIGHT');
    document.getElementById('yellowLightTitle').textContent = t.yellowLightTitle;
    document.getElementById('yellowLightSubtitle').textContent = t.yellowLightSubtitle;
    document.getElementById('yellowTightHugTitle').textContent = t.yellowTightHugTitle;
    document.getElementById('yellowTightHugText').textContent = t.yellowTightHugText;
    document.getElementById('yellowPinchTitle').textContent = t.yellowPinchTitle;
    document.getElementById('yellowPinchText').textContent = t.yellowPinchText;
    document.getElementById('yellowLongHugTitle').textContent = t.yellowLongHugTitle;
    document.getElementById('yellowLongHugText').textContent = t.yellowLongHugText;
    document.getElementById('yellowBumpTitle').textContent = t.yellowBumpTitle;
    document.getElementById('yellowBumpText').textContent = t.yellowBumpText;
    document.getElementById('nextYellowLightBtnText').textContent = t.nextYellowLight;
}

function updateYellowLightPage2() {
    var t = translations[currentLang];
    document.getElementById('backFromYellowLight2Text').textContent = t.backFromYellowLight2;
    document.getElementById('nextYellowLight2BtnText').textContent = t.nextYellowLight2;
    document.getElementById('yellowLight2Badge').textContent = currentLang === 'zh' ? '黄灯' : (currentLang === 'my' ? 'LAMPU KUNING' : 'YELLOW LIGHT');
    document.getElementById('yellowLight2Title').textContent = t.yellow2Title;
    document.getElementById('yellowLight2Subtitle').textContent = t.yellow2Subtitle;
    document.getElementById('yellowTeachTitle').textContent = t.yellowTeachTitle;
    document.getElementById('yellowTeachText').textContent = t.yellowTeachText;
    document.getElementById('yellowStretchTitle').textContent = t.yellowStretchTitle;
    document.getElementById('yellowStretchText').textContent = t.yellowStretchText;
    document.getElementById('yellowHairTitle').textContent = t.yellowHairTitle;
    document.getElementById('yellowHairText').textContent = t.yellowHairText;
}

function updateRedLightPage() {
    var t = translations[currentLang];
    document.getElementById('backFromRedLightText').textContent = t.backFromRedLight;
    document.getElementById('redLightBadge').textContent = currentLang === 'zh' ? '红灯' : (currentLang === 'my' ? 'LAMPU MERAH' : 'RED LIGHT');
    document.getElementById('redLightTitle').textContent = t.redLightTitle;
    document.getElementById('redLightSubtitle').textContent = t.redLightSubtitle;
    document.getElementById('redHitTitle').textContent = t.redHitTitle;
    document.getElementById('redHitText').textContent = t.redHitText;
    document.getElementById('redPushTitle').textContent = t.redPushTitle;
    document.getElementById('redPushText').textContent = t.redPushText;
    document.getElementById('redLapTitle').textContent = t.redLapTitle;
    document.getElementById('redLapText').textContent = t.redLapText;
    document.getElementById('redPrivateTitle').textContent = t.redPrivateTitle;
    document.getElementById('redPrivateText').textContent = t.redPrivateText;
}

function updateRedLightPage2() {
    var t = translations[currentLang];
    document.getElementById('backFromRedLight2Text').textContent = t.backFromRedLight2;
    document.getElementById('redLight2Badge').textContent = currentLang === 'zh' ? '红灯' : (currentLang === 'my' ? 'LAMPU MERAH' : 'RED LIGHT');
    document.getElementById('redLight2Title').textContent = t.redLight2Title;
    document.getElementById('redLight2Subtitle').textContent = t.redLight2Subtitle;
    document.getElementById('redTouchPrivateTitle').textContent = t.redTouchPrivateTitle;
    document.getElementById('redTouchPrivateText').textContent = t.redTouchPrivateText;
    document.getElementById('redShowPictureTitle').textContent = t.redShowPictureTitle;
    document.getElementById('redShowPictureText').textContent = t.redShowPictureText;
    document.getElementById('redLookChangeTitle').textContent = t.redLookChangeTitle;
    document.getElementById('redLookChangeText').textContent = t.redLookChangeText;
    document.getElementById('redSecretTitle').textContent = t.redSecretTitle;
    document.getElementById('redSecretText').textContent = t.redSecretText;
}

function updateSkillTrainerPage() {
    var t = translations[currentLang];
    document.getElementById('backFromSkillTrainerText').textContent = t.back || 'Back';
    document.getElementById('skillTrainerTitle').textContent = t.skillTrainerTitle;
    document.getElementById('skillTrainerSubtitle').textContent = t.skillTrainerSubtitle;
    document.getElementById('skillStep1Title').textContent = t.skillStep1Title;
    document.getElementById('skillStep1Text').textContent = t.skillStep1Text;
    document.getElementById('skillStep2Title').textContent = t.skillStep2Title;
    document.getElementById('skillStep2Text').textContent = t.skillStep2Text;
    document.getElementById('skillStep3Title').textContent = t.skillStep3Title;
    document.getElementById('skillStep3Text').textContent = t.skillStep3Text;
    document.getElementById('skillStep4Title').textContent = t.skillStep4Title;
    document.getElementById('skillStep4Text').textContent = t.skillStep4Text;
    document.getElementById('backToModuleSkillTrainerText').textContent = t.skillTrainerBackText || 'Back to Module';
    
    // Auto-play subtitle
    setTimeout(function() { msiAutoSpeak(t.skillTrainerSubtitle); }, 500);
}

function updateEmotionHappyPage() {
    var t = translations[currentLang];
    var titleEl = document.getElementById('emotionHappyTitle');
    var subtitleEl = document.getElementById('emotionHappySubtitle');
    var text1El = document.getElementById('emotionHappyText1');
    var text2El = document.getElementById('emotionHappyText2');
    var nextEl = document.getElementById('nextEmotionHappyText');
    var backEl = document.getElementById('backFromEmotionHappyText');
    
    if (titleEl) titleEl.textContent = t.emotionHappyTitle || 'Facial Expression Identification - Happy';
    if (subtitleEl) subtitleEl.textContent = t.emotionHappySubtitle || "When we feel happy, we will......";
    if (text1El) text1El.textContent = t.emotionHappyText1 || 'Mouth turns upward';
    if (text2El) text2El.textContent = t.emotionHappyText2 || 'Eyes become narrow';
    if (nextEl) nextEl.textContent = t.next || 'Next';
    if (backEl) backEl.textContent = t.back || 'Back';
    
    // Auto-play subtitle
    setTimeout(function() { 
        msiAutoSpeak(t.emotionHappySubtitle || "When we feel happy, we will......"); 
    }, 500);
}

function speakEmotionText(textId) {
    var text = document.getElementById(textId).textContent;
    speak(text);
}

function updateEmotionSadPage() {
    var t = translations[currentLang];
    var titleEl = document.getElementById('emotionSadTitle');
    var subtitleEl = document.getElementById('emotionSadSubtitle');
    var text1El = document.getElementById('emotionSadText1');
    var text2El = document.getElementById('emotionSadText2');
    var text3El = document.getElementById('emotionSadText3');
    var text4El = document.getElementById('emotionSadText4');
    var nextEl = document.getElementById('nextEmotionSadText');
    var backEl = document.getElementById('backFromEmotionSadText');
    
    if (titleEl) titleEl.textContent = t.emotionSadTitle || 'Facial Expression Identification - Sad';
    if (subtitleEl) subtitleEl.textContent = t.emotionSadSubtitle || "When we feel sad, we will......";
    if (text1El) text1El.textContent = t.emotionSadText1 || 'Mouth turns downward';
    if (text2El) text2El.textContent = t.emotionSadText2 || 'The inner corners of the eyebrows go up';
    if (text3El) text3El.textContent = t.emotionSadText3 || 'Eyes may look droopy or watery';
    if (text4El) text4El.textContent = t.emotionSadText4 || 'The chin may quiver';
    if (nextEl) nextEl.textContent = t.next || 'Next';
    if (backEl) backEl.textContent = t.back || 'Back';
    
    // Auto-play subtitle
    setTimeout(function() { 
        msiAutoSpeak(t.emotionSadSubtitle || "When we feel sad, we will......"); 
    }, 500);
}

function updateBodyEmotionHappyPage() {
    var t = translations[currentLang];
    document.getElementById('backFromBodyEmotionHappyText').textContent = t.back || 'Back';
    document.getElementById('bodyEmotionHappyTitle').textContent = t.bodyEmotionHappyTitle || 'Bodily Responses - Happy';
    document.getElementById('bodyEmotionHappySubtitle').textContent = t.bodyEmotionHappySubtitle || "When you're happy, your body feels light and relaxed. You might smile, feel warm inside, clap your hands, raise your arms in the air, or feel like moving and laughing";
    document.getElementById('bodyEmotionHappyNextText').textContent = t.next || 'Next';
    
    // Auto-play subtitle
    setTimeout(function() { msiAutoSpeak(t.bodyEmotionHappySubtitle); }, 500);
}

function updateBodyEmotionSadPage() {
    var t = translations[currentLang];
    document.getElementById('backFromBodyEmotionSadText').textContent = t.back || 'Back';
    document.getElementById('bodyEmotionSadTitle').textContent = t.bodyEmotionSadTitle || 'Bodily Responses - Sad';
    document.getElementById('bodyEmotionSadSubtitle').textContent = t.bodyEmotionSadSubtitle || "When you're sad, your body may feel heavy and tired. You might feel like crying, have no energy, feel a lump in your throat or tightness in your chest, and just want to be alone or rest.";
    document.getElementById('bodyEmotionSadNextText').textContent = t.next || 'Next';
    
    // Auto-play subtitle
    setTimeout(function() { msiAutoSpeak(t.bodyEmotionSadSubtitle); }, 500);
}

function updateBodyEmotionAngryPage() {
    var t = translations[currentLang];
    document.getElementById('backFromBodyEmotionAngryText').textContent = t.back || 'Back';
    document.getElementById('bodyEmotionAngryTitle').textContent = t.bodyEmotionAngryTitle || 'Bodily Responses - Angry';
    document.getElementById('bodyEmotionAngrySubtitle').textContent = t.bodyEmotionAngrySubtitle || "When you're angry, your body may feel hot and tense. Your fists might clench, your teeth may tighten, your heart beats faster, and you may feel like shouting or throwing something.";
    document.getElementById('bodyEmotionAngryNextText').textContent = t.next || 'Next';
    
    // Auto-play subtitle
    setTimeout(function() { msiAutoSpeak(t.bodyEmotionAngrySubtitle); }, 500);
}

function updateBodyEmotionScaredPage() {
    var t = translations[currentLang];
    document.getElementById('backFromBodyEmotionScaredText').textContent = t.back || 'Back';
    document.getElementById('bodyEmotionScaredTitle').textContent = t.bodyEmotionScaredTitle || 'Bodily Responses - Scared';
    document.getElementById('bodyEmotionScaredSubtitle').textContent = t.bodyEmotionScaredSubtitle || "When you're scared, your body may freeze or shake. Your heart beats very fast, your hands might sweat, your eyes open wide, and you may feel like running away or hiding.";
    document.getElementById('bodyEmotionScaredBackToModuleText').textContent = t.backToModule || 'Back to Module';
    
    // Auto-play subtitle
    setTimeout(function() { msiAutoSpeak(t.bodyEmotionScaredSubtitle); }, 500);
}

function msiResetSocialScenarioPage(pageId, ids) {
    var pg = document.getElementById(pageId);
    if (pg) pg.scrollTop = 0;
    document.getElementById(ids.feedback).style.display = 'none';
    document.getElementById(ids.feedback).removeAttribute('data-result');
    msiSocialWrong = {};
    var fbi = document.getElementById(ids.feedback).querySelector('img'); if (fbi) fbi.style.display = '';
    document.getElementById(ids.summary).style.display = 'none';
    document.getElementById(ids.nextContainer).style.display = 'none';
    document.getElementById(ids.optA).style.border = 'none';
    document.getElementById(ids.optB).style.border = 'none';
}

var msiSocialWrong = {};   // wrong taps per scenario page (reset when the page is shown)

function msiHandleSocialScenario(cfg, answer) {
    var t = translations[currentLang] || {};
    var isRight = answer === 'A';
    var optA = document.getElementById(cfg.optA);
    var optB = document.getElementById(cfg.optB);
    if (isRight) {
        if (optA) optA.style.border = '3px solid #357a38';
        if (optB) optB.style.border = 'none';
    } else {
        if (optB) optB.style.border = '3px solid #bb1411';
        if (optA) optA.style.border = 'none';
    }

    var optionText = isRight ? (t[cfg.optATextKey] || cfg.optAFallback) : (t[cfg.optBTextKey] || cfg.optBFallback);
    var resultText = isRight ? (t[cfg.fbAKey] || cfg.fbAFallback) : (t[cfg.fbBKey] || cfg.fbBFallback);
    var summaryText = t[cfg.sumKey] || cfg.sumFallback;

    var fbEl = document.getElementById(cfg.feedback);
    var sumEl = document.getElementById(cfg.summary);
    var nextEl = document.getElementById(cfg.nextContainer);
    var fbImg = document.getElementById(cfg.feedbackImage);
    var fbTxt = document.getElementById(cfg.feedbackText);
    // The popup replaces the bottom summary / Continue flow
    if (sumEl) sumEl.style.display = 'none';
    if (nextEl) nextEl.style.display = 'none';

    var wrong = 0, reveal = false;
    if (!isRight) {
        var w = msiSocialWrong[cfg.sceneKey] || { n: 0, at: 0 }, now = Date.now();
        if (w.n && now - w.at < 400) return;   // double tap is not a second mistake
        w.n++; w.at = now; msiSocialWrong[cfg.sceneKey] = w;
        wrong = w.n; reveal = wrong >= 2;
    }
    if (!isRight && !reveal) {
        // 1st wrong tap: a small neutral clue on the page, no popup
        if (fbImg) fbImg.style.display = 'none';
        if (fbTxt) fbTxt.textContent = resultText;
        if (fbEl) {
            fbEl.dataset.result = 'wrong'; fbEl.style.display = 'block';
            var fc = fbEl.firstElementChild;
            if (fc) fc.style.cssText = 'background:var(--nu-soft,#f3f5f7);border:1px solid var(--nu-line2,#c9d1d9);border-radius:14px;padding:10px 14px;text-align:center;';
        }
    } else {
        if (fbEl) { fbEl.dataset.result = isRight ? 'ok' : 'wrong'; fbEl.style.display = 'none'; }
        var rightText = t[cfg.optATextKey] || cfg.optAFallback;
        var title = reveal ? ((window.msiPopText && msiPopText('right')) || '') + ' ' + rightText : (window.msiPopText ? msiPopText('well') : '');
        msiChoicePopup.open({
            tone: reveal ? 'reveal' : 'ok',
            title: title.trim(),
            say: reveal ? resultText : resultText + (summaryText ? ' ' + summaryText : ''),
            media: msiConsequence.panels({
                gameId: '3-3-social', sceneKey: cfg.sceneKey, choiceKey: cfg.sceneKey + (reveal ? 'B' : 'A'),
                pickedLabel: reveal ? optionText : '', reason: resultText
            }),
            choices: [{ id: cfg.nextId || 'socialNext', label: ((window.msiPopText && msiPopText('next')) || 'Next') + ' ›', primary: true,
                onPick: function() { if (typeof cfg.onNext === 'function') cfg.onNext(); } }]
        });
    }

    // The popup reads itself aloud; only the on-page clue is spoken here
    if (!isRight && !reveal) speak(optionText, function() { speak(resultText); });
}

function updateSocialScenarioPage() {
    var t = translations[currentLang];
    document.getElementById('backFromSocialScenarioText').textContent = t.back || 'Back';
    document.getElementById('socialScenarioTitle').textContent = t.socialScenarioTitle || 'Choose Your Reaction - "Social Scenario Reaction Chooser"';
    document.getElementById('socialScenarioQuestion').textContent = t.socialScenarioQuestion || "When a classmate accidentally broke your water bottle, which action is better?";
    document.getElementById('socialScenarioOptionAText').textContent = t.socialScenarioOptionAText || 'Take a deep breath, then say "You need to apologise"';
    document.getElementById('socialScenarioOptionBText').textContent = t.socialScenarioOptionBText || 'Yell and break his things too';
    document.getElementById('socialScenarioFeedbackText').textContent = '';
    document.getElementById('socialScenarioSummaryText').textContent = t.socialScenarioSummaryText || 'Choosing to express yourself calmly, though difficult, often leads to better problem-solving.';
    document.getElementById('socialScenarioNextBtnText').textContent = t.socialScenarioNext || 'Next';

    msiResetSocialScenarioPage('socialScenarioPage', {
        feedback: 'socialScenarioFeedback',
        summary: 'socialScenarioSummary',
        nextContainer: 'socialScenarioNextContainer',
        optA: 'socialScenarioOptionA',
        optB: 'socialScenarioOptionB'
    });

    // Auto-play question
    setTimeout(function() { msiAutoSpeak(t.socialScenarioQuestion); }, 500);
}

function selectSocialScenarioAnswer(answer) {
    msiHandleSocialScenario({
        sceneKey: 'ss1',
        optA: 'socialScenarioOptionA',
        optB: 'socialScenarioOptionB',
        feedback: 'socialScenarioFeedback',
        feedbackImage: 'socialScenarioFeedbackImage',
        feedbackText: 'socialScenarioFeedbackText',
        summary: 'socialScenarioSummary',
        nextContainer: 'socialScenarioNextContainer',
        optATextKey: 'socialScenarioOptionAText',
        optBTextKey: 'socialScenarioOptionBText',
        optAFallback: 'Take a deep breath, then say "You need to apologise"',
        optBFallback: 'Yell and break his things too',
        fbAKey: 'socialScenarioFeedbackA',
        fbBKey: 'socialScenarioFeedbackB',
        fbAFallback: 'The other person apologises, and they reconcile',
        fbBFallback: 'The other person gets angry, both are upset',
        sumKey: 'socialScenarioSummaryText',
        sumFallback: 'Choosing to express yourself calmly, though difficult, often leads to better problem-solving.',
        imgA: '3.3 broken 1.jpg',
        imgB: '3.3 broken 2.jpg',
        onNext: goToNextSocialScenario
    }, answer);
}

function goToNextSocialScenario() {
    showPage('socialScenario2');
}

function updateSocialScenario2Page() {
    var t = translations[currentLang];
    document.getElementById('backFromSocialScenario2Text').textContent = t.back || 'Back';
    document.getElementById('socialScenario2Title').textContent = t.socialScenarioTitle || 'Choose Your Reaction - "Social Scenario Reaction Chooser"';
    document.getElementById('socialScenario2Question').textContent = t.socialScenario2Question || "You are at the supermarket with mom. You really want to buy a chocolate bar, but mom says no. Which action is better?";
    document.getElementById('socialScenario2OptionAText').textContent = t.socialScenario2OptionAText || 'Take a deep breath, then ask: "Can we buy it next time?"';
    document.getElementById('socialScenario2OptionBText').textContent = t.socialScenario2OptionBText || 'Yell and cry, and throw things in the cart.';
    document.getElementById('socialScenario2FeedbackText').textContent = '';
    document.getElementById('socialScenario2SummaryText').textContent = t.socialScenario2SummaryText || "Asking calmly and accepting 'no' is hard. But yelling makes things worse. A calm question might lead to a 'yes' next time.";
    document.getElementById('socialScenario2NextBtnText').textContent = t.socialScenarioNext || 'Next';

    msiResetSocialScenarioPage('socialScenario2Page', {
        feedback: 'socialScenario2Feedback',
        summary: 'socialScenario2Summary',
        nextContainer: 'socialScenario2NextContainer',
        optA: 'socialScenario2OptionA',
        optB: 'socialScenario2OptionB'
    });

    // Auto-play question
    setTimeout(function() { msiAutoSpeak(t.socialScenario2Question); }, 500);
}

function selectSocialScenario2Answer(answer) {
    msiHandleSocialScenario({
        sceneKey: 'ss2',
        optA: 'socialScenario2OptionA',
        optB: 'socialScenario2OptionB',
        feedback: 'socialScenario2Feedback',
        feedbackImage: 'socialScenario2FeedbackImage',
        feedbackText: 'socialScenario2FeedbackText',
        summary: 'socialScenario2Summary',
        nextContainer: 'socialScenario2NextContainer',
        optATextKey: 'socialScenario2OptionAText',
        optBTextKey: 'socialScenario2OptionBText',
        optAFallback: 'Take a deep breath, then ask: "Can we buy it next time?"',
        optBFallback: 'Yell and cry, and throw things in the cart.',
        fbAKey: 'socialScenario2FeedbackA',
        fbBKey: 'socialScenario2FeedbackB',
        fbAFallback: "Mom says 'Okay, maybe next week.' You feel a little better",
        fbBFallback: 'Mom gets upset, you leave the store without anything, both feel bad',
        sumKey: 'socialScenario2SummaryText',
        sumFallback: "Asking calmly and accepting 'no' is hard. But yelling makes things worse. A calm question might lead to a 'yes' next time.",
        imgA: '3.3 yes.jpg',
        imgB: '3.3 upset.jpg',
        onNext: goToNextSocialScenario2
    }, answer);
}

function goToNextSocialScenario2() {
    showPage('socialScenario3');
}

function updateSocialScenario3Page() {
    var t = translations[currentLang];
    document.getElementById('backFromSocialScenario3Text').textContent = t.back || 'Back';
    document.getElementById('socialScenario3Title').textContent = t.socialScenarioTitle || 'Choose Your Reaction - "Social Scenario Reaction Chooser"';
    document.getElementById('socialScenario3Question').textContent = t.socialScenario3Question || "You want to play with the red toy car, but another classmate took it and is playing with it. Which action is better?";
    document.getElementById('socialScenario3OptionAText').textContent = t.socialScenario3OptionAText || 'Wait for your turn, then ask "Can I play next?"';
    document.getElementById('socialScenario3OptionBText').textContent = t.socialScenario3OptionBText || 'Snatch the toy away and push the classmate.';
    document.getElementById('socialScenario3FeedbackText').textContent = '';
    document.getElementById('socialScenario3SummaryText').textContent = t.socialScenario3SummaryText || "Waiting is hard, but grabbing makes everyone lose. Asking nicely and waiting for your turn is the better way.";
    document.getElementById('socialScenario3NextBtnText').textContent = t.socialScenarioNext || 'Next';

    msiResetSocialScenarioPage('socialScenario3Page', {
        feedback: 'socialScenario3Feedback',
        summary: 'socialScenario3Summary',
        nextContainer: 'socialScenario3NextContainer',
        optA: 'socialScenario3OptionA',
        optB: 'socialScenario3OptionB'
    });

    // Auto-play question
    setTimeout(function() { msiAutoSpeak(t.socialScenario3Question); }, 500);
}

function selectSocialScenario3Answer(answer) {
    msiHandleSocialScenario({
        sceneKey: 'ss3',
        optA: 'socialScenario3OptionA',
        optB: 'socialScenario3OptionB',
        feedback: 'socialScenario3Feedback',
        feedbackImage: 'socialScenario3FeedbackImage',
        feedbackText: 'socialScenario3FeedbackText',
        summary: 'socialScenario3Summary',
        nextContainer: 'socialScenario3NextContainer',
        optATextKey: 'socialScenario3OptionAText',
        optBTextKey: 'socialScenario3OptionBText',
        optAFallback: 'Wait for your turn, then ask "Can I play next?"',
        optBFallback: 'Snatch the toy away and push the classmate.',
        fbAKey: 'socialScenario3FeedbackA',
        fbBKey: 'socialScenario3FeedbackB',
        fbAFallback: "The classmate says 'Okay, I'll give it to you in 5 minutes.' You both keep playing happily",
        fbBFallback: 'The classmate falls and cries. The teacher comes and you both lose the toy',
        sumKey: 'socialScenario3SummaryText',
        sumFallback: "Waiting is hard, but grabbing makes everyone lose. Asking nicely and waiting for your turn is the better way.",
        imgA: '3.3 toy share.jpg',
        imgB: '3.3 toy lost.jpg',
        onNext: goToNextSocialScenario3
    }, answer);
}

function goToNextSocialScenario3() {
    showPage('socialScenario4');
}

function updateSocialScenario4Page() {
    var t = translations[currentLang];
    document.getElementById('backFromSocialScenario4Text').textContent = t.back || 'Back';
    document.getElementById('socialScenario4Title').textContent = t.socialScenarioTitle || 'Choose Your Reaction - "Social Scenario Reaction Chooser"';
    document.getElementById('socialScenario4Question').textContent = t.socialScenario4Question || "You are waiting in line for lunch. Someone walks in front of you and cuts in line. Which action is better?";
    document.getElementById('socialScenario4OptionAText').textContent = t.socialScenario4OptionAText || 'Say "Excuse me, I was here first. Please go to the back of the line"';
    document.getElementById('socialScenario4OptionBText').textContent = t.socialScenario4OptionBText || 'Push him out of the way and yell at him.';
    document.getElementById('socialScenario4FeedbackText').textContent = '';
    document.getElementById('socialScenario4SummaryText').textContent = t.socialScenario4SummaryText || "Using your words calmly is more effective than pushing. Sometimes people make mistakes. A polite reminder can fix the problem.";
    document.getElementById('socialScenario4NextBtnText').textContent = t.backToModule || 'Back to Module';

    msiResetSocialScenarioPage('socialScenario4Page', {
        feedback: 'socialScenario4Feedback',
        summary: 'socialScenario4Summary',
        nextContainer: 'socialScenario4NextContainer',
        optA: 'socialScenario4OptionA',
        optB: 'socialScenario4OptionB'
    });

    // Auto-play question
    setTimeout(function() { msiAutoSpeak(t.socialScenario4Question); }, 500);
}

function selectSocialScenario4Answer(answer) {
    msiHandleSocialScenario({
        sceneKey: 'ss4',
        optA: 'socialScenario4OptionA',
        optB: 'socialScenario4OptionB',
        feedback: 'socialScenario4Feedback',
        feedbackImage: 'socialScenario4FeedbackImage',
        feedbackText: 'socialScenario4FeedbackText',
        summary: 'socialScenario4Summary',
        nextContainer: 'socialScenario4NextContainer',
        optATextKey: 'socialScenario4OptionAText',
        optBTextKey: 'socialScenario4OptionBText',
        optAFallback: 'Say "Excuse me, I was here first. Please go to the back of the line"',
        optBFallback: 'Push him out of the way and yell at him.',
        fbAKey: 'socialScenario4FeedbackA',
        fbBKey: 'socialScenario4FeedbackB',
        fbAFallback: "The person says 'Sorry' and goes to the back. You get your lunch",
        fbBFallback: 'The person pushes back. A teacher comes and you both get in trouble',
        sumKey: 'socialScenario4SummaryText',
        sumFallback: "Using your words calmly is more effective than pushing. Sometimes people make mistakes. A polite reminder can fix the problem.",
        imgA: '3.3 line c1.jpg',
        imgB: '3.3 line c2.jpg',
        onNext: function() {
            var p4 = document.getElementById('socialScenario4Page');
            if (window.msiFinishTopic && p4) msiFinishTopic(p4);
            else goBackFromSocialScenario4();
        }
    }, answer);
}

function goBackFromSocialScenario4() {
    renderSubModules(3);
}

// Deep Breathing Tool Functions
