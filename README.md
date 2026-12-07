# 🏝️ My Safety Island — SHE for ASD

**Navigating Health, Growth and Relationships**

My Safety Island is a web app that teaches autistic (ASD) children about body safety, emotions, puberty and relationships. It uses short, picture-led lessons with voice-over, gentle quizzes and parent controls. It works on phones, tablets and laptops in **English, Bahasa Melayu and Chinese**.

The app works in English, Bahasa Melayu and Chinese. It is a static web app (`app/test-mini13.html` with modular JS/CSS, offline service worker, images, and audio) plus an optional serverless feedback API (`/api/feedback`). No sign-up is required.

---

## Learning modules

| # | Module | Topics |
|---|--------|--------|
| 1 | Public vs Private Body Parts | Identifying private body parts · Public vs private situations · Privacy House (public vs private rooms) |
| 2 | OK vs NOT OK to Touch | Types of touch · Safe-touch traffic light · Green/Yellow/Red scenario practice · How to respond · Stop! Hand Sign (show an open palm and say "Stop, I don't like that!") |
| 3 | Recognising and Expressing Emotions | Naming emotions · Body and emotion awareness · Coping with strong emotions · Calming tools (incl. Balloon Breath: blow into the mic to fill a balloon) · Emotion Mirror (copy a feeling face in the camera) |
| 4 | Puberty Changes Awareness | Common changes · Daily hygiene habits · Boy-specific changes · Girl-specific changes |
| 5 | Relationships and Personal Boundaries | Relationship categories · Boundary rules |

## Features

**For the child**
- Picture-based lessons. Every line can be read aloud with the 🔊 button.
- Quizzes: tap-to-choose questions, emotion matching, and picture-ordering quizzes that work by **tapping** (no dragging), so they work on touchscreens.
- ⭐ marks each finished topic.
- **Gentle hints:** after a quiet spell (15, 30 or 60 s), the screen softly blurs and the next step is highlighted with a spoken "Tap here".
- **Always a way back:** every page has Back, every pop-up has Cancel or closes when you tap outside it, and the phone's Back button steps back inside the app.

