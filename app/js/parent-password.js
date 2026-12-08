// Parent password lock. Convenience lock for the family, not strong security: a salted SHA-256 kept on this device only.
var MSI_PW_KEY = 'parentPortalPassword';
var msiAfterSetPass = null;
function msiSha256Js(str) {
    var m = unescape(encodeURIComponent(str)), K = [], H = [], i, j, w = [], bytes = [];
    var isP = function(n) { for (var q = 2; q * q <= n; q++) if (n % q === 0) return false; return true; };
    var frac = function(x) { return ((x - Math.floor(x)) * 4294967296) | 0; };
    for (var c = 2, n = 0; n < 64; c++) if (isP(c)) { if (n < 8) H[n] = frac(Math.pow(c, 1 / 2)); K[n++] = frac(Math.pow(c, 1 / 3)); }
    for (i = 0; i < m.length; i++) bytes.push(m.charCodeAt(i));
    var bl = bytes.length * 8; bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    for (i = 7; i >= 0; i--) bytes.push(i > 3 ? 0 : (bl >>> (i * 8)) & 255);
    var rot = function(x, k) { return (x >>> k) | (x << (32 - k)); };
    for (var o = 0; o < bytes.length; o += 64) {
        for (i = 0; i < 16; i++) w[i] = (bytes[o + i * 4] << 24) | (bytes[o + i * 4 + 1] << 16) | (bytes[o + i * 4 + 2] << 8) | bytes[o + i * 4 + 3];
        for (i = 16; i < 64; i++) {
            var s0 = rot(w[i - 15], 7) ^ rot(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = rot(w[i - 2], 17) ^ rot(w[i - 2], 19) ^ (w[i - 2] >>> 10);
            w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
        }
        var a = H[0], b = H[1], cc = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
        for (j = 0; j < 64; j++) {
            var t1 = (h + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[j] + w[j]) | 0;
            var t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & b) ^ (a & cc) ^ (b & cc))) | 0;
            h = g; g = f; f = e; e = (d + t1) | 0; d = cc; cc = b; b = a; a = (t1 + t2) | 0;
        }
        H = [(H[0] + a) | 0, (H[1] + b) | 0, (H[2] + cc) | 0, (H[3] + d) | 0, (H[4] + e) | 0, (H[5] + f) | 0, (H[6] + g) | 0, (H[7] + h) | 0];
    }
    return H.map(function(x) { return ('00000000' + (x >>> 0).toString(16)).slice(-8); }).join('');
}
function msiHashPass(salt, pass) {
    var text = salt + ':' + pass;
    try {
        if (window.crypto && crypto.subtle && window.TextEncoder) {
            return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function(buf) {
                return Array.prototype.map.call(new Uint8Array(buf), function(b) { return ('0' + b.toString(16)).slice(-2); }).join('');
            }, function() { return msiSha256Js(text); });
        }
    } catch (e) {}
    return Promise.resolve(msiSha256Js(text));
}
function msiNewSalt() {
    var a = new Uint8Array(16);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a);
    else for (var i = 0; i < 16; i++) a[i] = Math.floor(Math.random() * 256);
    return Array.prototype.map.call(a, function(b) { return ('0' + b.toString(16)).slice(-2); }).join('');
}
function msiIsPage(n) { var q = n && n.parentNode; return q === document.body || (!!q && q.id === 'main-content'); }
function msiPwHas() { try { return !!localStorage.getItem(MSI_PW_KEY); } catch (e) { return false; } }
// Role "Myself" with no password: the Parent Portal and "With parent" topics open without a password.
function msiSelfUser() { var p = window.msiProfile && window.msiProfile(); return !!(p && p.role === 'user' && !msiPwHas()); }
var MSI_LOCK_TXT = {
    en: { t: 'Add a parent password', d: 'Right now anyone using this device can open this page. Add a password if a parent, guardian or teacher should be the only one who can change settings.', b: 'Set a password' },
    my: { t: 'Tambah kata laluan ibu bapa', d: 'Buat masa ini sesiapa yang menggunakan peranti ini boleh membuka halaman ini. Tambah kata laluan jika hanya ibu bapa, penjaga atau guru yang boleh menukar tetapan.', b: 'Tetapkan kata laluan' },
    zh: { t: '添加家长密码', d: '目前使用这台设备的任何人都可以打开此页面。如果只想让家长、监护人或老师更改设置，请添加密码。', b: '设置密码' }
};
function msiUpdateSelfLock() {
    var page = document.getElementById('parentPortal'), el = document.getElementById('selfLock');
    if (!page) return;
    if (!msiSelfUser()) { if (el) el.style.display = 'none'; return; }
    if (!el) {
        el = document.createElement('div'); el.id = 'selfLock'; el.className = 'pr-card';
        var colRight = document.getElementById('portalColRight'), grid = document.getElementById('portalCardsGrid');
        if (colRight) colRight.insertBefore(el, colRight.firstChild);
        else if (grid && grid.parentNode) grid.parentNode.insertBefore(el, grid);
        else page.appendChild(el);
    }
    var t = MSI_LOCK_TXT[currentLang] || MSI_LOCK_TXT.en;
    el.style.display = '';
    el.innerHTML = '<h2 class="pr-h2">🔒 ' + t.t + '</h2><p style="margin:6px 0 12px;">' + t.d + '</p><button type="button" id="selfLockBtn" class="v-btn">' + t.b + '</button>';
    document.getElementById('selfLockBtn').onclick = function() {
        msiOpenSetPassword(function() { msiUpdateSelfLock(); showPage('parentPortal'); });
    };
}
function msiPwSet(pass) {
    var salt = msiNewSalt();
    return msiHashPass(salt, pass).then(function(h) { localStorage.setItem(MSI_PW_KEY, 'sha256$' + salt + '$' + h); }); // rejects when storage is blocked
}
function msiPwCheck(pass) {
    var stored = null;
    try { stored = localStorage.getItem(MSI_PW_KEY); } catch (e) {}
    if (!stored || !pass) return Promise.resolve(false);
    if (stored.indexOf('sha256$') === 0) {
        var parts = stored.split('$');
        return msiHashPass(parts[1], pass).then(function(h) { return h === parts[2]; });
    }
    if (stored !== pass) return Promise.resolve(false);
    return msiPwSet(pass).then(function() { return true; }, function() { return true; }); // migrate an old plain value
}
// Rate limiting on wrong password attempts, matching the server's 429 pattern: after 5 wrong tries a 30 second wait
var MSI_PW_GATE = { tries: 0, until: 0, MAX: 5, WAIT: 30000 };
var MSI_PW_GATE_TXT = { en: 'Too many tries. Please wait {s} seconds.', my: 'Terlalu banyak percubaan. Sila tunggu {s} saat.', zh: '尝试次数过多，请等待 {s} 秒。' };
function msiPwGateWait() { return Math.max(0, MSI_PW_GATE.until - Date.now()); }
function msiPwGateFail() {
    MSI_PW_GATE.tries++;
    if (MSI_PW_GATE.tries >= MSI_PW_GATE.MAX) { MSI_PW_GATE.until = Date.now() + MSI_PW_GATE.WAIT; MSI_PW_GATE.tries = 0; }
    return msiPwGateWait();
}
function msiPwGateOk() { MSI_PW_GATE.tries = 0; MSI_PW_GATE.until = 0; }
function msiPwGateMsg() { return (MSI_PW_GATE_TXT[currentLang] || MSI_PW_GATE_TXT.en).replace('{s}', Math.ceil(msiPwGateWait() / 1000)); }
function msiOpenSetPassword(next) {
    msiAfterSetPass = next || null;
    document.getElementById('setPasswordModal').classList.add('active');
    document.getElementById('setPasswordModal').style.display = '';
    document.getElementById('newPassword').value = '';
    document.getElementById('confirmPassword').value = '';
    document.getElementById('setPassError').style.display = 'none';
    setTimeout(function() { document.getElementById('newPassword').focus(); }, 50);
}
// In-app replacement for the browser's native dialogs: title, message, OK and (for confirms) Cancel. Esc and backdrop count as Cancel.
function msiDialog(message, onOk, isConfirm) {
    var t = (window.translations && translations[window.currentLang]) || (window.translations && translations.en) || {};
    var d = document.createElement('div');
    d.className = 'modal-overlay';
    d.setAttribute('role', isConfirm ? 'alertdialog' : 'dialog');
    d.setAttribute('aria-modal', 'true');
    var box = document.createElement('div'); box.className = 'modal';
    var h = document.createElement('h2'); h.id = 'msiDlgTitle' + Date.now();
    h.textContent = (isConfirm ? t.msiConfirmTitle : t.msiNoticeTitle) || (isConfirm ? 'Are you sure?' : 'Please note');
    var p = document.createElement('p'); p.textContent = message || '';
    var ok = document.createElement('button'); ok.type = 'button'; ok.textContent = t.msiOk || 'OK';
    box.appendChild(h); box.appendChild(p); box.appendChild(ok);
    var cancel = null;
    if (isConfirm) {
        cancel = document.createElement('button'); cancel.type = 'button'; cancel.className = 'modal-cancel';
        cancel.textContent = t.genderCancel || 'Cancel';
        cancel.style.cssText = 'margin-top: 12px; background: none; color: #718096; font-weight: 600; text-decoration: underline;';
        box.appendChild(cancel);
    }
    d.setAttribute('aria-labelledby', h.id);
    d.appendChild(box);
    var done = false;
    function close(accepted) {
        if (done) return; done = true;
        obs.disconnect();
        d.classList.remove('active');
        setTimeout(function() { if (d.parentNode) d.parentNode.removeChild(d); }, 50);
        if (accepted && onOk) onOk();
    }
    var obs = new MutationObserver(function() { if (!d.classList.contains('active')) close(false); });
    ok.onclick = function() { close(true); };
    if (cancel) cancel.onclick = function() { close(false); };
    d.addEventListener('click', function(e) { if (e.target === d) close(false); });
    document.body.appendChild(d);
    d.classList.add('active');
    obs.observe(d, { attributes: true, attributeFilter: ['class'] });
}
function msiAlert(message) { msiDialog(message, null, false); }
function msiConfirm(message, onOk) { msiDialog(message, onOk, true); }
// Shared wrapper helper for the showPage/updateLanguage chain: a failing module (or a failing hook)
// is caught here, so one broken wrapper can no longer abort every other wrapper in the chain.
function msiGuardWrap(name, hook) {
    var orig = window[name];
    if (typeof orig !== 'function' || typeof hook !== 'function') return;
    window[name] = function() {
        var r;
        try { r = orig.apply(this, arguments); }
        catch (e) { if (window.console && console.error) console.error(name + ' chain step failed:', e); }
        try { hook.apply(this, arguments); }
        catch (e) { if (window.console && console.error) console.error(name + ' hook failed:', e); }
        return r;
    };
}
