/* Stop the voice-over when the child leaves a page (Back, Home, Contents, ...).
   1) Every page change cancels the speech that is playing (this also stops a recorded parent voice).
   2) A "read it aloud in a moment" timer started on the page the child already left is ignored, so the old page cannot start talking on the new one. */
(function () {
    var navToken = 0, runningToken = null;
    var realSetTimeout = window.setTimeout;
    window.setTimeout = function (fn, ms) {
        if (typeof fn !== 'function') return realSetTimeout.apply(window, arguments);
        var token = navToken, rest = Array.prototype.slice.call(arguments, 2);
        return realSetTimeout.call(window, function () {
            var before = runningToken; runningToken = token;
            try { return fn.apply(this, rest); } finally { runningToken = before; }
        }, ms);
    };
    var prevSpeak = window.speak;
    window.speak = function () {
        if (runningToken !== null && runningToken !== navToken) return; // timer from a page that has been left
        return prevSpeak.apply(this, arguments);
    };
    function stopVoice() {
        navToken++;
        try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {}
    }
    var prevShow = window.showPage;
    window.showPage = function () {
        stopVoice();
        return prevShow.apply(this, arguments);
    };
    // Back / Next / Continue / Got it buttons also stop the voice before they act, including moves inside a page
    // (next card, next question) where no page change happens. The speaker buttons are not affected.
    var LEAVE = /^(back|next|continue|got it|kembali|seterusnya|teruskan|faham|\u8fd4\u56de|\u4e0a\u4e00|\u4e0b\u4e00|\u7ee7\u7eed|\u77e5\u9053\u4e86|\u660e\u767d)/i;
    document.addEventListener('click', function (e) {
        var b = e.target && e.target.closest && e.target.closest('button, [onclick], a');
        if (!b) return;
        var label = (b.innerText || '').replace(/^[\s\u2190\u2192\u25b6\u27a1\ufe0f]+/, '').trim();
        if (LEAVE.test(label)) stopVoice();
    }, true);
})();
