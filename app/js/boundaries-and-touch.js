var currentRelationshipDesc = '';

function updateRelationshipCategorisationPage() {
    var t = translations[currentLang];
    document.getElementById('relationshipCategorisationTitle').textContent = t.relationshipCategorisationTitle || 'Relationship Categorisation';
    document.getElementById('relationshipCategorisationSubtitle').textContent = t.relationshipCategorisationSubtitle || '';
    
    // Update title texts for each card
    document.getElementById('relationshipTitle1').textContent = t.relationshipTitle1 || 'Family Relationships';
    document.getElementById('relationshipTitle2').textContent = t.relationshipTitle2 || 'Friendship Relationships';
    document.getElementById('relationshipTitle3').textContent = t.relationshipTitle3 || 'Classmate/Colleague Relationships';
    document.getElementById('relationshipTitle4').textContent = t.relationshipTitle4 || 'Professional Relationships';
    document.getElementById('relationshipTitle5').textContent = t.relationshipTitle5 || 'Stranger/Service Provider Relationships';
    
    // Update description texts for each card
    document.getElementById('relationshipDesc1').textContent = t.relationshipFamilyDesc || '';
    document.getElementById('relationshipDesc2').textContent = t.relationshipFriendDesc || '';
    document.getElementById('relationshipDesc3').textContent = t.relationshipClassmateDesc || '';
    document.getElementById('relationshipDesc4').textContent = t.relationshipProfessionalDesc || '';
    document.getElementById('relationshipDesc5').textContent = t.relationshipStrangerDesc || '';
    
    // Update button texts
    var backBtn = document.querySelector('#relationshipCategorisationPage [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    var nextBtn = document.querySelector('#relationshipCategorisationPage [data-key="next"]');
    if (nextBtn) nextBtn.textContent = t.next || 'Next';
}

function selectRelationship(level) {
    speakCurrentRelationship(level);
}

function speakCurrentRelationship(level) {
    var t = translations[currentLang];
    var descKey = '';
    switch(level) {
        case 1: descKey = 'relationshipFamilyDesc'; break;
        case 2: descKey = 'relationshipFriendDesc'; break;
        case 3: descKey = 'relationshipClassmateDesc'; break;
        case 4: descKey = 'relationshipProfessionalDesc'; break;
        case 5: descKey = 'relationshipStrangerDesc'; break;
    }
    speak(t[descKey] || '');
}

function goToNextRelationship() {
    showPage('relationshipPractice');
}

// Practice page variables
var currentQuestionIndex = 0;
var shuffledQuestions = [];

var questionsData = [
    { emoji: '👨🏻', textKey: 'questionDad', answer: 1 },
    { emoji: '👩🏻', textKey: 'questionMom', answer: 1 },
    { emoji: '👨🏻‍🦳🧑🏻‍🦳', textKey: 'questionGrandparents', answer: 1 },
    { emoji: '👬🏻', textKey: 'questionFriend', answer: 2 },
    { emoji: '🙋🏻‍♂️', textKey: 'questionClassmates', answer: 3 },
    { emoji: '🧑🏻‍🏫', textKey: 'questionTeacher', answer: 4 },
    { emoji: '🧑🏻‍⚕️', textKey: 'questionDoctor', answer: 4 },
    { emoji: '🏀', textKey: 'questionCoach', answer: 4 },
    { emoji: '🛵', textKey: 'questionDeliveryman', answer: 5 },
    { emoji: '🚕', textKey: 'questionTaxi', answer: 5 },
    { emoji: '🚶🏻', textKey: 'questionPasserby', answer: 5 }
];

function shuffleArray(array) {
    var newArray = [...array];
    for (var i = newArray.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var temp = newArray[i];
        newArray[i] = newArray[j];
        newArray[j] = temp;
    }
    return newArray;
}

function updatePracticePage() {
    var t = translations[currentLang];
    document.getElementById('practiceTitle').textContent = t.practiceTitle || 'Relationship Categorisation - Practice';
    document.getElementById('practiceSubtitle').textContent = t.practiceSubtitle || '';
    
    // Update button texts
    var backBtn = document.querySelector('#relationshipPracticePage [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    var moduleBtn = document.querySelector('#relationshipPracticePage [data-key="backToModule"]');
    if (moduleBtn) moduleBtn.textContent = t.backToModule || 'Back to Module';
    
    // Update options
    document.getElementById('option1').textContent = t.optionFamily || 'Family Relationships';
    document.getElementById('option2').textContent = t.optionFriendship || 'Friendship Relationships';
    document.getElementById('option3').textContent = t.optionClassmate || 'Classmate/Colleague Relationships';
    document.getElementById('option4').textContent = t.optionProfessional || 'Professional Relationships';
    document.getElementById('option5').textContent = t.optionStranger || 'Stranger/Service Provider Relationships';
    
    // Reset options visibility
    document.getElementById('optionsContainer').style.display = 'flex';
    
    // Shuffle questions
    shuffledQuestions = shuffleArray(questionsData);
    currentQuestionIndex = 0;
    
    // Load first question
    loadQuestion(false);
    
    // Auto-play subtitle first, then question after 800ms
    setTimeout(function() { (window.msiAutoSpeak || speak)(t.practiceSubtitle); }, 500);
    setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang][shuffledQuestions[0].textKey] || ''); }, 4000);
}

function loadQuestion(playAudio) {
    var t = translations[currentLang];
    var q = shuffledQuestions[currentQuestionIndex];
    
    document.getElementById('questionEmoji').textContent = q.emoji;
    document.getElementById('questionText').textContent = t[q.textKey] || '';
    document.getElementById('progressText').textContent = t.progress.replace('{current}', currentQuestionIndex + 1).replace('{total}', shuffledQuestions.length);
    
    // Reset button styles
    for (var i = 1; i <= 5; i++) {
        document.getElementById('option' + i).style.borderColor = '#E0E0E0';
        document.getElementById('option' + i).style.background = 'white';
    }
    
    // Auto-play question only if playAudio is true
    if (playAudio !== false) {
        setTimeout(function() { (window.msiAutoSpeak || speak)(t[q.textKey] || ''); }, 300);
    }
}

function checkAnswer(optionNum) {
    var t = translations[currentLang];
    var q = shuffledQuestions[currentQuestionIndex];
    var buttons = document.querySelectorAll('#optionsContainer button');
    
    if (optionNum === q.answer) {
        // Correct
        buttons[optionNum - 1].style.borderColor = '#357a38';
        buttons[optionNum - 1].style.background = '#E8F5E9';
        speak(t.feedbackCorrect || 'Correct!');
        
        // Move to next question after delay
        setTimeout(function() {
            currentQuestionIndex++;
            if (currentQuestionIndex < shuffledQuestions.length) {
                loadQuestion();
            } else {
                // All questions completed
                document.getElementById('questionCard').innerHTML = '<p style="font-size: 60px; margin: 0 0 15px 0;">🎉</p><p style="font-size: 20px; font-weight: 700; color: #357a38; margin: 0;">' + (t.feedbackCorrect || 'Well done!') + '</p>';
                document.getElementById('optionsContainer').style.display = 'none';
                document.getElementById('progressText').textContent = '';
            }
        }, 2000);
    } else {
        // Wrong
        buttons[optionNum - 1].style.borderColor = '#e51b0d';
        buttons[optionNum - 1].style.background = '#FFEBEE';
        speak(t.feedbackWrong || 'Try again!');
        
        // Reset after delay
        setTimeout(function() {
            buttons[optionNum - 1].style.borderColor = '#E0E0E0';
            buttons[optionNum - 1].style.background = 'white';
        }, 1000);
    }
}

function backToRelationshipCategorisation() {
    showPage('relationshipCategorisation');
}

function backToRelationshipModule() {
    renderSubModules(currentModuleId || 5);
}

// Boundaries Rules Page Functions
var boundariesQuestions = [
    { questionKey: 'boundariesQuestion1', feedbackKey: 'boundariesFeedback1', correctAnswer: true, image: '2.1 hug.jpg' },
    { questionKey: 'boundariesQuestion2', feedbackKey: 'boundariesFeedback2', correctAnswer: true, image: '5.2 shower.jpg' },
    { questionKey: 'boundariesQuestion3', feedbackKey: 'boundariesFeedback3', correctAnswer: false, image: '2.2 pinch.jpg' },
    { questionKey: 'boundariesQuestion4', feedbackKey: 'boundariesFeedback4', correctAnswer: true, image: '2.2 highfive.jpg' },
    { questionKey: 'boundariesQuestion5', feedbackKey: 'boundariesFeedback5', correctAnswer: false, image: '5.2 reject.jpg' },
    { questionKey: 'boundariesQuestion6', feedbackKey: 'boundariesFeedback6', correctAnswer: false, image: '5.2 back.jpg' },
    { questionKey: 'boundariesQuestion7', feedbackKey: 'boundariesFeedback7', correctAnswer: true, image: '5.2 not touch.jpg' },
    { questionKey: 'boundariesQuestion8', feedbackKey: 'boundariesFeedback8', correctAnswer: true, image: '5.2 pull.jpg' },
    { questionKey: 'boundariesQuestion9', feedbackKey: 'boundariesFeedback9', correctAnswer: true, image: '' }, // no picture: the old one showed a different situation,
    { questionKey: 'boundariesQuestion10', feedbackKey: 'boundariesFeedback10', correctAnswer: false, image: '5.2 hold hands.jpg' },
    { questionKey: 'boundariesQuestion11', feedbackKey: 'boundariesFeedback11', correctAnswer: false, image: '2.1 harm.jpg' },
    { questionKey: 'boundariesQuestion12', feedbackKey: 'boundariesFeedback12', correctAnswer: true, image: '2.2 doctor.jpg' },
    { questionKey: 'boundariesQuestion13', feedbackKey: 'boundariesFeedback13', correctAnswer: false, image: '2.2 hug stranger.jpg' },
    { questionKey: 'boundariesQuestion14', feedbackKey: 'boundariesFeedback14', correctAnswer: false, image: '5.2 candy.jpg' },
    { questionKey: 'boundariesQuestion15', feedbackKey: 'boundariesFeedback15', correctAnswer: false, image: '5.2 ask.jpg' },
    { questionKey: 'boundariesQuestion16', feedbackKey: 'boundariesFeedback16', correctAnswer: false, image: '2.2 touch private.jpg' }
];
var currentBoundariesIndex = 0;
var boundariesAnswered = false;

