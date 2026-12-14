> Latest revision: the user removed the entire विनीत/signatories block and the “मूल निवास:” prefix. The Chamoli address remains beneath Shubham’s family details. Earlier implementation notes below describe the original addition.

# Printed wedding card details

Implemented on `card/shubham` after the user approved all review suggestions
except a PDF download. Source reviewed: all three pages of the user-supplied
`Shubham Weds Himani EE.pdf`. The PDF is not copied into the repository or linked.
Its rendered contents name the bride हिमांशी; the filename does not change her name.

## Confirmed content

- Blessing: परमपिता परमात्मा, कुलदेवी एवं पितरों की असीम अनुकम्पा से.
- Groom’s grandparents: स्व. श्रीमती राधिका रानी एवं स्व. श्री बचन सिंह भंडारी.
- Clearly labelled मूल निवास: भंडारी निवास, बद्रीनाथ रोड, चमोली, उत्तराखंड.
  This is family-root information, not an event venue or directions destination.
- Closing: समस्त भंडारी एवं बिष्ट परिवार की ओर से सप्रेम.
- विनीत: groom’s parents, plus श्रीमती दीपाली एवं श्री पंकज बिष्ट,
  बहन एवं जीजाजी. No phone number is attributed to any individual.
- The printed third family number, +917055566754, has call and WhatsApp links
  alongside the two existing confirmed numbers. No calls/messages were sent.

These editable fields live in `content.js`; text and contact markup use the same
configuration. Static HTML includes the same family wording for graceful loading.
The groom programme, shared wedding timing/address, couple’s photos, music,
Shubham-first order and individual-card scope are retained.

## Decorative artwork

Two new assets were generated with the built-in `image_gen` tool, inspired by the
printed card’s joined-hands and hanging-lantern motifs. They are coordinated
watercolor ornaments, not extracted scans. Existing user photographs are untouched.

- `assets/ornaments/joined-hands.webp`, 600 × 200.
- `assets/ornaments/card-lanterns.webp`, 361 × 800, reused on both upper sides.

Outputs were visually inspected, alpha-cropped, proportionally resized and saved
as WebP (quality 88). Their generated PNG originals remain in Codex’s generated
images directory. Assets have actual transparent edges and are lazy loaded.
They have empty alt text and `aria-hidden`; the word संग remains HTML text.

### Final prompts

Both prompts use the following exact template, replacing `{subject}` below:

> Use case: illustration-story. Asset type: transparent decorative watercolor ornament for an existing Hindi wedding invitation. Subject: {subject} Style: refined delicate hand-painted watercolor, airy translucent pigment edges and fine warm brown line work. Palette antique brass gold, cream, muted maroon, blush pink, very subtle sage. Coordinate with elegant Indian botanical watercolor wedding stationery. Actual alpha transparent background; no rectangular paper backdrop, no hard frame, no lettering, no words, no logos or watermark. Keep the ornament quiet and sophisticated so HTML names and event information remain the focus.

Joined-hands subject:

> A delicate Indian wedding hast-milap motif: two hands gently clasped horizontally, one entering from the left in a muted maroon embroidered sherwani cuff, the other from the right wearing slim antique gold and dusty pink bangles and a blush sari sleeve. Only the hands and cuffs, not people or faces. Full motif visible with generous empty transparent margins, wide horizontal composition, restrained ceremonial gesture. No flowers that obscure the hands.

Lantern subject:

> Two elegant antique brass hanging Indian lanterns, suspended from two thin fine cords at slightly different lengths, small warm golden light inside, refined lattice work, a tiny restrained marigold accent. Full lanterns and cords visible, slender tall vertical composition with generous transparent surrounding space. No people, no scenery.

## Verification

`npm run check` tests the exact family text and contact links, ancestral-address
separation from event venues, absence of PDF downloads, decorative semantics,
intrinsic dimensions and image alpha, as well as the existing invitation suite.
HTTP checks cover the local page and new assets. Supported browser automation is
unavailable, so rendered visual inspection on desktop and mobile remains pending.

Local preview: http://127.0.0.1:5173/#invitation . No publishing in this revision.
