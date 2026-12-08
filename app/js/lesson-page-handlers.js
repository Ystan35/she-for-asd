document.getElementById('selectBoyBtn').addEventListener('click', function() {
    selectGenderAndProceed('boy');
});

document.getElementById('selectGirlBtn').addEventListener('click', function() {
    selectGenderAndProceed('girl');
});

document.getElementById('cancelGenderSelect').addEventListener('click', function() {
    document.getElementById('genderSelectModal').style.display = 'none';
});

document.getElementById('parentBtn').addEventListener('click', function() {
    msiAfterSetPass = null;
    var fp = document.getElementById('forgotPanel');
    if (fp) { fp.style.display = 'none'; document.getElementById('forgotType').value = ''; document.getElementById('forgotErr').textContent = ''; }
    if (msiSelfUser()) { msiUpdateSelfLock(); showPage('parentPortal'); return; }
    if (!msiPwHas()) {
        msiOpenSetPassword(null);
    } else {
        document.getElementById('enterPasswordModal').classList.add('active');
        document.getElementById('enterPasswordModal').style.display = '';
        document.getElementById('enterPassword').value = '';
        document.getElementById('enterPassError').style.display = 'none';
    }
});

document.getElementById('savePasswordBtn').addEventListener('click', function() {
    var newPass = document.getElementById('newPassword').value;
    var confirmPass = document.getElementById('confirmPassword').value;
    var errorEl = document.getElementById('setPassError');
    if (!newPass) { errorEl.textContent = translations[currentLang].passEmpty; errorEl.style.display = 'block'; return; }
    if (newPass !== confirmPass) { errorEl.textContent = translations[currentLang].passMismatch; errorEl.style.display = 'block'; return; }
    msiPwSet(newPass).then(function() {
        document.getElementById('setPasswordModal').classList.remove('active');
        var next = msiAfterSetPass; msiAfterSetPass = null;
        if (next) next(); else showPage('parentPortal');
    }, function() { errorEl.textContent = (translations[currentLang].passSaveFail || 'Could not save the password. Please allow this site to store data and try again.'); errorEl.style.display = 'block'; });
});

document.getElementById('verifyPasswordBtn').addEventListener('click', function() {
    var enteredPass = document.getElementById('enterPassword').value;
    var errorEl = document.getElementById('enterPassError');
    var wait = msiPwGateWait();
    if (wait > 0) { errorEl.textContent = msiPwGateMsg(); errorEl.style.display = 'block'; return; }
    msiPwCheck(enteredPass).then(function(ok) {
        if (ok) {
            msiPwGateOk();
            document.getElementById('enterPasswordModal').classList.remove('active');
            showPage('parentPortal');
        } else {
            msiPwGateFail();
            errorEl.textContent = (msiPwGateWait() > 0) ? msiPwGateMsg() : translations[currentLang].passWrong;
            errorEl.style.display = 'block';
        }
    });
});

document.querySelectorAll('.menu-card').forEach(function(card) {
    card.addEventListener('click', function() {
        var moduleId = this.getAttribute('data-module');
        renderSubModules(moduleId);
    });
    card.addEventListener('mouseover', function() { this.style.transform = 'scale(1.03)'; });
    card.addEventListener('mouseout', function() { this.style.transform = 'scale(1)'; });
});

document.querySelectorAll('.portal-card').forEach(function(card) {
    card.addEventListener('click', function() {
        var portalType = this.getAttribute('data-portal');
        if (portalType === 'handbook') {
            showPage('parentHandbook');
        } else if (portalType === 'report') {
            showPage('progressReport');
        }
    });
    card.addEventListener('mouseover', function() { this.style.transform = 'scale(1.03)'; });
    card.addEventListener('mouseout', function() { this.style.transform = 'scale(1)'; });
});

