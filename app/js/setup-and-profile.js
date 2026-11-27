(function() {
    var PROFILE_KEY = 'msiProfile';
    var TXT = {
        en: { title: 'Welcome! Parent setup', desc: 'Set up My Safety Island for your child. You can change all of this later in the Parent Portal.',
              pass: 'Create a parent password', confirm: 'Confirm password', child: 'Your child is a', boy: 'Boy', girl: 'Girl',
              voice: 'Reading voice', female: 'Female', male: 'Male', hideOpp: 'Hide puberty topics meant for the other gender',
              hideOppNote: 'Also shows only your child\'s body in "Identifying Private Body Parts". You can change this any time.',
              start: 'Start', errPass: 'Please enter a password.', errMatch: 'Passwords do not match!', errPick: 'Please choose your child\'s gender and a voice.',
              profile: 'Child profile', change: '\u2190 Change',
              roleTitle: 'Who is setting this up?', roleDesc: 'Choose one. We will ask a few quick questions next.',
              roles: { parent: 'Parent', guardian: 'Guardian', teacher: 'Teacher', user: 'Myself' },
              userNote: 'Myself: I am the learner and I use this on my own.',
              confirmUser: 'Choose "Myself" only if you are the learner and a trusted adult knows. Nothing will protect the Parent Portal with a password.',
              r: { parent: { title: 'Welcome! Parent setup', desc: 'Set up My Safety Island for your child. You can change all of this later in the Parent Portal.', pass: 'Create a parent password', child: 'Your child is a' },
                   guardian: { title: 'Welcome! Guardian setup', desc: 'Set up My Safety Island for the child in your care. You can change all of this later in the Parent Portal.', pass: 'Create a guardian password', child: 'The child is a' },
                   teacher: { title: 'Welcome! Teacher setup', desc: 'Set up My Safety Island for your learner. You can change all of this later in the Parent Portal.', pass: 'Create a teacher password', child: 'The learner is a' },
                   user: { title: 'Welcome! Let us set up', desc: 'Choose how My Safety Island sounds and what you see. No password is needed. You can change this later.', pass: '', descPw: 'Choose how My Safety Island sounds and what you see. A password was set earlier, so the Parent Portal will still ask for it.', child: 'I am a', note: 'Also shows only your own body in "Identifying Private Body Parts". You can change this any time.' } } },
        my: { title: 'Selamat datang! Tetapan ibu bapa', desc: 'Sediakan My Safety Island untuk anak anda. Anda boleh menukar semua ini kemudian dalam Portal Ibu Bapa.',
              pass: 'Cipta kata laluan ibu bapa', confirm: 'Sahkan kata laluan', child: 'Anak anda ialah', boy: 'Lelaki', girl: 'Perempuan',
              voice: 'Suara bacaan', female: 'Wanita', male: 'Lelaki', hideOpp: 'Sembunyikan topik akil baligh untuk jantina lain',
              hideOppNote: 'Juga hanya menunjukkan badan anak anda dalam "Mengenal Pasti Bahagian Badan Peribadi". Boleh ditukar bila-bila masa.',
              start: 'Mula', errPass: 'Sila masukkan kata laluan.', errMatch: 'Kata laluan tidak sepadan!', errPick: 'Sila pilih jantina anak dan suara.',
              profile: 'Profil anak', change: '\u2190 Tukar',
              roleTitle: 'Siapa yang menyediakan ini?', roleDesc: 'Pilih satu. Kami akan tanya beberapa soalan ringkas.',
              roles: { parent: 'Ibu bapa', guardian: 'Penjaga', teacher: 'Guru', user: 'Saya sendiri' },
              userNote: 'Saya sendiri: saya pelajar dan menggunakannya sendiri.',
              confirmUser: 'Pilih "Saya sendiri" hanya jika anda pelajar dan orang dewasa yang dipercayai tahu. Tiada kata laluan akan melindungi Portal Ibu Bapa.',
              r: { parent: { title: 'Selamat datang! Tetapan ibu bapa', desc: 'Sediakan My Safety Island untuk anak anda. Anda boleh menukar semua ini kemudian dalam Portal Ibu Bapa.', pass: 'Cipta kata laluan ibu bapa', child: 'Anak anda ialah' },
                   guardian: { title: 'Selamat datang! Tetapan penjaga', desc: 'Sediakan My Safety Island untuk kanak-kanak di bawah jagaan anda. Anda boleh menukar semua ini kemudian dalam Portal Ibu Bapa.', pass: 'Cipta kata laluan penjaga', child: 'Kanak-kanak itu ialah' },
                   teacher: { title: 'Selamat datang! Tetapan guru', desc: 'Sediakan My Safety Island untuk murid anda. Anda boleh menukar semua ini kemudian dalam Portal Ibu Bapa.', pass: 'Cipta kata laluan guru', child: 'Murid itu ialah' },
                   user: { title: 'Selamat datang! Mari sediakan', desc: 'Pilih bunyi dan paparan untuk anda. Tiada kata laluan diperlukan. Anda boleh menukarnya kemudian.', pass: '', descPw: 'Pilih bunyi dan paparan untuk anda. Kata laluan telah ditetapkan sebelum ini, jadi Portal Ibu Bapa masih memintanya.', child: 'Saya seorang', note: 'Juga hanya menunjukkan badan anda sendiri dalam "Mengenal Pasti Bahagian Badan Peribadi". Boleh ditukar bila-bila masa.' } } },
        zh: { title: '欢迎！家长设置', desc: '为您的孩子设置 My Safety Island。之后可在家长入口中随时更改。',
              pass: '设置家长密码', confirm: '确认密码', child: '您的孩子是', boy: '男孩', girl: '女孩',
              voice: '朗读声音', female: '女声', male: '男声', hideOpp: '隐藏面向另一性别的青春期内容',
              hideOppNote: '“识别隐私身体部位”中也只显示孩子自己性别的身体。可随时更改。',
              start: '开始', errPass: '请输入密码。', errMatch: '两次密码不一致！', errPick: '请选择孩子的性别和声音。',
              profile: '孩子资料', change: '\u2190 更改',
              roleTitle: '谁在进行设置？', roleDesc: '请选择一项，接下来会问几个简单的问题。',
              roles: { parent: '家长', guardian: '监护人', teacher: '老师', user: '我自己' },
              userNote: '我自己：我是学习者，独自使用。',
              confirmUser: '只有当您是学习者，并且有可信任的成年人知道时，才选择“我自己”。家长入口将没有密码保护。',
              r: { parent: { title: '欢迎！家长设置', desc: '为您的孩子设置 My Safety Island。之后可在家长入口中随时更改。', pass: '设置家长密码', child: '您的孩子是' },
                   guardian: { title: '欢迎！监护人设置', desc: '为您照顾的孩子设置 My Safety Island。之后可在家长入口中随时更改。', pass: '设置监护人密码', child: '这个孩子是' },
                   teacher: { title: '欢迎！老师设置', desc: '为您的学生设置 My Safety Island。之后可在家长入口中随时更改。', pass: '设置老师密码', child: '这位学生是' },
                   user: { title: '欢迎！开始设置', desc: '选择声音和显示方式。不需要密码。之后可以随时更改。', pass: '', descPw: '选择声音和显示方式。之前已设置过密码，所以家长入口仍然需要密码。', child: '我是', note: '“识别隐私身体部位”中也只显示您自己性别的身体。可随时更改。' } } }
    };
    function T() { return TXT[currentLang] || TXT.en; }
    var profile = null;
    try { profile = JSON.parse(localStorage.getItem(PROFILE_KEY)); } catch (e) {}
    window.msiProfile = function() { return profile; };
    function saveProfile() { try { localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)); } catch (e) {} }

    // Pictures with a girl version in girl/ (same filename); shown when the child is a girl
    var GIRL_IMAGES = ['4.1 height.jpg', '4.1 sweat.jpg', '2.1 handshake.jpg', '4.2 toilet.jpg', '4.2 t0.jpg', '4.2 t1.jpg', '4.2 t2.jpg', '4.2 t4.jpg', '4.2 t5.jpg', '4.2 t6.jpg', '4.1 acne.jpg', '4.2 s7.jpg', '2.2 touch private.jpg', '2.2 lap.jpg', '2.2 hug stranger.jpg', '5.1 family.jpg', '5.1 me.jpg', '3.1 happy 1.jpg', '3.1 sad 1.jpg', '3.1 angry 1.jpg', '3.1 scared 1.jpg', '2.2 suncream.jpg', '2.2 highfive.jpg', '2.2 standup.jpg', '2.1 dentist.jpg', '2.2 doctor.jpg', '2.1 hug.jpg', '2.2 hug too long.jpg', '2.2 pinch.jpg', '2.2 push.jpg', '2.1 harm.jpg', '3.3 toy snatch.jpg', '5.2 candy.jpg', '5.2 back.jpg', '1.2 eating.jpg', '1.2 messy.jpg', '1.2 secret.jpg', '1.2 sending.jpg', '1.2 telling.jpg', '1.2 tidy.jpg', '2.2 teacher.jpg', '2.4 run.jpg', '2.4 tell mom.jpg', '2.4 tell police.jpg', '3.3 market.jpg', '3.3 toy lost.jpg', '5.1 friend.jpg', '5.1 classmate.jpg', '5.2 pull.jpg'];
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
    var draft = { role: null, child: null, voice: null, hideOpp: true };
    // Role and person choices use the illustrated circle icons (generated artwork, cropped per icon).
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
            return '<button type="button" class="sw-lang' + (currentLang === l[0] ? ' on' : '') + '" onclick="updateLanguage(\'' + l[0] + '\')">' + l[1] + '</button>';
        }).join('') + '</div>';
    }
    // Step 1: who is setting this up? Picking a role goes straight on to the form.
    // Role icons: illustrated circles (teal parent + child, orange hug, blue book, purple boy with tablet).
    function renderRoleStep() {
        var x = T();
        document.getElementById('setupWizard').innerHTML =
            '<div class="sw-card"><div style="font-size:56px;text-align:center;">🏝️</div>' + langChips() +
            '<h1 class="sw-h1" id="swTitle">' + x.roleTitle + '</h1><p class="sw-desc">' + x.roleDesc + '</p>' +
            '<div class="sw-grid">' + ['parent', 'guardian', 'teacher', 'user'].map(function(r) {
                return '<button type="button" class="sw-opt" onclick="msiSetRole(\'' + r + '\')">' + roleArt(r) + x.roles[r] + '</button>';
            }).join('') + '</div><p class="sw-desc" style="margin-top:14px">' + x.userNote + '</p></div>';
    }
    window.msiSetRole = function(r) {
        var a = document.getElementById('swPass'), b = document.getElementById('swPass2');
        if (a) draft.p1 = a.value;
        if (b) draft.p2 = b.value;
        if (r === 'user') { msiConfirm(T().confirmUser, function() { draft.role = 'user'; renderWizard(); }); return; }
        draft.role = r;
        renderWizard();
    };
    function renderWizard() {
        if (!draft.role) return renderRoleStep();
        var x = T(), R = (x.r || {})[draft.role] || {}, selfUser = draft.role === 'user';
        var needPass = !selfUser && !(msiPwHas() ? '1' : '');
        var p1 = document.getElementById('swPass') ? document.getElementById('swPass').value : (draft.p1 || '');
        var p2 = document.getElementById('swPass2') ? document.getElementById('swPass2').value : (draft.p2 || '');
        document.getElementById('setupWizard').innerHTML =
            '<div class="sw-card"><button type="button" class="sw-back" onclick="msiSetRole(null)">' + x.change + '</button>' +
            '<div style="font-size:56px;text-align:center;">🏝️</div>' + langChips() +
            '<h1 class="sw-h1" id="swTitle">' + (R.title || x.title) + '</h1><p class="sw-desc">' + ((selfUser && (msiPwHas() ? '1' : '') ? R.descPw : R.desc) || x.desc) + '</p>' +
            (needPass ? '<label class="sw-lbl">🔒 ' + (R.pass || x.pass) + '<input type="password" id="swPass" autocomplete="new-password"></label>' +
                        '<label class="sw-lbl">' + x.confirm + '<input type="password" id="swPass2" autocomplete="new-password"></label>' : '') +
            '<div class="sw-lbl">' + (R.child || x.child) + '</div><div class="sw-row">' + seg('child', 'boy', x.boy, personArt('boy')) + seg('child', 'girl', x.girl, personArt('girl')) + '</div>' +
            '<div class="sw-lbl">🔊 ' + x.voice + '</div><div class="sw-row">' + seg('voice', 'male', x.male, personArt('male')) + seg('voice', 'female', x.female, personArt('female')) + '</div>' +
            '<label class="sw-check"><input type="checkbox" id="swHide"' + (draft.hideOpp ? ' checked' : '') + '><span><b>' + x.hideOpp + '</b><br><small>' + (R.note || x.hideOppNote) + '</small></span></label>' +
            '<p class="error-msg" id="swErr"></p><button class="sw-start" id="swStart">' + x.start + ' →</button></div>';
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