function updateBoundariesRulesPage() {
    var t = translations[currentLang];
    document.getElementById('boundariesTitle').textContent = t.boundariesTitle || 'Boundary Rules';
    document.getElementById('boundariesSubtitle').textContent = t.boundariesSubtitle || '';
    document.getElementById('boundariesYesBtn').innerHTML = '✅<div style="font-size: 18px; font-weight: 700;">' + (t.boundariesOk || 'OK') + '</div>';
    document.getElementById('boundariesNoBtn').innerHTML = '❌<div style="font-size: 18px; font-weight: 700;">' + (t.boundariesNotOk || 'Not OK') + '</div>';
    
    currentBoundariesIndex = 0;
    boundariesAnswered = false;
    
    // Ensure UI elements are visible
    document.getElementById('boundariesQuestionCard').style.display = 'block';
    document.getElementById('boundariesYesBtn').style.display = 'inline-block';
    document.getElementById('boundariesNoBtn').style.display = 'inline-block';
    document.getElementById('boundariesProgressText').style.display = 'block';
    
    loadBoundariesQuestion();
    
    // Auto-play subtitle first, then first question after subtitle ends
    setTimeout(function() { (window.msiAutoSpeak || speak)(t.boundariesSubtitle, function() { (window.msiAutoSpeak || speak)(t[boundariesQuestions[0].questionKey] || ''); }); }, 500);
}

function speakBoundariesQuestion() {
    var t = translations[currentLang];
    var q = boundariesQuestions[currentBoundariesIndex];
    speak(t[q.questionKey] || '');
}

function loadBoundariesQuestion() {
    if (currentBoundariesIndex >= boundariesQuestions.length) {
        showBoundariesComplete();
        return;
    }
    
    var t = translations[currentLang];
    var q = boundariesQuestions[currentBoundariesIndex];
    
    // Set image and question text
    if (q.image) document.getElementById('boundariesQuestionImage').src = q.image;
    document.getElementById('boundariesQuestionImage').style.display = q.image ? 'block' : 'none';
    document.getElementById('boundariesQuestionText').textContent = t[q.questionKey] || '';
    document.getElementById('boundariesProgressText').textContent = t.progress.replace('{current}', currentBoundariesIndex + 1).replace('{total}', boundariesQuestions.length);
    
    // Reset buttons
    document.getElementById('boundariesYesBtn').style.borderColor = '#E0E0E0';
    document.getElementById('boundariesYesBtn').style.background = 'white';
    document.getElementById('boundariesNoBtn').style.borderColor = '#E0E0E0';
    document.getElementById('boundariesNoBtn').style.background = 'white';
    document.getElementById('boundariesFeedback').style.display = 'none';
    
    boundariesAnswered = false;
}

function checkBoundariesAnswer(userAnswer) {
    if (boundariesAnswered) return;
    boundariesAnswered = true;
    
    var t = translations[currentLang];
    var q = boundariesQuestions[currentBoundariesIndex];
    var isCorrect = userAnswer === q.correctAnswer;
    
    // Highlight selected button
    if (userAnswer) {
        document.getElementById('boundariesYesBtn').style.borderColor = isCorrect ? '#357a38' : '#e51b0d';
        document.getElementById('boundariesYesBtn').style.background = isCorrect ? '#E8F5E9' : '#FFEBEE';
    } else {
        document.getElementById('boundariesNoBtn').style.borderColor = isCorrect ? '#357a38' : '#e51b0d';
        document.getElementById('boundariesNoBtn').style.background = isCorrect ? '#E8F5E9' : '#FFEBEE';
    }
    
    // Show feedback, starting with the right answer in words
    var verdict = (q.correctAnswer ? (t.boundariesOk || 'OK') : (t.boundariesNotOk || 'Not OK')) + '. ';
    document.getElementById('boundariesFeedbackText').textContent = verdict + (t[q.feedbackKey] || '');
    document.getElementById('boundariesFeedback').dataset.result = isCorrect ? 'ok' : 'wrong';
    document.getElementById('boundariesFeedback').style.display = 'block';
    
    // Answer popup: Next goes to the following question; after the last one the round-finished popup opens
    var lastQ = currentBoundariesIndex >= boundariesQuestions.length - 1;
    msiChoicePopup.open({ tone: isCorrect ? 'ok' : 'reveal', title: isCorrect ? msiPopText('well') : msiPopText('right') + ' ' + (q.correctAnswer ? (t.boundariesOk || 'OK') : (t.boundariesNotOk || 'Not OK')),
        say: t[q.feedbackKey] || '',
        choices: [{ id: 'boundariesNextQuestionBtn', label: msiPopText('next') + ' ›', primary: true,
            onPick: function() { if (lastQ) { if (window.msiBoundariesEnd) msiBoundariesEnd(); } else loadNextBoundariesQuestion(); } }] });
}

function loadNextBoundariesQuestion() {
    currentBoundariesIndex++;
    loadBoundariesQuestion();
}

function showBoundariesComplete() {
    document.getElementById('boundariesQuestionCard').style.display = 'none';
    document.getElementById('boundariesYesBtn').style.display = 'none';
    document.getElementById('boundariesNoBtn').style.display = 'none';
    document.getElementById('boundariesFeedback').style.display = 'none';
    document.getElementById('boundariesProgressText').style.display = 'none';
}

function backToBoundariesModule() {
    renderSubModules(currentModuleId || 5);
}

function updateWetDreamPage() {
    var t = translations[currentLang];
    document.getElementById('wetDreamTitle').textContent = t.wetDreamTitle || 'Boy-Specific Changes - Wet Dream';
    document.getElementById('wetDreamSubtitle').textContent = t.wetDreamSubtitle || '';
    document.getElementById('wetDreamIntroText').textContent = t.wetDreamIntroText || '';
    document.getElementById('wetDreamStep1Text').textContent = t.wetDreamStep1Text || '';
    document.getElementById('wetDreamStep2Text').textContent = t.wetDreamStep2Text || '';
    document.getElementById('wetDreamStep3Text').textContent = t.wetDreamStep3Text || '';
    document.getElementById('wetDreamStep4Text').textContent = t.wetDreamStep4Text || '';
    document.getElementById('wetDreamStep5Text').textContent = t.wetDreamStep5Text || '';
    document.getElementById('wetDreamStep6Text').textContent = t.wetDreamStep6Text || '';
    document.getElementById('wetDreamSummaryText').textContent = t.wetDreamSummaryText || '';
    
    // Update button texts
    var backBtn = document.querySelector('#wetDreamPage [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    var nextBtns = document.querySelectorAll('#wetDreamPage [data-key="next"]');
    nextBtns.forEach(function(btn) { btn.textContent = t.next || 'Next'; });
}

function speakWetDreamIntro() {
    var t = translations[currentLang];
    speak(t.wetDreamIntroText || '');
}

function speakWetDreamStep(stepNum) {
    var t = translations[currentLang];
    var items = [
        t.wetDreamStep1Text || '',
        t.wetDreamStep2Text || '',
        t.wetDreamStep3Text || '',
        t.wetDreamStep4Text || '',
        t.wetDreamStep5Text || '',
        t.wetDreamStep6Text || ''
    ];
    speak(items[stepNum - 1] || '');
}

function speakWetDreamSummary() {
    var t = translations[currentLang];
    speak(t.wetDreamSummaryText || '');
}

function goToNextWetDream() {
    showPage('masturbationRules');
}

function updateMasturbationRulesPage() {
    var t = translations[currentLang];
    document.getElementById('masturbationRulesTitle').textContent = t.masturbationRulesTitle || 'Masturbation - Rules for Private Moments';
    document.getElementById('masturbationRulesSubtitle').textContent = t.masturbationRulesSubtitle || '';
    document.getElementById('masturbationRulesIntroText').textContent = t.masturbationRulesIntroText || '';
    document.getElementById('masturbationRulesLocationText').textContent = t.masturbationRulesLocationText || '';
    
    // Update button texts
    var backBtn = document.querySelector('#masturbationRulesPage [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    var nextBtns = document.querySelectorAll('#masturbationRulesPage [data-key="next"]');
    nextBtns.forEach(function(btn) { btn.textContent = t.next || 'Next'; });
}

function updateMasturbationHygienePage() {
    var t = translations[currentLang];
    document.getElementById('masturbationHygieneTitle').textContent = t.masturbationHygieneTitle || 'Masturbation - Hygiene Rules';
    document.getElementById('masturbationHygieneSubtitle').textContent = t.masturbationHygieneSubtitle || '';
    document.getElementById('masturbationHygieneTissueText').textContent = t.masturbationHygieneTissueText || '';
    document.getElementById('masturbationHygieneWashText').textContent = t.masturbationHygieneWashText || '';
    
    // Update button texts
    var backBtn = document.querySelector('#masturbationHygienePage [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    var nextBtns = document.querySelectorAll('#masturbationHygienePage [data-key="next"]');
    nextBtns.forEach(function(btn) { btn.textContent = t.next || 'Next'; });
}

function speakMasturbationRules() {
    var t = translations[currentLang];
    var text = (t.masturbationRulesIntroText || '') + ' ' + (t.masturbationRulesLocationText || '');
    speak(text);
}

function speakMasturbationTissue() {
    var t = translations[currentLang];
    speak(t.masturbationHygieneTissueText || '');
}

function speakMasturbationWash() {
    var t = translations[currentLang];
    speak(t.masturbationHygieneWashText || '');
}

function speakMasturbationHygiene() {
    var t = translations[currentLang];
    var text = (t.masturbationHygieneTissueText || '') + ' ' + (t.masturbationHygieneWashText || '');
    speak(text);
}

function backToMasturbationRules() {
    showPage('masturbationRules');
    updateMasturbationRulesPage();
}

function backToWetDream() {
    showPage('wetDream');
}

function goToNextMasturbation() {
    showPage('masturbationHygiene');
    updateMasturbationHygienePage();
}

function goToNextMasturbationHygiene() {
    showPage('masturbationPrivacy');
}

function backToMasturbationHygiene() {
    showPage('masturbationHygiene');
}

function updateMasturbationPrivacyPage() {
    var t = translations[currentLang];
    document.getElementById('masturbationPrivacyTitle').textContent = t.masturbationPrivacyTitle || 'Masturbation - Privacy Rules';
    document.getElementById('masturbationPrivacySubtitle').textContent = t.masturbationPrivacySubtitle || '';
    document.getElementById('masturbationPrivacyRule1').textContent = t.masturbationPrivacyRule1 || '';
    document.getElementById('masturbationPrivacyRule2').textContent = t.masturbationPrivacyRule2 || '';
    document.getElementById('masturbationPrivacyRule3').textContent = t.masturbationPrivacyRule3 || '';
    
    // Update button texts
    var backBtn = document.querySelector('#masturbationPrivacyPage [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    var backToModuleBtn = document.querySelector('#masturbationPrivacyPage [data-key="backToModule"]');
    if (backToModuleBtn) backToModuleBtn.textContent = t.backToModule || 'Back to Module';
}

function speakMasturbationPrivacy1() {
    var t = translations[currentLang];
    speak(t.masturbationPrivacyRule1 || '');
}

function speakMasturbationPrivacy2() {
    var t = translations[currentLang];
    speak(t.masturbationPrivacyRule2 || '');
}

function speakMasturbationPrivacy3() {
    var t = translations[currentLang];
    speak(t.masturbationPrivacyRule3 || '');
}

function backToSubModule() {
    renderSubModules(currentModuleId || 4);
}

function backToSubModuleFromHygiene() {
    renderSubModules('4');
}

function backToPubertyChanges() {
    renderSubModules('4');
}

function backToHygienePage1() {
    showPage('morningHygiene');
    updateMorningHygienePage();
}

function backToHygienePage2() {
    showPage('morningHygienePage2');
    updateMorningHygienePage2();
    setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].eveningHygieneSubtitle); }, 500);
}