document.querySelectorAll('.gender-tab').forEach(function(tab) {
    tab.addEventListener('click', function() {
        document.querySelectorAll('.gender-tab').forEach(function(t) { 
            t.classList.remove('active');
            t.style.background = t.getAttribute('data-gender') === 'boy' ? '#ccc' : '#ccc';
        });
        this.classList.add('active');
        this.style.background = this.getAttribute('data-gender') === 'boy' ? '#90CAF9' : '#F48FB1';
        currentGender = this.getAttribute('data-gender');
        renderBody(currentGender);
    });
});

(function() {
    var box = document.getElementById('langBox'), btn = document.getElementById('langBtn'), dd = document.getElementById('langDropdown');
    if (!btn || !dd) return;
    function setOpen(open, focusTarget) {
        if (open && typeof window.msiCloseCrumbDrops === 'function') window.msiCloseCrumbDrops();
        dd.style.display = open ? 'flex' : 'none';
        dd.classList.toggle('is-open', !!open);
        if (box) box.classList.toggle('is-open', !!open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open && focusTarget) focusTarget.focus();
    }
    window.msiCloseLangDrop = function() { setOpen(false); };
    function items() { return Array.prototype.slice.call(dd.querySelectorAll('.lang-option')); }
    btn.addEventListener('click', function(e) {
        e.stopPropagation();
        var open = btn.getAttribute('aria-expanded') !== 'true';
        setOpen(open);
    });
    btn.addEventListener('keydown', function(e) {
        var list = items();
        if (!list.length) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            var idx = list.findIndex(function(o) { return o.classList.contains('active'); });
            var target = e.key === 'ArrowDown' ? (idx >= 0 ? list[idx] : list[0]) : list[list.length - 1];
            setOpen(true, target);
        } else if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
            e.preventDefault();
            setOpen(false);
        }
    });
    dd.addEventListener('keydown', function(e) {
        var list = items(), idx = list.indexOf(document.activeElement);
        if (!list.length) return;
        if (e.key === 'ArrowDown') { e.preventDefault(); list[(idx + 1) % list.length].focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); list[(idx - 1 + list.length) % list.length].focus(); }
        else if (e.key === 'Home') { e.preventDefault(); list[0].focus(); }
        else if (e.key === 'End') { e.preventDefault(); list[list.length - 1].focus(); }
        else if (e.key === 'Escape') { e.preventDefault(); setOpen(false); btn.focus(); }
        else if (e.key === 'Tab') { setOpen(false); }
    });
    items().forEach(function(option) {
        option.addEventListener('click', function(e) {
            e.stopPropagation();
            updateLanguage(this.getAttribute('data-lang'));
            setOpen(false);
        });
    });
    document.addEventListener('click', function(e) {
        if (!btn.contains(e.target) && !dd.contains(e.target)) setOpen(false);
    });
})();
document.addEventListener('click', function(e) { var fp = document.getElementById('feedbackPopup'); if (fp.contains(e.target)) fp.style.display = 'none'; });

// Next Page button - switch to practice mode
document.getElementById('nextPageBtn').addEventListener('click', function() {
    document.getElementById('learningMode').style.display = 'none';
    document.getElementById('nextPageContainer').style.display = 'none';
    document.getElementById('practiceMode').style.display = 'block';
    
    // Set the practice image based on current gender (use public image)
    var practiceImg = document.getElementById('practiceBodyImage');
    if (currentGender === 'boy') {
        practiceImg.src = '男孩public.jpg';
    } else {
        practiceImg.src = '女孩public.jpg';
    }
    
    // Speak the instruction
    var t = translations[currentLang];
    speak(t.practiceInstruction.replace(/<[^>]*>/g, ''));
    
    // Render practice mode sparkles
    renderPracticeMode(currentGender);
});

// Back to Learning button
document.getElementById('backToLearningBtn').addEventListener('click', function() {
    document.getElementById('practiceMode').style.display = 'none';
    document.getElementById('learningMode').style.display = 'block';
    document.getElementById('nextPageContainer').style.display = 'block';
});

// Back to Module button
document.getElementById('backToHomeBtn').addEventListener('click', function() {
    document.getElementById('practiceMode').style.display = 'none';
    document.getElementById('learningMode').style.display = 'none';
    document.getElementById('nextPageContainer').style.display = 'none';
    renderSubModules((previousPageParams && previousPageParams.moduleId) || currentModuleId || 1);
});

