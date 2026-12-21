# Homie MVP

Pre-order a single-portion, home-cooked meal from a nearby home cook and pick it up.
*A home-cooked meal, sized for one.*

This repository holds three working products that share one backend:

| Product | Open | Who |
|---|---|---|
| Customer app | `/customer` | Students and working people away from home |
| Cook app | `/cook` | Home cooks (Android-first, larger text, loud alerts, Hindi) |
| Admin | `/admin` | Our team (mobile-first, two panes on a laptop) |
| All three side by side | `/` | Demos and pilot rehearsals |

## Run it

You need Node.js 18 or newer. There is nothing to install.

```bash
node server.js
# then open http://localhost:3000
```

Data is saved to `data/db.json`. Uploaded photos go to `data/uploads/`. Delete `data/` to start again.

To test on phones on the same Wi-Fi, open `http://<your-computer-ip>:3000/customer` (and `/cook`). Camera, location and install-to-home-screen need HTTPS on a real domain; any host that runs Node works (Render, Railway, a small VPS). Put it behind HTTPS and set `PORT`.

### Sample logins (demo data)

The OTP code shows on screen while **Admin → More → Settings → Show OTP on screen** is on (default until SMS is connected).

| Role | Number |
|---|---|
| Admin | 9000000001, 9000000002 (the allow-list) |
| Cook, Lakshmi aunty (Velachery, Chennai · Tamil Nadu) | 9000000101 |
| Cook, Meena didi (Adyar, Chennai · Tamil Nadu) | 9000000102 |
| Cook, Kavya didi (Indiranagar, Bengaluru · Karnataka) | 9000000103 |
| Cook, Sunita aunty (Kothrud, Pune · Maharashtra) | 9000000104 |
| Cook, Prashant bhaiya (Baner, Pune · Maharashtra) | 9000000105 |
| Cook, Savitha aunty (Koramangala, Bengaluru · Karnataka) | 9000000108 |
| Customer | any other 10-digit number |

Two cook applications (Kavitha in Chennai, Ramesh in Bengaluru) wait in the admin review queue. Mumbai is configured as a waitlist city in Maharashtra. Sample orders from the last five days fill the dashboards; clear them under **Admin → Settings → Clear demo orders**, or start with `HOMIE_DEMO=0`.

### The demo clock

Cut-offs are real times (for example "night before, 9 pm"). To rehearse a whole day in minutes, use **Admin → Settings → Demo clock** to move time forward past a cut-off, into the pickup slot, and past the 45-minute feedback prompt. "Back to real time" resets it.

## Switching on real providers

All optional. Without them the app runs with test UPI and logs every SMS and WhatsApp message under **Admin → More → Messages sent**.

| What | Env vars | Notes |
|---|---|---|
| UPI payments and refunds | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Opens Razorpay Checkout with UPI first; verifies the signature on the server; admin and automatic refunds call the Razorpay refund API |
| OTP and refund SMS | `TWILIO_SID`, `TWILIO_TOKEN`, `TWILIO_FROM` | Turns off on-screen OTP automatically (`HOMIE_DEV_OTP=1` keeps it) |
| WhatsApp updates | `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID` | Meta Cloud API. Submit the section 8 texts as templates early; business-initiated messages need approval |

See `.env.example`. Example: `RAZORPAY_KEY_ID=rzp_test_x RAZORPAY_KEY_SECRET=y node server.js`

## What is built (spec v0.1 coverage)

**Customer (C-01 to C-15).** Splash with the house animation; "Where's home?" (powers "A taste of {state}" and home-food labels); GPS or typed location with suggestions, city worked out automatically; city-wide list sorted by straight-line distance with walking time up to 1.5 km, slot chips that only show open slots, Veg / Non-veg / Under ₹100 / Taste of home filters, sold-out kitchens greyed at the bottom, countdown and plates-left pills, FSSAI badge, "% say just like home" after 5 ratings; "No home kitchens in {city} yet" waitlist; cook page with photo carousel, face, trust line, area only (exact address hidden until the cook accepts), slot tabs, dish rows with stepper (max 3 per dish), customise sheet (spice, make it your way, extras, note), fly-to-plate animation; "Your plate" with first pickup slot preselected, honest totals ("No fee. You pick up."), cancel rule, live sold-out / closed checks; OTP only at checkout with name step; UPI sheet (Google Pay, PhonePe, Paytm, other, UPI ID) with failed and pending states; order status with all house states (waiting, confirmed, cooking, ready, collected, not accepted / expired) and the exact copy table; cancel until cut-off with full refund; pickup code, "I'm here", directions, WhatsApp share code; "Tasted like home?" with amount and complaint tags, then "Want this again tomorrow?"; Orders tab with active order, pending feedback, past orders and Order again (same dishes and choices, next open slot); Favourites with status line; Profile with notifications, sounds, language, help, refunds, terms, log out, delete account; in-app updates inbox and banners; 6 pm "Same plate tomorrow?" nudge; favourite "posted a menu" alert.

