# Three-card revision from Himanshi’s printed card

Source: the three photographed printed-card pages supplied on 14 December 2026.
The user confirmed the paternal grandparents’ names. On 17 December 2026, the
Vidai location was corrected to **Himanshi’s home**, using her confirmed home map
pin. The date and time remain 11 February at 7 AM. Maternal names were not
confirmed and are omitted.

## Address and formal introduction

मकान नंबर 23, लेन नंबर 11, इंद्रप्रस्थ कॉलोनी, अपर नत्थनपुर, जोगीवाला,
देहरादून, उत्तराखंड.

This address appears beneath Himanshi’s formal introduction in all three cards.
The home venue retains the descriptive “हिमांशी का निवास”; the card gives no
special house name. Directions use a search for the full printed address.

Parents: श्रीमती वीना राणा एवं श्री राजेंद्र सिंह राणा.
Paternal grandparents: स्व. श्रीमती कादम्बरी देवी एवं स्व. श्री कुंवर सिंह राणा.
The स्व. prefixes follow the printed card. No unconfirmed maternal names are added.

Bride/common contacts use +917895663687 and +919760786882, without assigning a
number to an individual. The older 7351415376 number is superseded by this card.
The bride/common blessing follows the card, including जय माँ राजराजेश्वरी.
The removed विनीत section, “मूल निवास:” label and PDF download remain absent.

## Bride programme

| Function | Date in February 2027 | IST time | Venue |
| --- | --- | --- | --- |
| सत्संग | 8 | 11 AM | Home |
| महिला संगीत (कीर्तन) | 8 | 2 PM | Home |
| अतिथि सत्कार | 9 | हर पल | Home |
| मेहंदी | 9 | 7 PM | Sathi Wedding Point |
| प्रीतिभोज | 9 | 8 PM | Sathi Wedding Point |
| गणेश पूजन / हल्दी हाथ | 10 | 9 AM | Home |
| मंगल स्नान | 10 | 10 AM | Home |
| बारात स्वागत | 10 | 7 PM | Shivpriya Farms |
| प्रीतिभोज | 10 | 8 PM | Shivpriya Farms |
| Shared wedding arrival | 10 | 8 PM; ritual शुभलग्नानुसार | Shivpriya Farms |
| डोली विदाई | 11 | 7 AM | Himanshi’s home |

The previously confirmed Mehendi venue is retained. The card adds its dinner
address: साथी वेडिंग पॉइंट, रिंग रोड, जोगीवाला, देहरादून. Its supplied exact map
link is preserved. Duplicate venue cards are consolidated.

## Modes and verification

`variant.js` loads before canonical `content.js`: `groom` scopes Shubham’s events,
`bride` scopes Himanshi’s, and `common` starts bride-first with the family tabs.
Both individual cards keep both people’s formal introductions, but only their
own family’s event, venue and contact cards. The shared wedding appears once.
All three keep the approved boat, 0–9 digits, fonts, music and 12 photos.

`npm run variant -- groom|bride|common` prepares matching static HTML and mode.
`npm run check` exercises all three modes, addresses, heading order, contacts,
exact schedules, UTC calendar starts, deduplication, source loading and existing
invitation behavior. Browser rendering remains unverified because the supported
browser connection is unavailable. Publishing is independently verified by
GitHub deployment status and live file/asset responses.

## Morning Vidai artwork

Built-in `image_gen` produced `assets/events/chapters/vidaai-morning.webp`, 640 × 432.
The output was visually inspected, alpha-cropped, proportionally resized and
saved as WebP quality 88. The generated PNG remains in Codex generated images.
This decorative scene illustrates the ceremony; it is not a photograph of the venue.

Final prompt:

> Use case: illustration-story. Asset type: a transparent watercolor scene for a Hindi wedding invitation's Doli Vidai at 7 AM. A graceful traditional muted maroon and blush bridal doli/palanquin with delicate antique brass accents and a light cream curtain, resting at a modest Pahadi courtyard doorway. A few marigold and rose petals along the ground, soft pale golden morning sunlight, tiny sage foliage framing one side. No people, no text, no moon, no stars, no night lighting. Elegant restrained Indian botanical wedding stationery watercolor with airy pigment edges, light grounding shadow, warm cream, antique gold, dusty pink and sage palette. Wide landscape composition 3:2, all objects fully visible, no hard rectangular backdrop, genuine transparent background. This is decorative original artwork, not a depiction of a particular real venue.