// Back to SubModule button (situations page)
document.getElementById('backToSubModuleBtn').addEventListener('click', function() {
    document.getElementById('situationsFeedback').style.display = 'none';
    document.getElementById('situationsWrongFeedback').style.display = 'none';
    renderSubModules(currentModuleId || 1);
});

// Situations page card click handlers
document.getElementById('livingRoomCard').addEventListener('click', function() {
    this.style.transform = 'scale(0.95)';
    setTimeout(() => { this.style.transform = 'scale(1)'; }, 150);
    
    document.getElementById('situationsFeedback').style.display = 'none';
    document.getElementById('situationsWrongFeedback').style.display = 'block';
    scrollFeedbackIntoView('situations');
    
    var t = translations[currentLang];
    speak(t.feedbackWrongExp);
});

document.getElementById('bedroomCard').addEventListener('click', function() {
    this.style.transform = 'scale(0.95)';
    setTimeout(() => { this.style.transform = 'scale(1)'; }, 150);
    
    document.getElementById('situationsWrongFeedback').style.display = 'none';
    document.getElementById('situationsFeedback').style.display = 'block';
    scrollFeedbackIntoView('situations');
    
    var t = translations[currentLang];
    speak(t.feedbackExplanation);
});

// Speaker buttons for situations page
document.getElementById('speakQuestionBtn').addEventListener('click', function(e) {
    e.stopPropagation();
    var t = translations[currentLang];
    speak(t.situationsQuestion);
});

document.getElementById('speakFeedbackBtn').addEventListener('click', function(e) {
    e.stopPropagation();
    var t = translations[currentLang];
    speak(t.feedbackExplanation);
});

// Next Situation button
document.getElementById('nextSituationBtn').addEventListener('click', function() {
    document.getElementById('situationsFeedback').style.display = 'none';
    document.getElementById('situationsWrongFeedback').style.display = 'none';
    showPage('toilet');
});

// Speaker buttons for toilet page
document.getElementById('speakToiletQuestionBtn').addEventListener('click', function(e) {
    e.stopPropagation();
    var t = translations[currentLang];
    speak(t.toiletQuestion);
});

document.getElementById('speakToiletFeedbackBtn').addEventListener('click', function(e) {
    e.stopPropagation();
    var t = translations[currentLang];
    speak(t.toiletFeedbackExp);
});

// Bring the answer feedback into view inside its page (smooth unless reduced motion is requested)
function scrollFeedbackIntoView(prefix) {
    var ok = document.getElementById(prefix + 'Feedback');
    var bad = document.getElementById(prefix + 'WrongFeedback');
    var el = (ok && ok.style.display !== 'none') ? ok : bad;
    if (!el) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
}

// Toilet page card click handlers
document.getElementById('doorOpenCard').addEventListener('click', function() {
    this.style.transform = 'scale(0.95)';
    setTimeout(() => { this.style.transform = 'scale(1)'; }, 150);
    
    document.getElementById('toiletFeedback').style.display = 'none';
    document.getElementById('toiletWrongFeedback').style.display = 'block';
    scrollFeedbackIntoView('toilet');
    
    var t = translations[currentLang];
    speak(t.toiletWrongExp);
});

document.getElementById('doorClosedCard').addEventListener('click', function() {
    this.style.transform = 'scale(0.95)';
    setTimeout(() => { this.style.transform = 'scale(1)'; }, 150);
    
    document.getElementById('toiletWrongFeedback').style.display = 'none';
    document.getElementById('toiletFeedback').style.display = 'block';
    scrollFeedbackIntoView('toilet');
    
    var t = translations[currentLang];
    speak(t.toiletFeedbackExp);
});

// Back from toilet page
document.getElementById('backFromToiletBtn').addEventListener('click', function() {
    document.getElementById('toiletFeedback').style.display = 'none';
    document.getElementById('toiletWrongFeedback').style.display = 'none';
    showPage('situations');
});