**Cook (K-01 to K-13).** English / हिन्दी (Hindi strings are a first draft; get a native speaker to review); WhatsApp-style onboarding chat with typing indicator, progress "Step n of 9", tap-to-edit answers, save and resume, map pin, FSSAI photo with a readability check, 14-digit check, face photo in a circle frame, summary with Change links; waiting screen with status tracker; approved (window lights) or not approved with reason and "Fix and send again"; set-up chat for plates (photo with circle frame, name, plate description, veg, price, daily plates, meal, choices incl. your own extras), cut-offs, pickup slots incl. your own, UPI, contact number, kitchen photo, minimum-to-go-live check with "Finish {step} first", Open my kitchen; Orders home with kitchen toggle, Today / Tomorrow, summary strip, Needs your reply, To cook by slot, Ready for pickup with "Here now", Done; swipe-to-accept card with visible buttons, 40% threshold haptic, decline reasons sheet, 15-minute reply timer that turns red under 3 minutes, 5-minute reminder, auto-expiry with refund; new-order sound that repeats every 15 s up to 4 times until the cook acts; prep list with dish totals and choice breakdown, Cooked ticks, Mark ready, All plates are ready (blocked before cut-off so plates stay fresh); handover number pad with shake on wrong code, Contact Homie after 3 tries, no-show after the slot; Menu with Copy yesterday's menu, On for today, plates-left stepper, Add 3 more plates?, plate editor; "Repeat my menu every day"; Earnings (week, by day, on the way, paid with UTR, feedback % and tags, no customer names); Share my menu image (1080 × 1350) with WhatsApp share, save and copy link; Me with address, timings and slots, UPI, phone, photos, language, sounds, pause with return date, help, log out.

**Admin (A-01 to A-10).** OTP login limited to the allow-list; Today tiles with red dots and Needs attention; review queue oldest first with age tags; application detail with zoomable FSSAI photo, copy number, FSSAI portal link, four-box checklist that unlocks Approve, optional licence expiry, reject sheet with template reasons, note and a preview of the exact message; live orders by status with auto-flagged issues (waiting over 10 min, ready not collected 30 min after the slot, 3 wrong codes, complaints, no-shows); order timeline, full / partial refund with required reason, mark collected with reason, mark issue handled; cooks list with status, orders, % like home, complaints per 10 and alerts (FSSAI expiry within 30 days, 3+ complaints, 2+ missed replies); pause, suspend (refunds open orders), reinstate; payouts with copy UPI, mark as paid with required UTR, history; pilot scorecard "n of 50" with go / change / drop markers, funnel, North Star, inputs, guardrails, feedback, distance median and histogram, CSV order log; settings for cities (Live / Not yet + waitlist counts), reply window, commission, outside spend, default cut-offs, reject message templates, allow-list, demo clock, OTP display, clear demo data, reset; Messages sent log; Audit log of every admin action.

**Design system.** Colour tokens, type scale (cook app larger), spacing, components, motion and reduced-motion, all from section 4. The house animation is built in SVG/CSS (no Lottie runtime needed); a designer can swap in the six Lottie files later without changing screens. The "tiffin tap" sounds are synthesised in the browser to the section 4.7 brief (lid tap + C5→G5, ready adds C6, loud repeating cook alert). Icons are Phosphor; fonts Baloo 2 and Noto Sans.

**Events (section 10).** All listed events are recorded with user, role, city and time, and feed the scorecard and the CSV.

## Not in this build (and why)

- Native Android / iOS packages. The three apps are installable web apps (add to home screen). Wrap them with Capacitor or a Trusted Web Activity for the Play Store when needed; Android notification channels from 4.7 belong in that wrapper.
- Push notifications when the app is fully closed need a push service (FCM) on top of the in-app banners, sounds and system notifications already here.
- Customer-app Hindi: the setting exists and the cook app shows how strings are translated; customer strings still need translating by a native speaker.
- Automated FSSAI checks and automatic payouts (LATER per spec).

## Project layout

```
server.js            zero-dependency Node server: API, live updates (SSE), storage, providers
public/js/core.js    all business rules (shared by the server and the browser-only demo)
public/js/homie.js   shared client runtime: API, live updates, sounds, house animation, components
public/js/customer.js, cook.js, admin.js   the three apps
public/css/homie.css design system
data/                created on first run (db.json, uploads/)
```

When the files are opened without the server (for example the hosted preview), the apps run the same `core.js` in the browser and keep data in that browser, syncing live between tabs.
