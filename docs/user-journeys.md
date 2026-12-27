# User journeys and QA coverage

| Journey | Steps and expected outcome | Automated coverage | Remaining manual work |
| --- | --- | --- | --- |
| Discover the site | Home → choose Writing/Artwork/About → heading matches → brand returns home | smoke.spec.js | Visual clarity on physical devices |
| Explore the QA Vault | Home → four pathways fit the viewport → keyboard/touch opens Vault → case studies, automation and tool links match → return home | qa-vault.spec.js (@smoke, @qa-vault); desktop Chrome/Firefox/WebKit and mobile Chrome configured | Visual crop, focus appearance, physical devices, external destination availability and screen-reader review |
| Read a journal entry | Home → select article → matching URL and title | smoke.spec.js | Reading comfort, text zoom |
| Read the latest article | Home → newest public article/date → matching title → brand returns home with one panel | moonlit-release.spec.js, Chromium desktop/mobile and desktop Firefox | Physical devices and screen readers |
| Browse poetry and shared controls | Writing → More Poetry → next/previous cards → consistent CTAs; shared letters/tags fit; switch palettes | writing-polish.spec.js, Chromium desktop/mobile emulation | Physical phones, Safari/Firefox, glyph appearance, text zoom and screen readers |
| Find a review | Writing → type title → choose platform → matching reviews → clear an empty result | writing.spec.js, writing-polish.spec.js, accessibility.spec.js | Screen-reader announcement quality |
| Browse the whole archive | Writing → load more → preserve order → reach total without duplicates → button disappears | writing.spec.js, journeys.spec.js | Long-page usability on physical phones |
| Discover artwork | Home → Artwork → search → empty result → reset → toggle category → open preview → close | artwork-flows.spec.js, tonberry.spec.js | Touch usability on iOS/Android |
| Browse the proposed artwork list (draft only) | Switch Map/List → retain query/category → open matching artwork → inspect provisional notes → copy proposed link → close/return or reload an artwork anchor | fixes/artwork-browser/artwork-browser.spec.js; separate local-only `test:artwork-draft` configuration | WordPress integration, public URL publication, physical devices, manual visuals and screen readers; see the dated draft run for engine availability |
| Inspect the collection | Select deck thumbnail → image and accessible name change → full-size destination matches | artwork-links.spec.js, tonberry.spec.js | External image viewer behaviour |
| Use the mobile atlas | Change palette → map keeps its proportions → select marker → preview below map → close → search Lightning/Tonberry → reset | moonlit-release.spec.js, 393px/320px Chromium and Firefox layouts | Physical touch devices, installed Safari and screen readers |
| Explore Studio and projects | Previous/Next/filter → matching poster; inspect restored generated art; open aligned project links | moonlit-release.spec.js | External destination behaviour and full visual review |
| Play the home side quest | Open puzzle → move a neighbouring tile → reveal artwork → shuffle → close → return after visiting Artwork | side-quest.spec.js, Chromium desktop/mobile emulation | Physical touch devices, Firefox/WebKit, screen readers and complete keyboard tile movement |
| Navigate by keyboard | Tab from initial load → skip content → activate controls → pause → resume restores focus → choose destination | journeys.spec.js, accessibility.spec.js | Full tab order and screen-reader sessions |
| Recover from a bad URL | Unknown root/nested path → actual HTTP 404 → return home | smoke.spec.js | Recovery wording clarity |
| Recover from lost connectivity | Open artwork → offline interaction → failed navigation → reconnect → recover | network-resilience.spec.js | Real mobile network switching |
| Return to a previous page | Copy URL, refresh, back/forward → readable correct page | non-functional.spec.js | Safari history and physical device lifecycle |

## Suite boundaries

Smoke checks run on each push/PR. Broader resilience and non-functional cases run with the full suite. Performance remains separately selectable. Full-page accessibility failures are retained; automation is not a complete accessibility audit.

## Next coverage and manual matrix

Palette persistence, mixed-case/whitespace search combinations, preview Escape/focus return, controlled visual snapshots, text zoom, screen-reader checks, physical devices and Safari should receive dedicated follow-up cases. These are tracked gaps, not completed checks. Do not approve screenshot baselines without reviewing the actual appearance. External-link availability should be sampled separately from the push/PR gate to avoid failures caused by third-party outages.

The Writing release checks also measure review-frame stacking, paragraph/CTA gaps, vertically centred left-aligned content, load-more clearance, consistent backgrounds and the archive image highlight. They do not compare approved screenshot baselines or establish full accessibility compliance.

