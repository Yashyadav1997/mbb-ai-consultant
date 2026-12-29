# Design notes

The daily update reads this before changing how the page looks, and adds what it learns at the bottom.

## What this page is
A legal pad on an interviewer's desk. Yellow paper, blue ink, a red margin line and black type. Every change should look like it belongs there.

## Fixed points
- Colours: pad `#ffe680`, ink `#191b28`, pen blue `#1f3fbf`, margin red `#cf2e36`, white, grey `#eef0f5`. Shades may be tuned. Don't add a new hue.
- One system font family. No downloads from other sites.
- Red means the answer, a problem or the current place. Blue means movement and links. Yellow marks the one thing to remember.
- No gradients, glows, glass panels, emoji, decorative numbering, small all-caps labels, or cards inside cards.

## Motion
- Motion must explain something: what moved, what caused what, or where to look. If it only decorates, leave it out.
- 200 to 600 ms, easing out. One thing moves first and the rest follow 40 to 90 ms apart.
- Animate `transform`, `opacity` and stroke offset. Animating size or position makes phones stutter.
- Nothing loops off screen. Nothing blocks reading or clicking.
- With reduced motion on, everything shows its finished state at once.

## Copy
- Plain, short, specific. Say what happened and why it matters.
- No slogans, em dashes, or words nobody says aloud.

## Learned
Newest first. One line each: date, what was learned, the source, and whether it was used.

- 2026-12-29. Contrast themes in Windows remove background colours, so a choice shown only by a filled button disappears. Repeat it in the theme's own highlight colour, and do the same for bars. From a search summary of MDN and Firefox guidance, then tested in Chrome. Used on every chosen button, the bars and the menu marker.
- 2026-12-22. On ruled paper, give every line of text the same height as the rules, or the lines cut through the words. Marks on the page (a tick, a cross, an open circle) read better than boxes on a pad. Found with the design-studio skill. Used on the partner's pad.
- 2026-12-22. Set the keyboard outline colour by the surface it's drawn on, not the section around it. A white box in a dark section needs the blue outline. Found by measuring every control. Used through `--ring`.
- 2026-12-22. Balance line breaks only on short text such as headings and questions, because browsers stop balancing after a few lines. Use `pretty` for paragraphs. From a search summary of Chrome and MDN guidance. Used in headings, questions, briefing and lessons.
- 2026-12-22. Measure where boxes will end up, not where they are mid-animation, or the connecting lines miss them. Found in testing. Used in the issue tree.
- 2026-12-22. Tabs in a scrolling row must not shrink, or the words overlap on phones. Found in testing. Used in Method and Industries.
