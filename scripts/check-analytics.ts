import { bookingTarget, cleanPageLocation, ctaText, gtmId } from "../lib/analytics";

// Guards what may reach GA4 through GTM. Run with npm run check:analytics.
let failures = 0;
function check(label: string, actual: unknown, expected: unknown) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) {
    failures += 1;
    console.error(`  ✗ ${label}\n      expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

check("emails in an address are dropped", cleanPageLocation("https://yotravelholic.com/admin/update-password?email=a%40b.com"), {
  page_location: "https://yotravelholic.com/admin/update-password",
  page_path: "/admin/update-password",
});
check("tokens are dropped", cleanPageLocation("https://yotravelholic.com/unsubscribe?token=abc&e=x").page_location, "https://yotravelholic.com/unsubscribe");
check("record ids become :id", cleanPageLocation("https://yotravelholic.com/admin/group-trips/6bbe3a94-a1ac-425f-8de3-2cd8ffe82cb8#top").page_path, "/admin/group-trips/:id");
check(
  "campaign parameters survive",
  cleanPageLocation("https://yotravelholic.com/go?utm_source=tiktok&ref=x&utm_campaign=jan").page_location,
  "https://yotravelholic.com/go?utm_source=tiktok&utm_campaign=jan",
);
check("real container id", gtmId(" GTM-TLBXDGCQ "), "GTM-TLBXDGCQ");
for (const bad of [undefined, "", "G-ABC123", 'GTM-x"><script>']) check(`rejects ${String(bad)}`, gtmId(bad), null);
check("/#contact is a booking link", bookingTarget("/#contact"), "contact");
check("#start-planning is a booking link", bookingTarget("#start-planning"), "start_planning");
check("#plan is a booking link", bookingTarget("#plan"), "plan");
for (const not of ["/shop", "#group-process", "/#contact-us", null]) check(`${String(not)} is not`, bookingTarget(not), null);
check("button words are tidied", ctaText("  Plan my \n cruise  "), "Plan my cruise");

if (failures) {
  console.error(`check:analytics failed (${failures})`);
  process.exit(1);
}
console.log("check:analytics passed");
