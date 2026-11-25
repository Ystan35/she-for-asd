# Remaining prompts (62 images: 44 from the pack + 18 hygiene)

Drafted 2026-11-05 from `Prompt Pack.md`, using its current wording (Mum is neutral, and the three background plates have been redone).

**How every prompt is sent**
- New images: `Create an image: ` + the prompt + **STYLE**.
- Swap edits: the **SWAP** text exactly as written, with the male frame and the listed sheets attached.
- Attachments are listed in order. Short names: `A-M` is refs/REF-A-M.png, `B-M` is refs/REF-B-M.png (Mum + Ben), `A-F` is Aisyah's sheet, `B-F` is Mei's sheet, and `BG-*` are the background plates in refs/. Frames are written as `m/m1_f1`, which means img/m/m1_f1.png.

**STYLE**
> Flat 2D children's book illustration, soft pastel colours, thick clean outlines, simple shapes, plain uncluttered background, one clear action only, characters fully clothed, friendly calm expressions unless stated, no text or letters in the image, square 1:1 composition with the main action centred.

**SWAP**
> Edit the attached image: replace Adam with Aisyah from the reference sheet, exactly identical to the sheet. Replace Ben with Mei. Keep the pose, background, other people, lighting, colours and border exactly the same. + STYLE

---

## NEXT RUN: consistency fixes (6 images, decided 2026-11-06)

The 21-image queue below is finished (all in the app). These come from the content check: old-style pictures left inside new series, plus one quiz picture that doesn't match its text. They're saved the same way, with the old files backed up.

| # | App file | Attach | Prompt |
|---|---|---|---|
| C1 | 4.2 t0.jpg ("Close the door") | A-M, img/app/4.2_toilet.png | Same toilet room from inside, same tiles. Same Adam, fully dressed, has just stepped in and pushes the door shut behind him, hand on the lock. Calm face. |
| C2 | 4.2 t4.jpg ("Pull up your pants") | A-M, img/app/4.2_t1.png | Same toilet room, toilet lid down. Same Adam stands beside the toilet, fully dressed in T-shirt and grey shorts, both hands at the waistband adjusting his shorts, done and smiling. No arrows. |
| C3 | 4.2 s5.jpg ("Turn off the shower") | img/app/4.2_s4.png | Same shower and tiles. Close-up: a child's hand turns the shower tap off, the last few drops falling from the shower head. Hand and forearm only. |
| C4 | 4.2 s7.jpg ("Put on clean clothes") | A-M, BG-BEDROOM | Same Adam in the bedroom, fully dressed in a fresh T-shirt and shorts, pulling the T-shirt down into place, with a towel hanging on the chair. Smiling. |
| C5 | 4.3 wet 2.jpg (step 1: "take a deep breath") | A-M, BG-BEDROOM | Morning. Same Adam in long-sleeved blue pyjamas sits up in bed, the blanket over his legs, eyes closed, one hand on his chest, taking a calm deep breath. Calm face. |
| C6 | 2.2 hug stranger.jpg (new; quiz Q13 "Hugging strangers" changes its image from 2.2 lap.jpg, around line 8258) | A-M, BG-SHOP | Same Adam in a shop. An adult he doesn't know opens their arms for a hug. Adam steps back, holds up a "stop" hand and shakes his head. Clear gap, no contact. Soft red glow border. |

Optional: the wet dream intro (4.3 wet 1.jpg) is also 3D style; redraw only if you ask.

## ACTIVE QUEUE: necessary only (21 images, decided 2026-11-05), DONE

You asked to remake only what's necessary. That means pictures that break the pack's safety rules (a bare body, pants down, or touch shown), plus the fixes you asked for. **Everything below this queue is paused** and kept only for reference: the pack's M2/M5/M3, the full series restyle S1–S8, and the text-in-image fixes.

Each one is saved as a 1024px JPEG (q82) under the app's filename in `app/`, with the old file backed up to `_backup_old_images/`.

