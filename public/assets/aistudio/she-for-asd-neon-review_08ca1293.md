# she-for-asd code review: Gemini Neon, fact-checked

- **Date:** 30 Nov 2026
- **Reviewer:** Gemini, 4 Neon, thinking level High
- **Checked against:** `Ystan35/she-for-asd`, commit `51cba54`
- **Method:** static code reading, searches, one Node test of two expressions, and one Vercel docs lookup. The app and deployment were not run.

## 1. Read this first: the review is partial

- Gemini says the file was cut off at `app/css/app.css:312`.
- It reviewed 5 of 67 files (4 complete, plus part of the CSS), about 4% of the bundle by bytes.
- The bundle as generated is complete (67 file headers, 1.88 MB). Why Gemini saw only the start is **not confirmed**.
- Not reviewed: `app/test-mini13.html`, `app/js/*`, `app/games.js`, `app/team.html`, `app/sw.js`, `server.js`, `tests/`.

## 2. Verdicts

**Confirmed** = the code shows it. **Partly** = true with limits. **Wrong** = the code or docs contradict it. **Unverified** = needs a running app or device.

### High (Gemini's rating)

| # | Claim | Verdict | Notes |
|---|---|---|---|
| H1 | Missing Redis settings fall back to memory; `!cfg` guards are dead; check endpoint reports storage working | **Confirmed** | `feedback.js:94-99, 105, 317, 324-325`. Client does not queue on a 200. Telegram alerts still send. Only triggers if env vars are missing. Rate-limit counters are never removed in this mode. |
| H2 | Rate limit can be bypassed with a fake `X-Forwarded-For` | **Partly** | Vercel says it overwrites this header, so the bypass should not work on a standard Vercel deployment. It applies to `server.js` if exposed without a trusted proxy. The shared `unknown` bucket is real in code. |
| H3 | No rate limit on admin key checks | **Confirmed** (code) | `feedback.js:257, 274, 321`. Platform firewall settings were not checked. Key length leak at line 246 is real but minor. |
| H4 | Redis errors uncaught; no timeouts on Redis/email calls; oversized body destroys the socket | **Confirmed** | `server.js` catches errors and returns 500, not 503. If the write at line 269 fails after the email is sent, a retry could send it twice (my inference). Line 174 only runs when the body is not pre-parsed. |

### Medium

| # | Claim | Verdict | Notes |
|---|---|---|---|
| M1 | UTF-8 characters can break across chunks | **Confirmed**, limited | Streaming path only (`feedback.js:171-176`), e.g. local Express. |
| M2 | Comments lose line breaks | **Confirmed** | `clean()` at lines 163 and 289; tested the expression. |
| M3 | Reply scans 5,000 items; reply hashes never pruned; undo keeps reply text | **Confirmed** | Whether keeping the text after undo is intended is unknown. |
| M4 | `:has()` in a combined selector breaks the fallback on old Safari | **Confirmed** (code) | `crumbs.js:20`. Version support (`:has` 15.4, `clip` 16) is from general knowledge. Sticky breakage is **Unverified**. |
| M5 | Breadcrumb init flag, prototype keys, module priority, unguarded globals | **Partly** | Code matches. No path that actually triggers these was shown. |
| M6a | Telegram timer not cleared on failure | **Confirmed**, trivial | `feedback.js:63-70`. |
| M6b | Loose email check; unescaped sender name | **Confirmed**, low risk | `a,b@c..com` passes (tested). Sender name comes from an env var. |
| M6c | `nodemailer` may not resolve from root | **Not a problem** | Both `package.json` files declare `nodemailer` 10.1.7. The "no dependencies" comment is stale. |
| M6d | README privacy text contradicts feedback feature | **Confirmed** | `README.md:45` (and line 7, "no server") against lines 82-123. |

### Low