// Next shower button
document.getElementById('nextShowerBtn').addEventListener('click', function() {
    document.getElementById('toiletFeedback').style.display = 'none';
    document.getElementById('toiletWrongFeedback').style.display = 'none';
    showPage('shower');
});

// Speaker buttons for shower page
document.getElementById('speakShowerQuestionBtn').addEventListener('click', function(e) {
    e.stopPropagation();
    var t = translations[currentLang];
    speak(t.showerQuestion);
});

document.getElementById('speakShowerFeedbackBtn').addEventListener('click', function(e) {
    e.stopPropagation();
    var t = translations[currentLang];
    speak(t.showerFeedbackExp);
});

// Shower page card click handlers
document.getElementById('showerPublicCard').addEventListener('click', function() {
    this.style.transform = 'scale(0.95)';
    setTimeout(() => { this.style.transform = 'scale(1)'; }, 150);
    
    document.getElementById('showerFeedback').style.display = 'none';
    document.getElementById('showerWrongFeedback').style.display = 'block';
    scrollFeedbackIntoView('shower');
    
    var t = translations[currentLang];
    speak(t.showerWrongExp);
});

document.getElementById('showerPrivateCard').addEventListener('click', function() {
    this.style.transform = 'scale(0.95)';
    setTimeout(() => { this.style.transform = 'scale(1)'; }, 150);
    
    document.getElementById('showerWrongFeedback').style.display = 'none';
    document.getElementById('showerFeedback').style.display = 'block';
    scrollFeedbackIntoView('shower');
    
    var t = translations[currentLang];
    speak(t.showerFeedbackExp);
});

// Back from shower page
document.getElementById('backFromShowerBtn').addEventListener('click', function() {
    document.getElementById('showerFeedback').style.display = 'none';
    document.getElementById('showerWrongFeedback').style.display = 'none';
    showPage('toilet');
});

// Next underwear button (from shower page)
document.getElementById('nextUnderwearBtn').addEventListener('click', function() {
    document.getElementById('showerFeedback').style.display = 'none';
    document.getElementById('showerWrongFeedback').style.display = 'none';
    showPage('underwear');
});

// Speaker buttons for underwear page
document.getElementById('speakUnderwearQuestionBtn').addEventListener('click', function(e) {
    e.stopPropagation();
    var t = translations[currentLang];
    speak(t.underwearQuestion);
});

document.getElementById('speakUnderwearFeedbackBtn').addEventListener('click', function(e) {
    e.stopPropagation();
    var t = translations[currentLang];
    speak(t.underwearFeedbackExp);
});

document.getElementById('speakUnderwearExplanationBtn').addEventListener('click', function(e) {
    e.stopPropagation();
    var t = translations[currentLang];
    speak(t.underwearFeedbackExp);
});

document.getElementById('speakUnderwearWrongBtn').addEventListener('click', function(e) {
    e.stopPropagation();
    var t = translations[currentLang];
    speak(t.underwearWrongExp);
});

// Underwear page card click handlers
document.getElementById('classroomCard').addEventListener('click', function() {
    this.style.transform = 'scale(0.95)';
    setTimeout(() => { this.style.transform = 'scale(1)'; }, 150);
    
    document.getElementById('underwearFeedback').style.display = 'none';
    document.getElementById('underwearWrongFeedback').style.display = 'block';
    scrollFeedbackIntoView('underwear');
    
    var t = translations[currentLang];
    speak(t.underwearWrongExp);
});

document.getElementById('underwearBedroomCard').addEventListener('click', function() {
    this.style.transform = 'scale(0.95)';
    setTimeout(() => { this.style.transform = 'scale(1)'; }, 150);
    
    document.getElementById('underwearWrongFeedback').style.display = 'none';
    document.getElementById('underwearFeedback').style.display = 'block';
    scrollFeedbackIntoView('underwear');
    
    var t = translations[currentLang];
    speak(t.underwearFeedbackExp);
});

