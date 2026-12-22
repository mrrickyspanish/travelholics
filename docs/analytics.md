# Analytics (Google Tag Manager)

Installed Dec 21, 2026 from Mercury's GTM v3 brief. GA4 lives inside the GTM container; the site loads GTM, and Vercel Analytics keeps running beside it.

## What the code does

- `NEXT_PUBLIC_GTM_ID` (Production and Preview in Vercel) turns it on. No id means no tags.
- `components/analytics/google-tag-manager.tsx` loads the container once and pushes a cleaned address before `gtm.js` is requested, then a `virtual_page_view` event on every page change.
- The cleaned address (`cleanPageLocation` in `lib/analytics.ts`) drops every query parameter except `utm_*`, `gclid` and `fbclid`, drops the hash, and turns record ids into `:id`. Real examples it fixes: `/admin/update-password?email=...`, `/unsubscribe?token=...`, `/trips/<slug>/leader?token=...`.
- `track()` sends only the locked event names with the listed parameters, plus the cleaned `page_path` of the page it happened on. Parameter names match the GTM v3 Data Layer Variables (`page_path`, `form_id`, `link_url`, `link_text`). Nothing a visitor types is ever a parameter.

## Events

| Event | Fires when | Parameters |
|---|---|---|
| `booking_click` | A tap on any link to `#contact`, `#plan` or `#start-planning` (Plan my cruise, Plan with Yolanda, the header and mobile buttons, the group cruise hero), or on the Trip Hub's "Request this cabin" | `link_url` (where it points), `link_text` (the button's own words), `cta_target: contact / plan / start_planning / trip_cabin` |
| `booking_request_submit` | A Trip Hub booking request is accepted | `form_id: trip_booking`, `already_submitted` (true when the guest had already sent one) |
| `inquiry_submit` | The homepage planning form sends, or the group cruise form sends | `form_id: contact / group_cruise` |
| `go_exit` | A tap out of /go (links, socials, Live now) | `link_id`, `link_url` |
| `alert_signup` | Not wired: the price alert page is not built yet (spec: Agent OS `projects/travelholics/business/2026-12-21-watchlist-price-alerts-spec.md`) | `form_id` reserved |

`booking_click` is one listener in the GTM component, so a new planning button counts as long as it links to one of those anchors, or carries `data-booking-cta`.

## GA4 and GTM settings this needs (Mercury)

Read from the live v3 containers on Dec 22. Hostname gating, event names and triggers are right. Still needed before production:

1. **Redact the query parameters that can carry personal data.** GA4 Admin, Data streams, the web stream, Redact data: turn on URL query parameter redaction for `token`, `t`, `e`, `email` and `redirectTo`. Today only email redaction is on, so these reach GA4 in `page_location`.
2. **Turn off automatic user-provided data collection.** Both Google tags have it on with automatic detection of emails, phone numbers and addresses on the page. It is not needed for these events. Google tag settings or GA4 Admin, Data collection, User-provided data collection: off.
3. **Privacy page.** The site's privacy page does not mention analytics, cookies or Google yet. Google Analytics' terms require that disclosure, so it needs a short paragraph before production (copy for RJ's approval).
4. The event tags read `page_path`, `form_id`, `link_url` and `link_text` from the dataLayer; the code sends exactly those names (Dec 22).

The code also pushes a cleaned `page_location` and a `virtual_page_view` event on every page. GTM does not use them yet, and does not need to once step 1 is done.

## Checking a preview

Normal preview traffic sends nothing to GA4 (tags are gated to the production host or Debug Mode). Open the preview in Tag Assistant, tap a Plan my cruise button and a /go link, and confirm each event and a cleaned `page_location` in the debug panel. Do not send the real contact or group forms from a preview: they email Yolanda and write to the live database.