function backToEveningRoutine() {
    showPage('morningHygienePage2');
    updateMorningHygienePage2();
    setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].eveningHygieneSubtitle); }, 500);
}

function backToToiletRoutine() {
    showPage('toiletRoutinePage');
    updateToiletRoutinePage();
    setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].toiletHygieneSubtitle); }, 500);
}

function backToHandWashing() {
    showPage('handWashingPage');
    updateHandWashingPage();
    setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].handWashingSubtitle); }, 500);
}

function backToHandWashingQuiz() {
    showPage('handWashingQuizPage');
    updateHandWashingQuizPage();
    initHandWashingQuiz();
    setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].handWashingQuizSubtitle); }, 500);
}

function backToToothBrushing() {
    showPage('toothBrushingPage');
    updateToothBrushingPage();
    setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].toothBrushingSubtitle); }, 500);
}

function backToShowerSteps() {
    showPage('showerSteps');
    updateShowerStepsPage();
    setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].showerStepsSubtitle); }, 500);
}

function backToShoweringQuiz() {
    showPage('showeringQuiz');
    updateShoweringQuizPage();
    initShowerQuiz();
}

function backToToothBrushingQuiz() {
    showPage('toothBrushingQuizPage');
    updateToothBrushingQuizPage();
    initToothBrushingQuiz();
}

function goToEmotionalChanges() {
    showPage('commonChangesEmotionalChanges');
    updateCommonChangesEmotionalChangesPage();
    setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].commonChangesEmotionalChangesSubtitle); }, 800);
}

function backFromCommonChangesEmotionalChanges() {
    showPage('commonChangesSkinChanges');
    updateCommonChangesSkinChangesPage();
    setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].commonChangesSkinChangesSubtitle); }, 300);
}

function speakMoodSwing() {
    var t = translations[currentLang];
    speak((t.moodSwingTitle || 'Mood swings') + '. ' + (t.moodSwingText || 'May feel happy suddenly, then sad suddenly'));
}

function speakIrritated() {
    var t = translations[currentLang];
    speak((t.irritatedTitle || 'More easily irritated') + '. ' + (t.irritatedText || 'React more strongly to small things'));
}

function updateCommonChangesEmotionalChangesPage() {
    var t = translations[currentLang];
    document.getElementById('commonChangesEmotionalChangesTitle').textContent = t.commonChangesEmotionalChangesTitle || 'Common Changes - Emotional Changes';
    document.getElementById('commonChangesEmotionalChangesSubtitle').textContent = t.commonChangesEmotionalChangesSubtitle || "Click the pictures below. Let's see what the changes are";
    
    // Update card contents
    document.getElementById('moodSwingTitle').textContent = t.moodSwingTitle || 'Mood swings';
    document.getElementById('moodSwingText').textContent = t.moodSwingText || 'May feel happy suddenly, then sad suddenly';
    document.getElementById('irritatedTitle').textContent = t.irritatedTitle || 'More easily irritated';
    document.getElementById('irritatedText').textContent = t.irritatedText || 'React more strongly to small things';
    
    // Update back button text
    var backBtn = document.querySelector('#commonChangesEmotionalChangesPage [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    
    // Update Next button text
    var nextBtn = document.querySelector('#commonChangesEmotionalChangesPage [data-key="next"]');
    if (nextBtn) nextBtn.textContent = t.next || 'Next';
}

function goToNextPage() {
    showPage('commonChangesOtherChanges');
    updateCommonChangesOtherChangesPage();
    setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].commonChangesOtherChangesSubtitle); }, 800);
}

function backFromCommonChangesOtherChanges() {
    showPage('commonChangesEmotionalChanges');
    updateCommonChangesEmotionalChangesPage();
    setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].commonChangesEmotionalChangesSubtitle); }, 300);
}

function backFromDailyHygiene() {
    renderSubModules(currentModuleId || 4);
}

function backFromHandbook() {
    showPage('parentPortal');
}

function backFromHandbook2() {
    showPage('parentHandbook');
}

function backFromHandbook3() {
    showPage('parentHandbookPage2');
}

function backFromHandbook4() {
    showPage('parentHandbookPage3');
}

function backToModuleFromHandbook() {
    showPage('contents');
}

function updateParentHandbookPage4() {
    var t = translations[currentLang];
    document.getElementById('handbookTitle4').textContent = t.handbookTitle4 || 'Help Children with Masturbation';
    document.getElementById('handbookSubtitle4').textContent = t.handbookSubtitle4 || '';
    document.getElementById('handbookRedFlagsIntro').innerHTML = t.handbookRedFlagsIntro || '';
    document.getElementById('handbookRedFlag1Title').textContent = t.handbookRedFlag1Title || '';
    document.getElementById('handbookRedFlag1Text').textContent = t.handbookRedFlag1Text || '';
    document.getElementById('handbookRedFlag2Title').textContent = t.handbookRedFlag2Title || '';
    document.getElementById('handbookRedFlag2Text').textContent = t.handbookRedFlag2Text || '';
    document.getElementById('handbookRedFlag3Title').textContent = t.handbookRedFlag3Title || '';
    document.getElementById('handbookRedFlag3Text').textContent = t.handbookRedFlag3Text || '';
    document.getElementById('handbookRedFlag4Title').textContent = t.handbookRedFlag4Title || '';
    document.getElementById('handbookRedFlag4Text').textContent = t.handbookRedFlag4Text || '';
    
    // Update back button text
    var backBtn = document.querySelector('#parentHandbookPage4 [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    
    // Update back to module button text
    var backToModuleBtn = document.querySelector('#parentHandbookPage4 [data-key="backToContents"]');
    if (backToModuleBtn) backToModuleBtn.textContent = t.backToContents || 'Back to Module';
}

function updateParentHandbookPage3() {
    var t = translations[currentLang];
    document.getElementById('handbookTitle3').textContent = t.handbookTitle3 || 'Help Children with Masturbation';
    document.getElementById('handbookInterventionIntro').innerHTML = t.handbookInterventionIntro || '';
    document.getElementById('handbookStep1Title').textContent = t.handbookStep1Title || '';
    document.getElementById('handbookStep1Text').innerHTML = t.handbookStep1Text || '';
    document.getElementById('handbookStep2Title').textContent = t.handbookStep2Title || '';
    document.getElementById('handbookStep2Text').innerHTML = t.handbookStep2Text || '';
    document.getElementById('handbookStep3Title').textContent = t.handbookStep3Title || '';
    document.getElementById('handbookStep3Text').innerHTML = t.handbookStep3Text || '';
    document.getElementById('handbookStep4Title').textContent = t.handbookStep4Title || '';
    document.getElementById('handbookStep4Text').innerHTML = t.handbookStep4Text || '';
    
    // Update back button text
    var backBtn = document.querySelector('#parentHandbookPage3 [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    
    // Update next button text
    var nextBtn = document.querySelector('#parentHandbookPage3 [data-key="handbookNext"]');
    if (nextBtn) nextBtn.textContent = t.handbookNext || 'Next';
}

function updateParentHandbookPage2() {
    var t = translations[currentLang];
    document.getElementById('handbookTitle2').textContent = t.handbookTitle2 || 'Help Children with Masturbation';
    document.getElementById('handbookPrinciplesTitle').textContent = t.handbookPrinciplesTitle || 'Core Educational Principles';
    document.getElementById('handbookPrinciplesText').innerHTML = t.handbookPrinciplesText || '';
    
    // Update back button text
    var backBtn = document.querySelector('#parentHandbookPage2 [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    
    // Update next button text
    var nextBtn = document.querySelector('#parentHandbookPage2 [data-key="handbookNext"]');
    if (nextBtn) nextBtn.textContent = t.handbookNext || 'Next';
}

function updateParentHandbookPage() {
    var t = translations[currentLang];
    document.getElementById('handbookTitle').textContent = t.handbookTitle || 'Help Children with Wet Dreams';
    document.getElementById('handbookMaterialTitle').textContent = t.handbookMaterialTitle || 'Material Preparation';
    document.getElementById('handbookMaterialText').innerHTML = t.handbookMaterialText || '';
    document.getElementById('handbookScriptTitle').textContent = t.handbookScriptTitle || 'Communication Scripts';
    document.getElementById('handbookScriptText').innerHTML = t.handbookScriptText || '';
    document.getElementById('handbookRuleTitle').textContent = t.handbookRuleTitle || 'Rule Reinforcement';
    document.getElementById('handbookRuleText').innerHTML = t.handbookRuleText || '';
    
    // Update back button text
    var backBtn = document.querySelector('#parentHandbookPage [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    
    // Update next button text
    var nextBtn = document.querySelector('#parentHandbookPage [data-key="handbookNext"]');
    if (nextBtn) nextBtn.textContent = t.handbookNext || 'Next';
}

function speakSleepNeed() {
    var t = translations[currentLang];
    speak((t.sleepNeedTitle || 'Increased need for sleep') + '. ' + (t.sleepNeedText || 'Body needs more rest during puberty'));
}

function speakAppetite() {
    var t = translations[currentLang];
    speak((t.appetiteTitle || 'Increased appetite') + '. ' + (t.appetiteText || 'May feel hungry often'));
}

function updateCommonChangesOtherChangesPage() {
    var t = translations[currentLang];
    document.getElementById('commonChangesOtherChangesTitle').textContent = t.commonChangesOtherChangesTitle || 'Common Changes - Other Changes';
    document.getElementById('commonChangesOtherChangesSubtitle').textContent = t.commonChangesOtherChangesSubtitle || "Click the pictures below. Let's see what the changes are";
    
    // Update card contents
    document.getElementById('sleepNeedTitle').textContent = t.sleepNeedTitle || 'Increased need for sleep';
    document.getElementById('sleepNeedText').textContent = t.sleepNeedText || 'Body needs more rest during puberty';
    document.getElementById('appetiteTitle').textContent = t.appetiteTitle || 'Increased appetite';
    document.getElementById('appetiteText').textContent = t.appetiteText || 'May feel hungry often';
    
    // Update back button text
    var backBtn = document.querySelector('#commonChangesOtherChangesPage [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    
    // Update Complete Learning button text
    var completeBtn = document.querySelector('#commonChangesOtherChangesPage [data-key="completeLearning"]');
    if (completeBtn) completeBtn.textContent = t.completeLearning || 'Complete Learning';
}

function finishCommonChanges() {
    showPage('contents');
    (window.msiAutoSpeak || speak)(translations[currentLang].contentsTitle);
}

function goToCompleteLearning() {
    showPage('completeLearning');
    updateCompleteLearningPage();
}

function backFromCompleteLearning() {
    showPage('commonChangesOtherChanges');
    updateCommonChangesOtherChangesPage();
    setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].commonChangesOtherChangesSubtitle); }, 300);
}

function updateCompleteLearningPage() {
    var t = translations[currentLang];
    var text1 = t.completeLearningText1 || 'These changes mean your body is growing up healthy.';
    var text2 = t.completeLearningText2 || 'They may feel strange or uncomfortable at first,';
    var text3 = t.completeLearningText3 || 'but they are normal, happen to everyone,';
    var text4 = t.completeLearningText4 || 'and you are not alone.';
    
    // Display text in multiple lines
    document.getElementById('completeLearningText').innerHTML = 
        text1 + '<br><br>' + text2 + '<br><br>' + text3 + '<br><br>' + text4;
    
    // Update button text
    var backBtn = document.querySelector('#completeLearningPage [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    
    var moduleBtn = document.querySelector('#completeLearningPage [data-key="backToModule"]');
    if (moduleBtn) moduleBtn.textContent = t.backToModule || 'Back to Module';
    
    // Auto-play the full text after page loads
    var fullText = text1 + ' ' + text2 + ' ' + text3 + ' ' + text4;
    setTimeout(function() { (window.msiAutoSpeak || speak)(fullText); }, 500);
}

function replayCompleteLearning() {
    var t = translations[currentLang];
    var text1 = t.completeLearningText1 || 'These changes mean your body is growing up healthy.';
    var text2 = t.completeLearningText2 || 'They may feel strange or uncomfortable at first,';
    var text3 = t.completeLearningText3 || 'but they are normal, happen to everyone,';
    var text4 = t.completeLearningText4 || 'and you are not alone.';
    var fullText = text1 + ' ' + text2 + ' ' + text3 + ' ' + text4;
    speak(fullText);
}

function goToModulePage() {
    renderSubModules('4');
}

function goToHygienePage() {
    showPage('commonChangesBodyGrowth');
    updateCommonChangesBodyGrowthPage();
    setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].commonChangesBodyGrowthSubtitle); }, 300);
}

