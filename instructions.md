# Homie MVP: App Specification

Version 0.1 · 20 Dec 2026 · Draft for team and mentor review

This document tells a designer and a developer exactly what to build for the Homie MVP: what each screen contains, how it behaves, the exact words, colours, fonts, icons, animations and sounds. It covers three products:

| Product | Who uses it | Form |
|---|---|---|
| **Customer app** | Students and working professionals living away from home | Mobile app (Android and iOS) |
| **Cook app** | Home cooks. Called "vendors" in our flowcharts; in the app we always say **cook** and **kitchen** | Mobile app (Android first) |
| **Admin** | Our team | Mobile-first web page (works on a phone, scales up to a laptop) |

---

## 0. How to use this document

- **Happy path first.** Build the happy path of each flow completely before any edge case. Every item carries a tag:
  - **[P0]** must be in the pilot.
  - **[P1]** a delighter we want in the pilot if time allows.
  - **[LATER]** not in the MVP. Listed so nobody builds it by accident.
- **Exact strings.** Text in `code style` is the exact copy to use. `{braces}` are variables filled by the app. Do not rewrite copy without checking section 3 (voice).
- **Screen IDs.** `C-` customer, `K-` cook, `A-` admin.
- **Companion files.** `vendor.mmd`, `customer.mmd`, `admin.mmd`, `happy_path.mmd`, `order_states.mmd` hold the flowcharts. If this document and a flowchart disagree, **this document wins**. Section 1.4 lists what changed.
- **Open decisions** are collected in section 13. Items marked **(decision)** in the text point there.

---

## 1. The product on one page

### 1.1 What we are building
Homie lets people who live away from home **pre-order a single-portion, home-cooked meal from a nearby home cook and pick it up**. Tagline on the logo screen: **"A home-cooked meal, sized for one."**

### 1.2 What we are testing (why the MVP exists)
- **Riskiest assumption:** customers will pre-order and pick up from a home cook they have never met.
- **Pilot:** 3 to 5 cooks in one cluster, 50 people shown the menu, 5 days, real payment.
- **Pass marks (set before testing):** 15 or more of 50 pay and collect = go ahead; 5 to 14 = change the offer; under 5 = drop this model.
- **North Star:** repeat meals ordered per week.
  - Inputs: share of people shown the menu who order; cooks with a live menu each day; orders ready at the promised pickup time.
  - Guardrails: complaints per 10 meals; average price per meal kept below what people spend outside the mess.

### 1.3 MVP scope

| In the MVP | Not in the MVP [LATER] |
|---|---|
| City-wide list of cooks, sorted by distance from the customer | Cook service radius or zones |
| Pre-order for a chosen meal slot, before the cook's cut-off | Own delivery, drop-off |
| Pickup from the cook's kitchen | Weekly plans, subscriptions, skip meal, switch cook |
| UPI payment at order time | Wallet, coupons engine, loyalty, ads |
| Cook accepts or declines each order | Restaurants, cloud kitchens, non-meal homemade goods |
| Manual FSSAI check by admin | Automated FSSAI verification |
| Manual cook payouts by admin | Automatic payouts |
| One-tap "Tasted like home?" feedback | Written public reviews, star ratings |
| Light mode only | Dark mode (tokens are named so it can be added) |

### 1.4 What changed from the earlier flowcharts
1. **Radius removed.** Cooks give one kitchen address. Customers see every cook in their city, sorted by distance.
2. **"I'm here" button added.** The customer taps it on arrival; the cook gets an alert.
3. **Rating is "Tasted like home?"**, not stars. It measures our core promise directly.
4. **Exact kitchen address is hidden until the cook accepts**, for the cook's privacy. Before that, customers see the area and distance.
5. **The "door opens" animation is now "the window opens".** Our logo has a window, not a door.
6. **"A taste of {home state}" row** added above the distance-sorted list (the list itself stays sorted by distance).

---

## 2. Design principles

1. **The happy path is sacred.** Every extra tap must earn its place. Targets: a returning customer goes from cook list to paid in **5 taps or fewer**; "Order again" takes **3 taps or fewer**.
2. **Warm, not cute.** We sound like a helpful neighbour, not a mascot.
3. **Always show state.** After paying, the customer is never left guessing. The house animation tells them where their plate is.
4. **Gestures are never the only way.** Every swipe has a visible button doing the same thing.
5. **One thumb.** Primary actions sit in the bottom 40% of the screen.
6. **Cooks are first-class users.** Bigger text, bigger buttons, louder alerts, local language.
7. **Trust is visible.** Face, FSSAI badge, "cooked fresh after the kitchen closes", honest percentages.
8. **Honest money.** Prices include everything. We say "No delivery fee" because there is none. Rupees without decimals (`₹70`).

---

## 3. Voice and language

### 3.1 Voice
Warm, plain, short, respectful. Like a helpful neighbour who happens to run the building's food club.

### 3.2 Rules
- Sentences of **12 words or fewer** in the UI.
- Buttons start with a **verb**: `Save my plate`, `Open my kitchen`.
- **Max one exclamation mark per screen.** No "Oops!", "Hurray!", "Sorry for the inconvenience".
- Never blame the user. Say what happened and what to do next.
- **Emoji:** only in notifications, the cook onboarding chat and celebration moments. Allowed set: 🏠 ❤️ 🍛 🙏 ✅. Maximum one per message.
- **Formats:** `₹70` (no decimals) · `1:00 pm` (lower-case, with a space) · slots `1:00–2:00 pm` · distance `0.8 km` · dates `Today`, `Tomorrow`, `Mon 21 Dec`.
- **Cook titles:** `aunty`, `didi`, `bhaiya`, `uncle` are used only if the **cook chose them** at onboarding. Otherwise use the first name.
- Hindi and other languages: translate with a native speaker, not a tool. Keep sentences short so they stay short after translation.

### 3.3 Vocabulary

| Don't say | Say |
|---|---|
| Vendor, merchant, seller | Cook (person), Kitchen (business) |
| Item, SKU, product | Plate (a single portion) or the dish name |
| Place order, checkout | Save my plate |
| Order confirmed | `{Cook} has your plate` |
| Cut-off, capacity | `Kitchen closes at 9 pm` · `{n} plates left` |
| Pickup point | Kitchen (with the area name) |
| Out of stock | `All plates taken` |
| Rate your experience | `Tasted like home?` |
| Delivery fee: ₹0 | `No delivery fee. You pick up.` |
| Error 500 / Something went wrong | `We couldn't load this. Try again.` |

---

## 4. Design system

### 4.1 Colour

Taken from the Homie logo (cream background, deep green wordmark and roof, yellow window, pink heart steam).

| Token | Hex | Use |
|---|---|---|
| `cream` | `#FDF9E7` | App background |
| `white` | `#FFFFFF` | Cards, sheets, inputs |
| `butter` | `#FBE3A0` | Highlight bands, selected chips, info boxes |
| `butter-soft` | `#FFF1CC` | Light highlight backgrounds |
| `green` | `#3B5321` | **Primary**: headings, primary buttons, active icons |
| `leaf` | `#6B8E3A` | Secondary green, **graphics only** (never small text) |
| `tint-green` | `#E8EFDC` | Success backgrounds, "verified" badge background |
| `sun` | `#F7B127` | Accent: the lit window, countdown pill, "I'm here" button, progress |
| `heart` | `#D63F55` | The favourite heart, steam, notification dot. **Graphics and large text only** |
| `berry` | `#B32D43` | **Error and destructive** text and buttons |
| `tint-pink` | `#FBE0E3` | Error backgrounds |
| `success` | `#2F6B2F` | Success text and icons |
| `ink` | `#2A2A1C` | Primary text |
| `muted` | `#6B6A55` | Secondary text |
| `field` | `#8F8A6E` | Input borders, outlines (3.3:1 on cream) |
| `line` | `#E6DFC3` | Decorative dividers |
| `shadow` | `rgba(42,42,28,0.08)` | Card shadow |

The logo's own pink (`#FD4754`) is used **only inside the logo and steam artwork**. In UI we use `heart`, because the logo pink is too light for readable text.

**Proportions:** about 60% cream and white, 25% green, 10% sun and butter, 5% heart.

**Checked text combinations** (WCAG contrast ratio; 4.5 needed for normal text, 3 for large text and icons):

| Text on background | Ratio | Allowed for |
|---|---|---|
| `ink` on `cream` | 13.7 | All body text |
| `muted` on `cream` | 5.2 | Secondary text, captions |
| `muted` on `butter` | 4.4 | **Large text only**; use `ink` or `green` on butter for small text |
| `green` on `cream` | 8.1 | Headings, links |
| `cream` on `green` | 8.1 | Primary button text |
| `ink` on `sun` | 7.8 | Text on yellow |
| `green` on `sun` | 4.6 | Text on yellow (small is fine) |
| `white` on `berry` | 6.2 | Destructive button text |
| `berry` on `cream` | 5.9 | Error text |
| `success` on `cream` | 6.1 | Success text |
| `white` on `heart` | 4.47 | Bold text of 19px or more only |
| `heart` on `cream` | 4.2 | Icons and graphics only, never small text |
| `leaf` on `cream` | 3.6 | Icons and graphics only |

### 4.2 Typography

| Role | Font |
|---|---|
| Headings and numbers | **Baloo 2** (rounded, friendly, matches the hand-drawn logo) |
| Body and UI | **Noto Sans** |
| Fallback | System default (Roboto on Android, SF on iOS) |

