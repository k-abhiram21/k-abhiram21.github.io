# Reading portfolio engagement

Private dashboard: https://k-abhiram21.goatcounter.com/

The site sends events automatically. No extra GoatCounter settings, public
widgets, or external scripts are needed. Dashboard privacy remains an account
setting; it was verified to require login during initial setup.

## Visits versus events

`/`, `/projects.html`, `/research.html`, `/helivision.html`, and `/streamwatch.html`
are ordinary visit paths. Entries beginning with `engagement/` have an event badge:
they describe an action or exposure. A person can generate several different
events. Do not interpret a total that includes event rows as a count of people.
Visitor counts are estimates; blockers can prevent collection.

## What is measured

| Event group | What it tells you | Example path after `engagement/` |
| --- | --- | --- |
| Section view | A chapter heading or important block was visible for 1.5 seconds | `research/section-view/routing` |
| Image view | A particular project screenshot/photo was visible for 1.5 seconds | `helivision/image-view/visor` |
| Image open | Someone chose to enlarge that image | `streamwatch/image-open/grafana` |
| Image zoom | Someone chose the viewer's zoom-in control | `helivision/image-zoom/prototype` |
| Visual view | A named diagram or project-card illustration was visible | `research/visual-view/detection-diagram` |
| Project view | A homepage notebook entry remained visible | `home/project-view/helivision` |
| Project select | Someone selected a notebook tab by tap, click, or keyboard | `home/project-select/streamwatch` |
| Story view | An approach panel remained visible after hover, focus, or tap | `home/story-view/data` |
| Note open | Someone chose to expand a named disclosure | `research/note-open/routing-verifier` |
| Button | A key action was used, including where it was located | `home/button/resume-intro` |
| Navigation | Which link location led to a page or chapter | `home/navigate/work-grid/research-routing` |
| Scroll | A visit reached a portion of the scrollable page | `streamwatch/scroll-75` |

Sections cover each page's main chapters. Additional blocks include home skills,
experience, and recognition; HeliVision's patent record; and the research manuscript
record. All four photos/screenshots have separate view, open, and zoom identities.
Key buttons include the résumé in the header/intro/contact, email, copy-email,
LinkedIn, GitHub profile versus project repositories, and the theme toggle.

Views need at least half of the target visible continuously for 1.5 seconds.
For a visual taller/wider than the viewport, the threshold uses the viewport size.
Leaving the viewport or hiding the tab resets qualification. Observation stops
once a target qualifies. Image qualification starts after a successful load.
Sections use their headings instead of their full height,
so long chapters can qualify on phones. Story panels require half visibility.
“Viewed” means qualified exposure, not that the visitor read or liked the content.

## Useful comparisons

- Image views versus image opens: how often people investigate an image they saw.
- Chapter views versus note opens: where readers ask for more detail.
- Work-card exposure versus links from `work-grid`: which preview attracts a click.
- Résumé clicks in `header`, `intro`, and `contact`: where that action is useful.
- Page visits versus scroll milestones: where the audience drops away.

Use the dashboard's path filter to focus on a page or event group. Human-readable
titles identify the element without needing to remember its order. These are
aggregate comparisons, not per-person funnels. Event deduplication, viewport
differences, missing requests, and small samples affect comparisons.

## Historical data

Events from the first version retain names such as `open-image-1`, `open-note-1`,
and `resume-click`. The new descriptive events start after this update is deployed.
Old data is not renamed, backfilled, or sent again. The existing `scroll-75`
identifier remains; the other three scroll milestones are new.

## Maintenance and privacy

The authored catalog and event transport are in `analytics.js`. Update the catalog
when adding, moving, or removing measured content. The settings remain isolated
from presentation code, and production-only, owner-opt-out, and bot guards remain.
Changing provider requires replacing this module only.

The module does not write visitor identifiers, cookies, or browser storage. It
sends fixed authored labels, page titles, and referring origins. Visitor-supplied
URL parameters/fragments, selected text, form input, and arbitrary destinations are excluded
from event payloads. No event produces a visible element on the portfolio.
