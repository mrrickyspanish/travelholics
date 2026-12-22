"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import { bookingTarget, cleanPageLocation, ctaText, pushToDataLayer, track, type BookingTarget } from "@/lib/analytics";

/**
 * Loads the GTM container once, tells it the cleaned address of every page, and
 * records booking_click for every planning call to action on the site.
 *
 * The cleaned address goes into the dataLayer before gtm.js is requested, so
 * the very first tag already sees it. GTM should read `page_location` from the
 * dataLayer instead of the browser bar (see docs/analytics.md).
 *
 * booking_click is one listener, not a handler per button: any link to
 * #contact, #plan or #start-planning counts, and so does any element marked
 * data-booking-cta (the Trip Hub's "Request this cabin").
 */
export function GoogleTagManager({ id }: { id: string }) {
  const pathname = usePathname();

  useEffect(() => {
    if (document.getElementById("gtm-loader")) return;
    pushToDataLayer(cleanPageLocation(window.location.href));
    pushToDataLayer({ "gtm.start": Date.now(), event: "gtm.js" });
    const script = document.createElement("script");
    script.id = "gtm-loader";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(script);
  }, [id]);

  useEffect(() => {
    pushToDataLayer({ event: "virtual_page_view", ...cleanPageLocation(window.location.href) });
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const el = event.target instanceof Element ? event.target.closest<HTMLElement>("a[href], [data-booking-cta]") : null;
      if (!el) return;
      const marked = el.dataset.bookingCta as BookingTarget | undefined;
      const target = marked ?? bookingTarget(el.getAttribute("href"));
      if (target) track("booking_click", { cta_target: target, link_url: el.getAttribute("href") ?? "#booking-request", link_text: ctaText(el.textContent) });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