function updateCommonChangesSkinChangesPage() {
    var t = translations[currentLang];
    document.getElementById('commonChangesSkinChangesTitle').textContent = t.commonChangesSkinChangesTitle || 'Common Changes - Skin Changes';
    document.getElementById('commonChangesSkinChangesSubtitle').textContent = t.commonChangesSkinChangesSubtitle || "Click the pictures below. Let's see what the changes are";
    
    // Update card contents
    document.getElementById('sweatingTitle').textContent = t.sweatingTitle || 'Sweating increases';
    document.getElementById('sweatingText').textContent = t.sweatingText || 'Need to shower daily and change into clean clothes';
    document.getElementById('acneTitle').textContent = t.acneTitle || 'May get acne';
    document.getElementById('acneText').textContent = t.acneText || 'Wash face regularly, do not pop pimples, see a doctor if severe';
    
    // Update back button text
    var backBtn = document.querySelector('#commonChangesSkinChangesPage [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    
    // Update Next button text
    var nextBtn = document.querySelector('#commonChangesSkinChangesPage [data-key="next"]');
    if (nextBtn) nextBtn.textContent = t.next || 'Next';
}

function updateCommonChangesBodyGrowthPage() {
    var t = translations[currentLang];
    document.getElementById('commonChangesBodyGrowthTitle').textContent = t.commonChangesBodyGrowthTitle || 'Common Changes - Body Growth';
    document.getElementById('commonChangesBodyGrowthSubtitle').textContent = t.commonChangesBodyGrowthSubtitle || "Click the pictures below. Let's see what the changes are";
    
    // Update card contents
    document.getElementById('heightIncreaseTitle').textContent = t.heightIncreaseTitle || 'Rapid height increase';
    document.getElementById('heightIncreaseText').textContent = t.heightIncreaseText || 'Legs may grow first; clothes and pants get short quickly';
    document.getElementById('weightGainTitle').textContent = t.weightGainTitle || 'Weight gain';
    document.getElementById('weightGainText').textContent = t.weightGainText || 'Body becomes stronger; both muscle and fat increase';
    
    // Update back button text
    var backBtn = document.querySelector('#commonChangesBodyGrowthPage [data-key="back"]');
    if (backBtn) backBtn.textContent = t.back || 'Back';
    
    // Update Next button text
    var nextBtn = document.querySelector('#commonChangesBodyGrowthPage [data-key="nextToHairChanges"]');
    if (nextBtn) nextBtn.textContent = t.nextToHairChanges || 'Next';
    
    // Auto-play subtitle when language changes
    setTimeout(function() { (window.msiAutoSpeak || speak)(t.commonChangesBodyGrowthSubtitle); }, 300);
}

function speakHeightIncrease() {
    var t = translations[currentLang];
    speak((t.heightIncreaseTitle || 'Rapid height increase') + '. ' + (t.heightIncreaseText || 'Legs may grow first; clothes and pants get short quickly'));
}

function speakWeightGain() {
    var t = translations[currentLang];
    speak((t.weightGainTitle || 'Weight gain') + '. ' + (t.weightGainText || 'Body becomes stronger; both muscle and fat increase'));
}

function goToHygiene() {
    showPage('commonChangesEmotionalChanges');
    updateCommonChangesEmotionalChangesPage();
    setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].commonChangesEmotionalChangesSubtitle); }, 800);
}

function backFromCommonChangesBodyGrowth() {
    renderSubModules(currentModuleId || 4);
}

function goBackToModule() {
    renderSubModules(3);
}

function updateEmotionSadMatchPage() {
    var t = translations[currentLang];
    document.getElementById('backFromEmotionSadMatchText').textContent = t.back || 'Back';
    document.getElementById('emotionSadMatchTitle').textContent = t.emotionSadMatchTitle;
    document.getElementById('emotionSadMatchSubtitle').textContent = t.emotionSadMatchSubtitle;
    document.getElementById('checkEmotionSadMatchText').textContent = t.checkAnswer || 'Check Answer';
    document.getElementById('nextEmotionSadMatchText').textContent = t.next || 'Next';
    
    // Auto-play subtitle
    setTimeout(function() { (window.msiAutoSpeak || speak)(t.emotionSadMatchSubtitle); }, 500);
    
    // Generate emotion sad match grid
    var emotionImages = [
        '3.1 sad 2.jpg', '3.1 sad 3.jpg', '3.1 sad 4.jpg', '3.1 sad 5.jpg',
        '3.1 sad 6.jpg', '3.1 scared 3.jpg', '3.1 happy 3.jpg', '3.1 angry 3.jpg'
    ];
    
    var correctAnswers = ['3.1 sad 2.jpg', '3.1 sad 3.jpg', '3.1 sad 4.jpg', '3.1 sad 5.jpg', '3.1 sad 6.jpg'];
    
    // Shuffle images
    emotionImages.sort(function() { return 0.5 - Math.random(); });
    
    var gridContainer = document.getElementById('emotionSadMatchGrid');
    gridContainer.innerHTML = '';
    
    emotionImages.forEach(function(img, index) {
        var card = document.createElement('div');
        card.style.cssText = 'background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.1); cursor: pointer; transition: all 0.3s; position: relative;';
        card.innerHTML = '<img src="' + img + '" style="width: 100%; display: block;" alt=""/>';
        card.setAttribute('aria-label', ({ en: 'Picture ', my: 'Gambar ', zh: '\u56fe\u7247 ' }[currentLang] || 'Picture ') + (index + 1));
        card.setAttribute('aria-pressed', 'false');
        card.dataset.image = img;
        card.dataset.selected = 'false';
        
        card.addEventListener('click', function() {
            toggleEmotionSadSelection(card, img);
        });
        
        gridContainer.appendChild(card);
    });
    
    // Reset selected images
    window.selectedEmotionSadImages = [];
    if (window.MutationObserver && !gridContainer._ap) { gridContainer._ap = 1; new MutationObserver(function(ms) { ms.forEach(function(m) { m.target.setAttribute('aria-pressed', m.target.dataset.selected === 'true' ? 'true' : 'false'); }); }).observe(gridContainer, { subtree: true, attributes: true, attributeFilter: ['data-selected'] }); }
}

