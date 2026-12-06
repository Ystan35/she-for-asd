// Visual two-panel comic consequence popups for all 6 choice mini-games + Calm Meter Step 2.
// Calm, low-stimulation SVG cause-and-effect panels ("Your action -> What happens next") in EN / MY / ZH.
(function() {
    var STR = {
        en: {
            okBadge: 'Safe, helpful choice',
            revealBadge: 'This is the right choice',
            hintBadge: 'What happens next',
            picked: 'You picked:',
            safeIs: 'Safe choice:',
            p1: '1 · Your action',
            p2: '2 · What happens',
            tryAgain: 'Try another choice',
            cont: 'Continue',
            listen: 'Listen'
        },
        my: {
            okBadge: 'Pilihan selamat & membantu',
            revealBadge: 'Ini pilihan yang betul',
            hintBadge: 'Apa yang berlaku',
            picked: 'Anda pilih:',
            safeIs: 'Pilihan selamat:',
            p1: '1 · Tindakan anda',
            p2: '2 · Kesannya',
            tryAgain: 'Cuba pilihan lain',
            cont: 'Teruskan',
            listen: 'Dengar'
        },
        zh: {
            okBadge: '安全又有效的好选择',
            revealBadge: '这是正确的做法',
            hintBadge: '接下来会发生什么',
            picked: '你选了：',
            safeIs: '安全做法：',
            p1: '1 · 你的做法',
            p2: '2 · 会发生什么',
            tryAgain: '换一个试试',
            cont: '继续',
            listen: '朗读'
        }
    };

    function lang() {
        return (window.currentLang && STR[window.currentLang]) ? window.currentLang : 'en';
    }
    function L() { return STR[lang()] || STR.en; }
    function isGirlProfile() {
        try { return !!(window.msiProfile && msiProfile() && msiProfile().child === 'girl'); }
        catch (e) { return false; }
    }
    function esc(s) {
        return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    // -------------------------------------------------------------------------
    // Composable Vector Illustration Primitives (220x156 per panel)
    // Uses active CSS theme variables (--nu-ink, --nu-surface, --nu-soft, --nu-hint, --nu-green)
    // plus natural skin/hair tones and gentle semantic tones.
    // -------------------------------------------------------------------------
    var SKIN = '#F2C59F';
    var SKIN_OTHER = '#E7B48A';
    var INK = 'var(--nu-ink, #1f3340)';
    var LINE = 'var(--nu-line2, #bcd0dc)';
    var SOFT = 'var(--nu-soft, #e3eef5)';
    var BG = 'var(--nu-bg, #f3f8fb)';
    var SURFACE = 'var(--nu-surface, #ffffff)';
    var MAIN = 'var(--nu-green, #2f6f8f)';
    var MAIN_DARK = 'var(--nu-green-dark, #1f566f)';
    var HINT = 'var(--nu-hint, #b8521f)';
    var SAFE_GREEN = '#2E7D32';
    var SAFE_BG = '#E8F5E9';
    var WARN_BG = '#FFF4E4';

    function drawChild(cx, cy, opts) {
        opts = opts || {};
        var girl = opts.girl !== undefined ? opts.girl : isGirlProfile();
        var sc = opts.scale || 1;
        var face = opts.face || 'calm'; // calm | happy | firm | worried | sad | tense
        var pose = opts.pose || 'stand'; // stand | stop | wave | reach | cover | breathe | handsDown | hug | hit | hide | crouch
        var shirt = opts.shirt || MAIN;
        var hair = girl ? '#4A3123' : '#32241B';
        var flip = opts.flip ? -1 : 1;

        var g = [];
        g.push('<g transform="translate(' + cx + ',' + cy + ') scale(' + (sc * flip) + ',' + sc + ')">');

        // Back hair for girl
        if (girl) {
            g.push('<circle cx="-13" cy="-24" r="6" fill="' + hair + '" stroke="' + INK + '" stroke-width="2"/>');
            g.push('<circle cx="13" cy="-24" r="6" fill="' + hair + '" stroke="' + INK + '" stroke-width="2"/>');
            g.push('<path d="M-13,-24 Q-15,-10 -11,-4 L11,-4 Q15,-10 13,-24 Z" fill="' + hair + '"/>');
        }

        // Legs
        if (pose === 'crouch' || pose === 'hide') {
            g.push('<path d="M-8,20 L-12,32 L-4,34 M8,20 L12,32 L4,34" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>');
        } else {
            g.push('<path d="M-6,20 L-7,38 M6,20 L7,38" fill="none" stroke="' + INK + '" stroke-width="4.2" stroke-linecap="round"/>');
        }

        // Torso (tunic for girl, tee for boy — always neutral & fully clothed)
        if (girl) {
            g.push('<path d="M-12,-4 Q0,-7 12,-4 L15,22 L-15,22 Z" fill="' + shirt + '" stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="round"/>');
        } else {
            g.push('<rect x="-12" y="-5" width="24" height="26" rx="7" fill="' + shirt + '" stroke="' + INK + '" stroke-width="2.2"/>');
        }

        // Arms based on pose
        if (pose === 'stop') {
            g.push('<path d="M-12,0 L-18,14" fill="none" stroke="' + INK + '" stroke-width="3.4" stroke-linecap="round"/>');
            g.push('<path d="M11,-1 L24,-10" fill="none" stroke="' + INK + '" stroke-width="3.6" stroke-linecap="round"/>');
            g.push('<rect x="21" y="-17" width="9" height="11" rx="4" fill="' + SKIN + '" stroke="' + INK + '" stroke-width="2"/>');
        } else if (pose === 'wave') {
            g.push('<path d="M-12,0 L-17,15" fill="none" stroke="' + INK + '" stroke-width="3.4" stroke-linecap="round"/>');
            g.push('<path d="M11,-1 L22,-14" fill="none" stroke="' + INK + '" stroke-width="3.4" stroke-linecap="round"/>');
            g.push('<circle cx="23" cy="-16" r="4" fill="' + SKIN + '" stroke="' + INK + '" stroke-width="1.8"/>');
        } else if (pose === 'reach') {
            g.push('<path d="M-11,1 L-16,14" fill="none" stroke="' + INK + '" stroke-width="3.4" stroke-linecap="round"/>');
            g.push('<path d="M12,0 L26,2" fill="none" stroke="' + INK + '" stroke-width="3.6" stroke-linecap="round"/>');
            g.push('<circle cx="27" cy="2" r="3.6" fill="' + SKIN + '" stroke="' + INK + '" stroke-width="1.8"/>');
        } else if (pose === 'hit') {
            g.push('<path d="M-11,2 L-18,12" fill="none" stroke="' + INK + '" stroke-width="3.4" stroke-linecap="round"/>');
            g.push('<path d="M11,0 L25,-4" fill="none" stroke="' + INK + '" stroke-width="3.8" stroke-linecap="round"/>');
            g.push('<circle cx="27" cy="-4" r="5" fill="' + SKIN + '" stroke="' + INK + '" stroke-width="2"/>');
        } else if (pose === 'breathe') {
            g.push('<path d="M-12,0 Q-16,10 -6,12" fill="none" stroke="' + INK + '" stroke-width="3.4" stroke-linecap="round"/>');
            g.push('<path d="M12,0 Q16,10 6,12" fill="none" stroke="' + INK + '" stroke-width="3.4" stroke-linecap="round"/>');
        } else if (pose === 'cover') {
            g.push('<path d="M-11,2 L-5,-12 M11,2 L5,-12" fill="none" stroke="' + INK + '" stroke-width="3.4" stroke-linecap="round"/>');
        } else {
            g.push('<path d="M-12,0 L-16,15 M12,0 L16,15" fill="none" stroke="' + INK + '" stroke-width="3.4" stroke-linecap="round"/>');
        }

        // Head
        g.push('<circle cx="0" cy="-21" r="14" fill="' + SKIN + '" stroke="' + INK + '" stroke-width="2.2"/>');
        // Hair cap
        g.push('<path d="M-14,-23 C-14,-35 14,-35 14,-23 C9,-27 -9,-27 -14,-23 Z" fill="' + hair + '" stroke="' + INK + '" stroke-width="1.8"/>');

        // Eyes
        if (face === 'happy' || face === 'relieved') {
            g.push('<path d="M-7,-22 Q-5,-25 -3,-22 M3,-22 Q5,-25 7,-22" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"/>');
        } else {
            g.push('<circle cx="-5" cy="-21" r="1.8" fill="' + INK + '"/><circle cx="5" cy="-21" r="1.8" fill="' + INK + '"/>');
        }

        // Brows & mouth
        if (face === 'happy' || face === 'relieved') {
            g.push('<path d="M-6,-15 Q0,-10 6,-15" fill="none" stroke="' + INK + '" stroke-width="2.2" stroke-linecap="round"/>');
        } else if (face === 'firm') {
            g.push('<path d="M-8,-25 L-3,-24 M8,-25 L3,-24" stroke="' + INK + '" stroke-width="1.8" stroke-linecap="round"/>');
            g.push('<path d="M-4,-14 L4,-14" stroke="' + INK + '" stroke-width="2.2" stroke-linecap="round"/>');
        } else if (face === 'worried' || face === 'sad') {
            g.push('<path d="M-8,-24 L-3,-26 M8,-24 L3,-26" stroke="' + INK + '" stroke-width="1.6" stroke-linecap="round"/>');
            g.push('<path d="M-5,-13 Q0,-17 5,-13" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"/>');
        } else if (face === 'tense') {
            g.push('<path d="M-8,-25 L-3,-23 M8,-25 L3,-23" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"/>');
            g.push('<ellipse cx="0" cy="-14" rx="3.8" ry="3.2" fill="' + INK + '"/>');
        } else {
            g.push('<path d="M-4,-14 Q0,-12 4,-14" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"/>');
        }
        g.push('</g>');
        return g.join('');
    }

    function drawOther(cx, cy, kind, opts) {
        opts = opts || {};
        var sc = opts.scale || 1;
        var face = opts.face || 'calm';
        var flip = opts.flip ? -1 : 1;
        var coat = kind === 'adult' || kind === 'parent' ? '#5E7C8B'
            : kind === 'teacher' ? '#6D7F6B'
            : kind === 'stranger' ? '#7D8B95'
            : '#80A8BF';
        var headR = (kind === 'peer') ? 13 : 14;
        var torsoH = (kind === 'peer') ? 25 : 31;
        var g = [];
        g.push('<g transform="translate(' + cx + ',' + cy + ') scale(' + (sc * flip) + ',' + sc + ')">');
        g.push('<path d="M-6,22 L-7,40 M6,22 L7,40" fill="none" stroke="' + INK + '" stroke-width="4.2" stroke-linecap="round"/>');
        g.push('<rect x="-13" y="-6" width="26" height="' + torsoH + '" rx="8" fill="' + coat + '" stroke="' + INK + '" stroke-width="2.2"/>');
        if (opts.reach) {
            g.push('<path d="M-12,0 L-26,0" fill="none" stroke="' + INK + '" stroke-width="3.6" stroke-linecap="round"/>');
            g.push('<circle cx="-27" cy="0" r="3.5" fill="' + SKIN_OTHER + '" stroke="' + INK + '" stroke-width="1.8"/>');
        } else {
            g.push('<path d="M-12,1 L-16,15 M12,1 L16,15" fill="none" stroke="' + INK + '" stroke-width="3.4" stroke-linecap="round"/>');
        }
        g.push('<circle cx="0" cy="-22" r="' + headR + '" fill="' + SKIN_OTHER + '" stroke="' + INK + '" stroke-width="2.2"/>');
        g.push('<path d="M-' + headR + ',-24 C-' + headR + ',-36 ' + headR + ',-36 ' + headR + ',-24 Z" fill="#46382E"/>');
        g.push('<circle cx="-4.5" cy="-22" r="1.7" fill="' + INK + '"/><circle cx="4.5" cy="-22" r="1.7" fill="' + INK + '"/>');
        if (face === 'happy') g.push('<path d="M-5,-16 Q0,-11 5,-16" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"/>');
        else if (face === 'sad' || face === 'worried') g.push('<path d="M-5,-14 Q0,-18 5,-14" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"/>');
        else g.push('<path d="M-4,-15 L4,-15" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"/>');
        if (kind === 'stranger') {
            g.push('<path d="M-9,-30 L9,-30" stroke="' + INK + '" stroke-width="2.2" stroke-linecap="round"/>');
        }
        g.push('</g>');
        return g.join('');
    }

    function bubble(x, y, w, h, motif) {
        var s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="9" fill="' + SURFACE + '" stroke="' + INK + '" stroke-width="2"/>';
        if (motif === 'stop') {
            s += '<polygon points="' + (x + w/2 - 6) + ',' + (y + 4) + ' ' + (x + w/2 + 6) + ',' + (y + 4) + ' ' + (x + w/2 + 11) + ',' + (y + 9) + ' ' + (x + w/2 + 11) + ',' + (y + h - 9) + ' ' + (x + w/2 + 6) + ',' + (y + h - 4) + ' ' + (x + w/2 - 6) + ',' + (y + h - 4) + ' ' + (x + w/2 - 11) + ',' + (y + h - 9) + ' ' + (x + w/2 - 11) + ',' + (y + 9) + '" fill="' + HINT + '"/>';
            s += '<text x="' + (x + w/2) + '" y="' + (y + h/2 + 3.5) + '" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">NO</text>';
        } else if (motif === 'ask') {
            s += '<text x="' + (x + w/2) + '" y="' + (y + h/2 + 5) + '" text-anchor="middle" font-size="14" font-weight="800" fill="' + MAIN_DARK + '">?</text>';
        } else if (motif === 'calm') {
            s += '<path d="M' + (x + 7) + ',' + (y + h/2 - 2) + ' h' + (w - 14) + ' M' + (x + 7) + ',' + (y + h/2 + 4) + ' h' + (w - 20) + '" stroke="' + MAIN + '" stroke-width="2.4" stroke-linecap="round"/>';
        } else if (motif === 'ok') {
            s += '<path d="M' + (x + w/2 - 6) + ',' + (y + h/2) + ' l4,5 8,-9" fill="none" stroke="' + SAFE_GREEN + '" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>';
        } else if (motif === 'shout') {
            s += '<path d="M' + (x + 8) + ',' + (y + 7) + ' l12,5 -12,5 M' + (x + 22) + ',' + (y + 12) + ' h6" stroke="' + HINT + '" stroke-width="2.4" stroke-linecap="round" fill="none"/>';
        } else if (motif === 'addr') {
            s += '<polygon points="' + (x + w/2) + ',' + (y + 5) + ' ' + (x + w/2 - 9) + ',' + (y + 13) + ' ' + (x + w/2 + 9) + ',' + (y + 13) + '" fill="' + HINT + '"/><rect x="' + (x + w/2 - 6) + '" y="' + (y + 13) + '" width="12" height="8" fill="' + BG + '" stroke="' + INK + '" stroke-width="1.4"/>';
        } else if (motif === 'silent') {
            s += '<path d="M' + (x + 9) + ',' + (y + h/2) + ' h' + (w - 18) + '" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/><path d="M' + (x + 12) + ',' + (y + h/2 - 3) + ' v6 M' + (x + w - 12) + ',' + (y + h/2 - 3) + ' v6" stroke="' + INK + '" stroke-width="1.8"/>';
        }
        return s;
    }

    function propBadge(kind, x, y) {
        if (kind === 'safeCheck') {
            return '<circle cx="' + x + '" cy="' + y + '" r="14" fill="' + SAFE_BG + '" stroke="' + SAFE_GREEN + '" stroke-width="2.4"/>' +
                '<path d="M' + (x - 6) + ',' + y + ' l4,5 9,-10" fill="none" stroke="' + SAFE_GREEN + '" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>';
        }
        if (kind === 'caution') {
            return '<circle cx="' + x + '" cy="' + y + '" r="14" fill="' + WARN_BG + '" stroke="' + HINT + '" stroke-width="2.4"/>' +
                '<path d="M' + x + ',' + (y - 6) + ' v7" stroke="' + HINT + '" stroke-width="2.8" stroke-linecap="round"/>' +
                '<circle cx="' + x + '" cy="' + (y + 5) + '" r="1.8" fill="' + HINT + '"/>';
        }
        if (kind === 'shield') {
            return '<path d="M' + x + ',' + (y - 13) + ' l12,5 v9 c0,7 -5,12 -12,14 c-7,-2 -12,-7 -12,-14 v-9 z" fill="' + SAFE_BG + '" stroke="' + SAFE_GREEN + '" stroke-width="2.2"/>' +
                '<path d="M' + (x - 4) + ',' + (y + 1) + ' l3,4 6,-7" fill="none" stroke="' + SAFE_GREEN + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
        }
        if (kind === 'lock') {
            return '<rect x="' + (x - 10) + '" y="' + (y - 2) + '" width="20" height="15" rx="3" fill="' + SURFACE + '" stroke="' + INK + '" stroke-width="2"/>' +
                '<path d="M' + (x - 6) + ',' + (y - 2) + ' v-5 a6,6 0 0 1 12,0 v5" fill="none" stroke="' + INK + '" stroke-width="2.2"/>';
        }
        if (kind === 'breathe') {
            return '<path d="M' + (x - 12) + ',' + (y - 5) + ' q8,-5 16,0 t14,0 M' + (x - 10) + ',' + (y + 3) + ' q8,-4 15,0 t12,0" fill="none" stroke="' + MAIN + '" stroke-width="2.6" stroke-linecap="round"/>';
        }
        if (kind === 'clock') {
            return '<circle cx="' + x + '" cy="' + y + '" r="13" fill="' + SURFACE + '" stroke="' + INK + '" stroke-width="2"/>' +
                '<path d="M' + x + ',' + (y - 8) + ' v8 l5,3" fill="none" stroke="' + MAIN_DARK + '" stroke-width="2.2" stroke-linecap="round"/>';
        }
        if (kind === 'senses') {
            return '<circle cx="' + x + '" cy="' + y + '" r="15" fill="' + SURFACE + '" stroke="' + MAIN + '" stroke-width="2.2"/>' +
                '<circle cx="' + x + '" cy="' + y + '" r="6" fill="' + SOFT + '" stroke="' + INK + '" stroke-width="1.8"/>' +
                '<circle cx="' + x + '" cy="' + y + '" r="2.2" fill="' + INK + '"/>';
        }
        return '';
    }

    function propRoom(kind) {
        if (kind === 'doorClosed') {
            return '<rect x="148" y="24" width="46" height="96" rx="4" fill="#D4A67A" stroke="' + INK + '" stroke-width="2.2"/>' +
                '<rect x="155" y="34" width="32" height="24" rx="2" fill="#E6BE97" stroke="' + INK + '" stroke-width="1.4"/>' +
                '<circle cx="185" cy="76" r="3" fill="#F9A825" stroke="' + INK + '" stroke-width="1.4"/>' +
                '<rect x="180" y="84" width="8" height="7" rx="1.5" fill="' + SAFE_GREEN + '"/>';
        }
        if (kind === 'doorOpen') {
            return '<rect x="144" y="24" width="52" height="96" rx="3" fill="' + WARN_BG + '" stroke="' + INK + '" stroke-width="2.2"/>' +
                '<polygon points="144,24 166,32 166,112 144,120" fill="#D4A67A" stroke="' + INK + '" stroke-width="2"/>' +
                '<circle cx="180" cy="64" r="6" fill="' + SKIN_OTHER + '" stroke="' + INK + '" stroke-width="1.6"/>' +
                '<circle cx="178" cy="64" r="1.4" fill="' + INK + '"/>';
        }
        if (kind === 'bathroom') {
            return '<rect x="136" y="22" width="60" height="98" rx="5" fill="' + SURFACE + '" stroke="' + INK + '" stroke-width="2"/>' +
                '<path d="M166,28 v10 M154,38 h24" stroke="' + MAIN_DARK + '" stroke-width="2.4" stroke-linecap="round"/>' +
                '<path d="M156,46 v12 M166,44 v16 M176,46 v12" stroke="#42A5F5" stroke-width="2" stroke-linecap="round"/>';
        }
        if (kind === 'livingRoom') {
            return '<rect x="134" y="72" width="66" height="26" rx="6" fill="#C98A5B" stroke="' + INK + '" stroke-width="2"/>' +
                '<rect x="142" y="58" width="50" height="16" rx="4" fill="#DFA77B" stroke="' + INK + '" stroke-width="1.8"/>';
        }
        if (kind === 'shopAisle') {
            return '<rect x="138" y="28" width="60" height="84" rx="4" fill="' + SURFACE + '" stroke="' + INK + '" stroke-width="2"/>' +
                '<path d="M138,52 h60 M138,76 h60" stroke="' + INK + '" stroke-width="1.8"/>' +
                '<rect x="146" y="36" width="12" height="12" rx="2" fill="' + MAIN + '"/><rect x="166" y="36" width="12" height="12" rx="2" fill="' + HINT + '"/>' +
                '<rect x="150" y="60" width="14" height="12" rx="2" fill="#80A8BF"/>';
        }
        if (kind === 'classroom') {
            return '<rect x="136" y="24" width="64" height="36" rx="4" fill="#5D725B" stroke="' + INK + '" stroke-width="2"/>' +
                '<rect x="144" y="82" width="22" height="18" rx="2" fill="#D4A67A" stroke="' + INK + '" stroke-width="1.6"/>' +
                '<rect x="172" y="82" width="22" height="18" rx="2" fill="#D4A67A" stroke="' + INK + '" stroke-width="1.6"/>';
        }
        if (kind === 'tidyDesk') {
            return '<rect x="134" y="34" width="64" height="40" rx="5" fill="' + SURFACE + '" stroke="' + INK + '" stroke-width="2"/>' +
                '<circle cx="166" cy="49" r="6" fill="' + SKIN + '" stroke="' + INK + '" stroke-width="1.5"/>' +
                '<rect x="155" y="57" width="22" height="13" rx="4" fill="' + MAIN + '"/>' +
                '<rect x="128" y="76" width="76" height="8" rx="3" fill="#D4A67A" stroke="' + INK + '" stroke-width="1.8"/>';
        }
        if (kind === 'messyBed') {
            return '<rect x="134" y="34" width="64" height="40" rx="5" fill="' + WARN_BG + '" stroke="' + INK + '" stroke-width="2"/>' +
                '<path d="M142,64 l16,-10 18,8 14,-8" fill="none" stroke="' + HINT + '" stroke-width="2.4" stroke-linecap="round"/>' +
                '<rect x="144" y="42" width="14" height="10" rx="2" fill="#90A4AE" transform="rotate(-12 151 47)"/>';
        }
        if (kind === 'dinnerTable') {
            return '<rect x="130" y="76" width="72" height="10" rx="3" fill="#D4A67A" stroke="' + INK + '" stroke-width="2"/>' +
                '<ellipse cx="152" cy="72" rx="10" ry="4" fill="' + SURFACE + '" stroke="' + INK + '" stroke-width="1.6"/>' +
                '<ellipse cx="182" cy="72" rx="10" ry="4" fill="' + SURFACE + '" stroke="' + INK + '" stroke-width="1.6"/>';
        }
        if (kind === 'quietCorner') {
            return '<path d="M132,118 V56 Q166,24 200,56 V118 Z" fill="' + SOFT + '" stroke="' + MAIN + '" stroke-width="2"/>' +
                '<rect x="148" y="96" width="36" height="18" rx="6" fill="' + SURFACE + '" stroke="' + LINE + '" stroke-width="1.8"/>';
        }
        return '';
    }

    function propItem(kind, x, y) {
        if (kind === 'candy') {
            return '<g transform="translate(' + x + ',' + y + ')"><rect x="-12" y="-7" width="24" height="14" rx="7" fill="#E57373" stroke="' + INK + '" stroke-width="1.8"/>' +
                '<polygon points="-12,0 -19,-6 -19,6" fill="#FFB74D" stroke="' + INK + '" stroke-width="1.6"/>' +
                '<polygon points="12,0 19,-6 19,6" fill="#FFB74D" stroke="' + INK + '" stroke-width="1.6"/></g>';
        }
        if (kind === 'toyCar') {
            return '<g transform="translate(' + x + ',' + y + ')"><rect x="-16" y="-4" width="32" height="12" rx="4" fill="' + MAIN + '" stroke="' + INK + '" stroke-width="1.8"/>' +
                '<path d="M-10,-4 l5,-8 h12 l5,8 z" fill="' + SOFT + '" stroke="' + INK + '" stroke-width="1.8"/>' +
                '<circle cx="-9" cy="9" r="4" fill="' + INK + '"/><circle cx="9" cy="9" r="4" fill="' + INK + '"/></g>';
        }
        if (kind === 'snack') {
            return '<g transform="translate(' + x + ',' + y + ')"><rect x="-12" y="-13" width="24" height="26" rx="4" fill="#F9A825" stroke="' + INK + '" stroke-width="1.8"/>' +
                '<circle cx="0" cy="0" r="6" fill="#fff"/></g>';
        }
        if (kind === 'phone') {
            return '<g transform="translate(' + x + ',' + y + ')"><rect x="-12" y="-18" width="24" height="36" rx="4" fill="' + SURFACE + '" stroke="' + INK + '" stroke-width="2"/>' +
                '<rect x="-8" y="-12" width="16" height="20" fill="' + SOFT + '" stroke="' + INK + '" stroke-width="1.2"/>' +
                '<circle cx="0" cy="13" r="2" fill="' + INK + '"/></g>';
        }
        if (kind === 'pencil') {
            return '<g transform="translate(' + x + ',' + y + ') rotate(-22)"><rect x="-16" y="-4" width="26" height="8" rx="1.5" fill="#F9A825" stroke="' + INK + '" stroke-width="1.8"/>' +
                '<polygon points="10,-4 18,0 10,4" fill="#F2C59F" stroke="' + INK + '" stroke-width="1.6"/></g>';
        }
        if (kind === 'shirtClean') {
            return '<g transform="translate(' + x + ',' + y + ')"><path d="M-14,-14 l6,-4 h16 l6,4 8,8 -6,5 -4,-4 v22 H-14 V-1 l-4,4 -6,-5 z" fill="' + SURFACE + '" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"/></g>';
        }
        if (kind === 'shirtDirty') {
            return '<g transform="translate(' + x + ',' + y + ')"><path d="M-14,-14 l6,-4 h16 l6,4 8,8 -6,5 -4,-4 v22 H-14 V-1 l-4,4 -6,-5 z" fill="#D7C3AE" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"/>' +
                '<circle cx="-3" cy="2" r="4" fill="#8D6E63"/><circle cx="6" cy="9" r="3" fill="#8D6E63"/></g>';
        }
        if (kind === 'padInside') {
            return '<g transform="translate(' + x + ',' + y + ')"><path d="M-18,-12 h36 v9 l-11,20 h-14 l-11,-20 z" fill="#FCE4EC" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"/>' +
                '<rect x="-5" y="-9" width="10" height="23" rx="5" fill="#fff" stroke="#AD1457" stroke-width="1.8"/></g>';
        }
        if (kind === 'padOutside') {
            return '<g transform="translate(' + x + ',' + y + ')"><path d="M-14,-16 h28 v34 h-10 l-4,-15 -4,15 h-10 z" fill="#90A4AE" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"/>' +
                '<rect x="-6" y="-8" width="12" height="19" rx="5" fill="#fff" stroke="' + HINT + '" stroke-width="2" transform="rotate(14)"/></g>';
        }
        if (kind === 'waterCold') {
            return '<g transform="translate(' + x + ',' + y + ')"><rect x="-18" y="-16" width="22" height="8" rx="2" fill="#B0BEC5" stroke="' + INK + '" stroke-width="1.8"/>' +
                '<path d="M0,-8 v5" stroke="' + INK + '" stroke-width="3"/><path d="M0,1 c-5,7 -6,11 -6,14 a6,6 0 0 0 12,0 c0,-3 -1,-7 -6,-14 z" fill="#42A5F5" stroke="#1E88E5" stroke-width="1.6"/></g>';
        }
        if (kind === 'soapHands') {
            return '<g transform="translate(' + x + ',' + y + ')"><circle cx="-7" cy="6" r="9" fill="' + SKIN + '" stroke="' + INK + '" stroke-width="1.8"/>' +
                '<circle cx="7" cy="6" r="9" fill="' + SKIN + '" stroke="' + INK + '" stroke-width="1.8"/>' +
                '<circle cx="-8" cy="-8" r="5" fill="#E3F2FD" stroke="#42A5F5" stroke-width="1.5"/>' +
                '<circle cx="4" cy="-11" r="6" fill="#E3F2FD" stroke="#42A5F5" stroke-width="1.5"/></g>';
        }
        if (kind === 'backpack') {
            return '<g transform="translate(' + x + ',' + y + ')"><rect x="-13" y="-14" width="26" height="30" rx="7" fill="' + MAIN + '" stroke="' + INK + '" stroke-width="2"/>' +
                '<rect x="-9" y="-2" width="18" height="12" rx="4" fill="' + SOFT + '" stroke="' + INK + '" stroke-width="1.6"/></g>';
        }
        return '';
    }

    // -------------------------------------------------------------------------
    // Storyboard Presets: Panel 1 (Action) + Panel 2 (Outcome)
    // -------------------------------------------------------------------------
    function renderPanelSvg(role, sceneSpec, girl) {
        var isAction = role === 'action';
        var code = isAction ? sceneSpec.a : sceneSpec.o;
        var tone = isAction ? 'neutral' : sceneSpec.t; // 'ok' | 'hint'
        var panelBg = tone === 'ok' ? '#F3FAF4' : tone === 'hint' ? '#FFF8F1' : BG;
        var out = [];
        out.push('<svg class="cq-svg" viewBox="0 0 220 156" width="220" height="156" aria-hidden="true" focusable="false">');
        out.push('<rect x="1" y="1" width="218" height="154" rx="14" fill="' + panelBg + '"/>');
        // Soft ground horizon
        out.push('<rect x="10" y="114" width="200" height="28" rx="10" fill="' + SURFACE + '" opacity="0.72"/>');

        switch (code) {
            // --- SAY NO / STEP AWAY / BOUNDARIES ---
            case 'actStopWalk':
                out.push(drawChild(66, 84, { girl: girl, pose: 'stop', face: 'firm' }));
                out.push(bubble(24, 18, 42, 26, 'stop'));
                out.push(drawOther(162, 84, 'stranger', { reach: true }));
                out.push('<path d="M108,128 L80,128 M87,122 L80,128 L87,134" fill="none" stroke="' + MAIN_DARK + '" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>');
                break;
            case 'outSafeDist':
                out.push(drawChild(58, 84, { girl: girl, pose: 'stand', face: 'happy' }));
                out.push(propBadge('safeCheck', 110, 42));
                out.push(drawOther(176, 86, 'stranger', { scale: 0.88 }));
                out.push('<path d="M96,94 h46" stroke="' + SAFE_GREEN + '" stroke-width="2.4" stroke-dasharray="5 4"/>');
                break;

            case 'actStopHand':
                out.push(drawChild(74, 84, { girl: girl, pose: 'stop', face: 'firm' }));
                out.push(bubble(32, 18, 42, 26, 'stop'));
                out.push(drawOther(152, 84, 'peer', { reach: true }));
                break;
            case 'outSpaceGiven':
                out.push(drawChild(62, 84, { girl: girl, pose: 'stand', face: 'relieved' }));
                out.push(drawOther(168, 84, 'peer', { face: 'calm' }));
                out.push(propBadge('safeCheck', 115, 42));
                out.push('<path d="M132,126 L154,126 M147,120 L154,126 L147,132" fill="none" stroke="' + MAIN + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>');
                break;

            case 'actTellAdult':
                out.push(drawChild(72, 86, { girl: girl, pose: 'wave', face: 'firm' }));
                out.push(bubble(84, 22, 42, 24, 'calm'));
                out.push(drawOther(156, 82, 'adult', { face: 'calm' }));
                break;
            case 'outAdultHelp':
                out.push(drawChild(78, 86, { girl: girl, pose: 'stand', face: 'relieved' }));
                out.push(drawOther(134, 82, 'adult', { face: 'happy' }));
                out.push(propBadge('shield', 182, 42));
                break;

            case 'actTellOpen':
                out.push(drawChild(68, 86, { girl: girl, pose: 'wave', face: 'calm' }));
                out.push(bubble(86, 20, 42, 24, 'calm'));
                out.push(drawOther(156, 82, 'parent', { face: 'happy' }));
                break;

            case 'actHugStranger':
                out.push(drawChild(92, 86, { girl: girl, pose: 'reach', face: 'calm' }));
                out.push(drawOther(134, 84, 'stranger', { reach: true }));
                break;
            case 'outUnsafeClose':
                out.push(drawChild(96, 86, { girl: girl, pose: 'crouch', face: 'worried' }));
                out.push(drawOther(130, 84, 'stranger', { face: 'calm' }));
                out.push(propBadge('caution', 176, 40));
                break;

            case 'actFreezeSilent':
                out.push(drawChild(76, 86, { girl: girl, pose: 'stand', face: 'worried' }));
                out.push(bubble(34, 22, 38, 22, 'silent'));
                out.push(drawOther(148, 84, 'stranger', { reach: true }));
                break;
            case 'outContinues':
                out.push(drawChild(84, 86, { girl: girl, pose: 'crouch', face: 'sad' }));
                out.push(drawOther(134, 84, 'peer', { reach: true, face: 'calm' }));
                out.push(propBadge('caution', 178, 42));
                break;

            case 'actHitBack':
                out.push(drawChild(76, 86, { girl: girl, pose: 'hit', face: 'tense' }));
                out.push(drawOther(142, 86, 'peer', { face: 'worried' }));
                break;
            case 'outHurtFight':
                out.push(drawChild(66, 88, { girl: girl, pose: 'crouch', face: 'sad' }));
                out.push(drawOther(150, 88, 'peer', { face: 'sad' }));
                out.push(propBadge('caution', 110, 40));
                break;

            // --- DOORS / PRIVACY / PHOTOS ---
            case 'actCloseDoorTell':
                out.push(drawChild(82, 86, { girl: girl, pose: 'reach', face: 'firm' }));
                out.push(propRoom('doorClosed'));
                break;
            case 'outPrivateSafe':
                out.push(drawChild(74, 86, { girl: girl, pose: 'stand', face: 'happy' }));
                out.push(propRoom('doorClosed'));
                out.push(propBadge('safeCheck', 44, 40));
                break;

            case 'actOpenDoor':
                out.push(drawChild(72, 86, { girl: girl, pose: 'stand', face: 'calm' }));
                out.push(propRoom('doorOpen'));
                break;
            case 'outSeenInside':
                out.push(drawChild(66, 86, { girl: girl, pose: 'cover', face: 'worried' }));
                out.push(propRoom('doorOpen'));
                out.push(propBadge('caution', 40, 40));
                break;

            case 'actKeepSecret':
                out.push(drawChild(92, 86, { girl: girl, pose: 'hide', face: 'worried' }));
                out.push(propBadge('lock', 152, 62));
                break;
            case 'outHeavyWorry':
                out.push(drawChild(104, 88, { girl: girl, pose: 'crouch', face: 'sad' }));
                out.push(propBadge('caution', 164, 44));
                out.push('<path d="M74,34 Q90,20 112,26 Q128,18 140,34 Z" fill="' + LINE + '"/>');
                break;

            case 'actShowerPrivate':
                out.push(drawChild(74, 86, { girl: girl, pose: 'stand', face: 'happy' }));
                out.push(propRoom('bathroom'));
                out.push(propBadge('lock', 42, 42));
                break;
            case 'actShowerPublic':
                out.push(drawChild(62, 86, { girl: girl, pose: 'cover', face: 'worried' }));
                out.push(drawOther(134, 86, 'peer', { scale: 0.9 }));
                out.push(drawOther(174, 86, 'peer', { scale: 0.9 }));
                break;
            case 'actLivingRoom':
                out.push(drawChild(66, 86, { girl: girl, pose: 'stand', face: 'worried' }));
                out.push(propRoom('livingRoom'));
                break;
            case 'actClassroom':
                out.push(drawChild(66, 86, { girl: girl, pose: 'stand', face: 'worried' }));
                out.push(propRoom('classroom'));
                break;
            case 'actDinnerShout':
                out.push(drawChild(64, 86, { girl: girl, pose: 'wave', face: 'tense' }));
                out.push(bubble(32, 20, 44, 24, 'shout'));
                out.push(propRoom('dinnerTable'));
                break;
            case 'actTidyDesk':
                out.push(drawChild(68, 86, { girl: girl, pose: 'stand', face: 'happy' }));
                out.push(propRoom('tidyDesk'));
                break;
            case 'actMessyRoom':
                out.push(drawChild(68, 86, { girl: girl, pose: 'stand', face: 'worried', shirt: '#9FB6C3' }));
                out.push(propRoom('messyBed'));
                break;
            case 'actNoPhoto':
                out.push(drawChild(66, 86, { girl: girl, pose: 'stop', face: 'firm' }));
                out.push(propItem('phone', 142, 74));
                out.push('<path d="M126,90 L158,58" stroke="' + HINT + '" stroke-width="3.6" stroke-linecap="round"/>');
                break;
            case 'actSendPhoto':
                out.push(drawChild(68, 86, { girl: girl, pose: 'reach', face: 'calm' }));
                out.push(propItem('phone', 148, 74));
                out.push('<path d="M168,66 L192,50 M184,48 L192,50 L190,58" fill="none" stroke="' + HINT + '" stroke-width="2.6" stroke-linecap="round"/>');
                break;
            case 'outPhotoShared':
                out.push(propItem('phone', 74, 74));
                out.push(drawOther(148, 86, 'stranger', { face: 'calm' }));
                out.push(propBadge('caution', 182, 40));
                break;
            case 'actShopAisle':
                out.push(drawChild(68, 86, { girl: girl, pose: 'stand', face: 'worried' }));
                out.push(propRoom('shopAisle'));
                break;

            // --- CALM CHOICES & METER STEP 2 ---
            case 'actBreatheTell':
                out.push(drawChild(64, 86, { girl: girl, pose: 'breathe', face: 'calm' }));
                out.push(propBadge('breathe', 106, 44));
                out.push(drawOther(162, 82, 'teacher', { face: 'calm' }));
                break;
            case 'actBreatheCalm':
                out.push(drawChild(92, 86, { girl: girl, pose: 'breathe', face: 'calm' }));
                out.push(propBadge('breathe', 146, 46));
                break;
            case 'outBodyCalm':
                out.push(drawChild(88, 86, { girl: girl, pose: 'stand', face: 'happy' }));
                out.push(propBadge('safeCheck', 148, 48));
                break;
            case 'actCalmWords':
                out.push(drawChild(68, 86, { girl: girl, pose: 'stand', face: 'calm' }));
                out.push(bubble(92, 26, 42, 24, 'calm'));
                out.push(drawOther(158, 86, 'peer', { face: 'calm' }));
                break;
            case 'outFairResult':
                out.push(drawChild(66, 86, { girl: girl, pose: 'stand', face: 'happy' }));
                out.push(drawOther(156, 86, 'peer', { face: 'happy' }));
                out.push(propBadge('safeCheck', 112, 40));
                break;
            case 'actWaitTurn':
                out.push(drawChild(66, 86, { girl: girl, pose: 'breathe', face: 'calm' }));
                out.push(propBadge('clock', 112, 42));
                out.push(propItem('toyCar', 164, 96));
                break;
            case 'outSharePlay':
                out.push(drawChild(64, 86, { girl: girl, pose: 'stand', face: 'happy' }));
                out.push(propItem('toyCar', 112, 102));
                out.push(drawOther(160, 86, 'peer', { face: 'happy' }));
                out.push(propBadge('safeCheck', 112, 40));
                break;
            case 'actQuietSpot':
                out.push(drawChild(72, 86, { girl: girl, pose: 'breathe', face: 'calm' }));
                out.push(propRoom('quietCorner'));
                break;
            case 'outQuietCalm':
                out.push(propRoom('quietCorner'));
                out.push(drawChild(166, 88, { girl: girl, pose: 'breathe', face: 'relieved', scale: 0.9 }));
                out.push(propBadge('safeCheck', 54, 46));
                break;
            case 'actSenses5':
                out.push(drawChild(76, 86, { girl: girl, pose: 'breathe', face: 'calm' }));
                out.push(propBadge('senses', 150, 62));
                break;

            case 'actGrabToy':
                out.push(drawChild(68, 86, { girl: girl, pose: 'reach', face: 'tense' }));
                out.push(propItem('toyCar', 114, 82));
                out.push(drawOther(162, 86, 'peer', { reach: true, face: 'worried' }));
                break;
            case 'actGrabSnack':
                out.push(drawChild(72, 86, { girl: girl, pose: 'reach', face: 'tense' }));
                out.push(propItem('snack', 142, 76));
                break;
            case 'actYellLoud':
                out.push(drawChild(82, 86, { girl: girl, pose: 'wave', face: 'tense' }));
                out.push(bubble(122, 26, 46, 26, 'shout'));
                break;
            case 'outLouderStress':
                out.push(drawChild(92, 86, { girl: girl, pose: 'cover', face: 'worried' }));
                out.push(propBadge('caution', 156, 44));
                out.push('<path d="M40,42 Q50,30 60,42 M122,36 Q134,24 146,36" fill="none" stroke="' + HINT + '" stroke-width="2.2" stroke-linecap="round"/>');
                break;
            case 'actRunOff':
                out.push(drawChild(152, 86, { girl: girl, pose: 'wave', face: 'worried', flip: true }));
                out.push('<path d="M52,96 h42 M62,106 h34" stroke="' + LINE + '" stroke-width="2.6" stroke-linecap="round"/>');
                break;
            case 'outLostAlone':
                out.push(drawChild(110, 88, { girl: girl, pose: 'crouch', face: 'sad' }));
                out.push(propBadge('caution', 172, 42));
                break;
            case 'actPushLine':
                out.push(drawChild(76, 86, { girl: girl, pose: 'reach', face: 'tense' }));
                out.push(drawOther(138, 88, 'peer', { face: 'worried' }));
                break;
            case 'actThrowWall':
                out.push(drawChild(72, 86, { girl: girl, pose: 'hit', face: 'tense' }));
                out.push('<rect x="150" y="26" width="44" height="90" rx="4" fill="' + SOFT + '" stroke="' + INK + '" stroke-width="2"/>');
                break;

            // --- BOUNDARIES & CONSENT ---
            case 'actTakeCandy':
                out.push(drawChild(76, 86, { girl: girl, pose: 'reach', face: 'calm' }));
                out.push(propItem('candy', 116, 78));
                out.push(drawOther(164, 84, 'stranger', { reach: true }));
                break;
            case 'actGoStranger':
                out.push(drawChild(88, 86, { girl: girl, pose: 'stand', face: 'worried' }));
                out.push(drawOther(136, 84, 'stranger', { face: 'calm' }));
                out.push('<path d="M156,126 L184,126 M176,120 L184,126 L176,132" fill="none" stroke="' + HINT + '" stroke-width="2.6" stroke-linecap="round"/>');
                break;
            case 'actTellAddress':
                out.push(drawChild(72, 86, { girl: girl, pose: 'stand', face: 'calm' }));
                out.push(bubble(92, 22, 40, 26, 'addr'));
                out.push(drawOther(160, 84, 'stranger', { face: 'calm' }));
                break;
            case 'actPullArm':
                out.push(drawChild(76, 86, { girl: girl, pose: 'reach', face: 'tense' }));
                out.push(drawOther(136, 86, 'peer', { reach: true, face: 'worried' }));
                break;
            case 'actNoKind':
                out.push(drawChild(72, 86, { girl: girl, pose: 'wave', face: 'calm' }));
                out.push(bubble(96, 22, 42, 24, 'ok'));
                out.push(drawOther(162, 86, 'peer', { face: 'calm' }));
                break;
            case 'actAcceptNo':
                out.push(drawChild(66, 86, { girl: girl, pose: 'wave', face: 'happy' }));
                out.push(propItem('toyCar', 164, 102));
                break;
            case 'actAskFirst':
                out.push(drawChild(70, 86, { girl: girl, pose: 'stand', face: 'calm' }));
                out.push(bubble(94, 22, 36, 24, 'ask'));
                out.push(drawOther(158, 86, 'peer', { face: 'calm' }));
                break;
            case 'actGrabHand':
                out.push(drawChild(82, 86, { girl: girl, pose: 'reach', face: 'tense' }));
                out.push(drawOther(130, 86, 'peer', { face: 'worried' }));
                break;
            case 'actSnatchPencil':
                out.push(drawChild(72, 86, { girl: girl, pose: 'reach', face: 'tense' }));
                out.push(propItem('pencil', 116, 74));
                out.push(drawOther(162, 86, 'peer', { face: 'sad' }));
                break;
            case 'actAskPencil':
                out.push(drawChild(68, 86, { girl: girl, pose: 'stand', face: 'calm' }));
                out.push(bubble(94, 22, 36, 24, 'ask'));
                out.push(propItem('pencil', 130, 82));
                out.push(drawOther(166, 86, 'peer', { face: 'happy' }));
                break;
            case 'actPullBag':
                out.push(drawChild(66, 86, { girl: girl, pose: 'reach', face: 'tense' }));
                out.push(propItem('backpack', 114, 84));
                out.push(drawOther(162, 86, 'peer', { reach: true, face: 'worried' }));
                break;
            case 'actFollowClose':
                out.push(drawChild(88, 86, { girl: girl, pose: 'stand', face: 'tense' }));
                out.push(drawOther(124, 86, 'peer', { face: 'worried' }));
                break;

            // --- PUBERTY & BODY CARE ---
            case 'actShowerClean':
                out.push(drawChild(70, 86, { girl: girl, pose: 'stand', face: 'happy' }));
                out.push(propRoom('bathroom'));
                out.push(propItem('shirtClean', 116, 94));
                break;
            case 'outCleanFresh':
                out.push(drawChild(78, 86, { girl: girl, pose: 'stand', face: 'happy' }));
                out.push(propItem('shirtClean', 132, 86));
                out.push(propBadge('safeCheck', 176, 44));
                break;
            case 'actStayDirty':
                out.push(drawChild(78, 86, { girl: girl, pose: 'stand', face: 'worried', shirt: '#C9B39E' }));
                out.push(propItem('shirtDirty', 148, 84));
                break;
            case 'outGermsDiscomfort':
                out.push(drawChild(82, 86, { girl: girl, pose: 'crouch', face: 'sad', shirt: '#C9B39E' }));
                out.push(propBadge('caution', 158, 46));
                break;
            case 'actWashFace':
                out.push(drawChild(78, 86, { girl: girl, pose: 'wash', face: 'calm' }));
                out.push(propItem('soapHands', 150, 78));
                break;
            case 'actPickPimple':
                out.push(drawChild(86, 86, { girl: girl, pose: 'cover', face: 'tense' }));
                out.push(propBadge('caution', 156, 54));
                break;
            case 'actColdWater':
                out.push(drawChild(72, 86, { girl: girl, pose: 'stand', face: 'calm' }));
                out.push(propItem('waterCold', 150, 74));
                break;
            case 'actCleanUndies':
                out.push(drawChild(72, 86, { girl: girl, pose: 'stand', face: 'happy' }));
                out.push(propItem('shirtClean', 150, 80));
                break;
            case 'actPadInside':
                out.push(drawChild(66, 86, { girl: true, pose: 'stand', face: 'calm' }));
                out.push(propItem('padInside', 150, 82));
                break;
            case 'actPadOutside':
                out.push(drawChild(66, 86, { girl: true, pose: 'stand', face: 'worried' }));
                out.push(propItem('padOutside', 150, 82));
                break;
            case 'actWashChange':
                out.push(drawChild(68, 86, { girl: true, pose: 'stand', face: 'happy' }));
                out.push(propItem('soapHands', 150, 78));
                break;

            default:
                out.push(drawChild(82, 86, { girl: girl, pose: 'stand', face: tone === 'ok' ? 'happy' : 'calm' }));
                out.push(propBadge(tone === 'ok' ? 'safeCheck' : 'caution', 156, 62));
                break;
        }
        out.push('</svg>');
        return out.join('');
    }

    // Mapping for every choice across 6 pick games + 3-4-meter Step 2
    var CHOICE_SPECS = {
        // 2-4-pick
        pickSayNoMove: { a: 'actStopWalk', o: 'outSafeDist', t: 'ok' },
        pickHug: { a: 'actHugStranger', o: 'outUnsafeClose', t: 'hint' },
        pickFreeze: { a: 'actFreezeSilent', o: 'outContinues', t: 'hint' },
        pickStop: { a: 'actStopHand', o: 'outSpaceGiven', t: 'ok' },
        pickKeep: { a: 'actHugStranger', o: 'outUnsafeClose', t: 'hint' },
        pickHit: { a: 'actHitBack', o: 'outHurtFight', t: 'hint' },
        pickTellAdult: { a: 'actTellAdult', o: 'outAdultHelp', t: 'ok' },
        pickPushBack: { a: 'actHitBack', o: 'outHurtFight', t: 'hint' },
        pickNothing: { a: 'actFreezeSilent', o: 'outContinues', t: 'hint' },
        pickCloseTell: { a: 'actCloseDoorTell', o: 'outPrivateSafe', t: 'ok' },
        pickKeepChanging: { a: 'actOpenDoor', o: 'outSeenInside', t: 'hint' },
        pickNoSecret: { a: 'actTellOpen', o: 'outAdultHelp', t: 'ok' },
        pickKeepSecret: { a: 'actKeepSecret', o: 'outHeavyWorry', t: 'hint' },
        pickStepAway: { a: 'actStopWalk', o: 'outSpaceGiven', t: 'ok' },

        // 3-3-pick
        calmBreathTell: { a: 'actBreatheTell', o: 'outAdultHelp', t: 'ok' },
        calmGrab: { a: 'actGrabToy', o: 'outHurtFight', t: 'hint' },
        calmHit: { a: 'actHitBack', o: 'outHurtFight', t: 'hint' },
        calmBreathAsk: { a: 'actTellOpen', o: 'outAdultHelp', t: 'ok' },
        calmYell: { a: 'actYellLoud', o: 'outLouderStress', t: 'hint' },
        calmRun: { a: 'actRunOff', o: 'outLostAlone', t: 'hint' },
        calmBreathOk: { a: 'actBreatheCalm', o: 'outBodyCalm', t: 'ok' },
        calmGrabSnack: { a: 'actGrabSnack', o: 'outContinues', t: 'hint' },
        calmBreathApologise: { a: 'actCalmWords', o: 'outFairResult', t: 'ok' },
        calmBreakBack: { a: 'actHitBack', o: 'outHurtFight', t: 'hint' },
        calmBreathLine: { a: 'actCalmWords', o: 'outFairResult', t: 'ok' },
        calmPushLine: { a: 'actPushLine', o: 'outHurtFight', t: 'hint' },
        calmBreathTurn: { a: 'actWaitTurn', o: 'outSharePlay', t: 'ok' },
        calmSnatch: { a: 'actGrabToy', o: 'outHurtFight', t: 'hint' },
        calmBreathSafe: { a: 'actBreatheTell', o: 'outAdultHelp', t: 'ok' },
        calmThrowToy: { a: 'actThrowWall', o: 'outHurtFight', t: 'hint' },
        calmBreathQuiet: { a: 'actQuietSpot', o: 'outQuietCalm', t: 'ok' },
        calmScreamShop: { a: 'actYellLoud', o: 'outLouderStress', t: 'hint' },
        calmBreathBreak: { a: 'actQuietSpot', o: 'outQuietCalm', t: 'ok' },
        calmHideAllDay: { a: 'actThrowWall', o: 'outHeavyWorry', t: 'hint' },

        // 5-2-pick
        bndNoThanks: { a: 'actStopWalk', o: 'outSafeDist', t: 'ok' },
        bndTake: { a: 'actTakeCandy', o: 'outUnsafeClose', t: 'hint' },
        bndGo: { a: 'actGoStranger', o: 'outLostAlone', t: 'hint' },
        bndStopTell: { a: 'actStopHand', o: 'outAdultHelp', t: 'ok' },
        bndFight: { a: 'actPullArm', o: 'outHurtFight', t: 'hint' },
        bndQuiet: { a: 'actFreezeSilent', o: 'outContinues', t: 'hint' },
        bndNoKind: { a: 'actNoKind', o: 'outSpaceGiven', t: 'ok' },
        bndHit: { a: 'actHitBack', o: 'outHurtFight', t: 'hint' },
        bndForce: { a: 'actFreezeSilent', o: 'outHeavyWorry', t: 'hint' },
        bndNoHand: { a: 'actStopHand', o: 'outSpaceGiven', t: 'ok' },
        bndHoldForce: { a: 'actGrabHand', o: 'outContinues', t: 'hint' },
        bndNoShareInfo: { a: 'actStopWalk', o: 'outAdultHelp', t: 'ok' },
        bndTellAddr: { a: 'actTellAddress', o: 'outUnsafeClose', t: 'hint' },
        bndAcceptNo: { a: 'actAcceptNo', o: 'outSharePlay', t: 'ok' },
        bndForcePlay: { a: 'actPullArm', o: 'outContinues', t: 'hint' },
        bndStopNow: { a: 'actStopHand', o: 'outSpaceGiven', t: 'ok' },
        bndTouchMore: { a: 'actGrabHand', o: 'outContinues', t: 'hint' },
        bndTooTight: { a: 'actCalmWords', o: 'outSpaceGiven', t: 'ok' },
        bndSayNothing: { a: 'actFreezeSilent', o: 'outContinues', t: 'hint' },
        bndAskBack: { a: 'actTellAdult', o: 'outFairResult', t: 'ok' },
        bndTakeBackHit: { a: 'actHitBack', o: 'outHurtFight', t: 'hint' },

        // 1-1-privacy
        privCloseDoor: { a: 'actCloseDoorTell', o: 'outPrivateSafe', t: 'ok' },
        privOpenDoor: { a: 'actOpenDoor', o: 'outSeenInside', t: 'hint' },
        privLiving: { a: 'actLivingRoom', o: 'outSeenInside', t: 'hint' },
        privShowerAlone: { a: 'actShowerPrivate', o: 'outPrivateSafe', t: 'ok' },
        privShowerPublic: { a: 'actShowerPublic', o: 'outSeenInside', t: 'hint' },
        privBedroom: { a: 'actCloseDoorTell', o: 'outPrivateSafe', t: 'ok' },
        privClassroom: { a: 'actClassroom', o: 'outSeenInside', t: 'hint' },
        privAskPrivate: { a: 'actTellOpen', o: 'outAdultHelp', t: 'ok' },
        privDinnerTable: { a: 'actDinnerShout', o: 'outSeenInside', t: 'hint' },
        privTidyDesk: { a: 'actTidyDesk', o: 'outPrivateSafe', t: 'ok' },
        privMessyRoom: { a: 'actMessyRoom', o: 'outSeenInside', t: 'hint' },
        privNoPhoto: { a: 'actNoPhoto', o: 'outAdultHelp', t: 'ok' },
        privSendOne: { a: 'actSendPhoto', o: 'outPhotoShared', t: 'hint' },
        privFittingRoom: { a: 'actCloseDoorTell', o: 'outPrivateSafe', t: 'ok' },
        privShopAisle: { a: 'actShopAisle', o: 'outSeenInside', t: 'hint' },
        privLockStall: { a: 'actShowerPrivate', o: 'outPrivateSafe', t: 'ok' },
        privWaitOutside: { a: 'actOpenDoor', o: 'outSeenInside', t: 'hint' },

        // 4-2-care
        careShowerSoap: { a: 'actShowerClean', o: 'outCleanFresh', t: 'ok' },
        careStaySweaty: { a: 'actStayDirty', o: 'outGermsDiscomfort', t: 'hint' },
        careWashFace: { a: 'actWashFace', o: 'outCleanFresh', t: 'ok' },
        careSqueezePimple: { a: 'actPickPimple', o: 'outGermsDiscomfort', t: 'hint' },
        careTalkCalm: { a: 'actBreatheTell', o: 'outAdultHelp', t: 'ok' },
        careShoutBreak: { a: 'actThrowWall', o: 'outHurtFight', t: 'hint' },
        careWetCalm: { a: 'actTellOpen', o: 'outCleanFresh', t: 'ok' },
        careWetHide: { a: 'actKeepSecret', o: 'outHeavyWorry', t: 'hint' },
        careWetIgnore: { a: 'actStayDirty', o: 'outGermsDiscomfort', t: 'hint' },
        careColdWater: { a: 'actColdWater', o: 'outCleanFresh', t: 'ok' },
        careHotWater: { a: 'actStayDirty', o: 'outGermsDiscomfort', t: 'hint' },
        careCleanUndies: { a: 'actCleanUndies', o: 'outCleanFresh', t: 'ok' },
        careSameUndies: { a: 'actStayDirty', o: 'outGermsDiscomfort', t: 'hint' },
        careUsePad: { a: 'actPadInside', o: 'outCleanFresh', t: 'ok' },
        careHidePad: { a: 'actKeepSecret', o: 'outHeavyWorry', t: 'hint' },
        careSkipPad: { a: 'actStayDirty', o: 'outGermsDiscomfort', t: 'hint' },
        carePadCenter: { a: 'actPadInside', o: 'outCleanFresh', t: 'ok' },
        carePadOutside: { a: 'actPadOutside', o: 'outGermsDiscomfort', t: 'hint' },
        carePadWash: { a: 'actWashChange', o: 'outCleanFresh', t: 'ok' },
        carePadNever: { a: 'actStayDirty', o: 'outGermsDiscomfort', t: 'hint' },

        // 5-3-consent
        conAskFirst: { a: 'actAskFirst', o: 'outFairResult', t: 'ok' },
        conGrabHand: { a: 'actGrabHand', o: 'outContinues', t: 'hint' },
        conRespectStop: { a: 'actNoKind', o: 'outSpaceGiven', t: 'ok' },
        conPullHand: { a: 'actPullArm', o: 'outHurtFight', t: 'hint' },
        conAskJoin: { a: 'actAskFirst', o: 'outSharePlay', t: 'ok' },
        conPushIn: { a: 'actPushLine', o: 'outHurtFight', t: 'hint' },
        conGiveSpace: { a: 'actStopHand', o: 'outSpaceGiven', t: 'ok' },
        conPokeBack: { a: 'actGrabHand', o: 'outContinues', t: 'hint' },
        conNoPolite: { a: 'actNoKind', o: 'outFairResult', t: 'ok' },
        conForceHug: { a: 'actHugStranger', o: 'outUnsafeClose', t: 'hint' },
        conStopAdult: { a: 'actStopHand', o: 'outAdultHelp', t: 'ok' },
        conPullBack: { a: 'actPullBag', o: 'outHurtFight', t: 'hint' },
        conAskBorrow: { a: 'actAskPencil', o: 'outFairResult', t: 'ok' },
        conSnatchPencil: { a: 'actSnatchPencil', o: 'outContinues', t: 'hint' },
        conStepBack: { a: 'actQuietSpot', o: 'outSpaceGiven', t: 'ok' },
        conFollowCloser: { a: 'actFollowClose', o: 'outContinues', t: 'hint' },
        conAskAlways: { a: 'actAskFirst', o: 'outFairResult', t: 'ok' },
        conHugSurprise: { a: 'actGrabHand', o: 'outUnsafeClose', t: 'hint' },

        // 3-4-meter Step 2
        meterToolAsk: { a: 'actCalmWords', o: 'outFairResult', t: 'ok' },
        meterToolBreathe: { a: 'actBreatheCalm', o: 'outBodyCalm', t: 'ok' },
        meterToolSenses: { a: 'actSenses5', o: 'outBodyCalm', t: 'ok' },
        meterToolAdult: { a: 'actTellAdult', o: 'outAdultHelp', t: 'ok' },
        meterToolYell: { a: 'actYellLoud', o: 'outLouderStress', t: 'hint' },
        meterToolHide: { a: 'actKeepSecret', o: 'outHeavyWorry', t: 'hint' },

        // 3-3 When Feelings Are Strong (socialScenario 1..4)
        ss1A: { a: 'actCalmWords', o: 'outFairResult', t: 'ok' },
        ss1B: { a: 'actThrowWall', o: 'outHurtFight', t: 'hint' },
        ss2A: { a: 'actCalmWords', o: 'outFairResult', t: 'ok' },
        ss2B: { a: 'actYellLoud', o: 'outLouderStress', t: 'hint' },
        ss3A: { a: 'actWaitTurn', o: 'outSharePlay', t: 'ok' },
        ss3B: { a: 'actGrabToy', o: 'outLostAlone', t: 'hint' },
        ss4A: { a: 'actCalmWords', o: 'outFairResult', t: 'ok' },
        ss4B: { a: 'actPushLine', o: 'outHurtFight', t: 'hint' }
    };

    var SCENE_OVERRIDES = {
        'careN1:careHidePad': { a: 'actStayDirty', o: 'outGermsDiscomfort', t: 'hint' },
        'careN3:careHidePad': { a: 'actKeepSecret', o: 'outHeavyWorry', t: 'hint' }
    };

    var ACTION_IMG = {
        actStopWalk: '5.2 not touch.jpg',
        actStopHand: '5.2 not touch.jpg',
        actTellAdult: '2.4 tell mom.jpg',
        actTellOpen: '1.2 telling.jpg',
        actHugStranger: '2.2 hug stranger.jpg',
        actFreezeSilent: '1.2 secret.jpg',
        actHitBack: '2.1 harm.jpg',
        actCloseDoorTell: '1.2 door closed.jpg',
        actOpenDoor: '1.2 door open.jpg',
        actKeepSecret: '1.2 secret.jpg',
        actShowerPrivate: '1.2 shower private.jpg',
        actShowerPublic: '1.2 shower public.jpg',
        actLivingRoom: '1.2 living room.jpg',
        actClassroom: '1.2 classtoom.jpg',
        actDinnerShout: '1.2 eating.jpg',
        actTidyDesk: '1.2 tidy.jpg',
        actMessyRoom: '1.2 messy.jpg',
        actNoPhoto: '5.2 not touch.jpg',
        actSendPhoto: '1.2 sending.jpg',
        actShopAisle: '1.2 supermarket photo.jpg',
        actBreatheTell: 'cq/calm-breathe.jpg',
        actBreatheCalm: 'cq/calm-breathe.jpg',
        actCalmWords: '1.2 telling.jpg',
        actWaitTurn: 'cq/calm-breathe.jpg',
        actQuietSpot: 'cq/calm-breathe.jpg',
        actSenses5: 'cq/calm-breathe.jpg',
        actGrabToy: '3.3 toy snatch.jpg',
        actGrabSnack: '5.2 candy.jpg',
        actYellLoud: '3.2 shout.jpg',
        actRunOff: '2.4 run.jpg',
        actPushLine: '3.3 line a1.jpg',
        actThrowWall: '3.2 throw.jpg',
        actTakeCandy: '5.2 candy.jpg',
        actGoStranger: '2.4 run.jpg',
        actTellAddress: '5.2 ask.jpg',
        actPullArm: '5.2 pull.jpg',
        actNoKind: '5.2 back.jpg',
        actAcceptNo: '5.2 back.jpg',
        actAskFirst: '3.3 toy ask.jpg',
        actGrabHand: '5.2 hold hands.jpg',
        actSnatchPencil: '3.3 toy snatch.jpg',
        actAskPencil: '3.3 toy ask.jpg',
        actPullBag: '5.2 pull.jpg',
        actFollowClose: '3.3 line a1.jpg',
        actShowerClean: '4.2 shower.jpg',
        actStayDirty: '4.1 sweat.jpg',
        actWashFace: '4.2 wash face.jpg',
        actPickPimple: '4.1 acne.jpg',
        actColdWater: '4.2 wash hand.jpg',
        actCleanUndies: '4.3 wet step2.jpg',
        actPadInside: '4.4 p4.jpg',
        actPadOutside: '4.4 p6.jpg',
        actWashChange: '4.2 wash hand.jpg'
    };

    var OUTCOME_IMG = {
        outSafeDist: 'cq/safe-distance.jpg',
        outSpaceGiven: 'cq/safe-distance.jpg',
        outAdultHelp: 'cq/trusted-adult.jpg',
        outUnsafeClose: 'cq/unsafe-close.jpg',
        outContinues: 'cq/unsafe-close.jpg',
        outHurtFight: '3.3 broken 2.jpg',
        outPrivateSafe: '1.2 bedroom.jpg',
        outSeenInside: 'cq/unsafe-close.jpg',
        outHeavyWorry: '3.2 hide.jpg',
        outBodyCalm: '3.3 yes.jpg',
        outFairResult: 'cq/taking-turns.jpg',
        outSharePlay: 'cq/taking-turns.jpg',
        outQuietCalm: '3.3 yes.jpg',
        outLouderStress: '3.2 cry.jpg',
        outLostAlone: '3.3 toy lost.jpg',
        outPhotoShared: '3.2 hide.jpg',
        outCleanFresh: 'cq/fresh-clean.jpg',
        outGermsDiscomfort: '3.2 cry.jpg'
    };

    var CHOICE_IMG = {
        pickStepAway: { a: '5.2 back.jpg', o: 'cq/safe-distance.jpg' },
        calmBreathApologise: { a: '3.3 broken a.jpg', o: '3.3 broken 1.jpg' },
        calmBreathLine: { a: '3.3 line c1.jpg', o: '3.3 line c2.jpg' },
        calmPushLine: { a: '3.3 line a1.jpg', o: '3.3 line a2.jpg' },
        calmBreathTurn: { a: 'cq/calm-breathe.jpg', o: 'cq/taking-turns.jpg' },
        bndAskBack: { a: '2.2 standup.jpg', o: 'cq/trusted-adult.jpg' },
        privShowerAlone: { a: '1.2 shower private.jpg', o: '1.2 door closed.jpg' },
        privTidyDesk: { a: '1.2 tidy.jpg', o: '3.3 yes.jpg' },
        privFittingRoom: { a: '1.2 fitting room photo.jpg', o: '1.2 door closed.jpg' },
        privLockStall: { a: '1.2 school toilet photo.jpg', o: '1.2 door closed.jpg' },
        meterToolAsk: { a: '3.3 line c1.jpg', o: 'cq/taking-turns.jpg' },
        ss1A: { a: '3.3 broken a.jpg', o: '3.3 broken 1.jpg' },
        ss1B: { a: '3.2 throw.jpg', o: '3.3 broken 2.jpg' },
        ss2A: { a: '3.3 ask.jpg', o: '3.3 yes.jpg' },
        ss2B: { a: '3.3 yell.jpg', o: '3.3 upset.jpg' },
        ss3A: { a: '3.3 toy ask.jpg', o: '3.3 toy share.jpg' },
        ss3B: { a: '3.3 toy snatch.jpg', o: '3.3 toy lost.jpg' },
        ss4A: { a: '3.3 line a1.jpg', o: '3.3 line c1.jpg' },
        ss4B: { a: '3.3 line a2.jpg', o: '3.3 line c2.jpg' }
    };

    function resolveSpec(gameId, sceneKey, choiceKey) {
        if (sceneKey && choiceKey && SCENE_OVERRIDES[sceneKey + ':' + choiceKey]) {
            return SCENE_OVERRIDES[sceneKey + ':' + choiceKey];
        }
        return CHOICE_SPECS[choiceKey] || { a: 'actCalmWords', o: 'outFairResult', t: 'ok' };
    }

    function resolveImgSrc(relPath, girl) {
        if (!relPath) return '';
        try {
            if (window.msiPhotoFor) {
                var custom = window.msiPhotoFor(relPath);
                if (custom) return custom;
            }
        } catch (e) {}
        try {
            if (window.msiGenderSrc) return window.msiGenderSrc(relPath);
        } catch (e2) {}
        return relPath;
    }

    function resolveImages(gameId, sceneKey, choiceKey, girl) {
        var spec = resolveSpec(gameId, sceneKey, choiceKey);
        var ov = (choiceKey && CHOICE_IMG[choiceKey]) || {};
        var aRel = ov.a || ACTION_IMG[spec.a] || 'cq/calm-breathe.jpg';
        var oRel = ov.o || OUTCOME_IMG[spec.o] || (spec.t === 'hint' ? 'cq/unsafe-close.jpg' : 'cq/trusted-adult.jpg');
        if (oRel === aRel) {
            oRel = spec.t === 'hint' ? '3.2 hide.jpg' : 'cq/trusted-adult.jpg';
        }
        return {
            actionRel: aRel,
            outcomeRel: oRel,
            actionSrc: resolveImgSrc(aRel, girl),
            outcomeSrc: resolveImgSrc(oRel, girl),
            spec: spec
        };
    }

    function renderPanelMedia(hostEl, role, spec, relPath, srcPath, girl, altText) {
        hostEl.innerHTML = '';
        if (!srcPath) {
            hostEl.innerHTML = renderPanelSvg(role, spec, girl);
            return;
        }
        var img = document.createElement('img');
        img.className = 'cq-panel-img';
        img.alt = altText || '';
        img.loading = 'eager';
        img.decoding = 'sync';
        img.setAttribute('referrerpolicy', 'no-referrer');
        img.dataset.rel = relPath || '';
        img.addEventListener('error', function() {
            hostEl.innerHTML = renderPanelSvg(role, spec, girl);
        }, { once: true });
        img.src = srcPath;
        hostEl.appendChild(img);
    }

    // -------------------------------------------------------------------------
    // Modal DOM Controller
    // -------------------------------------------------------------------------
    var modalEl = null;
    var activeState = null;

    function ensureModal() {
        if (modalEl && modalEl.isConnected) return modalEl;
        modalEl = document.createElement('div');
        modalEl.id = 'consequenceModal';
        modalEl.className = 'cq-overlay modal-overlay';
        modalEl.setAttribute('role', 'dialog');
        modalEl.setAttribute('aria-modal', 'true');
        modalEl.setAttribute('aria-labelledby', 'cqStatusTitle');
        modalEl.setAttribute('aria-describedby', 'cqDescText');
        modalEl.style.display = 'none';
        modalEl.innerHTML =
            '<div class="cq-card modal" tabindex="-1">' +
              '<div class="cq-head">' +
                '<div id="cqStatusTitle" class="cq-badge"></div>' +
                '<button id="cqSpeakBtn" type="button" class="cq-speak" aria-label="Listen">🔊</button>' +
              '</div>' +
              '<div id="cqChosen" class="cq-chosen"></div>' +
              '<div class="cq-panels">' +
                '<div class="cq-panel is-action">' +
                  '<div id="cqPanel1Tag" class="cq-panel-tag"></div>' +
                  '<div id="cqPanel1Art" class="cq-svg-wrap cq-img-wrap"></div>' +
                '</div>' +
                '<div class="cq-arrow" aria-hidden="true">' +
                  '<svg viewBox="0 0 28 28" width="24" height="24"><path d="M5 14h16M15 8l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
                '</div>' +
                '<div class="cq-panel is-outcome">' +
                  '<div id="cqPanel2Tag" class="cq-panel-tag"></div>' +
                  '<div id="cqPanel2Art" class="cq-svg-wrap cq-img-wrap"></div>' +
                '</div>' +
              '</div>' +
              '<p id="cqDescText" class="cq-desc"></p>' +
              '<p id="cqSummary" class="cq-summary" style="display:none;"></p>' +
              '<div class="cq-foot">' +
                '<button id="cqActionBtn" type="button" class="cq-btn"></button>' +
              '</div>' +
            '</div>';
        document.body.appendChild(modalEl);

        modalEl.querySelector('#cqSpeakBtn').addEventListener('click', function(e) {
            e.stopPropagation();
            if (activeState && activeState.speakText && typeof speak === 'function') {
                speak(activeState.speakText);
            }
        });
        modalEl.querySelector('#cqActionBtn').addEventListener('click', function() {
            closeModal(false);
        });
        return modalEl;
    }

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && isOpen()) {
            e.preventDefault();
            e.stopPropagation();
            closeModal(false);
        }
    }, true);

    function closeModal(silent) {
        if (!modalEl || modalEl.style.display === 'none') return;
        var st = activeState;
        activeState = null;
        modalEl.classList.remove('active');
        modalEl.removeAttribute('data-msi-open');
        modalEl.style.display = 'none';
        try {
            if (typeof window.msiStopSpeech === 'function') window.msiStopSpeech();
            else if ('speechSynthesis' in window && window.speechSynthesis) window.speechSynthesis.cancel();
        } catch (e) {}
        if (typeof window.dispatchEvent === 'function') {
            try { window.dispatchEvent(new CustomEvent('msi:consequenceclose', { detail: { silent: !!silent } })); } catch (e) {}
        }
        if (!silent && st && typeof st.onClose === 'function') {
            st.onClose(st.step);
        }
    }

    function show(opts) {
        if (!opts) return;
        var m = ensureModal();
        var s = L();
        var step = opts.step || 'correct';
        var isHint = step === 'hint';
        var isReveal = step === 'reveal';
        var visualKey = isReveal && opts.rightKey ? opts.rightKey : opts.choiceKey;
        var girl = isGirlProfile();
        var imgs = resolveImages(opts.gameId, opts.sceneKey, visualKey, girl);
        var spec = imgs.spec;
        var outcomeTone = isHint ? 'hint' : 'ok';

        var card = m.querySelector('.cq-card');
        card.setAttribute('data-outcome', outcomeTone);

        var badge = m.querySelector('#cqStatusTitle');
        badge.innerHTML = '<span class="cq-badge-ico" aria-hidden="true">' + (isHint ? '💡' : '✓') + '</span>' +
            '<span>' + esc(isHint ? s.hintBadge : isReveal ? s.revealBadge : s.okBadge) + '</span>';

        var chosenEl = m.querySelector('#cqChosen');
        var actionLabel = (isReveal && opts.rightLabel) ? opts.rightLabel : (opts.pickedLabel || '');
        if (isReveal && opts.rightLabel) {
            chosenEl.innerHTML = '<span class="cq-chosen-k">' + esc(s.safeIs) + '</span> <span class="cq-chosen-v">' + esc(opts.rightLabel) + '</span>';
            chosenEl.style.display = 'block';
        } else if (opts.pickedLabel) {
            chosenEl.innerHTML = '<span class="cq-chosen-k">' + esc(s.picked) + '</span> <span class="cq-chosen-v">' + esc(opts.pickedLabel) + '</span>';
            chosenEl.style.display = 'block';
        } else {
            chosenEl.style.display = 'none';
        }

        var cleanText = String(opts.reason || '').replace(/^✓\s*/, '').trim();

        m.querySelector('#cqPanel1Tag').textContent = s.p1;
        m.querySelector('#cqPanel2Tag').textContent = s.p2;
        renderPanelMedia(m.querySelector('#cqPanel1Art'), 'action', spec, imgs.actionRel, imgs.actionSrc, girl, actionLabel);
        renderPanelMedia(m.querySelector('#cqPanel2Art'), 'outcome', spec, imgs.outcomeRel, imgs.outcomeSrc, girl, cleanText);

        m.querySelector('#cqDescText').textContent = cleanText;

        var sumEl = m.querySelector('#cqSummary');
        var cleanSummary = String(opts.summary || '').trim();
        if (sumEl) {
            if (cleanSummary) {
                sumEl.textContent = cleanSummary;
                sumEl.style.display = 'block';
            } else {
                sumEl.textContent = '';
                sumEl.style.display = 'none';
            }
        }

        var spk = m.querySelector('#cqSpeakBtn');
        spk.setAttribute('aria-label', s.listen);

        var actBtn = m.querySelector('#cqActionBtn');
        actBtn.textContent = opts.ctaText || (isHint ? s.tryAgain : s.cont);

        activeState = {
            step: step,
            speakText: cleanSummary ? (cleanText + '. ' + cleanSummary) : cleanText,
            onClose: opts.onClose
        };

        m.style.display = 'flex';
        m.classList.add('active');
        m.setAttribute('data-msi-open', '1');
        try { m.scrollTop = 0; } catch (e) {}
        if (typeof window.dispatchEvent === 'function') {
            try { window.dispatchEvent(new CustomEvent('msi:consequenceopen', { detail: { step: step } })); } catch (e) {}
        }
        try { actBtn.focus({ preventScroll: true }); } catch (e) { try { actBtn.focus(); } catch (e2) {} }
    }

    function isOpen() {
        return !!(modalEl && modalEl.isConnected && modalEl.style.display !== 'none');
    }

    function getAllChoiceKeys() {
        return Object.keys(CHOICE_SPECS);
    }

    window.msiConsequence = {
        show: show,
        hide: closeModal,
        isOpen: isOpen,
        resolveSpec: resolveSpec,
        resolveImages: resolveImages,
        getAllChoiceKeys: getAllChoiceKeys,
        renderPanelSvg: renderPanelSvg
    };
})();
