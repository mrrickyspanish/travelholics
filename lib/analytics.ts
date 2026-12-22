/**
 * Google Tag Manager events for yotravelholic.com (Mercury's GTM v3 brief, Dec 21).
 *
 * Only the locked event names below can be sent, and only with the listed
 * parameters. Never send a visitor's name, email, phone or anything they typed:
 * GA4 is not allowed to hold personal data.
 *
 * GTM decides where an event goes (GA4 fires only on the production host or in
 * Tag Assistant's debug mode), so these pushes are safe on previews. Vercel
 * Analytics keeps running beside GTM.
 */

export type AnalyticsEvents = {
  /** A tap on a planning or booking call to action. */
  booking_click: { cta_target: BookingTarget; link_url: string; link_text: string }
  /** A Trip Hub booking request was accepted. */
  booking_request_submit: { form_id: 'trip_booking'; already_submitted: boolean }
  /** The homepage planning form or the group cruise form was sent. */
  inquiry_submit: { form_id: 'contact' | 'group_cruise' }
  /** Reserved for the price alert sign-up. That page is not built yet. */
  alert_signup: { form_id: string }
  /** A tap out of /go. */
  go_exit: { link_id: string; link_url: string }
}

export type AnalyticsEventName = keyof AnalyticsEvents

/** Where a booking call to action leads. */
export type BookingTarget = 'contact' | 'plan' | 'start_planning' | 'trip_cabin'

type DataLayerWindow = Window & { dataLayer?: Record<string, unknown>[]; google_tag_manager?: unknown }

/** GTM container ids look like GTM-XXXXXXX. Anything else is ignored. */
export function gtmId(value: string | undefined): string | null {
  const id = value?.trim() ?? ''
  return /^GTM-[A-Z0-9]{4,12}$/.test(id) ? id : null
}

/** Query parameters that may reach GA4. Every other one (tokens, emails) is dropped. */
const KEPT_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid']
const RECORD_ID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi

/**
 * The address GA4 is given instead of the real one: record ids become `:id`,
 * the hash is dropped, and only campaign parameters survive. For example
 * /admin/update-password?email=... becomes /admin/update-password.
 */
export function cleanPageLocation(href: string): { page_location: string; page_path: string } {
  const url = new URL(href)
  const path = url.pathname.replace(RECORD_ID, ':id')
  const kept = new URLSearchParams()
  url.searchParams.forEach((value, key) => {
    if (KEPT_PARAMS.includes(key)) kept.append(key, value)
  })
  const query = kept.toString()
  return { page_location: `${url.origin}${path}${query ? `?${query}` : ''}`, page_path: path }
}

/** Which booking call to action a link is, from where it points. Null when it is not one. */
export function bookingTarget(href: string | null | undefined): BookingTarget | null {
  const match = /^(?:\/)?#(contact|plan|start-planning)$/.exec(href?.trim() ?? '')
  if (!match) return null
  return match[1] === 'start-planning' ? 'start_planning' : (match[1] as BookingTarget)
}

/** A button's own words, trimmed, for the link_text parameter. */
export function ctaText(text: string | null | undefined): string {
  return (text ?? '').replace(/\s+/g, ' ').trim().slice(0, 60)
}

export function pushToDataLayer(entry: Record<string, unknown>) {
  if (typeof window === 'undefined') return
  const w = window as DataLayerWindow
  w.dataLayer = w.dataLayer ?? []
  w.dataLayer.push(entry)
}

/** Send one locked event. Does nothing on the server or when GTM is not installed. */
export function track<E extends AnalyticsEventName>(event: E, params: AnalyticsEvents[E]) {
  pushToDataLayer({ event, ...pagePath(), ...params })
}

/** The cleaned path of the page the event happened on (GTM's page_path variable). */
function pagePath(): { page_path?: string } {
  if (typeof window === 'undefined' || !window.location?.href) return {}
  return { page_path: cleanPageLocation(window.location.href).page_path }
}

/**
 * Send one locked event, then leave the page. Waits for GTM to say its tags
 * have fired, at most 900 ms; goes straight away when GTM is not on the page.
 */
export function trackThenLeave<E extends AnalyticsEventName>(event: E, params: AnalyticsEvents[E], leave: () => void) {
  const w = typeof window === 'undefined' ? null : (window as DataLayerWindow)
  if (!w?.google_tag_manager) {
    track(event, params)
    leave()
    return
  }
  let left = false
  const go = () => {
    if (left) return
    left = true
    leave()
  }
  pushToDataLayer({ event, ...pagePath(), ...params, eventCallback: go, eventTimeout: 800 })
  window.setTimeout(go, 900)
}