function updateEmotionAngryPage() {
    var t = translations[currentLang];
    var titleEl = document.getElementById('emotionAngryTitle');
    var subtitleEl = document.getElementById('emotionAngrySubtitle');
    var text1El = document.getElementById('emotionAngryText1');
    var text2El = document.getElementById('emotionAngryText2');
    var text3El = document.getElementById('emotionAngryText3');
    var text4El = document.getElementById('emotionAngryText4');
    var nextEl = document.getElementById('nextEmotionAngryText');
    var backEl = document.getElementById('backFromEmotionAngryText');
    
    if (titleEl) titleEl.textContent = t.emotionAngryTitle || 'Facial Expression Identification - Angry';
    if (subtitleEl) subtitleEl.textContent = t.emotionAngrySubtitle || "When we feel angry, we will......";
    if (text1El) text1El.textContent = t.emotionAngryText1 || 'Eyebrows go down and together';
    if (text2El) text2El.textContent = t.emotionAngryText2 || 'Eyes become wide or staring';
    if (text3El) text3El.textContent = t.emotionAngryText3 || 'Lips press together tightly or mouth opens showing teeth';
    if (text4El) text4El.textContent = t.emotionAngryText4 || 'Jaw may push forward';
    if (nextEl) nextEl.textContent = t.next || 'Next';
    if (backEl) backEl.textContent = t.back || 'Back';
    
    // Auto-play subtitle
    setTimeout(function() { 
        (window.msiAutoSpeak || speak)(t.emotionAngrySubtitle || "When we feel angry, we will......"); 
    }, 500);
}

function updateEmotionScaredPage() {
    var t = translations[currentLang];
    var titleEl = document.getElementById('emotionScaredTitle');
    var subtitleEl = document.getElementById('emotionScaredSubtitle');
    var text1El = document.getElementById('emotionScaredText1');
    var text2El = document.getElementById('emotionScaredText2');
    var text3El = document.getElementById('emotionScaredText3');
    var text4El = document.getElementById('emotionScaredText4');
    var nextEl = document.getElementById('nextEmotionScaredText');
    var backEl = document.getElementById('backFromEmotionScaredText');
    
    if (titleEl) titleEl.textContent = t.emotionScaredTitle || 'Facial Expression Identification - Scared';
    if (subtitleEl) subtitleEl.textContent = t.emotionScaredSubtitle || "When we feel scared, we will......";
    if (text1El) text1El.textContent = t.emotionScaredText1 || 'Eyebrows go up and together';
    if (text2El) text2El.textContent = t.emotionScaredText2 || 'Eyes open very wide';
    if (text3El) text3El.textContent = t.emotionScaredText3 || 'Mouth opens and lips may stretch sideways';
    if (text4El) text4El.textContent = t.emotionScaredText4 || 'The jaw drops down';
    if (nextEl) nextEl.textContent = t.next || 'Next';
    if (backEl) backEl.textContent = t.back || 'Back';
    
    // Auto-play subtitle
    setTimeout(function() { 
        (window.msiAutoSpeak || speak)(t.emotionScaredSubtitle || "When we feel scared, we will......"); 
    }, 500);
}

function updateEmotionScaredMatchPage() {
    var t = translations[currentLang];
    document.getElementById('backFromEmotionScaredMatchText').textContent = t.back || 'Back';
    document.getElementById('emotionScaredMatchTitle').textContent = t.emotionScaredMatchTitle;
    document.getElementById('emotionScaredMatchSubtitle').textContent = t.emotionScaredMatchSubtitle;
    document.getElementById('checkEmotionScaredMatchText').textContent = t.checkAnswer || 'Check Answer';
    document.getElementById('nextEmotionScaredMatchText').textContent = t.backToModule || 'Back to Module';
    
    // Auto-play subtitle
    setTimeout(function() { (window.msiAutoSpeak || speak)(t.emotionScaredMatchSubtitle); }, 500);
    
    // Generate emotion scared match grid
    var emotionImages = [
        '3.1 scared 2.jpg', '3.1 scared 3.jpg', '3.1 scared 4.jpg', '3.1 scared 5.jpg',
        '3.1 scared 6.jpg', '3.1 angry 5.jpg', '3.1 happy 5.jpg', '3.1 sad 5.jpg'
    ];
    
    var correctAnswers = ['3.1 scared 2.jpg', '3.1 scared 3.jpg', '3.1 scared 4.jpg', '3.1 scared 5.jpg', '3.1 scared 6.jpg'];
    
    // Shuffle images
    emotionImages.sort(function() { return 0.5 - Math.random(); });
    
    var gridContainer = document.getElementById('emotionScaredMatchGrid');
    gridContainer.innerHTML = '';
    
    emotionImages.forEach(function(img, index) {
        var card = document.createElement('div');
        card.style.cssText = 'background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.1); cursor: pointer; transition: all 0.3s; position: relative;';
        card.innerHTML = '<img src="' + img + '" style="width: 100%; display: block;" alt=""/>';
        card.setAttribute('aria-label', ({ en: 'Picture ', my: 'Gambar ', zh: '\u56fe\u7247 ' }[currentLang] || 'Picture ') + (index + 1));
        card.setAttribute('aria-pressed', 'false');
        card.dataset.image = img;
        card.dataset.selected = 'false';
        
        card.addEventListener('click', function() {
            toggleEmotionScaredSelection(card, img);
        });
        
        gridContainer.appendChild(card);
    });
    
    // Reset selected images
    window.selectedEmotionScaredImages = [];
    if (window.MutationObserver && !gridContainer._ap) { gridContainer._ap = 1; new MutationObserver(function(ms) { ms.forEach(function(m) { m.target.setAttribute('aria-pressed', m.target.dataset.selected === 'true' ? 'true' : 'false'); }); }).observe(gridContainer, { subtree: true, attributes: true, attributeFilter: ['data-selected'] }); }
}

function toggleEmotionScaredSelection(card, img) {
    var isSelected = card.dataset.selected === 'true';
    var correctAnswers = ['3.1 scared 2.jpg', '3.1 scared 3.jpg', '3.1 scared 4.jpg', '3.1 scared 5.jpg', '3.1 scared 6.jpg'];
    var isCorrectAnswer = correctAnswers.indexOf(img) !== -1;
    var t = translations[currentLang];
    
    if (isSelected) {
        card.style.border = 'none';
        card.style.transform = 'scale(1)';
        card.dataset.selected = 'false';
        window.selectedEmotionScaredImages = window.selectedEmotionScaredImages.filter(function(i) { return i !== img; });
    } else {
        card.style.transform = 'scale(1.05)';
        card.dataset.selected = 'true';
        window.selectedEmotionScaredImages.push(img);
        
        // Immediate feedback
        if (isCorrectAnswer) {
            card.style.border = '4px solid #357a38';
            playCorrectSound();
        } else {
            card.style.border = '4px solid #7986CB';
            playWrongSound();
            // Auto deselect after feedback
            setTimeout(function() {
                card.style.border = 'none';
                card.style.transform = 'scale(1)';
                card.dataset.selected = 'false';
                window.selectedEmotionScaredImages = window.selectedEmotionScaredImages.filter(function(i) { return i !== img; });
            }, 800);
        }
    }
}

function checkEmotionScaredMatch() {
    var correctAnswers = ['3.1 scared 2.jpg', '3.1 scared 3.jpg', '3.1 scared 4.jpg', '3.1 scared 5.jpg', '3.1 scared 6.jpg'];
    var selected = window.selectedEmotionScaredImages || [];
    var isCorrect = selected.length === correctAnswers.length && 
                     selected.every(function(img) { return correctAnswers.indexOf(img) !== -1; });
    
    if (isCorrect) {
        playCorrectSound();
    } else {
        playWrongSound();
    }
}

function updateEmotionAngryMatchPage() {
    var t = translations[currentLang];
    document.getElementById('backFromEmotionAngryMatchText').textContent = t.back || 'Back';
    document.getElementById('emotionAngryMatchTitle').textContent = t.emotionAngryMatchTitle;
    document.getElementById('emotionAngryMatchSubtitle').textContent = t.emotionAngryMatchSubtitle;
    document.getElementById('checkEmotionAngryMatchText').textContent = t.checkAnswer || 'Check Answer';
    document.getElementById('nextEmotionAngryMatchText').textContent = t.next || 'Next';
    
    // Auto-play subtitle
    setTimeout(function() { (window.msiAutoSpeak || speak)(t.emotionAngryMatchSubtitle); }, 500);
    
    // Generate emotion angry match grid
    var emotionImages = [
        '3.1 angry 2.jpg', '3.1 angry 3.jpg', '3.1 angry 4.jpg', '3.1 angry 5.jpg',
        '3.1 angry 6.jpg', '3.1 scared 4.jpg', '3.1 happy 4.jpg', '3.1 sad 4.jpg'
    ];
    
    var correctAnswers = ['3.1 angry 2.jpg', '3.1 angry 3.jpg', '3.1 angry 4.jpg', '3.1 angry 5.jpg', '3.1 angry 6.jpg'];
    
    // Shuffle images
    emotionImages.sort(function() { return 0.5 - Math.random(); });
    
    var gridContainer = document.getElementById('emotionAngryMatchGrid');
    gridContainer.innerHTML = '';
    
    emotionImages.forEach(function(img, index) {
        var card = document.createElement('div');
        card.style.cssText = 'background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.1); cursor: pointer; transition: all 0.3s; position: relative;';
        card.innerHTML = '<img src="' + img + '" style="width: 100%; display: block;" alt=""/>';
        card.setAttribute('aria-label', ({ en: 'Picture ', my: 'Gambar ', zh: '\u56fe\u7247 ' }[currentLang] || 'Picture ') + (index + 1));
        card.setAttribute('aria-pressed', 'false');
        card.dataset.image = img;
        card.dataset.selected = 'false';
        
        card.addEventListener('click', function() {
            toggleEmotionAngrySelection(card, img);
        });
        
        gridContainer.appendChild(card);
    });
    
    // Reset selected images
    window.selectedEmotionAngryImages = [];
    if (window.MutationObserver && !gridContainer._ap) { gridContainer._ap = 1; new MutationObserver(function(ms) { ms.forEach(function(m) { m.target.setAttribute('aria-pressed', m.target.dataset.selected === 'true' ? 'true' : 'false'); }); }).observe(gridContainer, { subtree: true, attributes: true, attributeFilter: ['data-selected'] }); }
}

