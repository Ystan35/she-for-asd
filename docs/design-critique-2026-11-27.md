# Design Critique: My Safety Island (SHE for ASD)

Reviewed 27 Nov 2026 in the running app (`app/test-mini13.html`) at laptop (1024 px) and phone (375 px) sizes.
Path walked: role picker → parent setup → Parent Portal → Home → My Body → My Private Parts lesson → Calm → Contents → Games → "Public or Private Place?" game.
Stage: late refinement, so the focus is on polish and consistency more than on direction.

## Overall impression

It feels calm, kind and clearly made for children: soft colours, big rounded buttons, one main action per screen, and a Calm button on every page. The biggest problem is a broken lesson pop-up (point 1 below). Most of the rest is consistency: each area (setup, home, games, game screens) uses a slightly different look, which goes against the predictability autistic children rely on.

## Usability

| Finding | Severity | Recommendation |
|---|---|---|
| **Lesson feedback pop-up is broken.** Tapping a sparkle in *My Private Parts* opens a white box that fills the whole screen height (720 px), with its content stuck at the top and no dark backdrop behind it. Cause: [crumbs.js:19](../app/crumbs.js) gives every `#main-content > div[id]` a full-screen `min-height`, and `#feedbackPopup` matches that rule. | 🔴 Critical | Leave pop-ups out of that rule, the same way [new-ui.css:489](../app/new-ui.css) already does (`:not(#feedbackPopup):not([id*="Modal"]):not([id*="opup"])`). Give it the same dimmed backdrop the Calm dialog has. |
| **Body-part hotspots are 24×24 px.** A tap near the edge does nothing and gives no feedback (seen in testing). | 🔴 Critical (ASD + motor skills) | Make the tap area at least 44×44 px, either with a larger invisible circle or more padding. The visible dot can stay small. |
| **Pop-up text says nothing about the body part.** It reads "Private Area / Private" and never names the part tapped (e.g. "shorts"). | 🟡 Moderate | Use the hotspot's label: "This area is private. Only you, a parent or a doctor (with a parent) can see it." Drop the repeated "Private" line. |
| **Game answers fall below the screen on a phone.** On *Public or Private Place?* at 375 px, three lines of instructions push the second answer under the bottom tab bar. | 🟡 Moderate | Move "Watch first…" into the 🔊 audio or the Rule button, or shrink the photo, so both answers fit on screen without scrolling. |
| **"? Rule" button is cut off** at the right edge on a phone. | 🟡 Moderate | Use an icon-only round button with an `aria-label`, or give it room inside the safe area. |
| **"Grown-up options" heading on the Games page has nothing under it.** | 🟡 Moderate | Hide the heading when the section is empty. |
| **Language pill floats over content** on a phone when the page scrolls (it covers the *Contents* subtitle). | 🟢 Minor | Let it scroll with the page, or give it a solid background inside a sticky header bar. |
| **Setup toast covers the 5th topic card** on Home ("All set! You can hand the device…"). | 🟢 Minor | Place it at the top, or close it automatically after about 4 s. |
| **Home looks different on laptop and phone.** The laptop shows "Choose a topic" cards; the phone shows only Start. | 🟢 Minor | Pick one. A single Start button is better for the child; show the topic grid in Contents on both. |

## Visual hierarchy

- **What draws the eye first:** the dark-green **Start** button on Home and the **Next Page** button in lessons. Correct: one clear action.
- **Reading flow:** title → short instruction → picture → action, top to bottom. Good.
- **Emphasis:** in the parent checklist, the orange "Start learning" button and the yellow box compete with the green brand colour. The game screen puts a long paragraph of instructions above the picture, so text is emphasised over the task itself.

## Consistency

| Element | Issue | Recommendation |
|---|---|---|
| Colour themes | Main app is cream + green; Games is yellow/orange with an orange title; game screens use a green-blue gradient; the parent CTA is orange. | Keep one background and one accent. Show module identity through the small icon tile colour only. |
| Icons | Role picker mixes line icons with a colour emoji (Teacher 🧑‍🏫). Setup uses emoji faces; the bottom tab bar uses four different colours (green, blue, red, purple). | Use one icon set (the line icons) and one icon colour. Use colour only for the active state. |
| Logo | Sidebar shows a 🏝️ palm emoji; Home and setup show the sprout mark. | Use the sprout everywhere. |
| Back button | It sits at different heights (67 px on Parent Portal and lessons, 100 px on the topic page) and moves on top of the clipped breadcrumb on Games. | Fix one position for Back across all pages. Predictable placement matters for this audience. |
| Dialogs | The Calm dialog has a dimmed backdrop and is centred; the lesson feedback pop-up has neither. | Use one dialog style. |

## Accessibility

- **Colour contrast:** text checked on the game screen passes WCAG AA (lowest was 5.4:1, tab-bar labels and Back). ✅
- **Colour alone:** Private and Public dots differ only by red vs green, which red-green colour-blind users can't tell apart. Add a shape (🔒 on private dots, ✓ on public) as well as the legend.
- **Touch targets:** buttons and cards are large ✅. Body-part hotspots (24 px) fail ❌.
- **Text readability:** body text is 16 px; tab labels 12 px and the setup hint text are small for children. Use at least 14 px.
- **Motion:** Focus Mode (and reduce motion) turns off every animation, including the breathing circle in Calm, so the circle doesn't grow and shrink and the child has no visual pacing. Keep a slow scale for that one element, or switch "Breathe in / out" text on a timer (if the text already changes, this is fine).
- **Screen reader:** hotspots have `aria-label`s and `tabindex` ✅. The feedback pop-up uses `role="status"` rather than `role="dialog"`, so focus doesn't move into it.

## What works well

- The **Calm** button on every lesson, and its "Nothing is lost" wording, is excellent for this audience.
- **One main action per screen**, big rounded buttons, and clear breadcrumbs.
- **Parent setup is short** and has sensible defaults (hide the other gender's topics, "With parent" lock).
- The **"Before your child starts" checklist** gives parents a clear next step.
- Good **progress cues** ("Lesson 1 of 2" dots, "1 of 4" in games).

## Priority recommendations

1. **Fix the feedback pop-up**: exclude it in [crumbs.js:19](../app/crumbs.js) and add a backdrop. It's a one-line fix for the most visible bug in the core lesson.
2. **Enlarge the hotspot tap areas to 44 px** and **name the body part** in the pop-up. Children with motor difficulties currently miss taps and get no response.
3. **Unify the look**: one background, one accent colour, one icon set, one logo, Back always in the same place. Predictability is a core need for autistic users.
4. **Fit game answers on a phone screen** and fix the clipped "? Rule" button.
5. **Add shapes to the red and green dots** so colour isn't the only signal.

*Not checked: Bahasa Melayu and 中文 layouts, Focus Mode one-card view, the Parent Learning Report, modules 2–5 lessons, tablet (820 px).*
