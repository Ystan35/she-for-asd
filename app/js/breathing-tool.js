var breathingActive = false;
var breathingTimer = null;

var breathPhases = [
    { phase: 'inhale', duration: 4000, scale: 1.3, textKey: 'breatheIn' },
    { phase: 'exhale', duration: 6000, scale: 1.0, textKey: 'breatheOut' }
];

function toggleBreathing() {
    var btn = document.getElementById('startStopBtn');
    var btnText = document.getElementById('startStopText');
    var flower = document.getElementById('breathingFlower');
    
    if (!breathingActive) {
        breathingActive = true;
        btnText.textContent = translations[currentLang].stopBtn || 'Stop';
        btn.style.background = 'linear-gradient(145deg, #bb1411, #c62828)';
        startBreathingCycle();
    } else {
        breathingActive = false;
        stopBreathingCycle();
    }
}

function startBreathingCycle() {
    clearTimeout(breathingTimer);
    var phaseIndex = 0;
    
    function runPhase() {
        if (!breathingActive) return;
        
        var p = breathPhases[phaseIndex];
        var flower = document.getElementById('breathingFlower');
        
        // Animate flower
        flower.style.transition = 'transform ' + p.duration + 'ms ease-in-out';
        flower.style.transform = 'scale(' + p.scale + ')';
        
        // Next phase
        clearTimeout(breathingTimer);
        breathingTimer = setTimeout(function() {
            if (!breathingActive) return;
            phaseIndex = (phaseIndex + 1) % breathPhases.length;
            runPhase();
        }, p.duration);
    }
    
    runPhase();
}

function stopBreathingCycle() {
    clearTimeout(breathingTimer);
    breathingTimer = null;
    var flower = document.getElementById('breathingFlower');
    if (flower) {
        flower.style.transition = 'transform 0.3s ease-in-out';
        flower.style.transform = 'scale(1)';
    }
    var btn = document.getElementById('startStopBtn');
    var btnText = document.getElementById('startStopText');
    var t = translations[currentLang] || {};
    if (btnText) btnText.textContent = t.startBtn || 'Start';
    if (btn) btn.style.background = 'linear-gradient(145deg, #7E57C2, #5E35B1)';
}

function updateDeepBreathingPage() {
    var t = translations[currentLang];
    document.getElementById('backFromDeepBreathingText').textContent = t.back || 'Back';
    document.getElementById('deepBreathingTitle').textContent = t.deepBreathingTitle || 'The "Deep Breathing" Tool';
    document.getElementById('deepBreathingSubtitle').textContent = t.deepBreathingSubtitle || 'Follow the flower and breathe in rhythm. Breathe in when the flower grows larger and breathe out when the flower grows smaller.';
    document.getElementById('startStopText').textContent = t.startBtn || 'Start';
    document.getElementById('nextToGroundingText').textContent = t.nextBtn || 'Next';
    
    // Reset breathing state
    breathingActive = false;
    stopBreathingCycle();
    document.getElementById('breathingFlower').style.transform = 'scale(1)';
}

function goToGroundingPage() {
    stopBreathingCycle();
    breathingActive = false;
    showPage('grounding');
    // Auto-play subtitle
    setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].groundingSubtitle); }, 500);
}

function updateGroundingPage() {
    var t = translations[currentLang];
    document.getElementById('groundingTitle').textContent = t.groundingTitle || 'Grounding Technique Practice';
    document.getElementById('groundingSubtitle').textContent = t.groundingSubtitle || "Let's try to use your senses to firmly anchor yourself in the here and now";
    document.getElementById('backFromGroundingText').textContent = t.back || 'Back';
    document.getElementById('backToModuleText').textContent = t.backToModule || 'Back to Module';
    
    // Update step texts
    document.getElementById('groundStep1Title').textContent = t.groundStep1 || 'Step 1 (5 Things - Sight):';
    document.getElementById('groundStep1Text').textContent = t.groundStep1Text || 'Find 5 things around you that you can see. For example: a lamp, a blue cup.';
    document.getElementById('groundStep2Title').textContent = t.groundStep2 || 'Step 2 (4 Things - Touch):';
    document.getElementById('groundStep2Text').textContent = t.groundStep2Text || 'Now, find 4 things you can feel. For example: the fabric of your clothes, the chair you are sitting on.';
    document.getElementById('groundStep3Title').textContent = t.groundStep3 || 'Step 3 (3 Things - Hearing):';
    document.getElementById('groundStep3Text').textContent = t.groundStep3Text || 'Listen carefully, find 3 kinds of sounds you can hear. It might be a distant car, or the sound of the air conditioner.';
    document.getElementById('groundStep4Title').textContent = t.groundStep4 || 'Step 4 (2 Things - Smell):';
    document.getElementById('groundStep4Text').textContent = t.groundStep4Text || 'Smell 2 kinds of scents. It could be the smell of the air, or the scent on the back of your hand.';
    document.getElementById('groundStep5Title').textContent = t.groundStep5 || 'Step 5 (1 Thing - Taste):';
    document.getElementById('groundStep5Text').textContent = t.groundStep5Text || 'Finally, notice 1 kind of taste you can taste in your mouth. It might be the taste of the water you just drank.';
    
    // Update play button texts
    document.querySelectorAll('.playText').forEach(function(el) {
        el.textContent = t.play || 'Play';
    });
}

