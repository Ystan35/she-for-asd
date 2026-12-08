# My Safety Island: 2-minute intro video

**Audience:** lecturers / assessment panel · **Voice:** AI premade (Edge TTS, English) · **Frame:** desktop (1440×810) in a browser window on a 16:9 1080p canvas, scene label on the left, subtitles below · **Story:** Adam's day, then the parent's view
**Do not show:** body-part or puberty pictures (Modules 1 and 4 appear only as menu tiles)
**Demo data:** seeded into a throwaway browser profile only

About 285 words of narration at roughly 145 words per minute ≈ 2:00.

| # | Time | On screen | Narration (voice-over) | Side caption |
|---|------|-----------|------------------------|--------------|
| 1 | 0:00–0:10 | Title card: *My Safety Island: SHE for ASD*, tagline, soft music | Every child deserves to understand their body, their feelings and their safety. For autistic children, most sexuality and health education moves too fast, says too much, and looks too busy. | Problem |
| 2 | 0:10–0:22 | App home screen, then the island and module tiles; slow pan over all 5 modules | So we built My Safety Island. A calm, picture-led web app that teaches body safety, emotions, puberty and relationships in five short modules. | 5 modules · 22 games |
| 3 | 0:22–0:40 | Module 2 lesson: Adam taps 🔊, the line is read aloud; the Safe-Touch traffic light (green, yellow, red) | Meet Adam. Each lesson shows one idea at a time, with a picture, and every line can be read aloud. Here he learns the safe-touch traffic light: green is OK, yellow means ask, red means say no and tell a trusted adult. | Read-aloud · one idea per card |
| 4 | 0:40–0:58 | A mini-game: two choices at Stage 0, then the highlighted answer (prompt fading); then the idle hint (blur + "Tap here") | Practice happens in twenty-two tap-only mini-games. No dragging, no time pressure. Games start with two choices and a highlighted answer, then fade the help away. Adam moves up a level only after two good rounds in a row. And if he goes quiet, a gentle hint shows him where to tap. | Prompt fading · tap-only |
| 5 | 0:58–1:10 | Module 3 emotions: emotion matching, then the Calm button with the breathing ring | Feelings matter too. Adam names emotions, matches them to faces, and when it all gets too much, the Calm button opens a breathing ring to help him settle. | Emotions · Calm button |
| 6 | 1:10–1:35 | Parent Portal: password screen → topic controls (Show / With parent / Hide) → Learning Report with stats → Focus Mode toggle → voice recording | Behind a parent password, the Parent Portal puts families in control. Parents choose which topics show, which need them present, and which stay hidden. The Learning Report shows time spent, accuracy, and the questions Adam finds hardest. Parents can turn on Focus Mode, switch themes, or record their own voice so lessons sound like home. | Parent Portal |
| 7 | 1:35–1:48 | Language switch EN → BM → 中文 on the same page; quick shot of the offline / installed app | It works in English, Bahasa Melayu and Chinese, on phones, tablets and laptops, and keeps working offline. | Trilingual · offline |
| 8 | 1:48–2:00 | Privacy line on screen, then the closing card: team, course, URL | And everything stays on the device. No sign-up, no tracking. My Safety Island: a safe place to learn. | [Team names] · [Course] · [URL] |

## Shot capture notes (for the Playwright recording)
- Each scene is recorded as its own clip (`clips/0N-*.webm`), slightly longer than its narration, and trimmed during assembly.
- Clicks are slow (about 600 ms of hover before each click) so viewers can follow them; no cursor jitter.
- Seeded localStorage: parent password set, child "Adam", male voice, about 5 active days, 9 topics done, 78% accuracy.
- Music: a soft ambient bed made locally with ffmpeg (no download needed), under the voice at about −22 dB.