function toggleEmotionAngrySelection(card, img) {
    var isSelected = card.dataset.selected === 'true';
    var correctAnswers = ['3.1 angry 2.jpg', '3.1 angry 3.jpg', '3.1 angry 4.jpg', '3.1 angry 5.jpg', '3.1 angry 6.jpg'];
    var isCorrectAnswer = correctAnswers.indexOf(img) !== -1;
    var t = translations[currentLang];
    
    if (isSelected) {
        card.style.border = 'none';
        card.style.transform = 'scale(1)';
        card.dataset.selected = 'false';
        window.selectedEmotionAngryImages = window.selectedEmotionAngryImages.filter(function(i) { return i !== img; });
    } else {
        card.style.transform = 'scale(1.05)';
        card.dataset.selected = 'true';
        window.selectedEmotionAngryImages.push(img);
        
        // Immediate feedback
        if (isCorrectAnswer) {
            card.style.border = '4px solid #357a38';
            playCorrectSound();
        } else {
            card.style.border = '4px solid #7986CB';
            playWrongSound();
            // Auto deselect after feedback
            setTimeout(function() {
                card.style.border = 'none';
                card.style.transform = 'scale(1)';
                card.dataset.selected = 'false';
                window.selectedEmotionAngryImages = window.selectedEmotionAngryImages.filter(function(i) { return i !== img; });
            }, 800);
        }
    }
}

function checkEmotionAngryMatch() {
    var correctAnswers = ['3.1 angry 2.jpg', '3.1 angry 3.jpg', '3.1 angry 4.jpg', '3.1 angry 5.jpg', '3.1 angry 6.jpg'];
    var selected = window.selectedEmotionAngryImages || [];
    var isCorrect = selected.length === correctAnswers.length && 
                     selected.every(function(img) { return correctAnswers.indexOf(img) !== -1; });
    
    if (isCorrect) {
        playCorrectSound();
    } else {
        playWrongSound();
    }
}

function toggleEmotionSadSelection(card, img) {
    var isSelected = card.dataset.selected === 'true';
    var correctAnswers = ['3.1 sad 2.jpg', '3.1 sad 3.jpg', '3.1 sad 4.jpg', '3.1 sad 5.jpg', '3.1 sad 6.jpg'];
    var isCorrectAnswer = correctAnswers.indexOf(img) !== -1;
    var t = translations[currentLang];
    
    if (isSelected) {
        card.style.border = 'none';
        card.style.transform = 'scale(1)';
        card.dataset.selected = 'false';
        window.selectedEmotionSadImages = window.selectedEmotionSadImages.filter(function(i) { return i !== img; });
    } else {
        card.style.transform = 'scale(1.05)';
        card.dataset.selected = 'true';
        window.selectedEmotionSadImages.push(img);
        
        // Immediate feedback
        if (isCorrectAnswer) {
            card.style.border = '4px solid #357a38';
            playCorrectSound();
        } else {
            card.style.border = '4px solid #7986CB';
            playWrongSound();
            // Auto deselect after feedback
            setTimeout(function() {
                card.style.border = 'none';
                card.style.transform = 'scale(1)';
                card.dataset.selected = 'false';
                window.selectedEmotionSadImages = window.selectedEmotionSadImages.filter(function(i) { return i !== img; });
            }, 800);
        }
    }
}

function checkEmotionSadMatch() {
    var correctAnswers = ['3.1 sad 2.jpg', '3.1 sad 3.jpg', '3.1 sad 4.jpg', '3.1 sad 5.jpg', '3.1 sad 6.jpg'];
    var selected = window.selectedEmotionSadImages || [];
    var isCorrect = selected.length === correctAnswers.length && 
                     selected.every(function(img) { return correctAnswers.indexOf(img) !== -1; });
    
    if (isCorrect) {
        playCorrectSound();
    } else {
        playWrongSound();
    }
}

function updateEmotionMatchPage() {
    var t = translations[currentLang];
    document.getElementById('backFromEmotionMatchText').textContent = t.back || 'Back';
    document.getElementById('emotionMatchTitle').textContent = t.emotionMatchTitle;
    document.getElementById('emotionMatchSubtitle').textContent = t.emotionMatchSubtitle;
    document.getElementById('checkEmotionMatchText').textContent = t.checkAnswer || 'Check Answer';
    document.getElementById('nextEmotionMatchPageText').textContent = t.next || 'Next';
    
    // Auto-play subtitle
    setTimeout(function() { (window.msiAutoSpeak || speak)(t.emotionMatchSubtitle); }, 500);
    
    // Generate emotion match grid
    var emotionImages = [
        '3.1 happy 1.jpg', '3.1 sad 2.jpg', '3.1 happy 2.jpg', '3.1 angry 2.jpg',
        '3.1 happy 4.jpg', '3.1 scared 2.jpg', '3.1 happy 5.jpg', '3.1 happy 6.jpg'
    ];
    
    var correctAnswers = ['3.1 happy 1.jpg', '3.1 happy 2.jpg', '3.1 happy 4.jpg', '3.1 happy 5.jpg', '3.1 happy 6.jpg'];
    
    // Shuffle images
    emotionImages.sort(function() { return 0.5 - Math.random(); });
    
    var gridContainer = document.getElementById('emotionMatchGrid');
    gridContainer.innerHTML = '';
    
    emotionImages.forEach(function(img, index) {
        var card = document.createElement('div');
        card.style.cssText = 'background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.1); cursor: pointer; transition: all 0.3s; position: relative;';
        card.innerHTML = '<img src="' + img + '" style="width: 100%; display: block;" alt=""/>';
        card.setAttribute('aria-label', ({ en: 'Picture ', my: 'Gambar ', zh: '\u56fe\u7247 ' }[currentLang] || 'Picture ') + (index + 1));
        card.setAttribute('aria-pressed', 'false');
        card.dataset.image = img;
        card.dataset.selected = 'false';
        
        card.addEventListener('click', function() {
            toggleEmotionSelection(card, img);
        });
        
        gridContainer.appendChild(card);
    });
    
    // Reset selected images
    window.selectedEmotionImages = [];
    if (window.MutationObserver && !gridContainer._ap) { gridContainer._ap = 1; new MutationObserver(function(ms) { ms.forEach(function(m) { m.target.setAttribute('aria-pressed', m.target.dataset.selected === 'true' ? 'true' : 'false'); }); }).observe(gridContainer, { subtree: true, attributes: true, attributeFilter: ['data-selected'] }); }
}

function toggleEmotionSelection(card, img) {
    var isSelected = card.dataset.selected === 'true';
    var correctAnswers = ['3.1 happy 1.jpg', '3.1 happy 2.jpg', '3.1 happy 4.jpg', '3.1 happy 5.jpg', '3.1 happy 6.jpg'];
    var isCorrectAnswer = correctAnswers.indexOf(img) !== -1;
    var t = translations[currentLang];
    
    if (isSelected) {
        card.style.border = 'none';
        card.style.transform = 'scale(1)';
        card.dataset.selected = 'false';
        window.selectedEmotionImages = window.selectedEmotionImages.filter(function(i) { return i !== img; });
    } else {
        card.style.transform = 'scale(1.05)';
        card.dataset.selected = 'true';
        window.selectedEmotionImages.push(img);
        
        // Immediate feedback
        if (isCorrectAnswer) {
            card.style.border = '4px solid #357a38';
            playCorrectSound();
        } else {
            card.style.border = '4px solid #7986CB';
            playWrongSound();
            // Auto deselect after feedback
            setTimeout(function() {
                card.style.border = 'none';
                card.style.transform = 'scale(1)';
                card.dataset.selected = 'false';
                window.selectedEmotionImages = window.selectedEmotionImages.filter(function(i) { return i !== img; });
            }, 800);
        }
    }
}

function checkEmotionMatch() {
    var correctAnswers = ['3.1 happy 1.jpg', '3.1 happy 2.jpg', '3.1 happy 4.jpg', '3.1 happy 5.jpg', '3.1 happy 6.jpg'];
    var t = translations[currentLang];
    
    // Check if all correct answers are selected and no wrong answers
    var selected = window.selectedEmotionImages || [];
    var isCorrect = selected.length === correctAnswers.length && 
                     selected.every(function(img) { return correctAnswers.indexOf(img) !== -1; });
    
    if (isCorrect) {
        playCorrectSound();
    } else {
        playWrongSound();
    }
}

function playCorrectSound() {
    var t = translations[currentLang];
    speak(t.correctAnswer || 'Correct!');
}

function playWrongSound() {
    var t = translations[currentLang];
    speak(t.wrongAnswer || 'Try again!');
}

function speakSkillStep(stepNum, textId) {
    var titleId = 'skillStep' + stepNum + 'Title';
    var title = document.getElementById(titleId).textContent;
    var text = document.getElementById(textId).textContent;
    var combined = title + '. ' + text;
    speak(combined);
}

function openSubModule(subId) {
    currentSubModuleId = subId;
    var modFromSub = parseInt(String(subId).split('-')[0], 10);
    if (modFromSub) currentModuleId = modFromSub;
    
    if (subId === '1-1') {
        // Show gender selection modal first
        showGenderSelectModal();
    } else if (subId === '1-2') {
        // Show Public vs Private Situations page
        showPage('situations');
    } else if (subId === '1-3') {
        showPage('privacyHouse');
    } else if (subId === '2-1') {
        // Show Types of Touch page
        showPage('typesOfTouch');
        updateTypesOfTouchPage();
        // Auto-play subtitle
        setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].typesOfTouchSubtitle); }, 500);
    } else if (subId === '2-2') {
        // Show Green Light Touch page
        showPage('greenLight');
        updateGreenLightPage();
        // Auto-play subtitle
        setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].greenLightSubtitle); }, 500);
    } else if (subId === '2-3') {
        // Show Scenario Judgment Practice page
        showPage('scenario');
        resetScenarioState();
        updateScenarioPage();
        // Auto-play subtitle
        setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].scenarioSubtitle); }, 500);
    } else if (subId === '2-4') {
        // Show Skill Trainer page
        showPage('skillTrainer');
        updateSkillTrainerPage();
    } else if (subId === '2-5') {
        showPage('stopSign');
    } else if (subId === '3-1') {
        // Show Emotion Happy page
        showPage('emotionHappy');
        updateEmotionHappyPage();
    } else if (subId === '3-2') {
        // Show Body and Emotion Awareness - Happy page
        showPage('bodyEmotionHappy');
        updateBodyEmotionHappyPage();
    } else if (subId === '3-3') {
        // Show Social Scenario Reaction Chooser page
        showPage('socialScenario');
        updateSocialScenarioPage();
    } else if (subId === '3-4') {
        // Show Deep Breathing Tool page
        showPage('deepBreathing');
        updateDeepBreathingPage();
        // Auto-play subtitle
        setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].deepBreathingSubtitle); }, 500);
    } else if (subId === '3-5') {
        showPage('emotionMirror');
    } else if (subId === '4-1') {
        // Show Common Changes - Body Growth page
        showPage('commonChangesBodyGrowth');
        updateCommonChangesBodyGrowthPage();
    } else if (subId === '4-1a') {
        // Show Morning Hygiene page
        showPage('morningHygiene');
        updateMorningHygienePage();
        // Auto-play subtitle
        setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].morningHygieneSubtitle); }, 500);
    } else if (subId === '4-2') {
        // Show Voice Changes page
        showPage('voiceChanges');
        updateVoiceChangesPage();
        // Auto-play subtitle
        setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].voiceChangesSubtitle); }, 500);
    } else if (subId === '4-3') {
        // Show Girl-Specific Changes page (guided mode handles parent confirmation cleanly)
        showPage('breastDevelopment');
    } else if (subId === '5-1') {
        // Show Relationship Categorisation page
        showPage('relationshipCategorisation');
        updateRelationshipCategorisationPage();
    } else if (subId === '5-2') {
        // Show Boundaries Rules page
        showPage('boundariesRules');
    } else {
        msiAlert(translations[currentLang][subModulesData[1].items.find(i => i.id === subId).titleKey] || 'Coming soon!');
    }
}