function goToHairChanges() {
    showPage('commonChangesHairChanges');
    updateCommonChangesHairChangesPage();
    setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].commonChangesHairChangesSubtitle); }, 800);
}

function backFromCommonChangesHairChanges() {
    showPage('commonChangesBodyGrowth');
}

function backToBodyGrowthFromHair() {
    showPage('commonChangesBodyGrowth');
}

function updateCommonChangesHairChangesPage() {
    var t = translations[currentLang];
    document.getElementById('commonChangesHairChangesTitle').textContent = t.commonChangesHairChangesTitle || 'Common Changes - Hair Changes';
    document.getElementById('commonChangesHairChangesSubtitle').textContent = t.commonChangesHairChangesSubtitle || "Click the pictures below. Let's see what the changes are";
    
    // Update card contents
    document.getElementById('underarmHairTitle').textContent = t.underarmHairTitle || 'Underarm hair grows';
    document.getElementById('underarmHairText').textContent = t.underarmHairText || 'May need to start using deodorant or antiperspirant';
    document.getElementById('legArmHairTitle').textContent = t.legArmHairTitle || 'More leg hair and arm hair';
    document.getElementById('legArmHairText').textContent = t.legArmHairText || 'More noticeable in boys, but girls also get it';
    
    // Update back button text
    var backBtn = document.querySelector('#commonChangesHairChangesPage [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    
    // Update Next button text
    var nextBtn = document.querySelector('#commonChangesHairChangesPage [data-key="next"]');
    if (nextBtn) nextBtn.textContent = t.next || 'Next';
}

function speakUnderarmHair() {
    var t = translations[currentLang];
    speak((t.underarmHairTitle || 'Underarm hair grows') + '. ' + (t.underarmHairText || 'May need to start using deodorant or antiperspirant'));
}

function speakLegArmHair() {
    var t = translations[currentLang];
    speak((t.legArmHairTitle || 'More leg hair and arm hair') + '. ' + (t.legArmHairText || 'More noticeable in boys, but girls also get it'));
}

function goToSkinChanges() {
    showPage('commonChangesSkinChanges');
    updateCommonChangesSkinChangesPage();
    setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].commonChangesSkinChangesSubtitle); }, 800);
}

function backFromCommonChangesSkinChanges() {
    showPage('commonChangesHairChanges');
    updateCommonChangesHairChangesPage();
    setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].commonChangesHairChangesSubtitle); }, 300);
}

function speakSweating() {
    var t = translations[currentLang];
    speak((t.sweatingTitle || 'Sweating increases') + '. ' + (t.sweatingText || 'Need to shower daily and change into clean clothes'));
}

function speakAcne() {
    var t = translations[currentLang];
    speak((t.acneTitle || 'May get acne') + '. ' + (t.acneText || 'Wash face regularly, do not pop pimples, see a doctor if severe'));
}

