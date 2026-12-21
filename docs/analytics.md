# Analytics (Google Tag Manager)

Installed Dec 21, 2026 from Mercury's GTM v3 brief. GA4 lives inside the GTM container; the site loads GTM, and Vercel Analytics keeps running beside it.

## What the code does

- `NEXT_PUBLIC_GTM_ID` (Production and Preview in Vercel) turns it on. No id means no tags.
- `components/analytics/google-tag-manager.tsx` loads the container once and pushes a cleaned address before `gtm.js` is requested, then a `virtual_page_view` event on every page change.
- The cleaned address (`cleanPageLocation` in `lib/analytics.ts`) drops every query parameter except `utm_*`, `gclid` and `fbclid`, drops the hash, and turns record ids into `:id`. Real examples it fixes: `/admin/update-password?email=...`, `/unsubscribe?token=...`, `/trips/<slug>/leader?token=...`.
- `track()` sends only the locked event names with the listed parameters. Nothing a visitor types is ever a parameter.

## Events

| Event | Fires when | Parameters |
|---|---|---|
| `booking_click` | A tap on any link to `#contact`, `#plan` or `#start-planning` (Plan my cruise, Plan with Yolanda, the header and mobile buttons, the group cruise hero), or on the Trip Hub's "Request this cabin" | `cta_target: contact / plan / start_planning / trip_cabin`, `cta_text` (the button's own words) |
| `booking_request_submit` | A Trip Hub booking request is accepted | `already_submitted` (true when the guest had already sent one) |
| `inquiry_submit` | The homepage planning form sends, or the group cruise form sends | `form: contact / group_cruise` |
| `go_exit` | A tap out of /go (links, socials, Live now) | `link_id`, `link_url` |
| `alert_signup` | Not wired: the price alert page is not built yet (spec: Agent OS `projects/travelholics/business/2026-12-21-watchlist-price-alerts-spec.md`) | `alert_type` reserved |

`booking_click` is one listener in the GTM component, so a new planning button counts as long as it links to one of those anchors, or carries `data-booking-cta`.

## GTM settings this needs (Mercury)

1. Data Layer Variables `page_location` and `page_path`.
2. Google tag: set the configuration parameter `page_location` to `{{page_location}}`, so every GA4 hit uses the cleaned address.
3. Google tag: `send_page_view` false, and turn off Enhanced Measurement's "Page changes based on browser history events".
4. GA4 Event tag `page_view` on Custom Event `virtual_page_view`, with `page_location` = `{{page_location}}`.
5. Event tags for the locked names above, reading the listed parameters as Data Layer Variables.

Without steps 2 to 4, GA4 reads the raw browser address, tokens and emails included.

## Checking a preview

Normal preview traffic sends nothing to GA4 (tags are gated to the production host or Debug Mode). Open the preview in Tag Assistant, tap a Plan my cruise button and a /go link, and confirm each event and a cleaned `page_location` in the debug panel. Do not send the real contact or group forms from a preview: they email Yolanda and write to the live database.