function showGenderSelectModal() {
    var t = translations[currentLang];
    document.getElementById('genderSelectTitle').textContent = t.genderSelectTitle;
    document.getElementById('genderSelectDesc').textContent = t.genderSelectDesc;
    document.getElementById('selectBoyText').textContent = t.boy;
    document.getElementById('selectGirlText').textContent = t.girl;
    document.getElementById('cancelGenderSelect').textContent = t.genderCancel;
    document.getElementById('genderSelectModal').style.display = 'flex';
}

function selectGenderAndProceed(gender) {
    currentGender = gender;
    document.getElementById('genderSelectModal').style.display = 'none';
    showPage('bodyParts');
    renderBody(gender);
    // Reset to learning mode when entering
    document.getElementById('learningMode').style.display = 'block';
    document.getElementById('nextPageContainer').style.display = 'block';
    document.getElementById('practiceMode').style.display = 'none';
}

function renderPracticeMode(gender) {
    var svg = document.getElementById('practiceBodySvg');
    var t = translations[currentLang];
    
    var spotWord = currentLang === 'zh' ? '位置' : currentLang === 'my' ? 'Tempat' : 'Spot';
    if (gender === 'boy') {
        // Boy practice mode - only private parts are clickable (initially invisible)
        svg.innerHTML = `
            <!-- Private parts only - initially invisible -->
            <circle data-part="mouth" data-is-private="true" role="button" tabindex="0" aria-label="${spotWord} 1" cx="155" cy="120" r="25" fill="#FF4444" fill-opacity="0" cursor="pointer"/>
            <circle data-part="shorts" data-is-private="true" role="button" tabindex="0" aria-label="${spotWord} 2" cx="155" cy="280" r="35" fill="#FF4444" fill-opacity="0" cursor="pointer"/>
        `;
    } else {
        // Girl practice mode - only private parts are clickable (initially invisible)
        svg.innerHTML = `
            <!-- Private parts only - initially invisible -->
            <circle data-part="mouth" data-is-private="true" role="button" tabindex="0" aria-label="${spotWord} 1" cx="155" cy="130" r="25" fill="#FF4444" fill-opacity="0" cursor="pointer"/>
            <circle data-part="breast" data-is-private="true" role="button" tabindex="0" aria-label="${spotWord} 2" cx="155" cy="180" r="30" fill="#FF4444" fill-opacity="0" cursor="pointer"/>
            <circle data-part="shorts" data-is-private="true" role="button" tabindex="0" aria-label="${spotWord} 3" cx="155" cy="280" r="35" fill="#FF4444" fill-opacity="0" cursor="pointer"/>
        `;
    }
    
    // Add hover effect - show hint on hover (no shadow until clicked)
    svg.querySelectorAll('circle[data-part]').forEach(function(circle) {
        circle.addEventListener('mouseenter', function() {
            // Only show cursor change, no visual shadow hint
            this.style.cursor = 'pointer';
        });
        circle.addEventListener('mouseleave', function() {
            this.style.cursor = 'default';
        });
    });
    
    // Add click handlers for practice mode sparkles
    svg.querySelectorAll('circle[data-part]').forEach(function(circle) {
        circle.addEventListener('click', function(e) {
            e.stopPropagation();
            var partKey = this.getAttribute('data-part');
            var isPrivate = this.getAttribute('data-is-private') === 'true';
            var text = '';
            
            if (isPrivate) {
                // Correct! Show private part feedback
                if (partKey === 'mouth') {
                    text = mouthTrans[currentLang].text;
                } else if (partKey === 'breast') {
                    text = breastTrans[currentLang].text;
                } else if (partKey === 'shorts') {
                    text = shortsAreaTrans[currentLang].text;
                }
                
                // Show the red shadow after correct selection and mark visited for idle guidance
                this.setAttribute('fill-opacity', '0.5');
                this.setAttribute('data-msi-visited', '1');
                
                // Show correct feedback popup - using the full text with correct language
                var fbPop = document.getElementById('feedbackPopup');
                fbPop.classList.remove('is-clue');
                document.getElementById('feedbackIcon').textContent = '✅';
                document.getElementById('feedbackPopupText').textContent = text;
                document.getElementById('feedbackLabel').textContent = '';
                fbPop.style.display = 'block';
                speak(text);
            }
            
            // the popup stays until the child taps Got it
        });
    });
}

function renderBody(gender) {
    var svg = document.getElementById('bodySvg');
    var img = document.getElementById('bodyImage');
    var imgPublic = document.getElementById('bodyImagePublic');
    var svgPublic = document.getElementById('bodySvgPublic');
    
    // Set image based on gender
    if (gender === 'boy') {
        img.src = '男孩.jpg';
        imgPublic.src = '男孩public.jpg';
    } else {
        img.src = '女孩.jpg';
        imgPublic.src = '女孩public.jpg';
    }
    
    if (gender === 'boy') {
        // Add red sparkle points for mouth (top - center/head area) and shorts area on left image
        svg.innerHTML = `
            <!-- Top sparkle - Mouth (head area, center) -->
            <circle id="mouthSparkle" cx="155" cy="120" r="12" fill="#FF4444" opacity="0.7" class="bp-sparkle"/>
            <circle cx="155" cy="120" r="6" pointer-events="none" fill="#FF8888"/>
            
            <!-- Bottom sparkle - Shorts area -->
            <circle id="shortsSparkle" cx="155" cy="280" r="12" fill="#FF4444" opacity="0.7" class="bp-sparkle"/>
            <circle cx="155" cy="280" r="6" pointer-events="none" fill="#FF8888"/>
        `;
        
        // Add green sparkle points for public body parts on right image (right side only)
        svgPublic.innerHTML = `
            <!-- Head sparkle -->
            <circle id="headSparkle" cx="155" cy="50" r="12" fill="#357a38" opacity="0.7" class="bp-sparkle"/>
            <circle cx="155" cy="50" r="6" pointer-events="none" fill="#81C784"/>
            
            <!-- Right Shoulder sparkle -->
            <circle id="shoulderSparkle" cx="195" cy="155" r="12" fill="#357a38" opacity="0.7" class="bp-sparkle"/>
            <circle cx="195" cy="155" r="6" pointer-events="none" fill="#81C784"/>
            
            <!-- Right Arm sparkle -->
            <circle id="armSparkle" cx="205" cy="200" r="12" fill="#357a38" opacity="0.7" class="bp-sparkle"/>
            <circle cx="205" cy="200" r="6" pointer-events="none" fill="#81C784"/>
            
            <!-- Right Hand sparkle -->
            <circle id="handSparkle" cx="205" cy="260" r="12" fill="#357a38" opacity="0.7" class="bp-sparkle"/>
            <circle cx="205" cy="260" r="6" pointer-events="none" fill="#81C784"/>
            
            <!-- Right Calf sparkle -->
            <circle id="calfSparkle" cx="190" cy="320" r="12" fill="#357a38" opacity="0.7" class="bp-sparkle"/>
            <circle cx="190" cy="320" r="6" pointer-events="none" fill="#81C784"/>
            
            <!-- Right Foot sparkle -->
            <circle id="footSparkle" cx="195" cy="380" r="12" fill="#357a38" opacity="0.7" class="bp-sparkle"/>
            <circle cx="195" cy="380" r="6" pointer-events="none" fill="#81C784"/>
        `;
    } else {
        // Girl sparkle points
        svg.innerHTML = `
            <!-- Top sparkle - Mouth (head area, center) -->
            <circle id="girlMouthSparkle" cx="155" cy="130" r="12" fill="#FF4444" opacity="0.7" class="bp-sparkle"/>
            <circle cx="155" cy="130" r="6" pointer-events="none" fill="#FF8888"/>
            
            <!-- Middle sparkle - Breasts area -->
            <circle id="breastSparkle" cx="155" cy="180" r="12" fill="#FF4444" opacity="0.7" class="bp-sparkle"/>
            <circle cx="155" cy="180" r="6" pointer-events="none" fill="#FF8888"/>
            
            <!-- Bottom sparkle - Shorts area -->
            <circle id="girlShortsSparkle" cx="155" cy="280" r="12" fill="#FF4444" opacity="0.7" class="bp-sparkle"/>
            <circle cx="155" cy="280" r="6" pointer-events="none" fill="#FF8888"/>
        `;
        
        // Add green sparkle points for public body parts on right image (girl)
        svgPublic.innerHTML = `
            <!-- Head sparkle -->
            <circle id="girlHeadSparkle" cx="155" cy="50" r="12" fill="#357a38" opacity="0.7" class="bp-sparkle"/>
            <circle cx="155" cy="50" r="6" pointer-events="none" fill="#81C784"/>
            
            <!-- Right Shoulder sparkle -->
            <circle id="girlShoulderSparkle" cx="195" cy="155" r="12" fill="#357a38" opacity="0.7" class="bp-sparkle"/>
            <circle cx="195" cy="155" r="6" pointer-events="none" fill="#81C784"/>
            
            <!-- Right Arm sparkle -->
            <circle id="girlArmSparkle" cx="205" cy="200" r="12" fill="#357a38" opacity="0.7" class="bp-sparkle"/>
            <circle cx="205" cy="200" r="6" pointer-events="none" fill="#81C784"/>
            
            <!-- Right Hand sparkle -->
            <circle id="girlHandSparkle" cx="205" cy="260" r="12" fill="#357a38" opacity="0.7" class="bp-sparkle"/>
            <circle cx="205" cy="260" r="6" pointer-events="none" fill="#81C784"/>
            
            <!-- Right Calf sparkle -->
            <circle id="girlCalfSparkle" cx="190" cy="320" r="12" fill="#357a38" opacity="0.7" class="bp-sparkle"/>
            <circle cx="190" cy="320" r="6" pointer-events="none" fill="#81C784"/>
            
            <!-- Right Foot sparkle -->
            <circle id="girlFootSparkle" cx="195" cy="380" r="12" fill="#357a38" opacity="0.7" class="bp-sparkle"/>
            <circle cx="195" cy="380" r="6" pointer-events="none" fill="#81C784"/>
        `;
    }
    
    // Boy and girl diagrams use different ids (girlMouthSparkle, ...) so each handler binds to its own diagram
    var sparkleEl = function(n) { return document.getElementById((gender === 'boy' ? n : 'girl' + n.charAt(0).toUpperCase() + n.slice(1)) + 'Sparkle'); };
    // Click handler for mouth sparkle
    sparkleEl('mouth').addEventListener('click', function(e) {
        e.stopPropagation();
        var text = mouthTransLearn[currentLang].text;
        showSparkleFeedback('mouth', text);
    });

    // Click handler for breast sparkle (girl only)
    if (document.getElementById('breastSparkle')) {
        document.getElementById('breastSparkle').addEventListener('click', function(e) {
            e.stopPropagation();
            var text = breastTransLearn[currentLang].text;
            showSparkleFeedback('breast', text);
        });
    }

    // Click handler for shorts sparkle
    sparkleEl('shorts').addEventListener('click', function(e) {
        e.stopPropagation();
        var text = shortsAreaTransLearn[currentLang].text;
        showSparkleFeedback('shorts', text);
    });

    // Click handlers for public area sparkles
    sparkleEl('head').addEventListener('click', function(e) {
        e.stopPropagation();
        var text = publicAreaTrans.head[currentLang].text;
        showSparkleFeedbackPublic('head', text);
    });
    
    sparkleEl('shoulder').addEventListener('click', function(e) {
        e.stopPropagation();
        var text = publicAreaTrans.shoulder[currentLang].text;
        showSparkleFeedbackPublic('shoulder', text);
    });
    
    sparkleEl('arm').addEventListener('click', function(e) {
        e.stopPropagation();
        var text = publicAreaTrans.arm[currentLang].text;
        showSparkleFeedbackPublic('arm', text);
    });
    
    sparkleEl('hand').addEventListener('click', function(e) {
        e.stopPropagation();
        var text = publicAreaTrans.hand[currentLang].text;
        showSparkleFeedbackPublic('hand', text);
    });
    
    sparkleEl('calf').addEventListener('click', function(e) {
        e.stopPropagation();
        var text = publicAreaTrans.calf[currentLang].text;
        showSparkleFeedbackPublic('calf', text);
    });
    
    sparkleEl('foot').addEventListener('click', function(e) {
        e.stopPropagation();
        var text = publicAreaTrans.foot[currentLang].text;
        showSparkleFeedbackPublic('foot', text);
    });

    [svg, svgPublic].forEach(function(layerEl) {
        layerEl.querySelectorAll('.bp-sparkle').forEach(function(dot) {
            dot.addEventListener('click', function() {
                this.setAttribute('data-msi-visited', '1');
            });
        });
    });
}