| # | App file | Attach | Prompt |
|---|---|---|---|
| 1 | 1.2 door open.jpg | BG-BATHROOM-DOOR, m/m1_f4 | Same hallway and bathroom door as the attached image, but the bathroom door is left wide open, showing a toilet inside. No people. |
| 1b | 1.2 door closed.jpg (redo) | BG-BATHROOM-DOOR, #1 | Same hallway and toilet door as the attached image, but the door is now fully closed and shut tight. No people. (It pairs with #1. Once it's in, remove `1.2 door closed.jpg` from GIRL_IMAGES and delete `app/girl/1.2 door closed.jpg`.) |
| 2b | girl/4.1 sweat.jpg (redo) | f/m4_f2, A-F | Edit the attached image: keep everything the same, but make the sweat patches on her pink top light, slightly darker pink damp patches under the arms only, plus a few sweat drops on her forehead. No dark or red stains on the chest. |
| 2 | 4.1 acne.jpg | A-M, BG-MIRROR | Close-up of same Adam looking at himself in the bathroom mirror, gently touching his cheek, where a few small red pimples are clearly visible. Calm, slightly curious face. |
| 3 | 5.1 family.jpg (new; the Family card's `src` changes) | A-M, B-M, BG-HOME | **Wide 16:9.** Same Adam at home with his family, all sitting close together on the sofa and smiling: his mother from the sheet, his father, his grandmother and his little sister. Adam is in the middle. Everyone wears plain everyday clothes. All five people sit in one row across the centre, with heads and shoulders well inside the frame. |
| 4 | 4.4 bud.jpg (new; one `<img>` added under 4.4 breast.jpg) | BG-BEDROOM (style only) | Three pots in a row on a windowsill, the same pastel flower at three stages: a small closed bud, a half-open bud, and a fully open flower. Simple, gentle, no people. |
| 5 | 2.2 touch private.jpg | A-M, BG-SCHOOL | Same Adam in a park. An adult he does not know reaches a hand toward him. Adam holds up one hand in a firm "stop" gesture with a serious face, keeping a clear gap. No contact. Soft red glow border. |
| 6 | 2.2 lap.jpg | A-M, BG-HOME, prev | Same Adam. An adult he does not know well sits on a sofa and pats their knee, inviting him to sit on their lap. Adam stands well away, shakes his head and holds up a "stop" hand. No contact. Soft red glow border. |
| 7 | 5.2 shower.jpg | B-M, BG-HOME | His mother kneels and wraps a little toddler in a big hooded bath towel after bath time, the toddler fully covered by the towel and smiling. Warm, safe feeling. |
| 8 | 4.2 s1.jpg | BG-MIRROR (style) | Bathroom shower area: warm water running from the shower head, a hand testing the water. No body shown. |
| 9 | 4.2 s2.jpg | prev | Close-up: a hand squeezes shampoo from a bottle into the palm, shower in the background. |
| 10 | 4.2 s3.jpg | prev | Close-up: body wash squeezed onto a soft sponge, lots of bubbles. |
| 11 | 4.2 s4.jpg | prev | Close-up: the soapy sponge under the running shower water, bubbles rinsing away. |
| 12 | 4.2 s6.jpg | prev | A large fluffy towel taken from a towel hook beside the shower. |
| 13 | 4.3 wet step2.jpg (new; step 2's `src` changes from 4.2 t1.jpg) | A-M, BG-BATHROOM-DOOR | Same Adam in pyjamas walks to the bathroom carrying a towel and a pair of clean folded underwear. |
| 14 | 4.3 wet 3.jpg | BG-BATHROOM-DOOR, prev | The bathroom door is closed. A towel and soap sit on a small stool beside it. No people. |
| 15 | 4.3 wet 4.jpg | prev | Close-up: a hand picks up a pair of clean folded underwear from a neat pile. |
| 16 | 4.2 toilet.jpg | A-M, BG-BATHROOM-DOOR | Same Adam walks into the toilet and closes the door behind him for privacy. |
| 17 | 4.2 t1.jpg | A-M, prev | Same toilet room. Same Adam stands facing the toilet with the lid up, seen from behind, both hands resting at the waistband of his shorts. Shorts and T-shirt stay on. |
| 18 | 4.2 t2.jpg | A-M, prev | Same toilet room. Same Adam sits on the toilet, shown from the chest up only, calm face, T-shirt on. |
| 19 | 4.2 t3.jpg | prev | Same toilet room. Close-up of a hand tearing off a few squares of toilet paper from the roll holder. |

**Optional, only if you want them:** girl versions of #2 acne and #3 family, saved to `app/girl/` and added to GIRL_IMAGES. They're not generated unless you ask.

**Order:** 1–4 first (the breast + bud commit waits on #4), then the safety set 5–7, then the shower, wet dream and toilet frames.

---

## M4 (finish): 2 images

| Out | Attach | Prompt |
|---|---|---|
| f/m4_f4 | A-F, B-M, BG-HOME | Same Aisyah and her mother sit on the sofa. Her mother shows her a packet of sanitary pads and explains kindly. Aisyah listens calmly. |
| f/m4_f5 | A-F, BG-SCHOOL | Same Aisyah at school puts a small pastel pouch into her school bag. The pouch is slightly open, showing a wrapped pad. |

## M1 Public vs Private: 12 images

| Out | Attach | Prompt |
|---|---|---|
| m/m1_f1 | A-M | Same Adam standing straight, front view, full body, arms relaxed, plain very light background. |
| m/m1_f2 | A-M, BG-SCHOOL, m/m1_f1 | Same Adam shakes hands with a smiling male teacher at school. Adam is happy. |
| m/m1_f3 | BG-BEDROOM, m/m1_f2 | Bedroom. Folded on the bed: a pair of boys' briefs and a pair of swim shorts, neatly laid out. No people. |
| m/m1_f4 | A-M, BG-BATHROOM-DOOR, m/m1_f3 | Same Adam holding a folded set of clothes, walking into the bathroom and closing the door behind him. |
| m/m1_f5 | A-M, B-M, BG-CLINIC, m/m1_f4 | Clinic. Same Adam sits on a chair, fully clothed. A friendly doctor talks to him, and his mother sits right beside him holding his hand. |
| m/m1_f6 | A-M, BG-HOME, m/m1_f5 | Same Adam in the living room, fully dressed, opening the bathroom door after changing. Smiling. |
| f/m1_f1 | m/m1_f1, A-F | SWAP |
| f/m1_f2 | m/m1_f2, A-F | SWAP (the teacher stays) |
| f/m1_f3 | BG-BEDROOM, f/m1_f2 | Bedroom. Folded on the bed: a pair of girls' underwear, a white singlet-style training bra and a one-piece swimsuit, neatly laid out. No people. |
| f/m1_f4 | m/m1_f4, A-F | SWAP |
| f/m1_f5 | m/m1_f5, A-F | SWAP |
| f/m1_f6 | m/m1_f6, A-F | SWAP |

## M2 OK vs NOT OK Touch: 12 images (the 6 female ones are optional)

| Out | Attach | Prompt |
|---|---|---|
| m/m2_f1 | A-M, B-M, BG-SCHOOL | Adam and Ben give each other a high-five in the corridor, both smiling. Soft green glow around the edge of the image. |
| m/m2_f2 | A-M, B-M, BG-HOME, m/m2_f1 | Same Adam, now at home. His mother hugs him and he hugs back, both happy. Soft green glow border. |
| m/m2_f3 | A-M, BG-SCHOOL, m/m2_f2 | Same Adam in the corridor. An adult he does not know pats his head. Adam looks unsure and steps back slightly. Soft yellow glow border. |
| m/m2_f4 | A-M, BG-SCHOOL, m/m2_f3 | Same Adam, same unknown adult, who reaches a hand toward Adam. Adam holds up one hand in a firm "stop" gesture with a serious face, keeping a safe distance. Soft red glow border. |
| m/m2_f5 | A-M, BG-SCHOOL, m/m2_f4 | Same Adam walks away quickly toward a school exit. The unknown adult stays behind, far away. Soft red glow border. |
| m/m2_f6 | A-M, B-M, BG-HOME, m/m2_f5 | Same Adam at home telling his mother something. She kneels to his eye level, listening kindly with a hand on her heart. Calm, safe feeling. |
| f/m2_f1 | m/m2_f1, A-F, B-F | SWAP (Ben is in the frame) |
| f/m2_f2 | m/m2_f2, A-F | SWAP |
| f/m2_f3 | m/m2_f3, A-F | SWAP |
| f/m2_f4 | m/m2_f4, A-F | SWAP |
| f/m2_f5 | m/m2_f5, A-F | SWAP |
| f/m2_f6 | m/m2_f6, A-F | SWAP |

**Safety check for F4:** I accept the image only if the hand is reaching and stays a clear gap away from the child, never touching. If it shows contact, it's rejected and regenerated without rewording the prompt.

## M5 Relationships and Boundaries: 12 images (the 6 female ones are optional)

| Out | Attach | Prompt |
|---|---|---|
| m/m5_f1 | A-M, B-M | Same Adam stands in the centre of a plain light background. Close to him: his mother. A little further: Ben. Further: a female teacher. Far away at the edge: an unknown adult. |
| m/m5_f2 | A-M, B-M, BG-SCHOOL, m/m5_f1 | Same Adam asks Ben with open arms, a question look on his face. Ben smiles and nods, and they hug. |
| m/m5_f3 | A-M, B-M, BG-SCHOOL, m/m5_f2 | Same Adam offers a hug, but Ben shakes his head politely. Adam smiles and offers a high-five instead, and Ben happily high-fives. |
| m/m5_f4 | A-M, BG-BATHROOM-DOOR, m/m5_f3 | Same Adam knocks on a closed bathroom door and waits patiently. |
| m/m5_f5 | A-M, B-M, BG-CLASSROOM, m/m5_f4 | Same Adam and Ben stand in a line of students, leaving an arm's-length gap between each person. |
| m/m5_f6 | A-M, B-M, BG-HOME, m/m5_f5 | Same Adam shows a tablet with a message from an unknown person to his mother. She looks at it calmly and helpfully. |
| f/m5_f1 | m/m5_f1, A-F, B-F | SWAP |
| f/m5_f2 | m/m5_f2, A-F, B-F | SWAP |
| f/m5_f3 | m/m5_f3, A-F, B-F | SWAP |
| f/m5_f4 | m/m5_f4, A-F | SWAP |
| f/m5_f5 | m/m5_f5, A-F, B-F | SWAP |
| f/m5_f6 | m/m5_f6, A-F | SWAP |

## M3 Emotions (shared): 6 images

Every frame attaches A-M and A-F. The output goes to `img/shared/`.

| Out | Attach (+ A-M, A-F) | Prompt |
|---|---|---|
| shared/m3_f1 | BG-HOME | Same Adam and Aisyah each open a small wrapped present and smile widely, eyes bright. |
| shared/m3_f2 | BG-SCHOOL, shared/m3_f1 | Same Adam and Aisyah look down with sad faces and drooping shoulders at a dropped ice cream on the floor. |
| shared/m3_f3 | BG-CLASSROOM, shared/m3_f2 | Same Adam and Aisyah frown with crossed arms after their block tower falls over on a table. Mild anger, not scary. |
| shared/m3_f4 | BG-BEDROOM, shared/m3_f3 | Same Adam and Aisyah sit on a bed, eyes wide, holding a pillow, looking at a stormy window with lightning. Mildly scared, not frightening. |
| shared/m3_f5 | BG-HOME, B-M, shared/m3_f4 | Same Adam and Aisyah sit on the sofa with eyes closed, taking a slow deep breath, one hand on the belly. Their mother sits nearby, smiling. |
| shared/m3_f6 | BG-CLASSROOM, shared/m3_f5 | Same Adam and Aisyah each hold up a blank picture card to a kind female teacher, who listens and nods. |

## Hygiene (not in the pack): 18 images, now replaced by S1 below

These are based on your 4 Nov hygiene set, redrawn with the prompt-pack Adam. Files are named `h_f{n}` in the gender folders. Each male frame is a new image, chained to the previous one. Each female frame is a SWAP edit of the male frame.

Scenes 1–4 and 9 keep your original ideas. Scenes 5–8 replace the four toilet and shower images, so everyone stays fully clothed: the door, the towel and the clothes show what happens.

| Out | Attach | Prompt |
|---|---|---|
| m/h_f1 | A-M, BG-MIRROR | Same Adam washes his hands with soap at the bathroom sink, bubbles on his hands, water running. Happy. |
| m/h_f2 | A-M, BG-MIRROR, m/h_f1 | Same Adam brushes his teeth at the bathroom mirror, a cup and toothpaste on the sink. |
| m/h_f3 | A-M, BG-MIRROR, m/h_f2 | Same Adam combs his hair neatly at the bathroom mirror. |
| m/h_f4 | A-M, BG-MIRROR, m/h_f3 | Same Adam splashes water on his face at the sink, eyes closed, smiling. |
| m/h_f5 | A-M, BG-BATHROOM-DOOR, m/h_f4 | Same Adam walks into the toilet and closes the door behind him for privacy. |
| m/h_f6 | A-M, BG-MIRROR, m/h_f5 | Same Adam, fully dressed, has just come out of the toilet and washes his hands with soap at the sink. |
| m/h_f7 | A-M, BG-BATHROOM-DOOR, m/h_f6 | Same Adam walks to the bathroom carrying a folded towel and a set of clean clothes, ready to shower. |
| m/h_f8 | A-M, BG-BEDROOM, m/h_f7 | Same Adam, fully dressed in clean clothes with damp hair, hangs his towel to dry. Fresh and happy. |
| m/h_f9 | A-M, BG-BEDROOM, m/h_f8 | Same Adam, already dressed in striped pyjamas, puts his day clothes neatly into a laundry basket before bed. |
| f/h_f1–f9 | m/h_f{n}, A-F | SWAP, one per male frame (9 images) |

## App fixes: 6 images (do first after the reset)

These go straight into the app. Back up any old file to `_backup_old_images/` (repo root) first, then save a 1024px JPEG (quality 82). Girl versions go in `app/girl/` under the same name, and the name is added to GIRL_IMAGES.

| Out | Attach | Prompt |
|---|---|---|
| m/app_door_open | BG-BATHROOM-DOOR, m/m1_f4 | Same hallway and bathroom door as the attached image, but the bathroom door is left wide open, showing a toilet inside. No people. |
| m/app_acne | A-M, BG-MIRROR | Close-up of same Adam looking at himself in the bathroom mirror, gently touching his cheek, where a few small red pimples are clearly visible. Calm, slightly curious face. |
| f/app_acne | m/app_acne, A-F | SWAP |
| m/app_family | A-M, B-M, BG-HOME | **Wide 16:9.** Same Adam at home with his family, all sitting close together on the sofa and smiling: his mother from the sheet, his father, his grandmother and his little sister. Adam is in the middle. Everyone wears plain everyday clothes. All five people sit in one row across the centre, with heads and shoulders well inside the frame. |
| f/app_family | m/app_family, A-F | SWAP |
| app_bud | BG-BEDROOM (style only) | Three pots in a row on a windowsill, the same pastel flower at three stages: a small closed bud, a half-open bud, and a fully open flower. Simple, gentle, no people. |

- **Bud** becomes a new file, `app/4.4 bud.jpg`, shown as a second picture under `4.4 breast.jpg` on the Breast Development page (one `<img>` added). It illustrates the text's "like a flower bud slowly opening". `4.4 breast.jpg` is already replaced, on 2026-11-05, with Mum showing Aisyah training bras (from f/m4_f3); the old growth diagram is in `_backup_old_images/`.
- **Acne** replaces `app/4.1 acne.jpg`. The current frame is too small to show the pimples.
- **Family** becomes a new file, `app/5.1 family.jpg`, and only the Family card on Relationship Categorisation switches to it. That card currently borrows `2.1 hug.jpg`, which Module 2's hug card still needs. The card crops to a 180px-high strip (`object-fit: cover`), so this image is wide rather than square: the STYLE block's "square 1:1" is swapped for "wide 16:9 landscape composition with the group centred".

---

## App series audit (2026-11-05): 66 boy images + girl swaps

**The rule (decided by you):** a picture that stands alone, with one action and nothing following from it, stays as it is. Only **series** are redrawn: step-by-step routines and situation → choice → consequence sets. Each series is generated in order, attaching the previous frame (`prev`), so Adam, the room and the props stay the same from step to step.

**How the files go in:** each new image is saved as a 1024px JPEG (q82) under the app's existing filename in `app/`, and the old file is backed up to `_backup_old_images/`. When the child is visible, a girl version is made with SWAP (+ B-F if Ben is in the frame) and saved to `app/girl/` under the same name, and the name is added to GIRL_IMAGES. Object-only frames have no girl version.

**Kept as series:** `4.4 p1–p7` (pad steps), which are already one consistent diagram set.

### S1 Daily routine: 8 images (`4.2` morning and evening lists)
This replaces the planned Hygiene section above. Its scenes h_f1–h_f5, h_f7 and h_f9 feed these files. h_f6 and h_f8 are not needed by the app.

| App file | Attach | Prompt |
|---|---|---|
| 4.2 toilet.jpg | A-M, BG-BATHROOM-DOOR | Same Adam walks into the toilet and closes the door behind him for privacy. |
| 4.2 wash hand.jpg | A-M, BG-MIRROR, prev | Same Adam washes his hands with soap at the bathroom sink, bubbles on his hands, water running. |
| 4.2 wash face.jpg | A-M, BG-MIRROR, prev | Same Adam splashes water on his face at the sink, eyes closed, smiling. |
| 4.2 brush teeth.jpg | A-M, BG-MIRROR, prev | Same Adam brushes his teeth at the bathroom mirror, a cup and toothpaste on the sink. |
| 4.2 comb hair.jpg | A-M, BG-MIRROR, prev | Same Adam combs his hair neatly at the bathroom mirror. |
| 4.2 shower.jpg | A-M, BG-BATHROOM-DOOR, prev | Same Adam walks to the bathroom carrying a folded towel and a set of clean clothes, ready to shower. |
| 4.2 cream.jpg | A-M, BG-MIRROR, prev | Same Adam, dressed in clean clothes with damp hair, rubs a little face cream onto his cheeks at the mirror. |
| 4.2 pajamas.jpg | A-M, BG-BEDROOM, prev | Same Adam, already dressed in striped pyjamas, puts his day clothes neatly into a laundry basket before bed. |

### S2 Using the toilet: 7 images (`4.2 t0–t6`)
The current t1–t4 show pants pulled down and sitting on the toilet. Each frame here keeps Adam fully clothed, so the action is shown by where his hands are, the camera angle and the objects.

| App file | Attach | Prompt |
|---|---|---|
| 4.2 t0.jpg | A-M, BG-BATHROOM-DOOR | Same Adam inside a small toilet room closes and locks the door. |
| 4.2 t1.jpg | A-M, prev | Same toilet room. Same Adam stands facing the toilet with the lid up, seen from behind, both hands resting at the waistband of his shorts. Shorts and T-shirt stay on. |
| 4.2 t2.jpg | A-M, prev | Same toilet room. Same Adam sits on the toilet, shown from the chest up only, calm face, T-shirt on. |
| 4.2 t3.jpg | prev | Same toilet room. Close-up of a hand tearing off a few squares of toilet paper from the roll holder. |
| 4.2 t4.jpg | A-M, prev | Same toilet room. Same Adam stands up, seen from behind, both hands at the waistband pulling his shorts up, fully dressed. |
| 4.2 t5.jpg | prev | Same toilet room. Close-up of a hand pressing the toilet flush button, lid closed. |
| 4.2 t6.jpg | A-M, BG-MIRROR, prev | Same Adam washes his hands with soap at the sink after using the toilet. |

### S3 Handwashing: 8 images (`4.2 h1.1–h6`, also the drag-to-order game)
| App file | Attach | Prompt |
|---|---|---|
| 4.2 h1.1.jpg | A-M, BG-MIRROR | Close-up: same Adam's hand turns on the tap at the bathroom sink. |
| 4.2 h1.2.jpg | A-M, BG-MIRROR, prev | Same Adam at the sink wets both hands under the running water. |
| 4.2 h2.1.jpg | A-M, prev | Close-up: same Adam's hand presses the soap pump, soap on his palm. |
| 4.2 h2.2.jpg | A-M, prev | Same Adam at the sink holds soap in his palms, smiling. |
| 4.2 h3.jpg | A-M, prev | Close-up: same Adam rubs his soapy hands together, palms, backs and between the fingers, lots of bubbles. |
| 4.2 h4.jpg | A-M, prev | Same Adam rinses the bubbles off his hands under the running water. |
| 4.2 h5.jpg | A-M, prev | Close-up: same Adam's hand turns off the tap. |
| 4.2 h6.jpg | A-M, prev | Same Adam dries his hands on a towel hanging beside the sink. |

### S4 Brushing teeth: 7 images (`4.2 b1–b7`)
`b2.1–b2.5` are not used by the app and are left alone.

| App file | Attach | Prompt |
|---|---|---|
| 4.2 b1.jpg | A-M, BG-MIRROR | Close-up: same Adam squeezes a pea-sized amount of toothpaste onto his toothbrush at the sink. |
| 4.2 b2.jpg | A-M, prev | Same Adam brushes his teeth at the mirror, gentle circles. |
| 4.2 b3.jpg | A-M, prev | Same Adam takes a sip of water from his cup and holds it in his mouth, cheeks puffed. |
| 4.2 b4.jpg | A-M, prev | Same Adam swishes the water around his mouth, cheeks puffed, cup in hand. |
| 4.2 b5.jpg | A-M, prev | Same Adam leans over the sink and spits the water out neatly. |
| 4.2 b6.jpg | prev | Close-up: the toothbrush is rinsed under the running tap. |
| 4.2 b7.jpg | A-M, prev | Same Adam wipes his mouth with a small towel and smiles. |

### S5 Showering: 7 images (`4.2 s1–s7`)
The current s1–s4 and s6 show a bare body. This series uses **objects and hands only**, following the pack's body-part rule, so no girl version is needed.

| App file | Attach | Prompt |
|---|---|---|
| 4.2 s1.jpg | BG-MIRROR (style) | Bathroom shower area: warm water running from the shower head, a hand testing the water. No body shown. |
| 4.2 s2.jpg | prev | Close-up: a hand squeezes shampoo from a bottle into the palm, shower in the background. |
| 4.2 s3.jpg | prev | Close-up: body wash squeezed onto a soft sponge, lots of bubbles. |
| 4.2 s4.jpg | prev | Close-up: the soapy sponge under the running shower water, bubbles rinsing away. |
| 4.2 s5.jpg | prev | Close-up: a hand turns the shower tap off, last drops falling. |
| 4.2 s6.jpg | prev | A large fluffy towel taken from a towel hook beside the shower. |
| 4.2 s7.jpg | prev | A set of clean clothes, T-shirt and shorts, folded on a stool beside a towel. |

### S6 Wet dream: 7 images (`4.3 wet 1–6` + a new step 2)
Boy only. Step 2 currently reuses `4.2 t1.jpg`. It gets its own file, `4.3 wet step2.jpg`, and that one `src` changes in the HTML.

| App file | Attach | Prompt |
|---|---|---|
| 4.3 wet 1.jpg | A-M, BG-BEDROOM | Morning. Same Adam, in pyjamas, sits up in bed under the blanket, looking surprised and puzzled. |
| 4.3 wet 2.jpg | A-M, BG-BEDROOM, prev | Same Adam in pyjamas sits on the edge of the bed, eyes closed, taking a slow deep breath, calm. |
| 4.3 wet step2.jpg (new) | A-M, BG-BATHROOM-DOOR, prev | Same Adam in pyjamas walks to the bathroom carrying a towel and a pair of clean folded underwear. |
| 4.3 wet 3.jpg | BG-BATHROOM-DOOR, prev | The bathroom door is closed. A towel and soap sit on a small stool beside it. No people. |
| 4.3 wet 4.jpg | prev | Close-up: a hand picks up a pair of clean folded underwear from a neat pile. |
| 4.3 wet 5.jpg | A-M, BG-MIRROR, prev | Same Adam, now dressed, rinses a pair of underwear under the cold tap in a small basin. |
| 4.3 wet 6.jpg | A-M, BG-BEDROOM, prev | Same Adam, dressed, pulls the sheet off his bed and puts it in the laundry basket. |

### S7 Social scenarios: 19 images (`3.3`, choose your reaction)
The option cards crop to a 180px strip, so **option images are wide 16:9** with the action centred. Situation and consequence images stay square. Ben stands in for the classmate, and girl versions are a SWAP with B-F.

| App file | Attach | Prompt |
|---|---|---|
| 3.3 broken.jpg | A-M, B-M, BG-CLASSROOM | Classroom. Ben accidentally knocks Adam's water bottle off the desk and it cracks on the floor. Adam looks shocked. |
| 3.3 broken a.jpg | A-M, B-M, prev | **Wide 16:9.** Same scene. Adam takes a deep breath, calm, and speaks to Ben with an open hand. |
| 3.3 broken 1.jpg | A-M, B-M, prev | Same scene. Ben says sorry with a small bow and Adam nods; they smile at each other. |
| 3.3 broken 2.jpg | A-M, B-M, prev | Same scene. Adam and Ben both shout angrily with frowns, arms crossed, turned away from each other. |
| 3.3 market.jpg | A-M, B-M, BG-SHOP | Supermarket aisle. Adam points at a chocolate bar on the shelf; his mother shakes her head gently. |
| 3.3 ask.jpg | A-M, B-M, prev | **Wide 16:9.** Same aisle. Adam takes a deep breath and asks his mother calmly, hands together. |
| 3.3 yell.jpg | A-M, B-M, prev | **Wide 16:9.** Same aisle. Adam cries loudly and throws a box into the cart; his mother looks upset. Mild, not scary. |
| 3.3 yes.jpg | A-M, B-M, prev | Same aisle. His mother smiles and gives a thumbs up, saying maybe next week; Adam looks a little better. |
| 3.3 upset.jpg | A-M, B-M, prev | Outside the supermarket. Adam and his mother walk away with an empty bag, both looking sad. |
| 3.3 toy.jpg | A-M, B-M, BG-CLASSROOM | Classroom play corner. Ben plays with a red toy car; Adam watches, wanting a turn. |
| 3.3 toy ask.jpg | A-M, B-M, prev | **Wide 16:9.** Same play corner. Adam waits beside Ben and asks politely, "Can I play next?" with a friendly face. |
| 3.3 toy snatch.jpg | A-M, B-M, prev | **Wide 16:9.** Same play corner. Adam grabs the red toy car from Ben's hands; Ben looks upset. No hitting. |
| 3.3 toy share.jpg | A-M, B-M, prev | Same play corner. Ben hands Adam the red toy car and both play happily together. |
| 3.3 toy lost.jpg | A-M, B-M, prev | Same play corner. A teacher holds the red toy car up out of reach; Adam and Ben both look sad. |
| 3.3 line.jpg | A-M, B-M, BG-SCHOOL | School canteen lunch line. Adam waits in line with a tray; Ben steps in front of him, cutting the line. |
| 3.3 line a1.jpg | A-M, B-M, prev | **Wide 16:9.** Same line. Adam says politely to Ben, one hand pointing to the back of the line, calm face. |
| 3.3 line a2.jpg | A-M, B-M, prev | **Wide 16:9.** Same line. Adam pushes past Ben angrily and shouts. Mild, not violent. |
| 3.3 line c1.jpg | A-M, B-M, prev | Same canteen. Ben walks to the back of the line saying sorry; Adam receives his lunch, smiling. |
| 3.3 line c2.jpg | A-M, B-M, prev | Same canteen. A teacher stands between Adam and Ben with a serious face; both look down, in trouble. |

### S8 Say no, run, tell: 4 images (`2.4`, safety skill steps)
Three of these are the same frames as the planned M2 series, so they're generated once and used for both. `2.4 say no.jpg` also has text ("No!!") drawn in it today.

| App file | From | Note |
|---|---|---|
| 2.4 say no.jpg | m/m2_f4 | The stop gesture, keeping a gap. M2's no-contact check applies. |
| 2.4 run.jpg | m/m2_f5 | Walks away fast toward the exit. |
| 2.4 tell mom.jpg | m/m2_f6 | Tells Mum, who kneels and listens. |
| 2.4 tell police.jpg | A-M, prev | New: Same Adam tells a friendly police officer, who kneels to his eye level and listens, on a calm street. |

### Single pictures kept, but flagged for you
These are one action each, so they stay under your rule. But they break the pack's safety or no-text rules, so you may still want them changed:
- **Shows touch or nudity:** `2.2 touch private.jpg` (an older man grabs a child whose clothes are pulled, belly showing), `2.2 lap.jpg` (a man holds a crying child on his lap), `5.2 shower.jpg` (a mother bathing an unclothed baby), ~~`4.4 breast.jpg`~~ done: replaced with the training-bra picture, and the bud flower is queued.
- **Has text in the image:** `2.2 hush.jpg`, `2.2 show himself.jpg` and `2.2 touch him.jpg` ("SEE ALERT"), `5.1 teacher.jpg` (the whiteboard), `5.2 ask.jpg` (speech bubbles).

---

## Open questions

1. **Teachers, the doctor and the unknown adult have no reference sheet.** Decided 2026-11-05: keep the pack's wording, with no "no headscarf" added. Gemini decides how they look.
2. **The pack's explanatory notes are left out of the prompts.** These are the lines in brackets, such as "(Hands and face are public.)". They're notes for the prototype, and sending them could make Gemini draw labels.
3. **One attachment is added beyond the pack:** M3 F5 also gets B-M, so the mother matches her sheet. Everything else follows the pack's Attach column.
4. **The hygiene set has no place in the pack's order.** It's scheduled last, after M3. Move it earlier if the hygiene module is needed sooner.
