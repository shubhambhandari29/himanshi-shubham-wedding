> Archived experiment. The boat-and-flowers opening was restored on `card/shubham` at the user’s request. This version is not active.

# Decorated opening doors

Current opening on `card/shubham`, replacing the paper-card trial.
Preview: http://127.0.0.1:5173/ . Not published.

## Composition

Two carved wooden door leaves sit inside a fixed walnut/brass frame. Separate
brass ring handles move with the leaves; the saffron marigold/mango-leaf toran
and supplied couple logo stay above the entrance. The closed welcome reads
शुभ विवाह, सुस्वागतम्, शुभम संग हिमांशी and the date. A native button labelled
पधारिए opens the doors to the names, date, venue and invitation link.

The new scope is `door-opening.css`; the superseded paper stylesheet is removed.
Text remains HTML, with Amita for names and Noto Sans Devanagari for practical
details. The background and frame are code-native. The wood and toran illustrations
are original watercolor artwork generated using the built-in `image_gen` tool.

## Final project assets

- `assets/ornaments/door-left.webp`: 325 × 1000.
- `assets/ornaments/door-right.webp`: 325 × 1000.
- `assets/ornaments/door-toran.webp`: 1000 × 336, transparent floral silhouette.

The matching door pair was generated as one frontal image, then split exactly
at the centre seam into independent leaves. The toran was alpha-cropped and
proportionally resized. WebP derivatives use quality 89 for wood and 88 for flowers.
Generated PNG originals remain in Codex’s generated-images folder. The assets
were visually inspected; user photographs and existing illustrations are untouched.
CSS wood tones keep a usable door surface while images load. Artwork never gates
the opening controller and no image decoding is awaited.

## Reliability and accessibility

The existing tested state flow remains `idle` → `opening` → `revealed`. Each leaf
rotates on its outer hinge. Completion uses a transform transition event or an
independent timed fallback after the configured duration plus 180ms. On completion
the leaves are explicitly invisible as well as rotated, so the interior cannot
remain covered when 3D rendering fails. The toran remains fixed.

Guests can use the visible skip control, ordinary scrolling or a native button
(touch, pointer, Enter, Space). Focus moves to the invitation link when appropriate.
Reduced motion receives the static open entrance immediately. Noscript styles
also reveal the interior and its ordinary link. Scrolling is never locked.
Decorative images have empty alt text; the two leaves are hidden from assistive
technology. The invitation panel’s visibility state is announced appropriately.

## Verification

`npm run check` covers transitions, timed fallback without CSS events, image-load
independence, skip, reduced motion, scroll, keyboard focus, no-JavaScript markup,
fixed toran/independent leaves, artwork dimensions, CSS syntax and the existing
invitation suite. Local HTTP checks cover the page, stylesheet, scripts and assets.

The supported browser still reports `No browser is available`. Actual rendered
desktop/mobile appearance and iPhone touch/animation feel remain pending visual
review; automated DOM checks do not establish that rendered layout is flawless.

## Final generation prompts

Both use this exact template with the respective subject substituted:

> Use case: illustration-story. Asset type: separate decorative illustration for an elegant Hindi wedding invitation opening. Subject: {subject} Style: beautiful detailed hand-painted watercolor, natural believable material depth, soft warm light, fine pigment edges, coordinated with antique-gold and blush Indian botanical wedding stationery. Rich but restrained colors, sophisticated invitation design, no cartoon outlines. Actual transparent alpha background, no rectangular paper backdrop, no lettering, no watermark. Artwork will be composed with separate HTML text and animated door leaves.

Door subject:

> A closed pair of traditional Garhwali/Pahadi Indian carved wooden entrance doors, straight frontal elevation, two equal-width tall rectangular leaves touching at a precise central vertical seam. Rich warm walnut and reddish teak, finely carved recessed rectangular panels and restrained lotus/leaf relief, small antique brass studs along the edges. Each leaf must be self-contained, symmetric across the central seam and evenly lit. No outer door frame, no arch structure, no garlands, no handles, no knobs, no ground, no surroundings, no text, no logo, no people. Fully visible rectangular door silhouette, extremely narrow transparent margin around entire pair. Portrait composition, total pair aspect approximately 2:3.

Toran subject:

> A single graceful Indian wedding marigold toran over an entrance: a horizontal saffron and golden marigold garland drooping gently in the middle with pale sage mango leaves, two short tassel garlands hanging at each outer end, a few tiny muted pink blossoms. Wide horizontal composition approximately 3:1, all flowers and hanging ends fully visible, generous transparent margins. No door, no architecture, no people, no text, no logo.