- **22 mini-games** with four levels (Stage 0 to Level 3), see [Mini-games and pace](#mini-games-and-pace).
- **Calm and comfort:** a Calm button with a breathing ring, an optional "how do I feel" check-in, and a plan strip that shows how many activities come before a break.

**For parents** (Parent Portal, protected by the parent password)
- **First-run setup:** the parent creates a password, chooses the child's gender and a female or male reading voice, and decides whether to hide the other gender's puberty topic.
- **Topics:** set each topic to *Show*, *With parent* (needs the parent password to open) or *Hide*. The boy- and girl-specific puberty topics start as *With parent*.
- **Learning Report:** time spent, active days, topics completed, quiz accuracy, topics that need more practice, and pictures of the questions answered wrong most often.
- **Voice:** choose the device voice, pitch and speed for each language, or **record your own voice**. In Recording Mode, each line that would be read aloud appears with a Record button, and your recording then replaces the computer voice for that line.
- **Focus Mode:** for children who get overwhelmed by a busy screen. Lesson pages show one card at a time with large Back/Next buttons, each card is read aloud, and all movement and animations are turned off. Switch it on in the Parent Portal.
- **Game learning profile:** one tap picks a preset (Standard, Errorless starter, Picture-first, Quiet), or tune prompts, text density, tap safety (ignore double taps, ask to confirm, hold to select) and level control yourself. A per-game level lock lets you hold a child at a level.
- **Colour theme:** Cool (calm blue, the default) or Warm (earth tones), under Comfort and routine.
- **Summary and coverage:** a one-page progress summary you can print or save as PDF, copy as text, or download as CSV, plus how many key phrases have your own voice and how many everyday scenes have your own photo.
- **My photos:** replace everyday scenes (home, school, family) with your own photos. Pictures about bodies, the toilet, showering, puberty and unsafe touch cannot be replaced.
- **Backup and offline:** export and restore a backup file, and use the app offline once installed.
- **Parent Handbook** with guidance for sensitive conversations.

**Accessibility**
- Warm colours are used only for "look here" hints, so a warm cue always means help.
- Text and touch targets follow WCAG AA contrast and 44 px minimum sizes.
- Follows the device's *reduce motion* setting.
- Large touch targets, and speaker buttons labelled for screen readers.
- Layout checked on phone (375 px), tablet (820 px) and laptop (1366 px) screens.

## Mini-games and pace

The games are tap-based (no dragging) and show one idea at a time. They are built to move slowly:
- **Four levels:** Stage 0 has two choices and full prompts; Level 3 has four choices and no prompts.
- **Two good rounds in a row:** a child moves up a level only after two rounds at 80% independent accuracy at the same level. One lucky round does not count. A caregiver can pin any game to a level.
- **Prompt fading:** in the Errorless starter the right answer is highlighted at first, then the prompt appears after 2 s, then after 5 s, then not at all.
- **Independent accuracy** means answers that were right the first time without a prompt. This is what the summary and reports show.
- **Calm defaults:** the idle hint waits 45 s and the "Show me" demo starts after 12 s of hesitation. Both can be changed in the Parent Portal.

## Look and feel

The interface is cool blue by default. All colours come from CSS variables (`--nu-*`) at the top of `app/new-ui.css`, with a Warm override under `html[data-msi-theme="warm"]`. The choice is stored as `msiTheme` in `localStorage` and included in backups. When you add UI, use the variables instead of hard-coded hex values, and keep the warm hint colour (`--nu-hint`) for hints only.

## Privacy

Learning progress, profiles, and parent voice recordings stay **on the device that uses the app**. Nothing from the child's lessons is sent to a server unless a parent chooses to submit feedback or a page review in **Parent Portal → Feedback** (which sends only the message, optional reply email, page, language, app version, and screen size to `/api/feedback`).

| Data | Where it is stored |
|------|--------------------|
| Parent password, child profile, topic settings, voice settings | Browser `localStorage` |
| Learning progress and quiz results | Browser `localStorage` (Parent Portal → Learning Report → *Reset progress* clears it) |
| Parent voice recordings | Browser IndexedDB (Parent Portal → Voice → *Delete all recordings*) |

Because of this, progress and recordings do not sync between devices, and clearing the browser's site data erases them. The parent password only keeps young children out of parent areas; it is not account security.

**Camera:** only the **Emotion Mirror** and **Stop! Hand Sign** pages use the camera, and only after the child taps Start. Emotion Mirror reads faces on the device using `face-api`, keeping one temporary photo per feeling in memory for the "All done" screen and deleting them as soon as the child leaves the page. Stop! Hand Sign reads an open palm on the device using MediaPipe Gesture Recognizer (`app/vendor/mediapipe/`, which downloads a ~23 MB hand model the first time the page opens and caches it for offline use) and never captures or keeps photos. Neither page saves, backs up, or sends camera frames anywhere, and the camera turns off when the child leaves the page, switches language/tabs, or finishes. Parents can hide either page with its topic switch in the Parent Portal.

**Microphone:** Balloon Breath (both on the Deep Breathing page and via the **Use my breath** option in the Calm dialog) listens only after the child taps Start. It measures loudness live in memory and never records, stores, or sends sound. The microphone turns off when the child closes the dialog, switches back, hides the tab, changes language, or leaves the page. Pressing and holding the balloon works without a microphone.

---

## Publish on Vercel

1. Push this repository to GitHub (already done).
2. On [vercel.com](https://vercel.com) choose **Add New → Project** and import `ystan35/she-for-asd`.
3. In the project settings:
   - **Root Directory:** `app` (recommended, so the app opens at `https://<your-app>.vercel.app/`)
   - **Framework Preset:** Other
   - **Build Command / Output Directory:** leave empty
4. Under **Git → Production Branch**, choose the branch to publish (for example `main`, or `main-gok7x0` to try it first).
5. Click **Deploy**.

Two `vercel.json` files handle routing:
- `app/vercel.json` serves the app at `/` when the Root Directory is `app`.
- `vercel.json` at the repo root redirects `/` to `/app/test-mini13.html` if the Root Directory is left empty.

> Keep folder and file names inside `api/` free of spaces. Vercel names each serverless function after its path and rejects names with spaces, which is why the app folder is `app` and not `SHE for ASD`.

> Recording a parent's voice needs the microphone, which browsers only allow on `https://` sites. Vercel serves `https://` by default.

### After deploying, check on a real device
- The first launch shows the parent setup screen.
- Lessons read aloud. Voices differ between devices; iPhone/iPad and Android each have their own.
- The phone's Back button steps back inside the app.
- Parent Portal → Voice → Recording Mode can record and play back, especially on iPhone Safari.

### Parent feedback (Vercel + Upstash Redis)

Parents can send feedback from **Parent Portal → 💬 Feedback**, and review lessons page by page with 👍 / 👎 in **Review Mode**. Messages carry the page, language, app version and screen size, but no child information or photos. The serverless function is `app/api/feedback.js`; `api/feedback.js` at the repo root forwards to it, so it works with either Root Directory setting.

One-time setup in Vercel:
1. Open the project → **Storage** → **Create Database** → **Upstash for Redis** (from the Marketplace) → connect it to this project. This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
2. **Settings → Environment Variables** → add `FEEDBACK_ADMIN_KEY` with a long secret. Only your team uses it, to open the **Team inbox** at `https://<your-app>.vercel.app/team.html`.
3. Redeploy.

### Telegram alerts (optional)

General feedback, complaints, bugs and every 👎 page rating are also sent to a Telegram chat as they arrive. Ideas, lesson-content notes, "Other" and 👍 ratings stay in the Team inbox only. Everything is saved in the inbox either way.

1. In Telegram, message **@BotFather** → `/newbot` → follow the steps. Copy the **bot token** it gives you.
2. Create a group for the team, add the bot to it, and send any message in the group (for example `hello`).
3. Open `https://api.telegram.org/bot<TOKEN>/getUpdates` in a browser and copy the `"chat":{"id": ...}` number (group IDs start with `-`).
4. In Vercel → **Settings → Environment Variables**, add `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`, then redeploy.

To check the setup, open `/team.html`, enter the team key and tap **🩺 Check setup & test Telegram**. It shows whether storage and Telegram work, sends a test message, and shows Telegram's exact error if it fails. Alerts are sent even before the database is connected.

### Reply emails (optional)

On `/team.html`, messages where the parent left an email have **✉️ Reply**. The team writes the reply on that page (a greeting in the parent's language is filled in) and the server sends it from one shared team address, so no team member's personal email is used. Parents' email addresses are never shown in full: the team page and Telegram only see a masked form like `i***@gmail.com`. Sent replies are saved under the message and it is marked **✓ Replied**.

One-time setup with a shared team Gmail (free, about 500 emails a day):
1. Create a new Gmail account just for the app, for example `mysafetyisland.team@gmail.com`. Don't use anyone's personal Gmail.
2. In that account, turn on **2-Step Verification** (Google Account → Security).
3. Open https://myaccount.google.com/apppasswords, create an app password named `My Safety Island`, and copy the 16 letters.
4. In Vercel → **Settings → Environment Variables**, add:
   - `GMAIL_USER`: the team Gmail address
   - `GMAIL_APP_PASSWORD`: the 16-letter app password (spaces are fine)
   - `REPLY_FROM_NAME` (optional): defaults to `My Safety Island`
   - `REPLY_TO_EMAIL` (optional): where parents' answers go, if not the team Gmail
5. Redeploy, then use **🩺 Check setup** on `/team.html`. It shows `✅ Reply email: set up (sends from … via gmail)`.

Parents' answers to a reply arrive in the team Gmail inbox.

Other senders also work: [Brevo](https://www.brevo.com) (`BREVO_API_KEY` + `REPLY_FROM_EMAIL`, turn off **Security → Authorised IPs**) or [Resend](https://resend.com) (`RESEND_API_KEY` + `REPLY_FROM_EMAIL`, needs your own domain). If Gmail is set up, it is used first.

To change which messages are forwarded, edit `NOTIFY_CATEGORIES` in `app/api/feedback.js`.

Until the database is connected, feedback is kept on the device and sent automatically later. The function keeps the newest 5,000 messages and allows 10 messages per minute from each address.

## Run locally

Open `app/test-mini13.html` in a browser. Most features work straight from the file.

To test it exactly as Vercel serves it, including the microphone, run a local web server:

```bash
cd app
python3 -m http.server 8000
# open http://localhost:8000/test-mini13.html
```

To see the first-run setup again, clear the site data in the browser (Settings → Privacy → Site data), or run `localStorage.clear()` in the browser console.

## Project structure

```
.
├── README.md
├── server.js                   # Express server for local/container hosting
├── vercel.json                 # redirect & headers when deploying from the repo root
├── api/feedback.js             # forwards to app/api/feedback.js when Root Directory is empty
├── tests/run.js                # end-to-end tests (see Development)
├── docs/                       # navigation design report, sitemaps and research notes
└── app/
    ├── test-mini13.html        # main app entry point (HTML, translations, core views)
    ├── css/app.css             # base responsive styles
    ├── new-ui.css              # cool/warm theme variables, desktop sidebar layout, mobile header
    ├── js/                     # modular lesson, comfort, analytics, audio & offline modules
    ├── games.js, crumbs.js     # mini-games engine and breadcrumb navigation
    ├── icon-*.png / .jpg       # badge icons (200 px) and large portal icons (1024 px)
    ├── icons/                  # app install (PWA) icons
    ├── icons.js, sw.js         # visual icons and offline PWA service worker
    ├── team.html               # Team inbox (team key required; not linked from the app)
    ├── package.json            # nodemailer, used to send reply emails through Gmail
    ├── vercel.json             # serves the app at "/" when Root Directory = "app"
    ├── api/feedback.js         # feedback serverless function
    ├── *.jpg                   # lesson pictures, named by section (e.g. "2.2 highfive.jpg" = module 2.2)
    └── Before.m4a, After.m4a   # voice-change audio examples
```

**Editing content**
- Text in all three languages lives in the `translations` object (`en`, `my`, `zh`) inside `test-mini13.html`. Keep the same keys in every language.
- Images are referenced by file name. If you rename an image, update its references in the HTML.
- If you change a sentence that a parent has already recorded, that line needs recording again (recordings match the exact wording).
- Keep images at most about 1200 px wide, as JPEG, so the app stays quick to load on mobile data.

## Development

```bash
npm install                # installs express, d3 and nodemailer
npm start                  # serves the app locally (node server.js)
npm run lint               # syntax-checks the server and the feedback API
```

End-to-end tests run the real app in Chromium with Playwright (about 108 checks: every page in every language, quizzes, games, the feedback API, accessibility and offline behaviour):

```bash
cd tests
npm install
npx playwright install chromium   # first time only
npm test
```

One test ("msiUseRec=false must remain unchecked after reload") is known to fail now and then. If it is the only failure, run the suite again.

**When you change anything in `app/`:** bump the cache name (`msi-offline-v<N>`) in **both** `app/sw.js` and `app/js/offline-and-backup.js`, and list any new file in `app/offline-assets.json`. Otherwise installed copies keep serving the old files.

**Replacing icons:** keep the same file names and pixel sizes (200 px PNG badges, 1024 px JPG portal icons) so no code needs to change.

## Browser support

Current Chrome, Edge, Safari (iOS/iPadOS 15+) and Firefox. Voice-over uses the browser's built-in speech (Web Speech API), so the available voices depend on the device. If a device has no male or female voice for a language, the app raises or lowers the pitch instead.