// Back from underwear page
document.getElementById('backFromUnderwearBtn').addEventListener('click', function() {
    document.getElementById('underwearFeedback').style.display = 'none';
    document.getElementById('underwearWrongFeedback').style.display = 'none';
    showPage('shower');
});

// Next discuss button (from underwear page)
document.getElementById('nextDiscussBtn').addEventListener('click', function() {
    document.getElementById('underwearFeedback').style.display = 'none';
    document.getElementById('underwearWrongFeedback').style.display = 'none';
    showPage('discuss');
});

// Speaker buttons for discuss page
document.getElementById('speakDiscussQuestionBtn').addEventListener('click', function(e) {
    e.stopPropagation();
    var t = translations[currentLang];
    speak(t.discussQuestion);
});

document.getElementById('speakDiscussFeedbackBtn').addEventListener('click', function(e) {
    e.stopPropagation();
    var t = translations[currentLang];
    speak(t.discussFeedbackExp);
});

document.getElementById('speakDiscussExplanationBtn').addEventListener('click', function(e) {
    e.stopPropagation();
    var t = translations[currentLang];
    speak(t.discussFeedbackExp);
});

document.getElementById('speakDiscussWrongBtn').addEventListener('click', function(e) {
    e.stopPropagation();
    var t = translations[currentLang];
    speak(t.discussWrongExp);
});

// Discuss page card click handlers
document.getElementById('eatingCard').addEventListener('click', function() {
    this.style.transform = 'scale(0.95)';
    setTimeout(() => { this.style.transform = 'scale(1)'; }, 150);
    
    document.getElementById('discussFeedback').style.display = 'none';
    document.getElementById('discussWrongFeedback').style.display = 'block';
    scrollFeedbackIntoView('discuss');
    
    var t = translations[currentLang];
    speak(t.discussWrongExp);
});

document.getElementById('secretCard').addEventListener('click', function() {
    this.style.transform = 'scale(0.95)';
    setTimeout(() => { this.style.transform = 'scale(1)'; }, 150);
    
    document.getElementById('discussWrongFeedback').style.display = 'none';
    document.getElementById('discussFeedback').style.display = 'block';
    scrollFeedbackIntoView('discuss');
    
    var t = translations[currentLang];
    speak(t.discussFeedbackExp);
});

// Back from discuss page
document.getElementById('backFromDiscussBtn').addEventListener('click', function() {
    document.getElementById('discussFeedback').style.display = 'none';
    document.getElementById('discussWrongFeedback').style.display = 'none';
    showPage('underwear');
});

// Next picture button (from discuss page)
document.getElementById('nextPictureBtn').addEventListener('click', function() {
    document.getElementById('discussFeedback').style.display = 'none';
    document.getElementById('discussWrongFeedback').style.display = 'none';
    showPage('picture');
});

// Speaker buttons for picture page
document.getElementById('speakPictureQuestionBtn').addEventListener('click', function(e) {
    e.stopPropagation();
    var t = translations[currentLang];
    speak(t.pictureQuestion);
});

document.getElementById('speakPictureFeedbackBtn').addEventListener('click', function(e) {
    e.stopPropagation();
    var t = translations[currentLang];
    speak(t.pictureFeedbackExp);
});

document.getElementById('speakPictureExplanationBtn').addEventListener('click', function(e) {
    e.stopPropagation();
    var t = translations[currentLang];
    speak(t.pictureFeedbackExp);
});

document.getElementById('speakPictureWrongBtn').addEventListener('click', function(e) {
    e.stopPropagation();
    var t = translations[currentLang];
    speak(t.pictureWrongExp);
});

// Picture page card click handlers
document.getElementById('sendingCard').addEventListener('click', function() {
    this.style.transform = 'scale(0.95)';
    setTimeout(() => { this.style.transform = 'scale(1)'; }, 150);
    
    document.getElementById('pictureFeedback').style.display = 'none';
    document.getElementById('pictureWrongFeedback').style.display = 'block';
    scrollFeedbackIntoView('picture');
    
    var t = translations[currentLang];
    speak(t.pictureWrongExp);
});

