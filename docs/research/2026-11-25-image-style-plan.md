# Image style plan (2026-11-25): option 3

Follows `2026-11-25-image-style-audit.md`. Decision: fix the style giveaway now (A), and run a small photo-real test (B) to compare with the cartoon version with real learners.

## What the audit really needs fixed

A style giveaway only matters when picture style lines up with the answer. Checked against `scenarioData` and the game files:

| Game | Giveaway? | Why |
|---|---|---|
| 2-1-sort (Green / Yellow / Red) | **Yes, severe** | Every Green picture is a photo; every Red picture is a cartoon. "Cartoon = red" scores full marks. |
| 2-1-types | Weak | Harmful is a cartoon, Medical is a photo, so a child can partly guess. Revisit after the pilot. |
| 1-2-place | Weak | Mixed photo / illustration across both answers. Fixed by B below. |
| 5-1-people, 5-1-touch, 2-3, 2-4 | Not a giveaway | One picture per answer, or each picture is matched to its own label. Styles differ but do not predict the answer. |
| 3-1, 3-2, 4-1 | No | One style throughout. |

Red pictures (private-part touching, forced touch) stay as illustrations. They are not recreated as photo-real.

## A. Make Green / Yellow / Red one style (cartoon, Adam style)

Replace the 5 Green photos used by the game with new pictures in the same flat style as the existing Yellow and Red pictures. Keep the old photos in `_backup_old_images/`, and keep the old photos for the lesson pages unless the user decides otherwise (the new ones go in under new names, and the game uses them).

Send each as: `Create an image: ` + prompt + STYLE (from `prompts-remaining.md`). Attach `refs/REF-A-M.png` (Adam). Mum stays neutral (no headscarf or baju kurung). Square 1:1, no text in the image.

| # | New file (suggested) | Prompt |
|---|---|---|
| A1 | `2.2 suncream c.jpg` | Adam at a sunny beach, Mum gently puts sun cream on his nose, both smiling calmly. Adam has his eyes closed and looks relaxed. |
| A2 | `2.2 highfive c.jpg` | Adam and a boy his age give each other a high five in a school playground, both smiling. |
| A3 | `2.2 standup c.jpg` | A boy has fallen on the playground. Adam holds out a hand and helps him stand up, both calm and friendly. |
| A4 | `2.1 dentist c.jpg` | A dentist in a mask looks at Adam's teeth in a bright clinic. Adam sits calmly in the chair with his mouth open. His mother stands beside him smiling. Background: `refs/BG-CLINIC.png`. |
| A5 | `2.2 doctor c.jpg` | A doctor in a white coat listens to Adam's chest with a stethoscope in a bright clinic, while a parent stands beside him. Adam sits calmly. Background: `refs/BG-CLINIC.png`. |

Then change the game's `SAFE.green` list in `app/games.js` to the new file names. The girl swap follows the existing `GIRL_IMAGES` method.

## B. Photo-real test (not a replacement): Public / Private place

This game has no sensitive scenes, so it can be tested without risk. Two of its four pictures are already photo-style (shower public, shower private). Make the other two photo-real in the same look, to give an all-photo version to compare with the cartoon version.

Send as: `Create a photo-real image: ` + prompt. No attachment. No people's faces needed.

| # | New file (suggested) | Prompt |
|---|---|---|
| B1 | `1.2 classroom photo.jpg` | A real-looking photograph of a bright primary school classroom with children in school uniform sitting at desks, a teacher at the whiteboard. Natural light, 1:1 composition, no text visible. |
| B2 | `1.2 bedroom photo.jpg` | A real-looking photograph of a tidy child's bedroom with the door closed, a made bed and a desk. Soft natural light, no people, 1:1 composition, no text visible. |

In the app: keep the cartoon pictures. Add the photo set as a second set (for example, `1-2-place-photo`) only for the test, so the cartoon version stays the default.

## Review before anything goes in the app

- Contact sheet of every new image next to the one it replaces, as before (`img/app/_review_sheet.jpg`).
- The user approves each picture; Gemini results are never put in the app automatically.
- Check each for: no extra people, fully clothed, no text or brand names, nothing frightening, calm faces.

## Gemini notes (from earlier runs)

- Gemini web app, paid plan, driven through Claude in Chrome. Limit about 17-26 images per window; a new chat fixes empty answers.
- 7 pictures are needed in total (5 + 2), so one window is enough.