| # | Claim | Verdict | Notes |
|---|---|---|---|
| L1a | Dropdown toggle is 32 px | **Confirmed** | `crumbs.js:35`. |
| L1b | Modal input has no focus outline | **Wrong** for focus-visible | `app.css:438` adds a 3 px outline to `input:focus-visible`, same specificity and later than line 25. |
| L1c | Fixed Back button and breadcrumb z-index overlap | **Unverified** | CSS values match (`app.css:305`, `crumbs.js:20`); overlap needs a visual check. |
| L2 | Infinite shadow animations and repeated DOM work | **Partly** | Code matches and animations are used. Performance impact not measured. Some have reduced-motion rules. |
| L3 | Fragile style selectors, many `!important`, dead breadcrumb code | **Confirmed** | `PAGE_IDX` is only written; `isStep` is never set; `page`/`of` words unused. |
| L4 | README says the app is one HTML file | **Confirmed** | `README.md:7, 147`; CSS and JS are separate files. |

## 3. Found during checking (not in Gemini's review)

- **Rejected feedback can show as sent.** `app/js/photos-and-review.js:584-590`: `post()` resolves `false` on HTTP 400, but `send()` still calls `done(true)`.

## 4. Quick checks on areas Gemini could not see

These are narrow searches, not a review.

| Area | Result |
|---|---|
| `team.html` XSS | The only `innerHTML` match clears the box (line 130). Matched output lines use `textContent`. |
| Team key storage | `sessionStorage` |
| Service worker and API | `/api/` requests are not cached (`sw.js:58`). Successful same-origin pages, which would include `team.html`, are cached. |
| Honeypot field | Client sends `website` (`photos-and-review.js:667`). |
| Offline queue | Exists in `localStorage`, keeps the last 50. |
| Security headers | No CSP, `X-Frame-Options` or `nosniff` found in the Vercel configs, `server.js` or the two main pages. |

## 5. Suggested fix order

1. Confirm the Redis env vars exist in Vercel (the in-app check cannot tell, see H1), then make production fail with 503 without them.
2. Add `try/catch` and timeouts around Redis and email calls.
3. Rate-limit failed admin key attempts.
4. Correct the README privacy text.
5. Show an error when feedback is rejected.
6. Keep line breaks in comments; split the `:has()` selector.

---

## Appendix: Gemini's response (transcribed from the page)