function updateMorningHygienePage() {
    var t = translations[currentLang];
    document.getElementById('morningHygieneTitle').textContent = t.morningHygieneTitle || 'Personal Hygiene Chains - Morning Routine';
    document.getElementById('morningHygieneSubtitle').textContent = t.morningHygieneSubtitle || '';
    document.getElementById('morningHygieneItem0').textContent = t.morningHygieneItem0 || 'Use the toilet';
    document.getElementById('morningHygieneItem1').textContent = t.morningHygieneItem1 || 'Wash hands';
    document.getElementById('morningHygieneItem2').textContent = t.morningHygieneItem2 || 'Wash face';
    document.getElementById('morningHygieneItem3').textContent = t.morningHygieneItem3 || 'Brush teeth';
    document.getElementById('morningHygieneItem4').textContent = t.morningHygieneItem4 || 'Comb hair';
    
    // Update back button text
    var backBtn = document.querySelector('#morningHygienePage [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    
    // Update next button text
    var nextBtn = document.querySelector('#morningHygienePage [data-key="next"]');
    if (nextBtn) nextBtn.textContent = t.next || 'Next';
}

function updateMorningHygienePage2() {
    var t = translations[currentLang];
    document.getElementById('eveningHygieneTitle').textContent = t.eveningHygieneTitle || 'Personal Hygiene - Evening Routine';
    document.getElementById('eveningHygieneSubtitle').textContent = t.eveningHygieneSubtitle || '';
    document.getElementById('eveningHygieneItem0').textContent = t.eveningHygieneItem0 || 'Take a shower';
    document.getElementById('eveningHygieneItem1').textContent = t.eveningHygieneItem1 || 'Brush teeth';
    document.getElementById('eveningHygieneItem2').textContent = t.eveningHygieneItem2 || 'Use skincare products (if needed)';
    document.getElementById('eveningHygieneItem3').textContent = t.eveningHygieneItem3 || 'Change into clean pajamas';
    
    // Update back button text
    var backBtn = document.querySelector('#morningHygienePage2 [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    
    // Update next button text
    var nextBtn = document.querySelector('#morningHygienePage2 [data-key="next"]');
    if (nextBtn) nextBtn.textContent = t.next || 'Next';
}

function updateToiletRoutinePage() {
    var t = translations[currentLang];
    document.getElementById('toiletHygieneTitle').textContent = t.toiletHygieneTitle || 'Personal Hygiene - Toilet Routine';
    document.getElementById('toiletHygieneSubtitle').textContent = t.toiletHygieneSubtitle || '';
    document.getElementById('toiletHygieneItem0').textContent = t.toiletHygieneItem0 || 'Close the door';
    document.getElementById('toiletHygieneItem1').textContent = t.toiletHygieneItem1 || 'Pull down your pants';
    document.getElementById('toiletHygieneItem2').textContent = t.toiletHygieneItem2 || 'Sit on the toilet';
    document.getElementById('toiletHygieneItem3').textContent = t.toiletHygieneItem3 || 'Wipe your bottom';
    document.getElementById('toiletHygieneItem4').textContent = t.toiletHygieneItem4 || 'Pull up your pants';
    document.getElementById('toiletHygieneItem5').textContent = t.toiletHygieneItem5 || 'Flush the toilet';
    document.getElementById('toiletHygieneItem6').textContent = t.toiletHygieneItem6 || 'Wash your hands';
    
    // Update back button text
    var backBtn = document.querySelector('#toiletRoutinePage [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    
    // Update next button text
    var nextBtn = document.querySelector('#toiletRoutinePage [data-key="next"]');
    if (nextBtn) nextBtn.textContent = t.next || 'Next';
    
    // Update back to module button text
    var backToModuleBtn = document.querySelector('#toiletRoutinePage [data-key="backToContents"]');
    if (backToModuleBtn) backToModuleBtn.textContent = t.backToContents || 'Back to Module';
}

function updateHandWashingPage() {
    var t = translations[currentLang];
    document.getElementById('handWashingTitle').textContent = t.handWashingTitle || 'Personal Hygiene - Hand Washing';
    document.getElementById('handWashingSubtitle').textContent = t.handWashingSubtitle || '';
    document.getElementById('handWashingItem0').textContent = t.handWashingItem0 || 'Turn on the tap';
    document.getElementById('handWashingItem1').textContent = t.handWashingItem1 || 'Get soap';
    document.getElementById('handWashingItem2').textContent = t.handWashingItem2 || 'Rub hands together';
    document.getElementById('handWashingItem3').textContent = t.handWashingItem3 || 'Rinse off the bubbles';
    document.getElementById('handWashingItem4').textContent = t.handWashingItem4 || 'Turn off the tap';
    document.getElementById('handWashingItem5').textContent = t.handWashingItem5 || 'Dry with a towel';
    
    // Update back button text
    var backBtn = document.querySelector('#handWashingPage [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    
    // Update next button text
    var nextBtn = document.querySelector('#handWashingPage [data-key="next"]');
    if (nextBtn) nextBtn.textContent = t.next || 'Next';
    
    // Update back to module button text
    var backToModuleBtn = document.querySelector('#handWashingPage [data-key="backToContents"]');
    if (backToModuleBtn) backToModuleBtn.textContent = t.backToContents || 'Back to Module';
}

function updateHandWashingQuizPage() {
    var t = translations[currentLang];
    document.getElementById('handWashingQuizTitle').textContent = t.handWashingQuizTitle || 'Personal Hygiene - Hand Washing';
    document.getElementById('handWashingQuizSubtitle').textContent = t.handWashingQuizSubtitle || '';
    
    // Update back button text
    var backBtn = document.querySelector('#handWashingQuizPage [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    
    // Update next button text
    var nextBtns = document.querySelectorAll('#handWashingQuizPage [data-key="next"]');
    nextBtns.forEach(function(btn) { btn.textContent = t.next || 'Next'; });
    
    // Update back to module button text
    var backToModuleBtn = document.querySelector('#handWashingQuizPage [data-key="backToContents"]');
    if (backToModuleBtn) backToModuleBtn.textContent = t.backToContents || 'Back to Module';
}

function updateToothBrushingPage() {
    var t = translations[currentLang];
    document.getElementById('toothBrushingTitle').textContent = t.toothBrushingTitle || 'Personal Hygiene - Tooth Brushing';
    document.getElementById('toothBrushingSubtitle').textContent = t.toothBrushingSubtitle || '';
    
    document.getElementById('toothBrushingItem0').textContent = t.toothBrushingItem0 || 'Squeeze the toothpaste onto the toothbrush';
    document.getElementById('toothBrushingItem1').textContent = t.toothBrushingItem1 || 'Brush teeth';
    document.getElementById('toothBrushingItem2').textContent = t.toothBrushingItem2 || 'Hold a small sip of water in your mouth';
    document.getElementById('toothBrushingItem3').textContent = t.toothBrushingItem3 || 'Rinse the mouth';
    document.getElementById('toothBrushingItem4').textContent = t.toothBrushingItem4 || 'Spit out the water';
    document.getElementById('toothBrushingItem5').textContent = t.toothBrushingItem5 || 'Rinse the bubbles off the toothbrush';
    document.getElementById('toothBrushingItem6').textContent = t.toothBrushingItem6 || 'Wipe your mouth with a towel';
    
    // Update button texts
    var backBtn = document.querySelector('#toothBrushingPage [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    var nextBtns = document.querySelectorAll('#toothBrushingPage [data-key="next"]');
    nextBtns.forEach(function(btn) { btn.textContent = t.next || 'Next'; });
}

var originalDraggableImages = null;

function initHandWashingQuiz() {
    // Restore original images if needed
    var container = document.getElementById('draggableContainer');
    if (originalDraggableImages === null) {
        // Save original images HTML on first load
        originalDraggableImages = container.innerHTML;
    } else {
        // Restore original images on subsequent visits
        container.innerHTML = originalDraggableImages;
    }
    
    var images = Array.from(container.querySelectorAll('.draggable-img'));
    
    // Unbiased Fisher-Yates shuffle
    for (var i = images.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = images[i];
        images[i] = images[j];
        images[j] = tmp;
    }
    images.forEach(function(img) { container.appendChild(img); });
    
    // Clear feedback
    var fb = document.getElementById('quizFeedback');
    fb.textContent = '';
    fb.dataset.result = '';
    fb.style.fontSize = '18px';
    
    // Reset all drop zones with numbers
    document.querySelectorAll('.drop-zone').forEach(function(zone) {
        var slotNum = parseInt(zone.getAttribute('data-slot')) + 1;
        zone.innerHTML = '<span style="color: #276a2b; font-weight: bold; font-size: 14px;">' + slotNum + '</span>';
        zone.classList.remove('filled', 'quiz-correct', 'drag-over');
        zone.removeAttribute('aria-disabled');
    });
    
    // Setup drag and drop
    setupDragAndDrop();
}

var activeHandItem = null, activeToothItem = null, activeShowerItem = null;
var QUIZ_FB = {
    en: { step: '✓ Step {n} placed', wrong: 'Not box {n} — try another box', done: '🎉 Well done! All steps are in order.' },
    my: { step: '✓ Langkah {n} diletakkan', wrong: 'Bukan kotak {n} — cuba kotak lain', done: '🎉 Syabas! Semua langkah sudah tersusun.' },
    zh: { step: '✓ 第 {n} 步放对了', wrong: '不是第 {n} 格 — 试试另一格', done: '🎉 做得好！所有步骤都排好了。' }
};
var QUIZ_ZONES = { quizFeedback: '.drop-zone', toothQuizFeedback: '.tooth-drop-zone', showerQuizFeedback: '.shower-drop-zone' };
function quizMsg(id, kind, n) {
    var el = document.getElementById(id), qf = QUIZ_FB[currentLang] || QUIZ_FB.en;
    if (!el) return;
    el.dataset.result = kind === 'wrong' ? 'wrong' : 'ok';
    el.style.color = kind === 'wrong' ? '#a86400' : '#276a2b';
    var msg = (qf[kind] || '').replace('{n}', n);
    if (kind === 'step' && QUIZ_ZONES[id]) {
        var zones = document.querySelectorAll(QUIZ_ZONES[id]);
        var filled = document.querySelectorAll(QUIZ_ZONES[id] + '.filled').length;
        if (zones.length) msg += ' (' + filled + ' / ' + zones.length + ')';
    }
    el.textContent = msg;
}

function setupDragAndDrop() {
    var draggables = document.querySelectorAll('.draggable-img');
    var dropZones = document.querySelectorAll('.drop-zone');
    
    draggables.forEach(function(img) {
        if (img.dataset.dndInit) return;
        img.dataset.dndInit = '1';
        img.addEventListener('dragstart', function(e) {
            activeHandItem = this;
            this.classList.add('dragging');
            document.body.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setDragImage(this, this.offsetWidth / 2, this.offsetHeight / 2);
        });
        
        img.addEventListener('dragend', function() {
            this.classList.remove('dragging');
            document.body.classList.remove('dragging');
            activeHandItem = null;
        });
    });
    
    dropZones.forEach(function(zone) {
        if (zone.dataset.dndInit) return;
        zone.dataset.dndInit = '1';
        zone.addEventListener('dragover', function(e) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            this.classList.add('drag-over');
        });
        
        zone.addEventListener('dragleave', function() {
            this.classList.remove('drag-over');
        });
        
        zone.addEventListener('drop', function(e) {
            e.preventDefault();
            this.classList.remove('drag-over');
            if (this.classList.contains('filled')) return;
            
            if (activeHandItem) {
                var item = activeHandItem;
                activeHandItem = null;
                var correctSlot = parseInt(item.getAttribute('data-correct'));
                var targetSlot = parseInt(this.getAttribute('data-slot'));
                
                if (correctSlot === targetSlot) {
                    var slotNum = targetSlot + 1;
                    this.innerHTML = '<span style="color: #276a2b; font-weight: bold; font-size: 14px;">' + slotNum + '</span>';
                    var newImg = item.cloneNode(true);
                    newImg.classList.remove('dragging');
                    newImg.draggable = false;
                    newImg.style.cursor = 'default';
                    newImg.style.marginTop = '5px';
                    this.appendChild(newImg);
                    this.classList.add('filled', 'quiz-correct');
                    
                    item.remove();
                    quizMsg('quizFeedback', 'step', slotNum);
                    checkQuizComplete();
                } else {
                    var t = translations[currentLang];
                    quizMsg('quizFeedback', 'wrong', targetSlot + 1);
                    speak(t.handWashingQuizTryAgain || 'Try again!');
                }
            }
        });
    });
}

function checkQuizComplete() {
    var container = document.getElementById('draggableContainer');
    var remainingImages = container.querySelectorAll('.draggable-img');
    
    if (remainingImages.length === 0) {
        quizMsg('quizFeedback', 'done');
        if (window.msiHygieneQuizDone) msiHygieneQuizDone('hand');
    }
}

var originalToothDraggableImages = null;

function initToothBrushingQuiz() {
    // Restore original images if needed
    var container = document.getElementById('toothDraggableContainer');
    if (originalToothDraggableImages === null) {
        originalToothDraggableImages = container.innerHTML;
    } else {
        container.innerHTML = originalToothDraggableImages;
    }
    
    var images = Array.from(container.querySelectorAll('.tooth-draggable-img'));
    
    // Unbiased Fisher-Yates shuffle
    for (var i = images.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = images[i];
        images[i] = images[j];
        images[j] = tmp;
    }
    images.forEach(function(img) { container.appendChild(img); });
    
    // Clear feedback
    var fb = document.getElementById('toothQuizFeedback');
    fb.textContent = '';
    fb.dataset.result = '';
    fb.style.fontSize = '18px';
    
    // Reset all drop zones with numbers
    document.querySelectorAll('.tooth-drop-zone').forEach(function(zone) {
        var slotNum = parseInt(zone.getAttribute('data-slot')) + 1;
        zone.innerHTML = '<span style="color: #1565C0; font-weight: bold; font-size: 14px;">' + slotNum + '</span>';
        zone.classList.remove('filled', 'quiz-correct', 'drag-over');
        zone.removeAttribute('aria-disabled');
    });
    
    // Setup drag and drop
    setupToothDragAndDrop();
}

function setupToothDragAndDrop() {
    var draggables = document.querySelectorAll('.tooth-draggable-img');
    var dropZones = document.querySelectorAll('.tooth-drop-zone');
    
    draggables.forEach(function(img) {
        if (img.dataset.dndInit) return;
        img.dataset.dndInit = '1';
        img.addEventListener('dragstart', function(e) {
            activeToothItem = this;
            this.classList.add('dragging');
            document.body.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setDragImage(this, this.offsetWidth / 2, this.offsetHeight / 2);
        });
        
        img.addEventListener('dragend', function() {
            this.classList.remove('dragging');
            document.body.classList.remove('dragging');
            activeToothItem = null;
        });
    });
    
    dropZones.forEach(function(zone) {
        if (zone.dataset.dndInit) return;
        zone.dataset.dndInit = '1';
        zone.addEventListener('dragover', function(e) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            this.classList.add('drag-over');
        });
        
        zone.addEventListener('dragleave', function() {
            this.classList.remove('drag-over');
        });
        
        zone.addEventListener('drop', function(e) {
            e.preventDefault();
            this.classList.remove('drag-over');
            if (this.classList.contains('filled')) return;
            
            if (activeToothItem) {
                var item = activeToothItem;
                activeToothItem = null;
                var correctSlot = parseInt(item.getAttribute('data-correct'));
                var targetSlot = parseInt(this.getAttribute('data-slot'));
                
                if (correctSlot === targetSlot) {
                    var slotNum = targetSlot + 1;
                    this.innerHTML = '<span style="color: #1565C0; font-weight: bold; font-size: 14px;">' + slotNum + '</span>';
                    var newImg = item.cloneNode(true);
                    newImg.classList.remove('dragging');
                    newImg.draggable = false;
                    newImg.style.cursor = 'default';
                    newImg.style.marginTop = '5px';
                    this.appendChild(newImg);
                    this.classList.add('filled', 'quiz-correct');
                    
                    item.remove();
                    quizMsg('toothQuizFeedback', 'step', slotNum);
                    checkToothQuizComplete();
                } else {
                    var t = translations[currentLang];
                    quizMsg('toothQuizFeedback', 'wrong', targetSlot + 1);
                    speak(t.handWashingQuizTryAgain || 'Try again!');
                }
            }
        });
    });
}

function checkToothQuizComplete() {
    var container = document.getElementById('toothDraggableContainer');
    var remainingImages = container.querySelectorAll('.tooth-draggable-img');
    
    if (remainingImages.length === 0) {
        quizMsg('toothQuizFeedback', 'done');
        if (window.msiHygieneQuizDone) msiHygieneQuizDone('tooth');
    }
}

var originalShowerDraggableImages = null;

function initShowerQuiz() {
    // Restore original images if needed
    var container = document.getElementById('showerDraggableContainer');
    if (originalShowerDraggableImages === null) {
        originalShowerDraggableImages = container.innerHTML;
    } else {
        container.innerHTML = originalShowerDraggableImages;
    }
    
    var images = Array.from(container.querySelectorAll('.shower-draggable-img'));
    
    // Unbiased Fisher-Yates shuffle
    for (var i = images.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = images[i];
        images[i] = images[j];
        images[j] = tmp;
    }
    images.forEach(function(img) { container.appendChild(img); });
    
    // Clear feedback
    var fb = document.getElementById('showerQuizFeedback');
    fb.textContent = '';
    fb.dataset.result = '';
    fb.style.fontSize = '18px';
    
    // Reset all drop zones with numbers
    document.querySelectorAll('.shower-drop-zone').forEach(function(zone) {
        var slotNum = parseInt(zone.getAttribute('data-slot')) + 1;
        zone.innerHTML = '<span style="color: #1565C0; font-weight: bold; font-size: 14px;">' + slotNum + '</span>';
        zone.classList.remove('filled', 'quiz-correct', 'drag-over');
        zone.removeAttribute('aria-disabled');
    });
    
    // Setup drag and drop
    setupShowerDragAndDrop();
}

function setupShowerDragAndDrop() {
    var draggables = document.querySelectorAll('.shower-draggable-img');
    var dropZones = document.querySelectorAll('.shower-drop-zone');
    
    draggables.forEach(function(img) {
        if (img.dataset.dndInit) return;
        img.dataset.dndInit = '1';
        img.addEventListener('dragstart', function(e) {
            activeShowerItem = this;
            this.classList.add('dragging');
            document.body.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setDragImage(this, this.offsetWidth / 2, this.offsetHeight / 2);
        });
        
        img.addEventListener('dragend', function() {
            this.classList.remove('dragging');
            document.body.classList.remove('dragging');
            activeShowerItem = null;
        });
    });
    
    dropZones.forEach(function(zone) {
        if (zone.dataset.dndInit) return;
        zone.dataset.dndInit = '1';
        zone.addEventListener('dragover', function(e) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            this.classList.add('drag-over');
        });
        
        zone.addEventListener('dragleave', function() {
            this.classList.remove('drag-over');
        });
        
        zone.addEventListener('drop', function(e) {
            e.preventDefault();
            this.classList.remove('drag-over');
            if (this.classList.contains('filled')) return;
            
            if (activeShowerItem) {
                var item = activeShowerItem;
                activeShowerItem = null;
                var correctSlot = parseInt(item.getAttribute('data-correct'));
                var targetSlot = parseInt(this.getAttribute('data-slot'));
                
                if (correctSlot === targetSlot) {
                    var slotNum = targetSlot + 1;
                    this.innerHTML = '<span style="color: #1565C0; font-weight: bold; font-size: 14px;">' + slotNum + '</span>';
                    var newImg = item.cloneNode(true);
                    newImg.classList.remove('dragging');
                    newImg.draggable = false;
                    newImg.style.cursor = 'default';
                    newImg.style.marginTop = '5px';
                    this.appendChild(newImg);
                    this.classList.add('filled', 'quiz-correct');
                    
                    item.remove();
                    quizMsg('showerQuizFeedback', 'step', slotNum);
                    checkShowerQuizComplete();
                } else {
                    var t = translations[currentLang];
                    quizMsg('showerQuizFeedback', 'wrong', targetSlot + 1);
                    speak(t.handWashingQuizTryAgain || 'Try again!');
                }
            }
        });
    });
}

function checkShowerQuizComplete() {
    var container = document.getElementById('showerDraggableContainer');
    var remainingImages = container.querySelectorAll('.shower-draggable-img');
    
    if (remainingImages.length === 0) {
        quizMsg('showerQuizFeedback', 'done');
        if (window.msiHygieneQuizDone) msiHygieneQuizDone('shower');
    }
}

function updateShoweringQuizPage() {
    var t = translations[currentLang];
    document.getElementById('showeringQuizTitle').textContent = t.showeringQuizTitle || 'Personal Hygiene - Showering';
    document.getElementById('showeringQuizSubtitle').textContent = t.showeringQuizSubtitle || '';
    
    // Update button texts
    var backBtn = document.querySelector('#showeringQuizPage [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    var backToModuleBtn = document.querySelector('#showeringQuizPage [data-key="backToModule"]');
    if (backToModuleBtn) backToModuleBtn.textContent = t.backToModule || 'Back to Module';
}

function updateVoiceChangesPage() {
    var t = translations[currentLang];
    document.getElementById('voiceChangesTitle').textContent = t.voiceChangesTitle || 'Boy-Specific Changes - Voice Changes';
    document.getElementById('voiceChangesSubtitle').textContent = t.voiceChangesSubtitle || '';
    document.getElementById('voiceBeforeText').textContent = t.voiceBeforeText || '';
    document.getElementById('voiceAfterText').textContent = t.voiceAfterText || '';
    
    // Update button texts
    var backBtn = document.querySelector('#voiceChangesPage [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    var nextBtns = document.querySelectorAll('#voiceChangesPage [data-key="next"]');
    nextBtns.forEach(function(btn) { btn.textContent = t.next || 'Next'; });
}

function updateToothBrushingQuizPage() {
    var t = translations[currentLang];
    document.getElementById('toothBrushingQuizTitle').textContent = t.toothBrushingQuizTitle || 'Personal Hygiene - Tooth Brushing';
    document.getElementById('toothBrushingQuizSubtitle').textContent = t.toothBrushingQuizSubtitle || '';
    
    // Update button texts
    var backBtn = document.querySelector('#toothBrushingQuizPage [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    var nextBtns = document.querySelectorAll('#toothBrushingQuizPage [data-key="next"]');
    nextBtns.forEach(function(btn) { btn.textContent = t.next || 'Next'; });
}

function updateShowerStepsPage() {
    var t = translations[currentLang];
    document.getElementById('showerStepsTitle').textContent = t.showerStepsTitle || 'Personal Hygiene - Showering';
    document.getElementById('showerStepsSubtitle').textContent = t.showerStepsSubtitle || '';
    
    // Update step texts
    if (document.getElementById('showerStep1')) document.getElementById('showerStep1').textContent = t.showerStep1 || 'Wet your body and hair with water';
    if (document.getElementById('showerStep2')) document.getElementById('showerStep2').textContent = t.showerStep2 || 'Put some shampoo on your hair and massage your scalp';
    if (document.getElementById('showerStep3')) document.getElementById('showerStep3').textContent = t.showerStep3 || 'Apply body wash or soap, and wash all over your body';
    if (document.getElementById('showerStep4')) document.getElementById('showerStep4').textContent = t.showerStep4 || 'Rinse away all the soap and bubbles with water';
    if (document.getElementById('showerStep5')) document.getElementById('showerStep5').textContent = t.showerStep5 || 'Turn off the shower';
    if (document.getElementById('showerStep6')) document.getElementById('showerStep6').textContent = t.showerStep6 || 'Dry your body with a towel';
    if (document.getElementById('showerStep7')) document.getElementById('showerStep7').textContent = t.showerStep7 || 'Put on clean clothes';
    
    // Update button texts
    var backBtn = document.querySelector('#showerStepsPage [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    var nextBtn = document.querySelector('#showerStepsPage [data-key="next"]');
    if (nextBtn) nextBtn.textContent = t.next || 'Next';
}

function speakMorningHygiene(index) {
    var t = translations[currentLang];
    var items = [
        t.morningHygieneItem0 || 'Use the toilet',
        t.morningHygieneItem1 || 'Wash hands',
        t.morningHygieneItem2 || 'Wash face',
        t.morningHygieneItem3 || 'Brush teeth',
        t.morningHygieneItem4 || 'Comb hair'
    ];
    speak(items[index] || '');
}

function speakMorningHygiene2(index) {
    var t = translations[currentLang];
    var items = [
        t.eveningHygieneItem0 || 'Take a shower',
        t.eveningHygieneItem1 || 'Brush teeth',
        t.eveningHygieneItem2 || 'Use skincare products (if needed)',
        t.eveningHygieneItem3 || 'Change into clean pajamas'
    ];
    speak(items[index] || '');
}

function speakToiletHygiene(index) {
    var t = translations[currentLang];
    var items = [
        t.toiletHygieneItem0 || 'Close the door',
        t.toiletHygieneItem1 || 'Pull down your pants',
        t.toiletHygieneItem2 || 'Sit on the toilet',
        t.toiletHygieneItem3 || 'Wipe your bottom',
        t.toiletHygieneItem4 || 'Pull up your pants',
        t.toiletHygieneItem5 || 'Flush the toilet',
        t.toiletHygieneItem6 || 'Wash your hands'
    ];
    speak(items[index] || '');
}

function speakShowerSteps(index) {
    var t = translations[currentLang];
    var items = [
        t.showerStep1 || 'Wet your body and hair with water',
        t.showerStep2 || 'Put some shampoo on your hair and massage your scalp',
        t.showerStep3 || 'Apply body wash or soap, and wash all over your body',
        t.showerStep4 || 'Rinse away all the soap and bubbles with water',
        t.showerStep5 || 'Turn off the shower',
        t.showerStep6 || 'Dry your body with a towel',
        t.showerStep7 || 'Put on clean clothes'
    ];
    speak(items[index] || '');
}

function speakHandWashing(index) {
    var t = translations[currentLang];
    var items = [
        t.handWashingItem0 || 'Turn on the tap',
        t.handWashingItem1 || 'Get soap',
        t.handWashingItem2 || 'Rub hands together',
        t.handWashingItem3 || 'Rinse off the bubbles',
        t.handWashingItem4 || 'Turn off the tap',
        t.handWashingItem5 || 'Dry with a towel'
    ];
    speak(items[index] || '');
}

function speakToothBrushing(index) {
    var t = translations[currentLang];
    var items = [
        t.toothBrushingItem0 || 'Squeeze the toothpaste onto the toothbrush',
        t.toothBrushingItem1 || 'Brush teeth (outer, inner, and chewing surfaces)',
        t.toothBrushingItem2 || 'Hold a small sip of water in your mouth',
        t.toothBrushingItem3 || 'Rinse the mouth',
        t.toothBrushingItem4 || 'Spit out the water',
        t.toothBrushingItem5 || 'Rinse the bubbles off the toothbrush',
        t.toothBrushingItem6 || 'Wipe your mouth with a towel'
    ];
    speak(items[index] || '');
}

function playVoiceBefore() {
    playAudio('Before.m4a');
}

function playVoiceAfter() {
    playAudio('After.m4a');
}

function speakVoiceBefore() {
    var t = translations[currentLang];
    speak(t.voiceBeforeText || '');
}

function speakVoiceAfter() {
    var t = translations[currentLang];
    speak(t.voiceAfterText || '');
}

var activeVoiceAudio = null;
function playAudio(filename) {
    if (activeVoiceAudio) {
        try { activeVoiceAudio.pause(); activeVoiceAudio.currentTime = 0; } catch (e) {}
    }
    var audio = new Audio(filename);
    activeVoiceAudio = audio;
    var p = audio.play();
    if (p && typeof p.catch === 'function') p.catch(function() {});
}

function goToNextVoiceChange() {
    showPage('wetDream');
}

function updateVoiceNextPasswordModal() {
    var t = translations[currentLang];
    document.getElementById('voiceNextPassTitle').textContent = t.enterPasswordVoice || 'Enter Password';
    document.getElementById('voiceNextPassDesc').textContent = t.enterPasswordVoiceDesc || 'Please enter the password to continue';
    setPassCancelText(t);
}

function updateGirlPasswordModal() {
    var t = translations[currentLang];
    document.getElementById('girlPassTitle').textContent = t.enterPasswordGirl || 'Enter Password';
    document.getElementById('girlPassDesc').textContent = t.enterPasswordGirlDesc || 'Please enter the password to continue';
    setPassCancelText(t);
}

function noParentPasswordMessage() {
    var msg = {
        en: 'A parent or guardian must set a password in Parent Portal first.',
        my: 'Ibu bapa atau penjaga perlu menetapkan kata laluan di Portal Ibu Bapa dahulu.',
        zh: '需要家长或监护人先在家长中心设置密码。'
    };
    return msg[currentLang] || msg.en;
}

function verifyVoiceNextPassword() {
    var password = document.getElementById('voiceNextPassword').value;
    if (!msiPwHas()) {
        if (window.msiSelfUser && msiSelfUser()) {
            document.getElementById('voiceNextPasswordModal').style.display = 'none';
            showPage('wetDream');
            return;
        }
        document.getElementById('voiceNextPassError').textContent = noParentPasswordMessage();
        return;
    }
    msiPwCheck(password).then(function(ok) {
        if (ok) {
            document.getElementById('voiceNextPasswordModal').style.display = 'none';
            showPage('wetDream');
        } else {
            var t = translations[currentLang];
            document.getElementById('voiceNextPassError').textContent = t.passwordErrorVoice || 'Incorrect password. Please try again.';
        }
    });
}

function setPassCancelText(t) {
    document.querySelectorAll('.pass-cancel').forEach(function(b) { b.textContent = t.genderCancel || 'Cancel'; });
}

function closePasswordModal(id) {
    document.getElementById(id).style.display = 'none';
}

function showGirlPasswordModal() {
    document.getElementById('girlPasswordModal').style.display = 'flex';
    document.getElementById('girlPassword').value = '';
    document.getElementById('girlPassError').textContent = '';
    updateGirlPasswordModal();
}

function verifyGirlPassword() {
    var password = document.getElementById('girlPassword').value;
    if (!msiPwHas()) {
        if (window.msiSelfUser && msiSelfUser()) {
            document.getElementById('girlPasswordModal').style.display = 'none';
            showPage('breastDevelopment');
            return;
        }
        document.getElementById('girlPassError').textContent = noParentPasswordMessage();
        return;
    }
    msiPwCheck(password).then(function(ok) {
        if (ok) {
            document.getElementById('girlPasswordModal').style.display = 'none';
            showPage('breastDevelopment');
        } else {
            var t = translations[currentLang];
            document.getElementById('girlPassError').textContent = t.passwordErrorGirl || 'Incorrect password. Please try again.';
        }
    });
}

function backToVoiceChanges() {
    showPage('voiceChanges');
}

function updateBreastDevelopmentPage() {
    var t = translations[currentLang];
    document.getElementById('breastDevelopmentTitle').textContent = t.breastDevelopmentTitle || 'Breast Development';
    document.getElementById('breastDevelopmentSubtitle').textContent = t.breastDevelopmentSubtitle || '';
    
    // Update button texts
    var backBtn = document.querySelector('#breastDevelopmentPage [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    var nextBtn = document.querySelector('#breastDevelopmentPage [data-key="next"]');
    if (nextBtn) nextBtn.textContent = t.next || 'Next';
}

function goToNextBreast() {
    showPage('menstruation');
}

function updateMenstruationPage() {
    var t = translations[currentLang];
    document.getElementById('menstruationTitle').textContent = t.menstruationTitle || 'Menstruation (Periods)';
    document.getElementById('menstruationSubtitle').textContent = t.menstruationSubtitle || '';
    document.getElementById('menstruationStep1').textContent = t.menstruationStep1 || '';
    document.getElementById('menstruationStep2').textContent = t.menstruationStep2 || '';
    document.getElementById('menstruationStep3').textContent = t.menstruationStep3 || '';
    document.getElementById('menstruationStep4').textContent = t.menstruationStep4 || '';
    document.getElementById('menstruationStep5').textContent = t.menstruationStep5 || '';
    document.getElementById('menstruationStep6').textContent = t.menstruationStep6 || '';
    document.getElementById('menstruationStep7').textContent = t.menstruationStep7 || '';
    
    // Update button texts
    var backBtn = document.querySelector('#menstruationPage [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    var backToModuleBtn = document.querySelector('#menstruationPage [data-key="backToModule"]');
    if (backToModuleBtn) backToModuleBtn.textContent = t.backToModule || 'Back to Module';
}

function speakMenstruation1() { speak(translations[currentLang].menstruationStep1 || ''); }
function speakMenstruation2() { speak(translations[currentLang].menstruationStep2 || ''); }
function speakMenstruation3() { speak(translations[currentLang].menstruationStep3 || ''); }
function speakMenstruation4() { speak(translations[currentLang].menstruationStep4 || ''); }
function speakMenstruation5() { speak(translations[currentLang].menstruationStep5 || ''); }
function speakMenstruation6() { speak(translations[currentLang].menstruationStep6 || ''); }
function speakMenstruation7() { speak(translations[currentLang].menstruationStep7 || ''); }

// Relationship Categorisation Page Functions
