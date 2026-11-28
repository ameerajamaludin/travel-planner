# User flows
| Flow | Happy path | Recovery |
|---|---|---|
| New user | Google login → consent → key setup → Dubu interview → review profile/trip → dashboard | Skip key and enter manually; resume drafts |
| Existing user | Login → trips → select trip → overview | No trips: create; invalid trip: safe not-found |
| Budget | Budget → category target → items → review totals → save | Invalid amount/rate inline; preserve input |
| PDF | Bookings → select PDF → private direct upload → consent → extract → review → confirm | Unsupported/failed PDF: manual entry, retry/delete file |
| AI chat | Dubu → mode → send → response with citations/cards → optional grouped proposal | Cancel, retry, key settings, manual fallback |
| Proposal | Review before/after, total, warnings → approve/reject | Stale: regenerate; repeated approve returns prior result |
| Itinerary | Plan → date/view → add/edit activity → save → export | Conflict warning; unknown coordinates list-only |
| Research | Save explicit result/link → collection → open source → refresh/convert | Inaccessible link: keep user notes, mark unverified |
| Packing | Group → check item → progress → optional cost link | Manual check/uncheck, no cost duplicate |
| Offline | Home → offline centre → choose items → download → verify available → view offline | Partial download shown; retry online; remove cache |
| Delete | Settings/trip menu → explain effect → explicit confirm → server cleanup | Retry interrupted cleanup; never report false success |

Navigation: Home / Plan / Budget / Offline / Dubu. Home links Bookings, Packing, Details, Offline. Top-right account settings/trips. Desktop sidebar, optional collapsible Dubu panel. Browser back and deep links work. Warn on unsaved forms; preserve drafts on transient failures.
