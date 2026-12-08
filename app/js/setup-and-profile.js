(function() {
    var PROFILE_KEY = 'msiProfile';
    var UX_KEY = 'msiUx';
    var PRESET_ORDER = ['standard', 'errorless', 'nonReader', 'nonListener'];
    var PRESET_FALLBACK = {
        standard:    { promptMode: 'off',         textDensity: 'full',    silentMode: false, motorGuard: 'standard', tierControl: 'auto' },
        errorless:   { promptMode: 'errorless0s', textDensity: 'compact', silentMode: false, motorGuard: 'debounce', tierControl: 'stage0' },
        nonReader:   { promptMode: 'delay2s',     textDensity: 'symbol',  silentMode: false, motorGuard: 'standard', tierControl: 'auto' },
        nonListener: { promptMode: 'delay2s',     textDensity: 'compact', silentMode: true,  motorGuard: 'standard', tierControl: 'auto' }
    };
    var TXT = {
        en: { title: 'Welcome! Parent setup', desc: 'Set up My Safety Island for your child. You can change all of this later in the Parent Portal.',
              pass: 'Create a parent password', confirm: 'Confirm password', child: 'Your child is a', boy: 'Boy', girl: 'Girl',
              voice: 'Reading voice', female: 'Female', male: 'Male', hideOpp: 'Hide puberty topics meant for the other gender',
              hideOppNote: 'Also shows only your child\'s body in "Identifying Private Body Parts". You can change this any time.',
              start: 'Start', errPass: 'Please enter a password.', errMatch: 'Passwords do not match!', errPick: 'Please choose your child\'s gender and a voice.',
              profile: 'Child profile', change: '\u2190 Change',
              step1: 'Step 1 of 2', step2: 'Step 2 of 2',
              roleTitle: 'Who is setting this up?', roleDesc: 'Choose who is setting up the device. Next, we will set learner details and a learning profile.',
              roles: { parent: 'Parent', guardian: 'Guardian', teacher: 'Teacher', user: 'Myself' },
              roleSub: {
                  parent: 'Sets parent lock & child profile',
                  guardian: 'Sets guardian lock & child profile',
                  teacher: 'Sets teacher lock & learner mode',
                  user: 'Self-guided setup, no lock needed'
              },
              guidePreviewTitle: 'What you will set up next:',
              guidePreviewItems: [
                  'Learner & reading voice preferences',
                  'Learning profile (visual cues, card text, sound & tap safety)',
                  'Age & body privacy visibility (editable anytime later)'
              ],
              userNote: 'Myself: I am the learner and I use this on my own.',
              confirmUser: 'Choose "Myself" only if you are the learner and a trusted adult knows. Nothing will protect the Parent Portal with a password.',
              secLock: 'Parent Portal lock',
              secLearner: 'Learner & reading voice',
              secProfile: 'Learning profile',
              profileDesc: 'Pick the starting style that fits best today. Every detail can be adjusted later.',
              profileLaterAdult: 'Active right away — fine-tune anytime in Parent Portal → Comfort and routine.',
              profileLaterUser: 'Active right away — adjust anytime in Comfort and routine.',
              presetCards: {
                  standard: { ico: '🌟', title: 'Standard', sub: 'Full words + pictures, spoken cues, visual hints only after a mistake.' },
                  errorless: { ico: '🎯', title: 'Errorless Starter', sub: 'Immediate 0s visual highlight, 2 starter choices (Stage 0) & extra tap spacing.' },
                  nonReader: { ico: '🖼️', title: 'Non-Reader', sub: 'Big picture focus with short words and gentle 2s visual prompts.' },
                  nonListener: { ico: '🔇', title: 'Quiet / Visual-First', sub: 'Quiet games (tap speaker when needed), 2s visual prompts & compact cards.' }
              },
              r: { parent: { title: 'Welcome! Parent setup', desc: 'Set up My Safety Island for your child. You can change all of this later in the Parent Portal.', pass: 'Create a parent password', child: 'Your child is a' },
                   guardian: { title: 'Welcome! Guardian setup', desc: 'Set up My Safety Island for the child in your care. You can change all of this later in the Parent Portal.', pass: 'Create a guardian password', child: 'The child is a' },
                   teacher: { title: 'Welcome! Teacher setup', desc: 'Set up My Safety Island for your learner. You can change all of this later in the Parent Portal.', pass: 'Create a teacher password', child: 'The learner is a' },
                   user: { title: 'Welcome! Let us set up', desc: 'Choose your reading voice, visual comfort, and learning style. No password is needed.', pass: '', descPw: 'Choose how My Safety Island sounds and what you see. A password was set earlier, so the Parent Portal will still ask for it.', child: 'I am a', note: 'Also shows only your own body in "Identifying Private Body Parts". You can change this any time.' } } },
        my: { title: 'Selamat datang! Tetapan ibu bapa', desc: 'Sediakan My Safety Island untuk anak anda. Anda boleh menukar semua ini kemudian dalam Portal Ibu Bapa.',
              pass: 'Cipta kata laluan ibu bapa', confirm: 'Sahkan kata laluan', child: 'Anak anda ialah', boy: 'Lelaki', girl: 'Perempuan',
              voice: 'Suara bacaan', female: 'Wanita', male: 'Lelaki', hideOpp: 'Sembunyikan topik akil baligh untuk jantina lain',
              hideOppNote: 'Juga hanya menunjukkan badan anak anda dalam "Mengenal Pasti Bahagian Badan Peribadi". Boleh ditukar bila-bila masa.',
              start: 'Mula', errPass: 'Sila masukkan kata laluan.', errMatch: 'Kata laluan tidak sepadan!', errPick: 'Sila pilih jantina anak dan suara.',
              profile: 'Profil anak', change: '\u2190 Tukar',
              step1: 'Langkah 1 daripada 2', step2: 'Langkah 2 daripada 2',
              roleTitle: 'Siapa yang menyediakan ini?', roleDesc: 'Pilih siapa yang menyediakan peranti. Seterusnya, pilih profil pelajar dan gaya pembelajaran.',
              roles: { parent: 'Ibu bapa', guardian: 'Penjaga', teacher: 'Guru', user: 'Saya sendiri' },
              roleSub: {
                  parent: 'Tetap kunci & profil anak',
                  guardian: 'Tetap kunci & profil jagaan',
                  teacher: 'Tetap kunci & mod pelajar',
                  user: 'Tetapan kendiri tanpa kunci'
              },
              guidePreviewTitle: 'Apa yang disediakan seterusnya:',
              guidePreviewItems: [
                  'Pilihan pelajar & suara bacaan',
                  'Profil pembelajaran (petunjuk visual, teks kad, bunyi & keselamatan sentuhan)',
                  'Paparan topik privasi (boleh diubah bila-bila masa)'
              ],
              userNote: 'Saya sendiri: saya pelajar dan menggunakannya sendiri.',
              confirmUser: 'Pilih "Saya sendiri" hanya jika anda pelajar dan orang dewasa yang dipercayai tahu. Tiada kata laluan akan melindungi Portal Ibu Bapa.',
              secLock: 'Kunci Portal Ibu Bapa',
              secLearner: 'Pelajar & suara bacaan',
              secProfile: 'Profil pembelajaran',
              profileDesc: 'Pilih gaya permulaan yang paling sesuai hari ini. Semua tetapan boleh dilaras kemudian.',
              profileLaterAdult: 'Aktif serta-merta — laras bila-bila masa di Portal Ibu Bapa → Keselesaan dan rutin.',
              profileLaterUser: 'Aktif serta-merta — laras bila-bila masa di Keselesaan dan rutin.',
              presetCards: {
                  standard: { ico: '🌟', title: 'Biasa', sub: 'Kata penuh + gambar, suara bacaan, petunjuk hanya selepas kesilapan.' },
                  errorless: { ico: '🎯', title: 'Permulaan Tanpa Silap', sub: 'Sorotan visual segera (0s), 2 pilihan permulaan (Tahap 0) & jarak sentuhan luas.' },
                  nonReader: { ico: '🖼️', title: 'Pra-Membaca', sub: 'Fokus gambar besar dengan kata pendek & petunjuk visual lembut 2s.' },
                  nonListener: { ico: '🔇', title: 'Senyap / Visual', sub: 'Permainan senyap (tekan dengar bila perlu), petunjuk 2s & kad ringkas.' }
              },
              r: { parent: { title: 'Selamat datang! Tetapan ibu bapa', desc: 'Sediakan My Safety Island untuk anak anda. Anda boleh menukar semua ini kemudian dalam Portal Ibu Bapa.', pass: 'Cipta kata laluan ibu bapa', child: 'Anak anda ialah' },
                   guardian: { title: 'Selamat datang! Tetapan penjaga', desc: 'Sediakan My Safety Island untuk kanak-kanak di bawah jagaan anda. Anda boleh menukar semua ini kemudian dalam Portal Ibu Bapa.', pass: 'Cipta kata laluan penjaga', child: 'Kanak-kanak itu ialah' },
                   teacher: { title: 'Selamat datang! Tetapan guru', desc: 'Sediakan My Safety Island untuk murid anda. Anda boleh menukar semua ini kemudian dalam Portal Ibu Bapa.', pass: 'Cipta kata laluan guru', child: 'Murid itu ialah' },
                   user: { title: 'Selamat datang! Mari sediakan', desc: 'Pilih suara bacaan, keselesaan visual, dan gaya pembelajaran anda. Tiada kata laluan diperlukan.', pass: '', descPw: 'Pilih bunyi dan paparan untuk anda. Kata laluan telah ditetapkan sebelum ini, jadi Portal Ibu Bapa masih memintanya.', child: 'Saya seorang', note: 'Juga hanya menunjukkan badan anda sendiri dalam "Mengenal Pasti Bahagian Badan Peribadi". Boleh ditukar bila-bila masa.' } } },
        zh: { title: '欢迎！家长设置', desc: '为您的孩子设置 My Safety Island。之后可在家长入口中随时更改。',
              pass: '设置家长密码', confirm: '确认密码', child: '您的孩子是', boy: '男孩', girl: '女孩',
              voice: '朗读声音', female: '女声', male: '男声', hideOpp: '隐藏面向另一性别的青春期内容',
              hideOppNote: '“识别隐私身体部位”中也只显示孩子自己性别的身体。可随时更改。',
              start: '开始', errPass: '请输入密码。', errMatch: '两次密码不一致！', errPick: '请选择孩子的性别和声音。',
              profile: '孩子资料', change: '\u2190 更改',
              step1: '第 1 步，共 2 步', step2: '第 2 步，共 2 步',
              roleTitle: '谁在进行设置？', roleDesc: '请选择使用者身份。下一步将设置学习者信息和学习模式配置。',
              roles: { parent: '家长', guardian: '监护人', teacher: '老师', user: '我自己' },
              roleSub: {
                  parent: '设置家长密码与孩子资料',
                  guardian: '设置监护密码与孩子资料',
                  teacher: '设置老师密码与学习模式',
                  user: '自主开始，无需密码'
              },
              guidePreviewTitle: '下一步将完成：',
              guidePreviewItems: [
                  '选择学习者与朗读声音',
                  '选择学习模式（视觉提示、卡片文字、声音与防误触）',
                  '设置隐私主题显示（之后可随时修改）'
              ],
              userNote: '我自己：我是学习者，独自使用。',
              confirmUser: '只有当您是学习者，并且有可信任的成年人知道时，才选择“我自己”。家长入口将没有密码保护。',
              secLock: '家长入口密码',
              secLearner: '学习者与朗读声音',
              secProfile: '学习模式配置',
              profileDesc: '选择最适合现在使用的初始模式，之后每项都能单独微调。',
              profileLaterAdult: '保存后立即生效 — 可随时在“家长入口 → 舒适与日常安排”中微调。',
              profileLaterUser: '保存后立即生效 — 可随时在“舒适与日常安排”中调整。',
              presetCards: {
                  standard: { ico: '🌟', title: '标准模式', sub: '完整文字 + 图片、语音朗读，答错后才显示视觉提示。' },
                  errorless: { ico: '🎯', title: '零挫败引导', sub: '0秒立即高亮提示、第0阶二选一起步，并加大点击防误触间距。' },
                  nonReader: { ico: '🖼️', title: '看图识意', sub: '大图符号为主、精简短词，2秒后温和给出视觉提示。' },
                  nonListener: { ico: '🔇', title: '静音纯视觉', sub: '游戏默认静音（需要时点喇叭），2秒视觉提示与简洁卡片。' }
              },
              r: { parent: { title: '欢迎！家长设置', desc: '为您的孩子设置 My Safety Island。之后可在家长入口中随时更改。', pass: '设置家长密码', child: '您的孩子是' },
                   guardian: { title: '欢迎！监护人设置', desc: '为您照顾的孩子设置 My Safety Island。之后可在家长入口中随时更改。', pass: '设置监护人密码', child: '这个孩子是' },
                   teacher: { title: '欢迎！老师设置', desc: '为您的学生设置 My Safety Island。之后可在家长入口中随时更改。', pass: '设置老师密码', child: '这位学生是' },
                   user: { title: '欢迎！开始设置', desc: '选择声音、视觉舒适度与学习模式，不需要密码，之后可随时更改。', pass: '', descPw: '选择声音和显示方式。之前已设置过密码，所以家长入口仍然需要密码。', child: '我是', note: '“识别隐私身体部位”中也只显示您自己性别的身体。可随时更改。' } } }
    };
    function T() { return TXT[currentLang] || TXT.en; }
    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function(ch) {
            return ch === '&' ? '&amp;' : ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch === '"' ? '&quot;' : '&#39;';
        });
    }
    var keepCustomMix = false;
    function readInitialPreset() {
        try {
            var ux = JSON.parse(localStorage.getItem(UX_KEY) || 'null');
            if (ux && typeof ux.gamePreset === 'string' && PRESET_FALLBACK[ux.gamePreset]) return ux.gamePreset;
            if (ux && ux.gamePreset === 'custom') keepCustomMix = true;
        } catch (e) {}
        return 'standard';
    }
    var profile = null;
    try { profile = JSON.parse(localStorage.getItem(PROFILE_KEY)); } catch (e) {}
    window.msiProfile = function() { return profile; };
    function saveProfile() { try { localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)); } catch (e) {} }

    // Pictures with a girl version in girl/ (same filename); shown when the child is a girl
    var GIRL_IMAGES = ['1.2 dress bedroom.jpg', '1.2 dress bathroom.jpg', '1.2 dress door.jpg', '4.2 get dressed.jpg', '1.2 dress classroom.jpg', '4.1 height.jpg', '4.1 sweat.jpg', '2.1 handshake.jpg', '4.2 toilet.jpg', '4.2 t0.jpg', '4.2 t1.jpg', '4.2 t2.jpg', '4.2 t4.jpg', '4.2 t5.jpg', '4.2 t6.jpg', '4.1 acne.jpg', '4.2 s7.jpg', '2.2 touch private.jpg', '2.2 lap.jpg', '2.2 hug stranger.jpg', '5.1 family.jpg', '5.1 me.jpg', '3.1 happy 1.jpg', '3.1 sad 1.jpg', '3.1 angry 1.jpg', '3.1 scared 1.jpg', '2.2 suncream.jpg', '2.2 highfive.jpg', '2.2 standup.jpg', '2.1 dentist.jpg', '2.2 doctor.jpg', '2.1 hug.jpg', '2.2 hug too long.jpg', '2.2 pinch.jpg', '2.2 push.jpg', '2.1 harm.jpg', '3.3 toy snatch.jpg', '5.2 candy.jpg', '5.2 back.jpg', '1.2 eating.jpg', '1.2 messy.jpg', '1.2 secret.jpg', '1.2 sending.jpg', '1.2 telling.jpg', '1.2 tidy.jpg', '2.2 teacher.jpg', '2.4 run.jpg', '2.4 tell mom.jpg', '2.4 tell police.jpg', '3.3 market.jpg', '3.3 toy lost.jpg', '5.1 friend.jpg', '5.1 classmate.jpg', '5.2 pull.jpg'];
    window.msiGenderSrc = function(name) {
        return (profile && profile.child === 'girl' && GIRL_IMAGES.indexOf(name) !== -1) ? 'girl/' + name : name;
    };

    function applyProfile() {
        if (window.msiRefreshImages) msiRefreshImages();
        var opp = profile.child === 'boy' ? '4-3' : '4-2', own = profile.child === 'boy' ? '4-2' : '4-3';
        if (profile.hideOpp) msiSetTopic(opp, 'hide');
        else if (msiTopicMode(opp) === 'hide') msiSetTopic(opp, 'guided');
        if (msiTopicMode(own) === 'hide') msiSetTopic(own, 'guided');
    }

    // Body parts: use the child's gender, optionally hide the other body
    var origAsk = window.showGenderSelectModal;
    window.showGenderSelectModal = function() {
        if (profile) return selectGenderAndProceed(profile.child);
        return origAsk.apply(this, arguments);
    };
    var origProceed = window.selectGenderAndProceed;
    window.selectGenderAndProceed = function(gender) {
        var r = origProceed.apply(this, arguments);
        document.querySelectorAll('.gender-tab').forEach(function(tab) {
            var g = tab.getAttribute('data-gender'), on = g === gender;
            tab.classList.toggle('active', on);
            tab.style.background = on ? (g === 'boy' ? '#90CAF9' : '#F48FB1') : '#ccc';
            tab.style.display = (profile && profile.hideOpp && g !== profile.child) ? 'none' : '';
        });
        return r;
    };

    // ---------- Setup wizard ----------
    var draft = { role: null, child: null, voice: null, hideOpp: true, preset: readInitialPreset() };
    function iconImg(name, size) {
        return '<img src="icon-role-' + name + '.png" width="' + size + '" height="' + size + '" alt="" style="flex-shrink:0;">';
    }
    function roleArt(r) { return iconImg(r, 56); }
    function personArt(kind) { return iconImg(kind === 'boy' ? 'male' : kind === 'girl' ? 'female' : kind, 40); }
    function seg(name, val, label, art) {
        var on = draft[name] === val;
        return '<button type="button" class="sw-opt' + (on ? ' on' : '') + '" aria-pressed="' + on + '" onclick="msiSetupPick(\'' + name + '\',\'' + val + '\')">' + art + label + '</button>';
    }
    function langChips() {
        return '<div class="sw-langs">' + [['en', 'English'], ['my', 'Bahasa Melayu'], ['zh', '中文']].map(function(l) {
            return '<button type="button" class="sw-lang' + (currentLang === l[0] ? ' on' : '') + '" aria-pressed="' + (currentLang === l[0]) + '" onclick="updateLanguage(\'' + l[0] + '\')">' + l[1] + '</button>';
        }).join('') + '</div>';
    }
    function presetSummaryText(x, presetKey, selfUser) {
        var card = (x.presetCards && x.presetCards[presetKey]) || (x.presetCards && x.presetCards.standard);
        var tail = selfUser ? x.profileLaterUser : x.profileLaterAdult;
        return (card ? card.ico + ' ' + card.title + ' — ' + card.sub + ' ' : '') + tail;
    }
    // Step 1: who is setting this up?
    function renderRoleStep() {
        var x = T();
        var items = (x.guidePreviewItems || []).map(function(line) { return '<li>' + esc(line) + '</li>'; }).join('');
        document.getElementById('setupWizard').innerHTML =
            '<div class="sw-card is-step1">' +
            '<div class="sw-top"><span class="sw-step-eyebrow">' + esc(x.step1) + '</span>' + langChips() + '</div>' +
            '<div class="sw-emblem" aria-hidden="true">🏝️</div>' +
            '<h1 class="sw-h1" id="swTitle">' + esc(x.roleTitle) + '</h1><p class="sw-desc">' + esc(x.roleDesc) + '</p>' +
            '<div class="sw-grid">' + ['parent', 'guardian', 'teacher', 'user'].map(function(r) {
                var sub = (x.roleSub && x.roleSub[r]) || '';
                return '<button type="button" class="sw-opt" onclick="msiSetRole(\'' + r + '\')">' + roleArt(r) +
                    '<span class="sw-role-name">' + esc(x.roles[r]) + '</span>' +
                    (sub ? '<small class="sw-role-sub">' + esc(sub) + '</small>' : '') +
                    '</button>';
            }).join('') + '</div>' +
            '<div class="sw-guide-preview"><b>' + esc(x.guidePreviewTitle) + '</b><ul>' + items + '</ul></div>' +
            '<p class="sw-desc sw-user-note">' + esc(x.userNote) + '</p></div>';
    }
    window.msiSetRole = function(r) {
        var a = document.getElementById('swPass'), b = document.getElementById('swPass2');
        if (a) draft.p1 = a.value;
        if (b) draft.p2 = b.value;
        if (r === 'user') { msiConfirm(T().confirmUser, function() { draft.role = 'user'; renderWizard(); }); return; }
        draft.role = r;
        renderWizard();
    };
    window.msiSetupPreset = function(presetKey) {
        draft.preset = PRESET_FALLBACK[presetKey] ? presetKey : 'standard';
        draft.presetTouched = true;
        var host = document.getElementById('setupWizard');
        if (!host) return;
        host.querySelectorAll('.sw-preset').forEach(function(btn) {
            var on = btn.getAttribute('data-preset') === draft.preset;
            btn.classList.toggle('on', on);
            btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        var sum = document.getElementById('swPresetSummary');
        if (sum) sum.textContent = presetSummaryText(T(), draft.preset, draft.role === 'user');
    };
    function renderWizard() {
        if (!draft.role) return renderRoleStep();
        var x = T(), R = (x.r || {})[draft.role] || {}, selfUser = draft.role === 'user';
        var needPass = !selfUser && !(msiPwHas() ? '1' : '');
        var p1 = document.getElementById('swPass') ? document.getElementById('swPass').value : (draft.p1 || '');
        var p2 = document.getElementById('swPass2') ? document.getElementById('swPass2').value : (draft.p2 || '');
        var activePreset = PRESET_FALLBACK[draft.preset] ? draft.preset : 'standard';
        draft.preset = activePreset;
        var presetHtml = PRESET_ORDER.map(function(key) {
            var card = x.presetCards[key];
            var on = activePreset === key;
            return '<button type="button" class="sw-preset' + (on ? ' on' : '') + '" data-preset="' + key + '" aria-pressed="' + on + '" onclick="msiSetupPreset(\'' + key + '\')">' +
                '<span class="sw-preset-head"><span class="sw-preset-ico" aria-hidden="true">' + card.ico + '</span><span class="sw-preset-title">' + esc(card.title) + '</span></span>' +
                '<small class="sw-preset-sub">' + esc(card.sub) + '</small>' +
                '</button>';
        }).join('');
        document.getElementById('setupWizard').innerHTML =
            '<div class="sw-card is-step2">' +
            '<div class="sw-top"><button type="button" class="sw-back" onclick="msiSetRole(null)">' + esc(x.change) + '</button>' +
            '<span class="sw-step-eyebrow">' + esc(x.step2) + '</span>' + langChips() + '</div>' +
            '<div class="sw-emblem" aria-hidden="true">🏝️</div>' +
            '<h1 class="sw-h1" id="swTitle">' + esc(R.title || x.title) + '</h1>' +
            '<p class="sw-desc">' + esc(((selfUser && (msiPwHas() ? '1' : '') ? R.descPw : R.desc) || x.desc)) + '</p>' +
            (needPass ? '<div class="sw-sec"><div class="sw-sec-h">🔒 ' + esc(x.secLock) + '</div><div class="sw-pass-grid">' +
                '<label class="sw-lbl">' + esc(R.pass || x.pass) + '<input type="password" id="swPass" autocomplete="new-password"></label>' +
                '<label class="sw-lbl">' + esc(x.confirm) + '<input type="password" id="swPass2" autocomplete="new-password"></label></div></div>' : '') +
            '<div class="sw-sec"><div class="sw-sec-h">🧒 ' + esc(x.secLearner) + '</div><div class="sw-two-col">' +
            '<div><div class="sw-lbl">' + esc(R.child || x.child) + '</div><div class="sw-row">' + seg('child', 'boy', x.boy, personArt('boy')) + seg('child', 'girl', x.girl, personArt('girl')) + '</div></div>' +
            '<div><div class="sw-lbl">🔊 ' + esc(x.voice) + '</div><div class="sw-row">' + seg('voice', 'male', x.male, personArt('male')) + seg('voice', 'female', x.female, personArt('female')) + '</div></div>' +
            '</div></div>' +
            '<div class="sw-sec" id="swProfileSection">' +
            '<div class="sw-sec-h">🎯 ' + esc(x.secProfile) + '</div>' +
            '<p class="sw-sec-desc">' + esc(x.profileDesc) + '</p>' +
            '<div class="sw-preset-grid" role="group" aria-label="' + esc(x.secProfile) + '">' + presetHtml + '</div>' +
            '<p class="sw-preset-summary" id="swPresetSummary" role="status">' + esc(presetSummaryText(x, activePreset, selfUser)) + '</p>' +
            '</div>' +
            '<label class="sw-check"><input type="checkbox" id="swHide"' + (draft.hideOpp ? ' checked' : '') + '><span><b>' + esc(x.hideOpp) + '</b><br><small>' + esc(R.note || x.hideOppNote) + '</small></span></label>' +
            '<p class="error-msg" id="swErr"></p><button class="sw-start" id="swStart">' + esc(x.start) + ' →</button></div>';
        if (needPass) { document.getElementById('swPass').value = p1; document.getElementById('swPass2').value = p2; }
        document.getElementById('swHide').onchange = function() { draft.hideOpp = this.checked; };
        document.getElementById('swStart').onclick = finishWizard;
    }
    window.msiSetupPick = function(name, val) {
        draft[name] = val;
        // Boy -> male voice, Girl -> female voice, until the parent picks a voice themselves
        if (name === 'child' && !draft.voicePicked) draft.voice = val === 'boy' ? 'male' : 'female';
        if (name === 'voice') draft.voicePicked = true;
        renderWizard();
        if (name === 'voice') { msiSetVoiceGender(val); speak(translations[currentLang].welcomeTitle || 'My Safety Island'); }
    };
    function applySetupPreset(presetKey) {
        var key = PRESET_FALLBACK[presetKey] ? presetKey : 'standard';
        if (typeof window.msiUxPreset === 'function') {
            window.msiUxPreset(key);
            return;
        }
        try {
            var existing = JSON.parse(localStorage.getItem(UX_KEY) || 'null');
            var next = (existing && typeof existing === 'object' && !Array.isArray(existing)) ? existing : {};
            var p = PRESET_FALLBACK[key];
            next.gamePreset = key;
            next.promptMode = p.promptMode;
            next.textDensity = p.textDensity;
            next.silentMode = p.silentMode;
            next.motorGuard = p.motorGuard;
            next.tierControl = p.tierControl;
            next.confirm = p.motorGuard === 'confirm';
            localStorage.setItem(UX_KEY, JSON.stringify(next));
        } catch (e) {}
    }
    function finishWizard() {
        var x = T(), err = document.getElementById('swErr');
        var fail = function(m) { err.textContent = m; err.style.display = 'block'; };
        var p = document.getElementById('swPass');
        if (p) {
            if (!p.value) return fail(x.errPass);
            if (p.value !== document.getElementById('swPass2').value) return fail(x.errMatch);
        }
        if (!draft.child || !draft.voice) return fail(x.errPick);
        if (p && !window.msiWizardPwDone) {
            msiPwSet(p.value).then(function() { window.msiWizardPwDone = true; finishWizard(); window.msiWizardPwDone = false; }, function() { fail(translations[currentLang].passSaveFail || translations.en.passSaveFail); });
            return;
        }
        profile = { role: draft.role, child: draft.child, voice: draft.voice, hideOpp: draft.hideOpp };
        if (draft.role === 'user') profile.setupDone = true; // nobody else to hand the device to
        profile.lang = currentLang;
        saveProfile();
        if (!(keepCustomMix && !draft.presetTouched)) applySetupPreset(draft.preset);
        applyProfile();
        msiSetVoiceGender(profile.voice);
        currentGender = profile.child;
        document.getElementById('setupWizard').style.display = 'none';
        showPage(draft.role === 'user' ? 'welcome' : 'parentPortal'); // a learner setting up alone starts at Home
    }

    // ---------- Profile editing in Parent Portal ----------
    // Cards sit right under the page title and are re-added whenever the page redraws
    function slot(bodyId, id) {
        var body = document.getElementById(bodyId), el = document.getElementById(id);
        if (!el) {
            el = document.createElement('div'); el.id = id;
            var sub = body.querySelector('.pr-sub');
            if (sub) sub.parentNode.insertBefore(el, sub.nextSibling); else body.insertBefore(el, body.firstChild);
        }
        return el;
    }
    new MutationObserver(function() { if (!document.getElementById('profileCard') && currentPage === 'parentTopics') renderProfileCard(); })
        .observe(document.getElementById('parentTopicsBody'), { childList: true });
    new MutationObserver(function() { if (!document.getElementById('voiceGenderCard') && currentPage === 'parentVoice') renderVoiceGenderCard(); })
        .observe(document.getElementById('parentVoiceBody'), { childList: true });
    function renderProfileCard() {
        var x = T(), el = slot('parentTopicsBody', 'profileCard');
        if (!profile) { el.innerHTML = ''; return; }
        var R = (x.r || {})[profile.role] || {};
        var b = function(v, label, icon) { var on = profile.child === v; return '<button class="seg-btn' + (on ? ' on show' : '') + '" onclick="msiEditProfile(\'child\',\'' + v + '\')">' + icon + ' ' + label + '</button>'; };
        el.innerHTML = '<div class="pr-card"><h2 class="pr-h2">🧒 ' + x.profile + '</h2><div class="pr-name">' + (R.child || x.child) + '</div>' +
            '<div class="seg">' + b('boy', x.boy, personArt('boy')) + b('girl', x.girl, personArt('girl')) + '</div>' +
            '<label class="v-row" style="margin-top:12px;"><span>' + x.hideOpp + '<br><small style="font-weight:400;color:#78909C;">' + (R.note || x.hideOppNote) + '</small></span>' +
            '<input type="checkbox"' + (profile.hideOpp ? ' checked' : '') + ' onchange="msiEditProfile(\'hideOpp\', this.checked)"></label></div>';
    }
    function renderVoiceGenderCard() {
        var x = T(), el = slot('parentVoiceBody', 'voiceGenderCard'), g = msiVoiceCfg().gender;
        var b = function(v, label, icon) { var on = g === v; return '<button class="seg-btn' + (on ? ' on show' : '') + '" onclick="msiEditProfile(\'voice\',\'' + v + '\')">' + icon + ' ' + label + '</button>'; };
        el.innerHTML = '<div class="pr-card" style="margin-top:14px;"><h2 class="pr-h2">' + x.voice + '</h2><div class="seg">' + b('male', x.male, personArt('male')) + b('female', x.female, personArt('female')) + '</div></div>';
    }
    window.msiEditProfile = function(field, val) {
        if (!profile) profile = { child: 'boy', voice: 'female', hideOpp: true };
        profile[field] = val;
        saveProfile();
        applyProfile();
        if (field === 'child') currentGender = val;
        if (field === 'voice') { msiSetVoiceGender(val); speak(translations[currentLang].welcomeTitle || 'My Safety Island'); }
        renderProfileCard();
        renderVoiceGenderCard();
        if (currentPage === 'parentVoice') showPage('parentVoice');
    };
    var origShow = window.showPage;
    window.showPage = function(pageId) {
        var r = origShow.apply(this, arguments);
        if (pageId === 'parentTopics') renderProfileCard();
        if (pageId === 'parentVoice') renderVoiceGenderCard();
        return r;
    };
    var origLang = window.updateLanguage;
    window.updateLanguage = function() {
        var r = origLang.apply(this, arguments);
        if (document.getElementById('setupWizard').style.display !== 'none') renderWizard();
        var bp = document.getElementById('bpPageTitle');
        if (bp) bp.textContent = translations[currentLang].sub1_1 || bp.textContent;
        if (profile && profile.lang !== currentLang) { profile.lang = currentLang; saveProfile(); }
        if (currentPage === 'parentTopics') renderProfileCard();
        if (currentPage === 'parentVoice') renderVoiceGenderCard();
        return r;
    };

    if (!profile) {
        document.getElementById('setupWizard').style.display = 'block';
        renderWizard();
    } else {
        currentGender = profile.child;
    }
})();

// ===== Idle guidance: after 30 s without a tap, spotlight the next step =====
