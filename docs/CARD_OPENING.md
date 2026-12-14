> Archived experiment. The boat-and-flowers opening was restored on `card/shubham` at the user’s request. This version is not active.

> Superseded on `card/shubham` by the [wooden-door opening](DOOR_OPENING.md). This document records the earlier paper-card trial.

# Unfolding wedding card

Implemented on `card/shubham`, replacing the boat/water/flower homepage.
Local preview: http://127.0.0.1:5173/ . Not published.

## Experience

A cream paper card rests on the existing blush/gold palette. The cover shows
शुभ विवाह, स्नेहिल आमंत्रण, शुभम संग हिमांशी and the date. The supplied logo sits
in a gold-toned seal. Tapping anywhere on the card opens two hinged paper panels
and reveals the names, date, Shivpriya Farms and a normal invitation link.
Paper texture, borders, corners and folds are native CSS/SVG presentation; no new
generated imagery or external animation library is required.

`card-opening.css` scopes the opening’s layout and transitions. It loads after
the existing typography stylesheet and preserves Amita for names and Noto Sans
Devanagari for practical details. Mobile layouts stack the names vertically and
allow ordinary scrolling on shorter screens. The rest of the template is retained.

The old boat artwork and lotus layers are absent from the hero. Their eager
preloads were removed; only the existing monogram image is prioritized. That
image is decorative and does not gate opening, so a slow image cannot stall it.
Older assets/CSS remain available for historical branches and other sections.

## Behavior and fallbacks

- `idle` → `opening` → `revealed`; ordinary navigation never replays the opening.
- Native button activation supports touch, pointer, Enter and Space. The button
  exposes `aria-expanded` and controls the invitation panel.
- A transform transition-end completes opening. An independent timed fallback
  also completes it after the configured duration plus 180ms, so missing CSS
  events do not trap the guest. No image decoding is awaited.
- The visible “सीधे निमंत्रण देखें” control works before and during opening.
- Scrolling past the opening completes it immediately; scrolling is never locked.
- Reduced-motion users receive the static open card immediately. A preference
  change during opening also completes it without motion.
- When focus was on an opening control, completion moves it to the invitation
  link. Closed-panel content is hidden from assistive technology until completion.
- With JavaScript disabled, noscript styles show the interior and ordinary link;
  the static Hindi date, venue and arrival information remain available.

The existing scratch date, schedule, photos, family details, contacts and music
behavior remain unchanged.

## Checks

`npm run check` covers opening state, skip, focus restoration, native-button
semantics, transition completion, timed fallback, image-decoding independence,
repeat requests, natural scrolling, reduced motion, no-JavaScript markup,
CSS syntax and existing invitation behavior. HTTP checks verify the local page,
stylesheet, scripts and seal image.

The supported browser connection returns `No browser is available`. Consequently
actual rendered desktop/mobile appearance and iPhone Safari touch/animation feel
remain unverified; DOM checks and font metrics do not replace that visual review.