**Indian scripts.** Baloo 2 is a family of sibling fonts, one per script, each paired with Latin: Baloo 2 (Devanagari: Hindi, Marathi), Baloo Tamma 2 (Kannada), Baloo Tammudu 2 (Telugu), Baloo Thambi 2 (Tamil), Baloo Bhai 2 (Gujarati), Baloo Da 2 (Bengali), Baloo Paaji 2 (Gurmukhi), Baloo Chettan 2 (Malayalam), Baloo Bhaina 2 (Odia). Pair each with the matching **Noto Sans {script}** for body text. *Developer: confirm each family is available on Google Fonts before locking the list.*

**Type scale** (sp = scalable pixels; the app must respect the user's system font size up to 200%):

| Style | Font, weight | Size / line | Colour | Use |
|---|---|---|---|---|
| Display | Baloo 2 Bold | 32 / 38 | `green` | Splash, rare hero text |
| H1 | Baloo 2 Bold | 26 / 32 | `green` | Screen titles |
| H2 | Baloo 2 SemiBold | 20 / 26 | `green` | Section titles, card titles |
| H3 | Baloo 2 SemiBold | 17 / 22 | `ink` | Kitchen names, dish names |
| Body L | Noto Sans Regular | 16 / 24 | `ink` | Main reading text |
| Body | Noto Sans Regular | 14 / 20 | `muted` | Secondary info, distance, descriptions |
| Label | Noto Sans SemiBold | 14 / 18 | `ink` | Chips, tabs, field labels |
| Caption | Noto Sans Regular | 12 / 16 | `muted` | Fine print. **Never smaller than 12** |
| Button | Noto Sans Bold | 16 / 20 | by button | Sentence case, never ALL CAPS |
| Price | Noto Sans Bold | 16 / 20 | `ink` | Use tabular figures so prices align |
| Code | Baloo 2 ExtraBold | 44 / 52, letter-spacing 10 | `green` | The 4-digit pickup code |

**Cook app uses a larger scale:** Body L becomes 18 / 26, Body becomes 16 / 22, buttons are 56 high. Cooks work with wet hands and in bright kitchens.

### 4.3 Layout and spacing

- **Base unit 4.** Spacing steps: 4, 8, 12, 16, 24, 32, 48.
- **Reference screen** 390 × 844. Must also work at 360 × 640. Respect safe areas (notch, home bar).
- **Margins** 16 left and right. Card padding 16. Gap between cards 12. Gap between sections 24.
- **Corner radius:** cards 16 · inputs 12 · buttons 14 · chips and pills fully round · bottom sheets 24 on top corners.
- **Elevation:** card `0 2 8 shadow`; bottom sheet `0 -4 16 rgba(42,42,28,0.12)`. No other shadows.
- **Top app bar** 56 high. **Bottom tab bar** 64 high plus the safe-area inset.
- **Minimum tap target** 48 × 48 for everything tappable, even if the icon is smaller.
- **Images:** cook card hero 16:9; dish thumbnail 72 × 72 square, radius 12; cook face photo circle.

### 4.4 Icons and illustration

- **Icon set:** Phosphor Icons. **Regular** weight, 24 px, colour `ink` (inactive) or `green` (active). Selected tab uses the **Fill** weight. Empty-state icons use **Duotone** at 48 px. *Developer: confirm each icon name in the library.*
- **Veg / non-veg marks:** the standard Indian marks (green square with green circle; red-brown square with triangle), 16 px, beside every dish name.

| Meaning | Icon |
|---|---|
| Home tab | `House` |
| Orders tab | `ForkKnife` |
| Favourites tab, heart | `Heart` |
| Profile tab | `UserCircle` |
| Distance | `MapPin` |
| Time, cut-off | `Clock` |
| Directions | `NavigationArrow` |
| Call | `Phone` |
| Share | `ShareNetwork` |
| WhatsApp | `WhatsappLogo` |
| Camera | `Camera` |
| FSSAI verified | `SealCheck` |
| Success | `CheckCircle` |
| Warning, error | `WarningCircle` |
| Filter | `SlidersHorizontal` |
| Copy | `Copy` |
| Earnings (cook) | `Wallet` |
| Kitchen (cook) | `Storefront` |
| Help | `Question` |
| Notifications | `Bell` |
| Sound | `SpeakerHigh` |

- **Illustration style:** warm flat shapes with hand-drawn green outlines; fills in cream, butter and sun; pink only for the heart steam. Six illustrations are enough for the MVP: **house** (from the logo), **thali**, **tiffin carrier**, **steaming pot**, **row of doors** (for "no kitchens here yet"), **map pin on a house**.
- **Photography:** real photos taken by cooks. Dishes shot from above in daylight. Cook faces cropped to a circle. No stock photos of food.

### 4.5 Components

**Buttons**

| Type | Look | Use |
|---|---|---|
| Primary | Fill `green`, text `cream`, radius 14, height 52 (cook app 56), full width | The one main action per screen |
| Secondary | No fill, 1.5 border `green`, text `green` | Second choice |
| Text | No border, text `green` bold | Low-key actions: `Change`, `Skip for now` |
| Accent | Fill `sun`, text `ink` | Rare: only **`I'm here`** and **`Open my kitchen`** |
| Destructive | Fill `berry`, text `white` | `Cancel plate`, `Can't do it` confirm |

States: pressed = fill `#2F4219` and scale 0.98 for 100 ms · disabled = fill `line`, text `muted` · loading = label replaced by a 3-dot pulse, button stays the same size. Primary buttons sit in a **sticky bottom bar** with 16 margin and the safe-area inset.

**Chips** (filters and choices). Height 40, radius full, padding 16, `Label` style. Off: white fill, 1 border `field`. On: `butter` fill, 1.5 border `green`, a check icon appears on the left. Choice chips in onboarding are 48 high.

**Cook card** (customer app). White, radius 16, shadow. Details in C-04.

**Dish row.** 72 px thumbnail, then name (H3) with veg mark, one-line description (Body), portion text, price on the right, and an `Add` button.

**Quantity stepper.** Minus, number, plus; each 40 × 40 inside a 48 tap area; the number is Label style. Max 3 plates per dish per customer.

**Countdown pill.** Height 28, radius full, fill `butter`, text `ink` Label, clock icon. Text: `Closes in 2h 10m`. When under 10 minutes: fill `tint-pink`, text `berry`, pulsing opacity 1 to 0.7 every 1.2 s.

**Portions pill.** `6 plates left` (fill `tint-green`, text `success`). At 3 or fewer: `Only 2 left` (fill `tint-pink`, text `berry`). At 0: `All plates taken` (fill `line`, text `muted`).

**FSSAI badge.** `SealCheck` icon plus `FSSAI verified`, fill `tint-green`, text `success`, height 28.

**Bottom sheet.** White, top radius 24, a 40 × 4 grabber in `line`, dim background `ink` at 40%. Drag down to close.

**Toast.** Floats 16 above the tab bar, fill `ink`, text `cream`, radius 12, shows 3 seconds.

**Inputs.** Height 56, radius 12, 1 border `field`, label above in Label style, helper text below in Caption. Focus: 2 border `green`. Error: 2 border `berry` and message in `berry` with a warning icon.

**OTP input.** Six boxes, each 48 × 56, auto-advance, auto-read from SMS.

**Skeleton loader.** Cream blocks with a white shimmer sweeping left to right every 1.4 s.

**Offline banner.** Top of screen, fill `butter`, text `No internet. We'll reconnect as soon as we can.`

**Empty state.** Duotone illustration (96 px), H2 title, Body line, one button.

### 4.6 Motion

**Principles:** quick and calm; motion explains what changed; nothing loops forever except the "cooking" steam; every animation has a **reduced-motion** version.

| Name | Duration | Easing |
|---|---|---|
| Tap feedback | 100 ms | ease-out |
| Quick (chips, toggles) | 200 ms | `cubic-bezier(0.2, 0, 0, 1)` |
| Standard (screens, sheets) | 300 ms | `cubic-bezier(0.2, 0, 0, 1)` |
| Slow (state changes) | 500 ms | `cubic-bezier(0.2, 0, 0, 1)` |
| Hero (house animation) | 900 to 1600 ms | see below |
| Exit | 200 ms | `cubic-bezier(0.4, 0, 1, 1)` |
| Playful pop | 300 ms | spring, damping 0.7 |

**Screen transitions.** Moving forward: new screen slides in from the right by 24 px while fading in (300 ms). Back: reverse. Bottom sheets slide up (300 ms). Lists: first 6 items fade up with a 40 ms stagger.

**Small moments**
- **Add a plate:** the dish thumbnail shrinks and flies (400 ms) into the `View plate` bar, which slides up and shows the new total.
- **Favourite heart:** pops 1 to 1.3 to 1 (playful pop) plus a light haptic; fill changes to `heart`.
- **Pull to refresh:** a small pink heart-steam wisp rises while loading.
- **Success tick:** a green circle draws on (300 ms), the tick draws on (200 ms).
- **Cook accepts an order:** the card slides out right (250 ms) and the toast appears.

#### 4.6.1 The house animation (the order status hero)

One illustration, derived from the logo: a green roof line, a chimney, and a **window** (2 × 2 panes). It tells the customer where their plate is. It is a **Lottie** file at **240 × 240**, 60 fps, one file per state, each under 50 KB.

| State | What the customer sees | Motion spec | File |
|---|---|---|---|
| **Waiting** (paid, cook has not replied) | Outline house, window **dark** (panes outlined only) | Roof and walls draw on in 800 ms, once. Window frame then "breathes": opacity 0.5 to 1 to 0.5 every 1.6 s, looping | `house_waiting.json` |
| **Confirmed** | Window **lights up** yellow | Panes fill `sun` over 400 ms (ease-out). A soft glow ring (24 px, `sun` at 30%) pulses once over 600 ms. Roof settles with a 4 px bounce. Success haptic. Plays once, then holds | `house_confirmed.json` |
| **Cooking** | Pink **heart-shaped steam** rises from the chimney | Three wisps rise 48 px over 2.4 s, staggered 0.8 s apart, opacity 0 to 1 to 0, scale 0.6 to 1.1. The top wisp forms a heart outline, as in the logo. Colour `#FD4754`. Loops | `house_cooking.json` |
| **Ready** | The window **flings open** | The window's panes swing outward like shutters in 500 ms (ease-out, slight overshoot). A solid heart floats up from the window, then pops into three small hearts (700 ms). Haptic: two short pulses. Plays once, holds open | `house_ready.json` |
| **Collected** | Lit window, hearts drifting | Three small hearts float up over 1.2 s, then the house settles to a still lit window | `house_collected.json` |
| **Not accepted or expired** | Window dims back to dark | Window fades from lit to outline in 400 ms. No sad faces, no red. Colours drop to `muted` | `house_declined.json` |

**Splash screen.** House draws on (700 ms), window lights (300 ms), heart steam rises (800 ms), then the `homie` wordmark fades in. Shows once per cold start. Minimum 900 ms, maximum 1.8 s; never wait for it if the app is ready.

**Reduced motion** (system setting on): show the final still frame of each state and cross-fade between states in 150 ms. No looping.

**Accessibility:** each state has a screen-reader label: `Waiting for the cook. Window is dark.` · `Confirmed. Window is lit.` · `Cooking. Steam is rising.` · `Ready. Window is open.`

### 4.7 Sound and haptics

**Brand sound brief ("tiffin tap").** A short **steel tiffin lid tap** followed by a **warm two-note rising chime** (for example C5 then G5, soft marimba or kalimba tone). Soft attack, no long tail (under 0.3 s of reverb). It should feel like a kitchen, not a game.

| Sound | Who hears it | Length | Description | Used for |
|---|---|---|---|---|
| `homie_tap` | Customer | 0.7 s | Lid tap + two-note chime | Order confirmed, general updates |
| `homie_ready` | Customer | 1.0 s | Same, plus a third rising note (G5 to C6) | "Ready for pickup" |
| `homie_order_loud` | Cook | 2.0 s | Louder, brighter, clearly audible over kitchen noise | New order. **Repeats every 15 s, up to 4 times, until the cook acts** |
| `homie_ok` | Both | 0.3 s | Single soft tick | In-app success (accepted, collected) |

- **Delivery rules:** respect the phone's silent mode for customers. For cooks, new-order alerts use a **high-importance notification channel** so they sound even when the screen is off.
- **Android notification channels** (their sound cannot be changed after the first install, so decide now): `cook_orders` (high importance, `homie_order_loud`), `customer_status` (default importance, `homie_tap` / `homie_ready`), `menu_alerts` (low importance, silent).
- **Files:** OGG for Android, CAF for iOS. Loudness target about −16 LUFS for notification sounds.
- **A `Sounds` toggle** sits in each app's profile screen. No sound on ordinary taps.

**Haptics**

| Moment | Haptic |
|---|---|
| Primary button press | Light |
| Order confirmed, collected, accepted | Success (one firm pulse) |
| Order not accepted, wrong code, error | Warning (two short pulses) |
| Swipe passes the accept threshold | Medium |
| Plate is ready | Two short pulses |

### 4.8 Accessibility checklist
- Contrast as in 4.1; colour is never the only signal (always an icon or word too).
- Tap targets at least 48 × 48.
- Text scales to 200% without clipping; kitchen names wrap to 2 lines then truncate.
- Every icon button has a screen-reader label.
- Reduced-motion and sound toggles respected.
- Works with one hand and on a low-end phone: images are compressed WebP, lists lazy-load, skeletons show while loading.

---

## 5. Customer app

### 5.1 Navigation
Four bottom tabs: **Home** (`House`), **Orders** (`ForkKnife`), **Favourites** (`Heart`), **Profile** (`UserCircle`). No login until checkout. The status screen (C-10) opens automatically after payment and is also reachable from the Orders tab.

### 5.2 Screen inventory

| ID | Screen | Tag |
|---|---|---|
| C-01 | Splash | P0 |
| C-02 | Where is home? (asked once) | P1 |
| C-03 | Location | P0 |
| C-04 | Home: kitchens in your city | P0 |
| C-05 | Cook page (menu) | P0 |
| C-06 | Customise sheet | P0 |
| C-07 | Your plate (review) | P0 |
| C-08 | Phone and OTP sheet | P0 |
| C-09 | Payment | P0 |
| C-10 | Order status (house animation) | P0 |
| C-11 | Pickup: "I'm here" and code | P0 / P1 (share code) |
| C-12 | Tasted like home? (feedback) | P0 |
| C-13 | Orders tab and Order again | P0 / P1 (reorder) |
| C-14 | Favourites | P1 |
| C-15 | Profile | P0 |

### 5.3 The happy path in screens
`C-01` → `C-02` (first time only) → `C-03` → `C-04` → `C-05` → (`C-06` if the dish has choices) → `C-07` → `C-08` (first time only) → `C-09` → `C-10` (Waiting, Confirmed, Cooking, Ready) → `C-11` → `C-12` → back to `C-04` or **Order again**.

---

### C-01 Splash [P0]
Cream background. The house animation (section 4.6.1) then the wordmark. No text. Goes to C-02 on first launch, otherwise straight to C-04.

### C-02 Where is home? [P1]
Asked **once**, before location. Powers the "A taste of {state}" row and the home-cuisine label on cook cards.

- **Title (H1):** `Where's home for you?`
- **Sub (Body L):** `We'll show you kitchens that cook the food you miss.`
- **Chips (single select, 48 high, wrap):** `Maharashtra` · `Gujarat` · `Punjab` · `Rajasthan` · `Uttar Pradesh` · `Bihar` · `West Bengal` · `Odisha` · `Tamil Nadu` · `Kerala` · `Karnataka` · `Telangana` · `Andhra Pradesh` · `Assam and the North-East` · `Somewhere else`
- **Primary button:** `Continue` (disabled until a chip is chosen)
- **Text button:** `Skip for now`
- **Motion:** chips fade up with a 30 ms stagger. A chosen chip pops (playful pop) and the house icon beside the title lights its window.

### C-03 Location [P0]
- **Title:** `Find home kitchens near you`
- **Sub:** `We use your location to show how far each kitchen is. We never share it.`
- **Primary:** `Use my current location`
- **Secondary:** `Type my area instead` → search field with placeholder `Search your area, street or landmark`, suggestions below as you type.
- **If permission is denied:** `No problem. Type your area and we'll find kitchens in your city.`
- **City is worked out from the location.** The customer never chooses a city by hand.

### C-04 Home: kitchens in your city [P0]

**Layout (top to bottom)**
```
┌──────────────────────────────────────┐
│ 📍 Kothrud, Pune ▾              🔔   │  top bar, 56
│                                      │
│ Lunch, sorted?                       │  H1
│ Home kitchens in Pune, closest first │  Body
│                                      │
│ (Today lunch)(Today dinner)(Tomorrow lunch) │  slot chips
│ (Veg)(Non-veg)(Under ₹100)(Taste of home)   │  filter chips
│                                      │
│ A taste of Tamil Nadu                │  H2  [P1]
│ ┌────────┐ ┌────────┐ ┌────────┐     │  horizontal, max 3
│ │compact │ │compact │ │compact │     │
│ └────────┘ └────────┘ └────────┘     │
│                                      │
│ Kitchens near you · 8                │  H2
│ ┌──────────────────────────────────┐ │
│ │ [ dish photo 16:9 ]       ♡      │ │
│ │ (Tamil home food)                │ │
│ │ Lakshmi's Kitchen  🌱            │ │
│ │ Lakshmi aunty · 10 years cooking │ │
│ │ 📍 0.8 km · 10 min walk          │ │
│ │ ❤ 92% say just like home · 24    │ │
│ │ From ₹70   ⏰ Closes in 2h 10m   │ │
│ │ 4 plates left   ✔ FSSAI verified │ │
│ └──────────────────────────────────┘ │
│ ...                                  │
├──────────────────────────────────────┤
│  🏠 Home  🍴 Orders  ♡ Favs  👤 Me   │  tab bar
└──────────────────────────────────────┘
```

**Rules**
- **Heading (H1):** `{Meal}, sorted?` where `{Meal}` is the meal of the selected slot (`Lunch` or `Dinner`). **Sub:** `Home kitchens in {city}, closest first.`
- **Slot chips:** `Today lunch`, `Today dinner`, `Tomorrow lunch`, `Tomorrow dinner`. Show only slots where at least one kitchen is still taking orders. **Default:** the earliest open slot.
- **Filter chips:** `Veg`, `Non-veg`, `Under ₹100`, `Taste of home` (shows only cooks matching the customer's home state).
- **Sort order (decision):** by **distance from the customer**, nearest first. Straight-line distance is fine for the MVP. Kitchens that are sold out for the slot drop to the bottom, greyed. Kitchens closed for the slot are hidden.
- **"A taste of {state}" row [P1]:** shown only if the customer chose a home state **and** at least one cook matches. Title: `A taste of {state}`; sub: `Kitchens cooking the food you miss`. Up to 3 compact cards, nearest first. The main list below stays sorted by distance (it may repeat those cooks).
- **Distance text:** `0.8 km` and, up to 1.5 km, `· {n} min walk` (n = km × 12, rounded). Above 1.5 km show only the km.
- **Tapping a card** opens C-05. **Tapping the heart** saves the kitchen to Favourites (pop animation, haptic, toast `Saved to your favourites`).

**Cook card contents**

| Element | Spec |
|---|---|
| Hero photo | Cook's best dish photo, 16:9, radius 16 at the top |
| Home-cuisine label | Pill on the photo, bottom-left: `{Cuisine} home food`, fill `sun`, text `ink`. If it matches the customer's home state: `Your home food: {Cuisine}`, fill `heart`, text `white` bold |
| Heart | Top-right, 40 circle white at 90%, outline heart; filled `heart` when saved |
| Kitchen name | H3, with veg mark if the kitchen is veg-only |
| Cook line | Body: `{Cook title and name} · {n} years cooking` (hide the years if unknown) |
| Distance | `MapPin` + Body |
| Feedback | `❤ {x}% say just like home · {n} meals` once the kitchen has 5 or more ratings. Before that: `New kitchen` in a `butter` pill |
| Price | `From ₹{min price}` (Price style) |
| Countdown pill | `Closes in {time}` (see 4.5) |
| Portions pill | `{n} plates left` (see 4.5) |
| FSSAI badge | `FSSAI verified` |

**States**
- **Loading:** three skeleton cards.
- **No kitchen open for the chosen slot:** illustration `tiffin`; title `No kitchens are open for {slot} yet.`; sub `Try another time, or check back soon.`; button `See {next open slot}`.
- **No kitchens in the city at all:** illustration `doors`; title `No home kitchens in {city} yet.`; sub `Tell us you're interested and we'll knock on a few doors.`; button `Tell me when one opens`. If the customer is not logged in this asks for their phone number (same sheet as C-08). Confirmation toast: `Done. We'll message you the day a kitchen opens near you.`
- **Pull to refresh:** pink heart-steam wisp.

### C-05 Cook page [P0]

```
┌──────────────────────────────────────┐
│ ←                         ♡  ⤴       │
│ [ dish photo carousel, 16:9 ]  ● ○ ○ │
│ (◉ face)  Lakshmi aunty              │
│           Lakshmi's Kitchen          │
│ Tamil home food · Kothrud · 0.8 km   │
│ ✔ FSSAI verified   ❤ 92% just like   │
│                    home · 24 meals   │
│ "Cooking for 10 years. Cooked fresh  │
│  for you, after the kitchen closes." │
│ ───────────────────────────────────  │
│ (Tomorrow lunch)(Tomorrow dinner)    │
│ ⏰ Kitchen closes for lunch in 2h 10m│
│ ┌──────────────────────────────────┐ │
│ │[img] Rasam rice 🌱      ₹70      │ │
│ │ 1 plate: rice, rasam, poriyal    │ │
│ │ 4 plates left            [ Add ] │ │
│ └──────────────────────────────────┘ │
│ ...                                  │
│ ┌──────────────────────────────────┐ │
│ │ View plate · 1 item · ₹70        │ │  sticky primary
│ └──────────────────────────────────┘ │
└──────────────────────────────────────┘
```

- **Face photo:** 64 circle. This is the trust anchor; keep it above the fold.
- **Trust line (Body):** `{n} years of home cooking. Cooked fresh for you, after the kitchen closes.` (Hide the years if unknown.) The "fresh" claim is true by design: cooks cook after cut-off from confirmed orders.
- **Location:** the **area name and distance only**. The exact address appears after the cook accepts (C-10, Confirmed).
- **Slot tabs:** same slots as C-04. A banner under them: `Kitchen closes for {slot} in {time}` (fill `butter`, clock icon).
- **Dish row:** photo, name with veg mark, one-line plate description written by the cook (example: `1 plate: 1 bowl rice, 1 cup rasam, 1 poriyal, 1 papad`), portions pill, price, button `Add`.
- **`Add` behaviour:** if the dish has no choices it is added at once and the button turns into a stepper. If it has choices, C-06 opens.
- **Sold-out dish:** the row is greyed, pill `All plates taken`, no `Add`.
- **Sticky bar** (appears with the first plate): `View plate · {n} item · ₹{total}`. Tapping opens C-07.
- **Share (top right):** shares a link to this kitchen's page.

### C-06 Customise sheet [P0]
Bottom sheet, opens only for dishes with choices.
- **Title:** dish name and price.
- **Group 1 (single select chips):** `Spice level` → `Mild` · `Medium` · `Spicy`
- **Group 2 (multi select chips):** `Make it your way` → `No onion` · `No garlic` · `Less oil` (the cook chooses which of these to offer)
- **Group 3 (steppers):** `Extras` → for example `Extra roti +₹10`
- **Note field (optional, 80 characters):** label `Anything else for the cook?`, placeholder `For example: less salt, please`
- **Button:** `Add to plate · ₹{price with extras}`

### C-07 Your plate [P0]

```
┌──────────────────────────────────────┐
│ ←  Your plate                        │
│ (◉) Lakshmi's Kitchen                │
│ ┌──────────────────────────────────┐ │
│ │ Rasam rice 🌱         − 1 +  ₹70 │ │
│ │ Less spicy                       │ │
│ └──────────────────────────────────┘ │
│ Pick up tomorrow                     │
│ (12:30–1:30 pm)(1:30–2:30 pm)        │  first one pre-selected
│ 📍 Kothrud, Pune · 0.8 km            │
│ We'll share the exact address once   │
│ Lakshmi aunty has your plate.        │
│ ───────────────────────────────────  │
│ Meal                            ₹70  │
│ Delivery        No fee. You pick up. │
│ Total                           ₹70  │
│ Free to cancel until 9:00 pm.        │
│ ┌──────────────────────────────────┐ │
│ │ Save my plate · ₹70              │ │
│ └──────────────────────────────────┘ │
└──────────────────────────────────────┘
```

- The **first pickup slot is preselected**; one tap changes it.
- **Primary:** `Save my plate · ₹{total}`. If not logged in: opens C-08 first, then continues straight to C-09.
- **If the kitchen sells out or closes while the customer is on this screen:** inline banner (fill `tint-pink`): `Sorry, the last plate just went. Try another kitchen.` and the button becomes `See other kitchens`. If the kitchen closes: `The kitchen has just closed for {slot}. Try tomorrow, or another kitchen.`

### C-08 Phone and OTP sheet [P0, first time only]
Asked **at checkout, not before**.
- **Step 1.** Title: `Almost there. What's your number?` · Sub: `We'll text a code so we can send you updates.` · Field with `+91` prefix · Button: `Send code`
- **Step 2.** Title: `Enter the 6-digit code` · Sub: `Sent to +91 98••• ••210` · OTP boxes (auto-read) · Text under: `Resend code in 0:30`, then the link `Resend code`
- **Wrong code:** `That code didn't match. Try again.`
- **Expired:** `That code has expired. We've sent you a new one.`
- **Step 3 (first time only).** Title: `What should {cook title} call you?` · Field label `Your first name` · Button `Continue`. The name is shown to the cook on the order.

### C-09 Payment [P0]
- **UPI sheet title:** `Pay ₹{total}` · Options: `Google Pay` · `PhonePe` · `Paytm` · `Other UPI app` · `Enter UPI ID`
- **Processing:** the house (Waiting state) with `Waiting for your payment…`
- **Payment failed:** `That payment didn't go through. If any money was taken, it will come back to you.` Buttons: `Try again` (primary) · `Use another app` (secondary)
- **Payment pending:** `We're confirming your payment. This can take a minute. Please don't pay again.`
- **Success:** the screen goes straight to C-10; haptic success.

### C-10 Order status (the house) [P0]

```
┌──────────────────────────────────────┐
│ ←  Your plate                        │
│                                      │
│        [ house animation 240 ]       │
│                                      │
│   Lakshmi aunty has your plate!      │  H1, centred
│   She'll start cooking once the      │  Body L, centred
│   kitchen closes at 9:00 pm.         │
│                                      │
│  ●────●────○────○   progress dots    │
│  Saved  Confirmed  Cooking  Ready    │
│ ┌──────────────────────────────────┐ │
│ │ Rasam rice × 1 · Less spicy      │ │
│ │ Pick up tomorrow, 1:30–2:30 pm   │ │
│ │ 📍 Flat 4B, Kothrud  [Directions]│ │
│ │ [ Call Lakshmi aunty ]           │ │
│ └──────────────────────────────────┘ │
│ Cancel this plate                    │  text button, until cut-off
└──────────────────────────────────────┘
```

**Exact copy for each state** (title is H1; sub is Body L; both centred)

| State | Title | Sub | Extra |
|---|---|---|---|
| **Waiting** | `Waiting for {cook} to say yes` | `This usually takes a few minutes. If {cook} can't make it, you get your money back.` | Progress: step 1 active |
| **Confirmed** | `{Cook} has your plate!` | `{Cook} will start cooking once the kitchen closes at {cut-off}.` | **Exact address appears** in the details card. `Directions` and `Call` buttons appear |
| **Cooking** | `Your plate is being cooked` | `Made fresh for pickup between {slot}.` | Pink heart steam rising |
| **Ready** | `Your plate is hot and waiting` | `Head over any time in your slot.` | Big accent button `I'm here` and the code card (C-11) |
| **Collected** | `Enjoy your plate!` | `We'll ask how it tasted in a little while.` | Feedback sheet opens after 45 minutes (see C-12) |
| **Not accepted** | `{Cook} couldn't make this one` | `Your money is on its way back to you. Here are other kitchens near you.` | List of 3 nearest open kitchens below. Never show the cook's reason unless it is `Sold out` |
| **No reply (expired)** | `{Cook} didn't reply in time` | `Your money is on its way back to you. Here are other kitchens near you.` | Same as above |
| **Missed pickup** | `You missed your pickup time` | `Your plate was cooked fresh for you, so we can't refund this one.` **(decision: refund policy)** | Button `Order for tomorrow` |

**Cancel this plate** (text button, visible until the kitchen's cut-off): opens a dialog. Title `Cancel this plate?` · Sub `You'll get a full refund because the kitchen hasn't closed yet.` · Buttons `Keep my plate` (primary) · `Cancel plate` (destructive text). After the cut-off the button is replaced by the text `Cancelling is closed now. The kitchen is cooking for you.`

### C-11 Pickup: "I'm here" and code [P0, share code P1]
Shown inside C-10 when the state is **Ready**.
- **Code card (white card, radius 16):** label `Your pickup code`, the 4-digit code in the Code style (example `4 8 2 1`), Caption `Show this to {cook} when you collect.`
- **Accent button `I'm here`:** sends the cook an alert. After tapping the button becomes disabled with `Lakshmi aunty knows you're here.` and a check icon.
- **Secondary buttons:** `Get directions` (opens the maps app) · `Share code` [P1] opens the WhatsApp share sheet with the prefilled message: `Hi! Please collect my plate from {kitchen name}, {area}. Pickup code: {code}. Thanks! – {name}, via Homie`
- **When the cook enters the right code:** the screen switches to **Collected**: hearts float up, haptic success, `Enjoy your plate!`

### C-12 Tasted like home? [P0]
A bottom sheet that appears **45 minutes after collection** (also as a card at the top of the Orders tab, and as a push notification, section 8).

- **Title (H2):** `Tasted like home?`
- **Three large buttons (96 × 96 tiles with icon and label):**
  - `Just like home` (`Heart` filled, `heart` colour)
  - `Good` (`ThumbsUp`)
  - `Not yet` (`SmileyMeh`)
- **Second question appears after the first:** `Was the amount right?` → `Too little` · `Just right` · `Too much`
- **If `Not yet` or `Too little` or `Too much` is chosen,** an optional chip row appears: `What went wrong?` → `Taste` · `Too oily` · `Too spicy` · `Wasn't hot` · `Wasn't ready on time` · `Something else`
- **Button:** `Done`
- **Thank-you toast:** `Thanks. {Cook} will see this.` and, for `Just like home`, a heart pop on the toast.
- **Right after:** a card `Want this again tomorrow?` with the primary button `Order again` and a heart button `Save kitchen`.
- The sheet is **fully skippable** (`Not now` text button). Never required.

### C-13 Orders tab and Order again [P0, reorder P1]
- **Top:** the active order card (taps into C-10), if there is one.
- **Pending feedback card:** `How was your plate from {kitchen}?` with a button `Tell us`.
- **Past orders:** card per order: date, kitchen name, dish names, total, and the button **`Order again`**.
- **`Order again` behaviour:** goes to C-07 with the **same dishes and choices** and the **next open slot** of that kitchen. If the kitchen is closed for all slots: toast `{Kitchen} isn't taking orders right now. Here's when it opens: {time}.`
- **6 pm nudge [P1]:** a push at 6 pm if the customer ordered yesterday or earlier today: `Same plate tomorrow? {Cook}'s {dish} is open till {cut-off}.` Tapping opens C-07 prefilled.
- **Empty state:** illustration `thali`; title `No plates yet.`; sub `Your first home-cooked meal is a few taps away.`; button `Find a kitchen`.

### C-14 Favourites [P1]
- List of saved kitchens as compact cards with a status line: `Open for tomorrow's lunch` (success colour) or `Not taking orders yet` (muted).
- **Alert:** when a favourite kitchen posts its menu, push: `{Cook} just posted {slot}'s menu. {n} plates up for grabs.`
- **Empty state:** illustration `pot`; title `Save the kitchens you love.`; sub `Tap the heart on any kitchen and we'll tell you when it posts a menu.`

### C-15 Profile [P0]
Name (editable) · Phone (read only) · `Home state` (Change) · Notifications (`Order updates` always on · `Menu alerts from favourites` · `WhatsApp updates`) · `Sounds` toggle · `Language` (`English`, `हिन्दी`) · `Help` (opens a WhatsApp chat with Homie) · `Refunds and cancelling` · `Terms and privacy` · `Log out` · `Delete my account`.

---

### 5.4 Customer tap budget (target)

| Journey | Taps |
|---|---|
| Returning customer: open card, add plate, view plate, save my plate, pay | 5 |
| Order again from the Orders tab | 3 (Order again, Save my plate, Pay) |
| First-time customer (adds home state and login) | about 9 |

---

## 6. Cook app

Cooks may be on a low-cost Android phone, in a hot kitchen, with wet or floury hands. Design for that: **larger text (section 4.2), 56-high buttons, loud alerts, big photos, simple words, and the cook's own language.**

### 6.1 Navigation
Four bottom tabs: **Orders** (`ForkKnife`, default), **Menu** (`Storefront`), **Earnings** (`Wallet`), **Me** (`UserCircle`). A **kitchen toggle** sits permanently in the top bar of Orders and Menu.

### 6.2 Screen inventory

| ID | Screen | Tag |
|---|---|---|
| K-01 | Language | P0 (English and Hindi at launch) **(decision)** |
| K-02 | Onboarding chat | P0 |
| K-03 | Submitted: waiting for approval | P0 |
| K-04 | Approved / Not approved | P0 |
| K-05 | Set-up chat: first plate, timings, payment | P0 |
| K-06 | Orders home (Today and Tomorrow) | P0 |
| K-07 | New order: swipe card | P0 |
| K-08 | Prep list and Mark ready | P0 |
| K-09 | Handover: enter the code | P0 |
| K-10 | Menu tab and plate editor | P0 |
| K-11 | Earnings | P0 |
| K-12 | Share my menu | P1 |
| K-13 | Me: settings | P0 |

### 6.3 The happy path in screens
`K-01` → `K-02` (chat) → `K-03` (wait) → `K-04` (approved) → `K-05` (set-up chat) → **Open my kitchen** → `K-06` → `K-07` (new order, accept) → `K-08` (cook, mark ready) → `K-09` (hand over) → `K-11` (earnings).

---

### K-01 Language [P0]
- **Title (H1, shown in both languages):** `Choose your language` / `अपनी भाषा चुनें`
- **Two large buttons:** `English` · `हिन्दी`
- More languages are added by dropping a new translation file in. The framework must support this from day one.

### K-02 Onboarding chat [P0]

**Why a chat:** our first cook already runs her business on WhatsApp. One question at a time feels familiar and is far less scary than a long form.

**Look and behaviour**
- **Homie's messages (left):** white bubble, radius 16, a 32 px house avatar beside the first message of each group, text `ink` Body L (18 in cook app).
- **Cook's answers (right):** `green` bubble, text `cream`.
- **Typing indicator:** three dots for 600 ms before each Homie message. Each message fades and rises 8 px over 200 ms.
- **Bottom area changes with the question:** keyboard, number pad, choice chips (48 high), camera button, or map.
- **Progress:** a thin `sun` line at the very top fills as the cook moves through the 9 questions (`Step 4 of 9` in Caption beside it).
- **Edit:** tapping an earlier answer bubble reopens that question (a small pencil icon shows on answered bubbles).
- **Save and resume:** every answer is saved at once. If the cook leaves, the first message on return is `Welcome back, {name}. Let's carry on.`

**The script (exact words)**

| # | Homie says | Cook answers with | Notes |
|---|---|---|---|
| 1 | `Namaste! 🙏 I'm Homie. Let's set up your kitchen. It takes about 5 minutes.` | Chip: `Let's start` | |
| 2 | `What's your mobile number?` | Number pad, 10 digits | |
| 2b | `I've sent a 6-digit code to +91 98••• ••210. Type it here.` | OTP boxes (auto-read) | Wrong: `That code didn't match. Please try again.` Resend after 30 s: `Send the code again` |
| 3 | `Thank you. What's your first name?` | Text | |
| 4 | `Nice to meet you, {name}. What should customers call you?` | Chips: `{name} aunty` · `{name} didi` · `{name} bhaiya` · `{name} uncle` · `Just {name}` | The choice becomes the cook's title everywhere in the customer app |
| 5 | `What's your kitchen called?` | Text. Placeholder: `For example: Lakshmi's Kitchen` | |
| 6 | `Where is your kitchen? Customers will pick up their food here.` | Map with pin at GPS location, plus `Flat or house number` and `Landmark (optional)` | City filled in automatically |
| 6b | `Is this right? {address}` | Chips: `Yes, that's right` · `Change` | Then: `Customers only see your area until they order. We share your exact address after you accept an order.` |
| 7 | `Which home food do you cook best?` | Multi-select chips, **maximum 2**: `Maharashtrian` · `Gujarati` · `Punjabi` · `Rajasthani` · `North Indian` · `Bengali` · `Odia` · `Tamil` · `Kerala` · `Kannadiga` · `Telugu` · `Other` | Feeds the "home food" labels |
| 7b | `Is your food veg, non-veg or both?` | Chips: `Only veg` · `Veg and non-veg` | |
| 8 | `Please send a photo of your FSSAI licence or registration.` | Camera or gallery. Overlay text on camera: `Keep the paper flat, in good light. We must be able to read the number.` | |
| 8b | `Can you type the 14-digit number too?` | Number pad | Under 14 digits: `The number should have 14 digits.` |
| 9 | `Last one. A photo of you, so customers know who is cooking for them.` | Front camera in a circle frame | Then: `A photo of your kitchen helps too. You can add it later.` |
| 10 | `Here's what I have, {name}.` + summary card (kitchen name, address, cuisines, FSSAI photo, face photo) with a `Change` link on each line | Primary button: `Send for checking` | |
| 11 | `Thank you, {name}! 🙏 We're checking your papers. It usually takes a day. We'll message you on WhatsApp and SMS the moment it's done.` | none | Leads to K-03 |

### K-03 Submitted: waiting for approval [P0]
- The house animation in the **Waiting** state, large.
- **Title:** `We're checking your papers`
- **Sub:** `It usually takes a day. We'll message you the moment it's done.`
- **Status tracker (3 dots):** `Sent` (done) · `Being checked` (active) · `Decision`
- **Button (secondary):** `Message us on WhatsApp`
- The cook can close the app. Logging in again returns here until a decision is made.

### K-04 Approved / Not approved [P0]
**Approved.** The window **lights up** (the Confirmed animation, full screen).
- **Title:** `You're approved, {name}!`
- **Sub:** `Let's set up your menu.`
- **Primary:** `Set up my kitchen` → K-05

**Not approved.**
- **Title:** `We couldn't approve this yet`
- **Reason card (fill `tint-pink`):** `Reason: {reason}`
- **Sub:** `Please fix it and send it again. It takes two minutes.`
- **Primary:** `Fix and send again` (jumps to the relevant chat question)
- **Secondary:** `Message us on WhatsApp`
- **Reason templates** (admin picks one, may add a note): `The FSSAI photo is not clear enough to read.` · `The name or number on the FSSAI paper does not match your kitchen details.` · `The FSSAI licence has expired.` · `We could not verify your address.` · `Other: {note}`

### K-05 Set-up chat [P0]
Same chat look as K-02. Starts with: `Welcome back, {name}! Let's add your first plate.`

**Add a plate (repeat for each dish)**

| # | Homie says | Cook answers with |
|---|---|---|
| a | `Take a photo of your dish from above, in daylight.` | Camera with a **circle frame** overlay and the text `Frame your plate here` [P1, helps all photos look alike] |
| b | `What's it called?` | Text. Placeholder: `For example: Rasam rice with beans poriyal` |
| c | `What comes in one plate?` | Text, 80 characters. Placeholder: `For example: 1 bowl rice, 1 cup rasam, 1 poriyal, 1 papad` |
| d | `Veg or non-veg?` | Chips with the veg and non-veg marks |
| e | `What's the price for one plate?` | Number pad, `₹` |
| f | `How many plates can you cook each day?` | Stepper, starts at 10. Helper: `Start small. You can change this any day.` |
| g | `Which meal is this for?` | Multi chips: `Lunch` · `Dinner` |
| h | `Want to give choices?` | Multi chips: `Spice level` · `No onion or garlic` · `Less oil` · `Extra roti +₹10` · `Add my own` |
| i | `Plate added! 🍛 Want to add another?` | Chips: `Add another plate` · `That's enough for now` |

**Kitchen timings and payment**

| # | Homie says | Cook answers with |
|---|---|---|
| j | `When should orders close for lunch?` | Chips: `Night before, 9 pm` · `Same day, 8 am` · `Choose a time` |
| j2 | `And for dinner?` | Chips: `Same day, 3 pm` · `Same day, 5 pm` · `Choose a time` |
| k | `When can customers pick up?` | Multi chips: `12:30–1:30 pm` · `1:30–2:30 pm` · `7:30–8:30 pm` · `8:30–9:30 pm` · `Add my own` |
| l | `How should customers pay you?` | UPI ID field. Helper: `We'll send your earnings to this UPI ID every week.` |
| m | `Should customers call this number if they need you?` | Chips: `Yes, use {number}` · `Use another number` |
| n | `Add a photo of your kitchen. It builds trust.` | Camera. Chip `Skip for now` |
| o | `You're ready, {name}!` | **Accent button `Open my kitchen`** |

**Minimum to go live:** at least 1 plate with price and daily plates, at least 1 pickup slot, cut-off times for the meals offered, and a UPI ID. If something is missing, the button says `Finish {missing step} first` and jumps to it.

**Open my kitchen:** the window lights, the kitchen toggle turns on, toast `Your kitchen is open. Customers nearby can see you now.`

### K-06 Orders home [P0]

```
┌──────────────────────────────────────┐
│ Hello, Lakshmi aunty    (🏠 Open ●)  │  H2 + kitchen toggle
│ (Today)(Tomorrow)                    │
│ 12 plates booked · 2 need your reply │  summary strip, butter
│                                      │
│ Needs your reply                     │  H2, red dot
│ ┌──────────────────────────────────┐ │
│ │ swipe card (K-07)                │ │
│ └──────────────────────────────────┘ │
│ To cook                              │
│ 1:00–2:00 pm  · 5 plates  ▸          │
│ 2:00–3:00 pm  · 4 plates  ▸          │
│ Ready for pickup                     │
│ Done                                 │
├──────────────────────────────────────┤
│ 🍴 Orders  🏪 Menu  👛 Earnings  👤 Me│
└──────────────────────────────────────┘
```

- **Kitchen toggle** (top right): a pill with the house window. **Open** = window lit, `sun`. **Closed** = window dark. Toggling closed asks: `Close your kitchen? New orders will stop. Orders you've already accepted stay.` Buttons `Close kitchen` · `Keep open`.
- **Sections:** `Needs your reply` → `To cook` (grouped by pickup slot) → `Ready for pickup` → `Done`.
- **Empty state (no orders):** illustration `thali`; title `No orders yet.`; sub `Share your menu to get the first one.`; button `Share my menu`.

### K-07 New order: the swipe card [P0]

**Alert.** A new order triggers the `homie_order_loud` sound (repeats every 15 s, up to 4 times) and a push. If the app is open, the card slides in at the top of Orders and the phone vibrates (long, short, long).

**Card layout** (white, radius 16, shadow, 160 high)
```
┌──────────────────────────────────────┐
│ Pavitra  (First order)     ₹70       │
│ 1 × Rasam rice with beans poriyal    │
│ (Less spicy)  (No onion)             │
│ Pick up 1:30–2:30 pm                 │
│ ⏱ Reply in 12:40                     │
│ [ Can't do it ]      [  Accept  ]    │  visible buttons, 56 high
└──────────────────────────────────────┘
```
- `First order` chip (`butter`) appears when this customer has never ordered from this cook.
- **Swipe right** reveals `tint-green` with a check icon and the word `Accept`. **Swipe left** reveals `tint-pink` with the word `Can't do it`.
- **Threshold:** 40% of the card width. A medium haptic fires as it passes. Releasing before it springs back.
- **Accept (swipe or button):** card slides out right (250 ms), toast `Accepted. {Name} has been told.`, the card reappears under `To cook`.
- **Can't do it (swipe or button):** opens a bottom sheet (no instant decline). Title `Why can't you make it?` · chips `Sold out` · `Kitchen closed` · `Something came up` · `Other` · button `Tell {name}`. The customer is refunded automatically.
- **Timer:** `Reply in {mm:ss}`. The window is **15 minutes** **(decision)**. Under 3 minutes the timer turns `berry` and pulses.
- **Reminder push at 5 minutes left:** `Reply to {name}'s order in 5 minutes or it will be cancelled.`
- **If time runs out:** order moves to Done as `Expired`. Push: `You missed {name}'s order. We've refunded them.` Admin sees the miss.

### K-08 Prep list and Mark ready [P0]
Opens from the push `Kitchen's closed for {meal}. {n} plates to cook.` or from the `To cook` section.
- **Title (H1):** `Time to cook`
- **Totals (H2 per dish):** `Rasam rice × 6`, with a breakdown line: `2 less spicy · 1 no onion`
- **Per-order list:** first name, pickup slot, choices, a checkbox `Cooked`. Cooks can label each box with the first name.
- **Buttons:** `Mark ready` on each order · sticky primary at the bottom: `All plates are ready`
- **On Mark ready:** the customer gets the `Ready for pickup` push and sees the window open. The order moves to `Ready for pickup`. Toast: `{Name} has been told.`

### K-09 Handover: enter the code [P0]
- **Alert when the customer taps `I'm here`:** push `{Name} is here for pickup.` (`homie_tap`).
- The order card in `Ready for pickup` shows a sun-coloured `Here now` tag.
- **Tap the order → screen:** title `Hand over to {name}` · big number pad · label `Ask for the 4-digit code`.
- **Right code:** the window animation (small, 96 px) with hearts, haptic success, title `Handed over to {name}`, order moves to Done.
- **Wrong code:** shake the code boxes (200 ms), warning haptic, text `That code doesn't match. Ask {name} to show it again.` Link: `Call {name}`.
- **After 3 wrong tries:** button `Contact Homie` (WhatsApp). Admin can mark collected by hand.

### K-10 Menu tab and plate editor [P0]
- **Top:** `Today` and `Tomorrow` tabs and the kitchen toggle.
- **If the day is empty:** primary button **`Copy yesterday's menu`** (one tap), secondary `Add a plate`. The copy keeps the plates and daily numbers; the cook only changes what differs.
- **Each plate:** photo, name, price, switch `On for today`, plates-left stepper (`−  8  +`). **Plates left** drops automatically with each accepted order; at 0 the row shows `All plates taken`.
- **Edit plate:** the same fields as the set-up chat, as a normal form.
- **Cook-side nudge:** if the cook has a plate at 0 left, a chip suggests `Add 3 more plates?` (one tap).

### K-11 Earnings [P0]
- **Big number (Display):** `₹2,450` · label `This week · 38 plates`
- **List by day:** date, plates, amount.
- **Payouts section:** `On the way` (amount) and `Paid` (rows: date, amount, UTR reference).
- **Feedback card:** `92% said just like home` with a simple bar, and the most common complaint tags as chips (`Too spicy × 2`). **Never show customer names here.**
- **Footer:** `Questions about a payout? Message us on WhatsApp.`

### K-12 Share my menu [P1]
Button on the Menu tab (`Share my menu`, WhatsApp icon) and in the empty state of K-06.
- Opens a **preview of a menu image** with buttons `Share on WhatsApp` (primary) · `Save image` · `Copy link`.
- **Image (1080 × 1350, portrait):** cream background; small `homie` logo top-left; kitchen name in Baloo 2 Bold, 64 px, `green`; face photo (160 circle) with `Cooked by {name}, {area}`; up to 4 plates, each a 160 px photo, name, price and veg mark; at the bottom a `sun` pill: `Order by {cut-off} · Pick up {slot}`; then `Order on Homie: {link}`.
- **Prefilled message:** `Hi! Tomorrow's menu from {kitchen name} is up 🍛 Book your plate here: {link}. Closes at {cut-off}.`
- **The shared link (decision):** the simplest MVP is a web page showing the cook's menu with a button `Order on the Homie app`.

### K-13 Me: settings [P0]
Profile (face photo, name, kitchen name) · Kitchen address (Change) · Timings (cut-offs, pickup slots) · Payout UPI ID · Phone shown to customers · `Language` · `Sounds` toggle · Notification settings (order alerts cannot be turned off) · `Pause my kitchen` (with an optional return date) · `Help` (WhatsApp) · `Log out`.

---

### 6.4 Cook notifications

| Event | Text | Sound |
|---|---|---|
| New order | `New plate order! {Name} wants {qty} × {dish}. Reply within 15 minutes.` | `homie_order_loud` (repeats) |
| 5 minutes left | `Reply to {name}'s order in 5 minutes or it will be cancelled.` | `homie_tap` |
| Order expired | `You missed {name}'s order. We've refunded them.` | `homie_tap` |
| Kitchen closed, time to cook | `Kitchen's closed for {meal}. {n} plates to cook. Tap to see your list.` | `homie_tap` |
| Customer is here | `{Name} is here for pickup.` | `homie_tap` |
| Payout sent | `₹{amount} is on its way to your UPI. 🙏` | `homie_tap` |
| Approved | `Good news, {name}! You're approved on Homie. 🏠 Open the app to set up your menu.` | `homie_tap` |
| Not approved | `Hi {name}, we couldn't approve your application yet. Reason: {reason}. Please fix it and send it again. Need help? Reply here.` | `homie_tap` |

---

## 7. Admin (our team)

A **mobile-first web page** (installable as a home-screen shortcut). On a phone it is a single column with a bottom bar; on a laptop (1024 px and wider) it becomes two panes: a list on the left, detail on the right. Same colours, fonts and components as sections 4.1 to 4.5, with a plainer voice. **Admin copy is direct, no warmth, no emoji.**

### 7.1 Who and how
- Login by mobile number and OTP, **limited to a short allow-list of team numbers** (decision: who is on it).
- Every action by an admin is written to an **audit log** (who, what, when, why).

### 7.2 Navigation
Bottom bar on mobile (left rail on laptop): **Today** · **Review** · **Orders** · **Cooks** · **More** (Payouts, Insights, Settings).

### 7.3 Screen inventory

| ID | Screen | Tag |
|---|---|---|
| A-01 | Login | P0 |
| A-02 | Today (overview) | P0 |
| A-03 | Review queue | P0 |
| A-04 | Application detail and decision | P0 |
| A-05 | Live orders | P0 |
| A-06 | Order detail and refund | P0 |
| A-07 | Cooks list and cook detail | P0 |
| A-08 | Payouts | P0 |
| A-09 | Insights and pilot scorecard | P0 |
| A-10 | Settings | P1 |

### A-01 Login
Title `Homie admin` · Field `Mobile number` · Button `Send code` · then the OTP step as in C-08. Not on the allow-list: `This number doesn't have access.`

### A-02 Today
Five number tiles (white cards, Display number, Label caption), tappable:
`Applications waiting` · `Orders today` · `Waiting for cook` · `Issues to handle` · `Cooks live now`

- **Red dot** on a tile when action is needed (an application older than 24 hours, an order waiting for the cook for over 10 minutes, any open issue).
- Under the tiles: `Needs attention` list (max 5 items, oldest first).

### A-03 Review queue
- A list of applications, **oldest first**. Each row: kitchen name, cook name, area, and an age tag: `Waiting 3 h` (`butter`) or `Waiting 26 h` (`tint-pink`, `berry` text).
- **Target:** every application reviewed within 24 hours.
- **Empty state:** `Nothing waiting. Good.`

### A-04 Application detail and decision
Cards from top to bottom:
1. **Cook:** face photo, name, phone, home cuisine.
2. **Kitchen:** name, address, map pin.
3. **FSSAI:** the licence photo (pinch to zoom), the 14-digit number with a `Copy` button, and a link `Open the FSSAI portal to check the number`.
4. **Checklist (tick boxes):** `Number is readable` · `Name matches the kitchen or owner` · `Not expired` · `Address looks right`.
5. **Sticky decision bar** at the bottom: `Approve` (primary) · `Reject` (secondary) · `Call cook` (text button, opens the phone dialler).

**Approve.** Confirm dialog: `Approve {kitchen}? {cook} will be told straight away.` → `Approve` / `Cancel`. The cook gets the Approved message (6.4).

**Reject.** Bottom sheet: title `Why are you rejecting this?`; reason chips (single select): `FSSAI photo not clear` · `Name or number doesn't match` · `Licence expired` · `Address not verified` · `Other`; optional note field; a **preview of the exact message the cook will receive** (K-04 reason text); button `Send rejection` (destructive). The cook can fix and resubmit.

The Approve button stays disabled until all four checklist boxes are ticked, so approvals are never accidental.

### A-05 Live orders
- **Tabs (scrollable):** `Waiting for cook` · `Confirmed` · `Cooking` · `Ready` · `Collected` · `Issues`.
- **Row:** order number (last 4 characters), kitchen, customer first name, dish, pickup slot, amount, status pill, age.
- **Status pill colours:** Waiting `butter` · Confirmed `tint-green` · Cooking `tint-green` · Ready `sun` · Collected `success` text on `tint-green` · Not accepted, expired, missed `tint-pink`.
- **Auto-flag to Issues:** waiting for the cook over 10 minutes; ready but not collected 30 minutes after the slot ends; any payment mismatch.

### A-06 Order detail and refund
- **Timeline** (vertical): Paid · Cook replied · Kitchen closed · Cooking · Ready · `I'm here` · Collected, each with a time.
- **Details:** customer (first name and phone), cook, dish, choices, slot, amount, payment reference.
- **Actions:** `Call customer` · `Call cook` · `Refund` · `Mark collected` (only with a reason).
- **Refund sheet:** `Full refund` / `Partial refund` (amount field), a **required** reason (`Cook did not reply` · `Cook cancelled` · `Quality complaint` · `Customer request` · `Other`), button `Refund ₹{amount}`. Result toast: `Refund of ₹{amount} sent.`

### A-07 Cooks
- **List:** kitchen, area, status (`Live` · `Paused` · `Suspended` · `In review`), orders this week, `% just like home`, complaints per 10 meals.
- **Cook detail:** the application data, performance numbers, recent complaints.
- **Actions:** `Pause kitchen` · `Suspend cook` · `Reinstate`.
- **Suspend** needs a reason and shows a warning: `Suspending hides {kitchen} from customers and refunds any open orders. Continue?`
- **Alerts on a cook row:** FSSAI expiry within 30 days; 3 or more complaints in a week; 2 or more missed replies in a week.

### A-08 Payouts (manual in the MVP)
- **List:** one row per cook with an unpaid balance. Balance = collected orders − refunds − Homie's commission (set to 0% for the pilot **(decision)**).
- **Row:** kitchen, UPI ID with `Copy`, amount.
- **Action:** `Mark as paid` opens a sheet: `UTR or reference number` (required) → `Confirm`. This sends the cook the payout notification.
- **History tab:** all paid payouts with date and UTR.

### A-09 Insights and pilot scorecard
This screen exists to answer one question: **did the pilot pass?**

- **Pilot card (top):** `Paid and collected: {n} of 50`, with a progress bar and two markers at 5 and 15, coloured `berry` (under 5), `sun` (5 to 14), `success` (15 or more). Caption: `15 or more: go ahead · 5 to 14: change the offer · under 5: drop this model`.
- **Funnel (horizontal bars):** Menu viewed → Plate added → Paid → Accepted → Collected → Rated.
- **North Star:** `Repeat meals this week` (a customer's 2nd or later collected meal).
- **Inputs:** `Menu-to-order rate` · `Cooks with a live menu today` · `Orders ready on time` (% collected within the promised slot).
- **Guardrails:** `Complaints per 10 meals` · `Average price per meal` next to `Average spend outside the mess` (entered by us from interviews).
- **Feedback:** `% Just like home` · `% Right amount` · top complaint tags.
- **Distance:** `Median pickup distance` and a histogram. This tells us if a radius is needed later.
- **Export:** `Download order log (CSV)`.

### A-10 Settings [P1]
Cities (add a city, set `Live`/`Not yet`) · Default cut-off and pickup slots · Message templates (reject reasons, notifications) · Allow-list.

---

## 8. Customer notifications

WhatsApp messages sent by a business need **pre-approved templates**; submit these early. Use **SMS** as the fallback. In-app push is the default channel.

| Event | Channel | Text | Sound |
|---|---|---|---|
| Payment received, waiting for cook | Push | `Payment done. Waiting for {cook} to say yes.` | none |
| Confirmed | Push + WhatsApp | `{Cook} has your plate! Pick up {day}, {slot}. Tap for the address.` | `homie_tap` |
| Not accepted | Push + WhatsApp | `{Cook} couldn't make this one. Your money is on its way back. Tap to see other kitchens.` | `homie_tap` |
| No reply (expired) | Push + WhatsApp | `{Cook} didn't reply in time. Your money is on its way back. Tap to see other kitchens.` | `homie_tap` |
| Refund sent | Push + SMS | `Your refund of ₹{amount} has been sent to your account.` | none |
| Reminder, 1 hour before slot | Push | `Your plate from {kitchen} will be ready at {slot start}.` | none |
| Ready for pickup | Push + WhatsApp | `Your plate is hot and waiting! Your pickup code is {code}.` | `homie_ready` |
| Slot ending soon (15 min left, not collected) | Push | `Your pickup time ends in 15 minutes. {Cook} is waiting.` | `homie_tap` |
| Feedback (45 min after collection) | Push | `Tasted like home? Tell {cook} in one tap.` | none |
| Same plate tomorrow? (6 pm) [P1] | Push | `Same plate tomorrow? {Cook}'s {dish} is open till {cut-off}.` | none |
| Favourite posted menu [P1] | Push | `{Cook} just posted {slot}'s menu. {n} plates up for grabs.` | none |
| Kitchen opened in my city (waitlist) | Push + WhatsApp | `A home kitchen has opened near you. Come and see what's cooking.` | `homie_tap` |

**Rules:** the WhatsApp and SMS body always carries the cook's name and the key fact (time, code or amount). Never put the exact address in a WhatsApp message; the app shows it.

---

## 9. Error, empty and edge-state copy

| Situation | Where | Exact copy |
|---|---|---|
| No internet | Any screen | `No internet. We'll reconnect as soon as we can.` |
| Can't load | Lists | `We couldn't load this. Try again.` + button `Try again` |
| GPS is off | C-03 | `Your location is off. Turn it on, or type your area instead.` |
| OTP wrong | C-08, K-02 | `That code didn't match. Try again.` |
| OTP expired | C-08, K-02 | `That code has expired. We've sent you a new one.` |
| Too many OTP tries | C-08, K-02 | `Too many tries. Please wait 10 minutes and try again.` |
| Plate sold out in cart | C-07 | `Sorry, the last plate just went. Try another kitchen.` |
| Kitchen closed in cart | C-07 | `The kitchen has just closed for {slot}. Try tomorrow, or another kitchen.` |
| Kitchen paused | C-05 | `{Cook} is taking a short break. Try another kitchen.` |
| Payment failed | C-09 | `That payment didn't go through. If any money was taken, it will come back to you.` |
| Payment pending | C-09 | `We're confirming your payment. This can take a minute. Please don't pay again.` |
| Photo unreadable | K-02 | `We couldn't read that photo. Try again in better light.` |
| FSSAI number short | K-02 | `The number should have 14 digits.` |
| Cook's UPI ID invalid | K-05 | `That UPI ID doesn't look right. Please check it.` |
| Wrong pickup code | K-09 | `That code doesn't match. Ask {name} to show it again.` |
| Order expired (cook) | K-07 | `You missed {name}'s order. We've refunded them.` |
| Camera permission denied | K-02, K-05 | `We need your camera to take this photo. Turn it on in Settings.` + button `Open Settings` |
| Session ended | Any | `You've been logged out. Please log in again.` |

---

## 10. Events to record (for the pilot scorecard)

Every event carries `user_id`, `role`, `city`, `timestamp`. These make the North Star, its inputs and the guardrails computable from day one.

| Event | Extra data | Feeds |
|---|---|---|
| `app_opened` | | Funnel |
| `home_state_chosen` | state | Home-food label use |
| `location_set` | method (GPS or typed) | Funnel |
| `home_list_viewed` | slot, number of kitchens | Menu-to-order rate |
| `cook_card_tapped` | cook, position in list, distance | Distance analysis |
| `menu_viewed` | cook, slot | Menu-to-order rate |
| `plate_added` | cook, dish | Funnel |
| `checkout_started` | cook, total | Funnel |
| `otp_verified` | | Funnel |
| `payment_succeeded` / `payment_failed` | amount, method | Pilot pass mark |
| `order_accepted` / `order_declined` / `order_expired` | cook, seconds to reply | Cook reliability |
| `order_ready` | cook, time | On-time pickup |
| `customer_arrived` (`I'm here`) | | On-time pickup |
| `order_collected` | time vs slot | **Pilot pass mark**, on-time rate |
| `feedback_submitted` | taste (just like home, good, not yet), amount, tags | Tasted-like-home %, complaints |
| `reorder_tapped` | source (orders tab, push, feedback card) | **North Star** |
| `code_shared` | | Group-order signal |
| `favourite_added` | cook | Repeat intent |
| `menu_shared` | cook | Cook acquisition |
| `cook_application_submitted` / `approved` / `rejected` | hours to decision | Supply funnel |
| `kitchen_toggled` | open or closed | Cooks live per day |

**Definitions**
- **Repeat meal:** a customer's 2nd or later collected order.
- **Menu-to-order rate:** orders paid ÷ `menu_viewed` events (per customer per day).
- **Orders ready on time:** collected orders whose `order_ready` time was before the slot start ÷ all collected orders.
- **Complaints per 10 meals:** feedback with `Not yet` or a complaint tag, per 10 collected meals.

---

## 11. Which earlier ideas are in this spec

| Idea | Where |
|---|---|
| "Where is home?" and taste-of-home | C-02, C-04 (label and row) |
| Cook card with a face and FSSAI badge | C-04, C-05 |
| Portions left and countdown | C-04, C-05, 4.5 |
| Order again and favourite heart | C-13, C-14, C-12 |
| Share pickup code | C-11 |
| Cook's "Share my menu" | K-12 |
| WhatsApp notifications | Section 8 |
| Wording changes | Section 3 and all screen copy |
| House status animation | 4.6.1, C-10, K-03, K-04 |
| Swipe-to-accept with visible buttons | K-07 |
| Chat-style cook onboarding | K-02, K-05 |
| Brand sound | 4.7 |

---

## 12. Parked ideas [LATER]
"Surprise me" swipe cards · festival banners (Onam, Pongal, Durga Puja, Diwali) · the quiet streak ("12 home meals this month", window fills) · cook's handwritten-style note with the ready alert · bring-your-own-box discount · weekly plans, skip meal, switch cook · "money saved" counter (needs the customer's usual spend) · cook service radius · drop-off · dark mode · automated payouts and FSSAI checks.

---

## 13. Open decisions for the team and mentor

| # | Decision | Suggested default |
|---|---|---|
| 1 | **Refund for a missed pickup.** The cook has cooked the plate | No refund; say so clearly (C-10) |
| 2 | **Cook accept window** | 15 minutes. Or auto-accept while plates are left |
| 3 | **Cancellation rule for customers** | Free until the kitchen's cut-off; none after |
| 4 | **Cut-off defaults** per meal | Lunch: night before 9 pm or same day 8 am. Dinner: same day 3 pm or 5 pm |
| 5 | **Homie's commission** | 0% for the pilot; set after we know the price point |
| 6 | **Language at launch** | English and Hindi for the cook app; add others once pilot cooks need them |
| 7 | **Drop-off** | Pickup only. If wanted later, a per-cook toggle `I also deliver nearby` |
| 8 | **Shared menu link** | A simple web page with the menu and a button to open the app |
| 9 | **"Taste of" row ranking** | Distance order inside the row; the main list stays by distance |
| 10 | **Exact address shown only after acceptance** | Yes |
| 11 | **Payment gateway and OTP/WhatsApp providers** | Pick the provider before building; WhatsApp templates take time to approve |
| 12 | **Who is on the admin allow-list** | Two team members to start |
| 13 | **Price and portion reference** | Cooks set prices; we watch average price per meal against what customers spend outside |

---

## 14. Build checklist (acceptance for the pilot)

**Customer**
- [ ] A new user reaches a paid order in 9 taps or fewer; a returning user in 5 or fewer.
- [ ] The cook list shows every cook in the city, sorted by distance, with countdown and plates left.
- [ ] The house animation shows all six states and has a reduced-motion version.
- [ ] The pickup code and `I'm here` work end to end.
- [ ] `Tasted like home?` can be answered in 2 taps and skipped.

**Cook**
- [ ] A new cook can finish onboarding in about 5 minutes on a basic Android phone.
- [ ] New-order alert sounds with the screen off and repeats until the cook acts.
- [ ] Every swipe has a visible button doing the same thing.
- [ ] Plates left falls automatically with each accepted order.

**Admin**
- [ ] An application can be approved or rejected in under 2 minutes.
- [ ] A refund can be issued from the order screen with a recorded reason.
- [ ] The pilot card shows `n of 50` and the three outcomes.

**Quality**
- [ ] Every text meets the contrast table in 4.1.
- [ ] Text at 200% system size does not clip.
- [ ] No customer or cook screen uses a word from the "Don't say" list in section 3.3.
- [ ] Every event in section 10 is recorded.