> The uploaded bundle is truncated mid-line at app/css/app.css:312, so this review covers the four complete files (README.md, api/feedback.js, app/api/feedback.js, app/crumbs.js) and the first 312 lines of app/css/app.css. No Critical vulnerabilities were confirmed in this slice, though several High-severity backend bugs and security gaps exist, and the highest-risk areas (app/team.html, app/js/*, server.js) are cut off.

### High Severity

**Bug — Ephemeral in-memory fallback causes silent data loss, dead code, and false health checks** (`app/api/feedback.js:88-100, 105-111, 258, 275, 299-306, 324-325, 332`)

- When Upstash Redis env vars are missing, `redisConfig()` returns `{ memory: true }` instead of `null`. Because that object is truthy, every `if (!cfg)` guard (lines 258, 275, 299-306, 332) is unreachable dead code.
- On Vercel serverless functions, `memStore` is wiped on cold starts and not shared across instances. Submissions still return `200 { ok: true, stored: true }` (line 317), defeating the client-side offline retry queue described in `README.md:123` and silently dropping parent feedback.
- `GET /api/feedback?check=1` (lines 324-325) pings `runMemoryCommand` (line 105), which replies `'PONG'` and falsely reports `storage: true`.
- In long-lived processes, `runMemoryCommand` (lines 106-111) stores per-minute rate-limit keys in `memStore.counters` while treating `EXPIRE` as a no-op (`return 1`), causing unbounded memory growth.
- Fix: Return `null` from `redisConfig()` in production (only enable the in-memory store behind an explicit local dev flag) and report `storageMode: 'memory'` in the check endpoint.

**Security — Spoofable rate limiting allows Redis flooding and Telegram alert spam** (`app/api/feedback.js:308-311`)

- Rate limiting keys off the leftmost entry of `req.headers['x-forwarded-for']`, falling back to `'unknown'`.
- If the deployment does not strip client-supplied `X-Forwarded-For` values (prefer `x-real-ip` or `x-vercel-forwarded-for` on Vercel, with `req.socket?.remoteAddress` locally), an attacker can send a different fake IP per request to bypass the 10 req/min limit, evict legitimate feedback past `MAX_KEEP = 5000`, and spam the Telegram group. Conversely, when the header is absent, all users share the single `'unknown'` bucket and rate-limit each other.

**Security — No rate limiting on admin key checks** (`app/api/feedback.js:241-247, 257, 274, 321`)

- `isTeam()` properly uses `crypto.timingSafeEqual` (line 246), though checking `a.length === b.length` first leaks key length (hashing both inputs with SHA-256 before `timingSafeEqual` avoids this).
- More importantly, `GET /api/feedback` and POST admin actions (`reply`, `replied`) have no rate limiting or backoff, allowing unlimited online brute-force attempts against `FEEDBACK_ADMIN_KEY`, which grants access to the team inbox, Telegram test endpoint, and outbound email sending.

**Bug / Reliability — Unhandled Redis rejections, missing fetch timeouts, and abrupt socket teardown** (`app/api/feedback.js:154-160, 174, 220-229, 261, 269, 279, 310, 312, 334`)

- None of the `await redis(...)` calls in the main request flow (lines 261, 269, 279, 310, 312, 334) are wrapped in `try/catch`; a Redis outage or non-JSON response causes an unhandled rejection (500 crash) instead of a clean JSON 503.
- Unlike `sendTelegram` (line 63), outbound `fetch()` calls to Upstash (line 154), Brevo (line 220), and Resend (line 225) have no `AbortController` timeout and can hang until the serverless timeout.
- In `readBody` (line 174), oversized payloads trigger `finish({}); req.destroy();`, tearing down the connection before the handler can respond instead of returning `413 Payload Too Large`.

### Medium Severity

**Bug — Multi-byte UTF-8 corruption in readBody and stripped newlines in feedback comments** (`app/api/feedback.js:163, 171-176, 289`)

- `data += c` (line 173) stringifies each `Buffer` chunk independently. For a Chinese-language (zh) and emoji-heavy app, a multi-byte UTF-8 character split across chunks becomes U+FFFD. Accumulate `Buffer` chunks with a byte-count cap and decode once with `Buffer.concat(chunks).toString('utf8')`.
- `clean()` (line 163) strips all `[\u0000-\u001f]`, which includes `\n` and `\r`. Because `item.comment` uses `clean(b.comment, 2000)` (line 289), multi-line feedback comments lose all paragraph breaks (unlike `b.message` at line 259, which preserves `\n`).

**Performance / Scalability — O(N) full-list scan on reply and unbounded Redis reply hashes** (`app/api/feedback.js:261-263, 269, 279, 312, 334`)

- Replying to a single message (lines 261-263) downloads and `JSON.parse`s up to 5,000 items (`LRANGE msi:feedback 0 4999`) to find one ID.
- `LTRIM` (line 312) caps `msi:feedback` at 5,000 entries, but `msi:replied` and `msi:replies` hashes are never pruned, and `GET /api/feedback` (line 334) runs `HGETALL` on both hashes on every inbox load, transferring every historical reply text ever sent regardless of limit.
- Undoing a replied status (`action: 'replied', undo: true` at line 279) deletes `REPLIED` (`HDEL`) without clearing `REPLIES`, so GET (line 344) still returns the old reply payload alongside a missing `repliedAt`.

**Bug — Combined :has() selector breaks breadcrumb z-index fallback on iOS Safari 15** (`app/crumbs.js:20, app/css/app.css:261, 274, 295, README.md:164`)

- `README.md:164` declares support for Safari iOS/iPadOS 15+. However, `app/crumbs.js:20` combines `#msiCrumbs.has-open-drop` and `#msiCrumbs:has(...)` in a single comma-separated selector list. Browsers without `:has()` (Safari 15.0–15.3) invalidate the entire rule, breaking the JS `.has-open-drop` fallback as well. Split them into separate rules.
- Similarly, `app/css/app.css:261, 274` rely on `div:has(> [data-slot])`, and `app/css/app.css:295` (`html, body { overflow-x: hidden; overflow-x: clip; }`) falls back to `overflow-x: hidden` on Safari 15 (which lacks `clip`), breaking `position: sticky` on `#msiCrumbs` (`app/crumbs.js:19`).

**Bug — Fragile initialization, module mismatch, and prototype-key lookup in breadcrumbs** (`app/crumbs.js:10-11, 58, 135, 145, 152, 311-312`)

- `render()` sets `PAGE_SUB.__done = 1` unconditionally (line 135), even if `window.msiSubPages` is empty or not loaded yet, permanently disabling lesson breadcrumbs if script load order shifts.
- Storing `__done` inside the plain object `PAGE_SUB` means `PAGE_SUB[pageId] !== undefined` (line 145) also matches `'__done'` and `Object.prototype` keys (`toString`, `constructor`). Use `Object.create(null)` and a separate indexed boolean.
- `curMod` (line 152) prioritizes `Number(currentModuleId)` over `PAGE_SUB[pageId]`. If navigation enters a lesson or game directly without updating `currentModuleId` first, the wrong module stays highlighted.
- Line 4 guards `window.showPage`, but `window.updateLanguage` (lines 311-312) and bare globals (`currentLang`, `translations`, `currentModuleId`, `currentPage`) are unguarded and will throw if unavailable.

**Bug / Security — Dangling timeout, loose email/header sanitization, and privacy doc contradiction** (`app/api/feedback.js:63, 70, 183, 205, 227, README.md:45, 84-123`)

- In `sendTelegram()` (lines 63-70), `clearTimeout(timer)` is outside a `finally` block, leaking a 5-second timer whenever `fetch` rejects.
- `sendEmail()` (line 227) interpolates `ec.name + ' <' + ec.from + '>'` without quoting/escaping `REPLY_FROM_NAME`, and `isEmail()` (line 183) permits commas/semicolons in the local part or consecutive dots (`a,b@c..com`).
- `app/api/feedback.js:1` claims "no dependencies," yet line 205 calls `require('nodemailer')`. When deployed from the repo root via `api/feedback.js:3`, Node resolves `nodemailer` from root `node_modules` unless bundled from `app/package.json`.
- `README.md:45` states "Everything stays on the device that uses the app. Nothing is sent to a server," which directly contradicts `README.md:84-123` and `app/api/feedback.js` (which transmit parent feedback, email addresses, language, version, and device metadata to Upstash, Telegram, and Gmail/Brevo/Resend).

### Low Severity

**Accessibility — Sub-44px dropdown toggle, removed input outline, and fixed Back-button overlap** (`app/crumbs.js:35, app/css/app.css:25, 160, 305, README.md:40`)

- `.crumb-toggle` (`app/crumbs.js:35`) is 32px × 32px, below the 44×44px minimum touch target for mobile/ASD motor accessibility (`README.md:40`).
- `.modal input` (`app/css/app.css:25`) sets `outline: none` and relies solely on a low-contrast border change (`#E3F2FD` to `#64B5F6`).
- Pinning the first button of most pages with `position: fixed !important` (`app/css/app.css:305`) without an explicit `left` value or reserved layout space can overlap scrolled content. Also, `#msiCrumbs` raises to `z-index: 1200` when open (`app/crumbs.js:20`), rising above `#setupWizard` (`z-index: 950`, `app/css/app.css:160`).

**Performance — Non-composited infinite animations and redundant DOM/layout work** (`app/css/app.css:4-5, 176-190, app/crumbs.js:237-252, 313-314`)

- `@keyframes sparkle`, `glowPulse`, and `idleBreath` (`app/css/app.css:4-5, 187-190`) infinitely animate `filter: drop-shadow` and `box-shadow`, triggering continuous repaints alongside `.idle-blur`'s `backdrop-filter: blur(2px)` (line 176).
- `app/crumbs.js:237-244` clears `nav.innerHTML` and detaches/reattaches `#msiAssistBar` on every page or language change (risking lost focus/restarted animations), and wires both `window.resize` and `ResizeObserver` (lines 313-314) to synchronously read `nav.offsetHeight` (line 250).

**Readability / Maintainability — Fragile CSS attribute selectors, dead code, and stale docs** (`app/css/app.css:203-210, 230, 233, 265, 288, 302-303, app/crumbs.js:1, 6-8, 41, 53, 58, 63, 159, README.md:7, 147`)

- `app/css/app.css` targets exact inline style strings (e.g., `div[style*="display: flex; gap: 20px; max-width: 700px"]` at line 208, `div[style*="font-size: 6"]` at line 265), relies on ~60+ `!important` overrides, and uses a bare `nav` selector at line 288 that overrides `#msiCrumbs` padding on short phones. Moving those to semantic classes will prevent silent regressions.
- `app/crumbs.js` retains dead step-counter code (`PAGE_IDX` at lines 58, 63, `c.isStep` at line 159, `.crumb-step` at line 41, `WORDS.*.page`/`of` at lines 6-8, and the header comment at line 1), injects 36 lines of minified CSS via JS (lines 17-55), and hardcodes `calc(100vh - 56px)` (line 53) instead of using `var(--crumbs-h, 56px)`.
- `README.md:7, 147` describes the app as a single HTML file (`test-mini13.html`) containing all HTML, CSS, and JS, whereas the repo manifest shows 30+ modular JS/CSS files.

### What Cannot Be Confirmed

Because the bundle cuts off at `app/css/app.css:312`, none of the following could be inspected or verified:

- **Admin inbox XSS & auth handling** (`app/team.html`): Whether untrusted feedback fields (`comment`, `page`, `device`, `reply.text`) are safely rendered with `textContent` rather than `innerHTML` (an XSS here would expose `FEEDBACK_ADMIN_KEY` and allow unauthorized emails) and how the team key is stored in the browser.
- **Client-side app logic & DOM safety** (`app/test-mini13.html`, `app/games.js`, `app/icons.js`, `app/js/*.js`): Any DOM XSS, state bugs, speech-synthesis/MediaRecorder leaks (e.g., unreleased mic streams or `URL.createObjectURL` leaks), IndexedDB quota handling, backup import validation (`offline-and-backup.js`), or parent password implementation (`parent-password.js`).
- **Frontend–API contract:** Whether the client actually sends the `website` honeypot field, queues feedback locally on `503`, or depends on fields returned by `/api/feedback`.
- **Local server, routing, and security headers** (`server.js`, `vercel.json`, `app/vercel.json`): Whether `server.js` protects against path traversal when serving static files, whether security headers (CSP, X-Frame-Options, X-Content-Type-Options) are configured, and how root vs. `app/` deployments behave.
- **Service Worker & offline cache** (`app/sw.js`, `app/offline-assets.json`, `app/manifest.webmanifest`): Whether `/api/feedback` or `/team.html` could accidentally be cached, and how cache invalidation works on deploy.
- **Dependencies, remaining CSS, tests, and runtime config** (`package.json`, `app/package.json`, `app/css/app.css:313+`, `app/new-ui.css`, `tests/run.js`, Vercel env vars): Whether `nodemailer` is declared in root `package.json` as well as `app/package.json`, whether any dependency has known CVEs, what `tests/run.js` covers, and how production environment variables are configured.

If you want a complete security and bug audit of the client and admin inbox, upload the remaining files in smaller batches (starting with `app/team.html`, `server.js`, `app/sw.js`, `package.json`, `app/package.json`, and `app/js/`).