function showSparkleFeedback(partKey, text) {
    document.getElementById('feedbackIcon').textContent = '🔒';
    document.getElementById('feedbackPopupText').textContent = sparklesTrans[currentLang][partKey] || sparklesTrans[currentLang].private;
    document.getElementById('feedbackLabel').textContent = sparklesTrans[currentLang].private || 'Private';
    var pop = document.getElementById('feedbackPopup');
    pop.classList.remove('is-clue');
    pop.style.display = 'block';
    
    speak(text);
    // stays until the child taps Got it
}

function showSparkleFeedbackPublic(partKey, text) {
    document.getElementById('feedbackIcon').textContent = '🌿';
    document.getElementById('feedbackPopupText').textContent = sparklesTrans[currentLang][partKey] || partKey.charAt(0).toUpperCase() + partKey.slice(1);
    document.getElementById('feedbackLabel').textContent = sparklesTrans[currentLang].public || 'Public';
    var pop = document.getElementById('feedbackPopup');
    pop.classList.remove('is-clue');
    pop.style.display = 'block';
    
    speak(text);
    // stays until the child taps Got it
}

// Event Listeners
document.getElementById('startBtn').addEventListener('click', function() { 
    showPage('contents'); 
});
document.getElementById('homeBtn').addEventListener('click', function() { showPage('welcome'); });
document.getElementById('contentsBtn').addEventListener('click', function() { showPage('contents'); });
document.getElementById('backBtn').addEventListener('click', function() { showPage('contents'); });
document.getElementById('backToSubBtn').addEventListener('click', function() { 
    renderSubModules(currentModuleId || 1); 
});

// Back from Types of Touch page
document.getElementById('backFromTypesBtn').addEventListener('click', function() { 
    renderSubModules(currentModuleId || 2); 
});

document.getElementById('backFromGreenLightBtn').addEventListener('click', function() { 
    renderSubModules(currentModuleId || 2); 
});

document.getElementById('nextGreenLightBtn').addEventListener('click', function() { 
    showPage('greenLight2'); 
    updateGreenLightPage2();
    setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].green2Subtitle); }, 500);
});

document.getElementById('backFromGreenLight2Btn').addEventListener('click', function() { 
    showPage('greenLight'); 
    updateGreenLightPage();
});

document.getElementById('nextGreenLight2Btn').addEventListener('click', function() { 
    showPage('yellowLight'); 
    updateYellowLightPage();
    setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].yellowLightSubtitle); }, 500);
});

document.getElementById('backFromYellowLightBtn').addEventListener('click', function() { 
    showPage('greenLight2'); 
    updateGreenLightPage2();
});

document.getElementById('nextYellowLightBtn').addEventListener('click', function() { 
    showPage('yellowLight2'); 
    updateYellowLightPage2();
    setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].yellow2Subtitle); }, 500);
});

document.getElementById('backFromYellowLight2Btn').addEventListener('click', function() { 
    showPage('yellowLight'); 
    updateYellowLightPage();
});

document.getElementById('nextYellowLight2Btn').addEventListener('click', function() { 
    showPage('redLight'); 
    updateRedLightPage();
    setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].redLightSubtitle); }, 500);
});

document.getElementById('backFromRedLightBtn').addEventListener('click', function() { 
    showPage('yellowLight2'); 
    updateYellowLightPage2();
});

document.getElementById('nextRedLightBtn').addEventListener('click', function() { 
    showPage('redLight2'); 
    updateRedLightPage2();
    setTimeout(function() { (window.msiAutoSpeak || speak)(translations[currentLang].redLight2Subtitle); }, 500);
});

document.getElementById('backFromRedLight2Btn').addEventListener('click', function() { 
    showPage('redLight'); 
    updateRedLightPage();
});

document.getElementById('backToModuleRedLightBtn').addEventListener('click', function() { 
    currentModuleId = 2;
    renderSubModules(2);
});

document.getElementById('backFromScenarioBtn').addEventListener('click', function() { 
    currentModuleId = 2;
    renderSubModules(2);
});

document.getElementById('backFromSkillTrainerBtn').addEventListener('click', function() { 
    currentModuleId = 2;
    renderSubModules(2);
});

document.getElementById('backFromEmotionHappyBtn').addEventListener('click', function() { 
    currentModuleId = 3;
    renderSubModules(3);
});

document.getElementById('backFromEmotionMatchBtn').addEventListener('click', function() { 
    showPage('emotionHappy');
});

document.getElementById('backFromEmotionSadBtn').addEventListener('click', function() { 
    showPage('emotionMatch');
});

document.getElementById('backFromEmotionSadMatchBtn').addEventListener('click', function() { 
    showPage('emotionSad');
});

document.getElementById('backFromEmotionAngryBtn').addEventListener('click', function() {
    showPage('emotionSadMatch');
});

document.getElementById('backFromEmotionAngryMatchBtn').addEventListener('click', function() { 
    showPage('emotionAngry');
});

document.getElementById('backFromEmotionScaredBtn').addEventListener('click', function() { 
    showPage('emotionAngryMatch');
});

document.getElementById('backFromEmotionScaredMatchBtn').addEventListener('click', function() { 
    showPage('emotionScared');
});

document.getElementById('backFromBodyEmotionHappyBtn').addEventListener('click', function() { 
    currentModuleId = 3;
    renderSubModules(3);
});

document.getElementById('backFromBodyEmotionSadBtn').addEventListener('click', function() { 
    showPage('bodyEmotionHappy');
});

document.getElementById('backFromBodyEmotionAngryBtn').addEventListener('click', function() { 
    showPage('bodyEmotionSad');
});

document.getElementById('backFromBodyEmotionScaredBtn').addEventListener('click', function() { 
    showPage('bodyEmotionAngry');
});

document.getElementById('backFromSocialScenarioBtn').addEventListener('click', function() {
    renderSubModules(3);
});

document.getElementById('backFromSocialScenario2Btn').addEventListener('click', function() {
    showPage('socialScenario');
});

document.getElementById('backFromSocialScenario3Btn').addEventListener('click', function() {
    showPage('socialScenario2');
});

document.getElementById('backFromSocialScenario4Btn').addEventListener('click', function() {
    showPage('socialScenario3');
});

document.getElementById('backFromDeepBreathingBtn').addEventListener('click', function() {
    stopBreathingCycle();
    breathingActive = false;
    renderSubModules(3);
});

document.getElementById('backFromGroundingBtn').addEventListener('click', function() {
    showPage('deepBreathing');
});

document.getElementById('backToModuleBtn').addEventListener('click', function() {
    goBackToModule();
});

// Gender selection modal event listeners