document.getElementById('tellingCard').addEventListener('click', function() {
    this.style.transform = 'scale(0.95)';
    setTimeout(() => { this.style.transform = 'scale(1)'; }, 150);
    
    document.getElementById('pictureWrongFeedback').style.display = 'none';
    document.getElementById('pictureFeedback').style.display = 'block';
    scrollFeedbackIntoView('picture');
    
    var t = translations[currentLang];
    speak(t.pictureFeedbackExp);
});

// Back from picture page
document.getElementById('backFromPictureBtn').addEventListener('click', function() {
    document.getElementById('pictureFeedback').style.display = 'none';
    document.getElementById('pictureWrongFeedback').style.display = 'none';
    showPage('discuss');
});

// Next video button (from picture page)
document.getElementById('nextVideoBtn').addEventListener('click', function() {
    document.getElementById('pictureFeedback').style.display = 'none';
    document.getElementById('pictureWrongFeedback').style.display = 'none';
    showPage('video');
});

// Speaker buttons for video page
document.getElementById('speakVideoQuestionBtn').addEventListener('click', function(e) {
    e.stopPropagation();
    var t = translations[currentLang];
    speak(t.videoQuestion);
});

document.getElementById('speakVideoFeedbackBtn').addEventListener('click', function(e) {
    e.stopPropagation();
    var t = translations[currentLang];
    speak(t.videoFeedbackExp);
});

document.getElementById('speakVideoExplanationBtn').addEventListener('click', function(e) {
    e.stopPropagation();
    var t = translations[currentLang];
    speak(t.videoFeedbackExp);
});

document.getElementById('speakVideoWrongBtn').addEventListener('click', function(e) {
    e.stopPropagation();
    var t = translations[currentLang];
    speak(t.videoWrongExp);
});

// Video page card click handlers
document.getElementById('messyCard').addEventListener('click', function() {
    this.style.transform = 'scale(0.95)';
    setTimeout(() => { this.style.transform = 'scale(1)'; }, 150);
    
    document.getElementById('videoFeedback').style.display = 'none';
    document.getElementById('videoWrongFeedback').style.display = 'block';
    scrollFeedbackIntoView('video');
    
    var t = translations[currentLang];
    speak(t.videoWrongExp);
});

document.getElementById('tidyCard').addEventListener('click', function() {
    this.style.transform = 'scale(0.95)';
    setTimeout(() => { this.style.transform = 'scale(1)'; }, 150);
    
    document.getElementById('videoWrongFeedback').style.display = 'none';
    document.getElementById('videoFeedback').style.display = 'block';
    scrollFeedbackIntoView('video');
    
    var t = translations[currentLang];
    speak(t.videoFeedbackExp);
});

// Back from video page
document.getElementById('backFromVideoBtn').addEventListener('click', function() {
    document.getElementById('videoFeedback').style.display = 'none';
    document.getElementById('videoWrongFeedback').style.display = 'none';
    showPage('picture');
});

// Complete module from video page
document.getElementById('completeVideoBtn').addEventListener('click', function() {
    renderSubModules(1); // back to this module's topic list, like every other topic
});

// Enter key submits password modals
[['enterPassword', 'verifyPasswordBtn'], ['newPassword', 'savePasswordBtn'], ['confirmPassword', 'savePasswordBtn']].forEach(function(pair) {
    document.getElementById(pair[0]).addEventListener('keydown', function(e) { if (e.key === 'Enter') document.getElementById(pair[1]).click(); });
});
// First-run setup form is redrawn by script, so listen on the wizard itself
document.getElementById('setupWizard').addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && e.target && /^(swPass|swPass2)$/.test(e.target.id)) { e.preventDefault(); document.getElementById('swStart').click(); }
});
document.getElementById('voiceNextPassword').addEventListener('keydown', function(e) { if (e.key === 'Enter') verifyVoiceNextPassword(); });
document.getElementById('girlPassword').addEventListener('keydown', function(e) { if (e.key === 'Enter') verifyGirlPassword(); });

// ===== Progress tracking, Learning Report & Focus Mode =====
