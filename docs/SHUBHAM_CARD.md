> Latest revision: the formal introduction now includes Himanshi’s printed House 23 address and confirmed grandparents. Bride-only event/venue/contact cards remain excluded from this individual version. All variants share canonical data and are selected by `variant.js`. See [current revision](BRIDE_CARD_UPDATE.md).

# Shubham’s individual invitation

Branch: `card/shubham`, based on `update/common-groom-schedule`.
Local preview: http://127.0.0.1:5173/#celebrations . Not published.
The common version is preserved on its own branch; `main` is unchanged.

## Scope

- शुभम संग हिमांशी in the opening, formal invitation, wedding feature, closing,
  page title, description, accessible welcome and wedding calendar export.
- Groom first in the formal invitation, with his own parents immediately below.
  Himanshi and her parents remain part of the shared marriage introduction.
- No family selection tabs, family-choice instruction, “शुभम के समारोह” badge or
  per-event family badge.
- Only the groom programme and shared wedding remain in the event data. All ten
  printed-programme entries, timings and artwork remain as confirmed.
- Only Bhandari Niwas and the shared wedding venue are shown. Bride-only events,
  the home address, Sathi Wedding Point and bride-family contact numbers are
  removed from this branch’s active configuration and rendered invitation.
- The closing invitation is from भंडारी परिवार. Only its three confirmed numbers
  have call and WhatsApp actions.
- Couple photos, the supplied logo, music, fonts, boat opening, scratch date,
  photo viewer, maps and calendar actions are retained.

`invitationSide` fixes the programme to `groom`; `nameOrder` specifies groom first.
Old `?side=bride` URLs cannot expose a bride programme. On initial load the obsolete
`side` query is removed while other query parameters and the hash are preserved.
The public controller’s existing side API also remains locked to this card.

## Verification

`npm run check` covers the individual programme, removal of bride-only data and
controls, heading/parent order, contact scope, legacy query/history handling,
calendar export, image loading, core interactions, motion and typography.
Common-version bride-specific tests were replaced with individual-card scope
tests; they remain available in the common branch’s history.

HTTP preview checks verify the root page, scripts and required assets. The
supported browser connection is unavailable, so rendered mobile/desktop visual
inspection remains pending. No new artwork or image edits were required.
