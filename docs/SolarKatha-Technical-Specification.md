# SolarKatha – Technical Specification (as built)

Version 2.2 · 19 December 2026 · Replaces version 2.1 (19 December 2026) and "SuryaPro – Technical Specification" (4 October 2026)

This document describes what is built and in the code today. Anything from the original spec that was changed or not built is listed in [section 14](#14-changes-from-the-original-spec) and [section 15](#15-not-built-yet). What must be done before real customers use it is in [section 16](#16-before-going-commercial), and the launch plan is in [section 17](#17-launch-plan). The reasons behind individual choices are in [DECISIONS.md](../DECISIONS.md).

**Changes in 2.2:** the three Priority 1 items are built on the branch `feature/commercial-readiness`: permanent deletion, the privacy policy, and the "For installers" page with a demo form. They are not live until that branch is deployed.

**Changes in 2.1:** section 15 is now ordered by priority; section 16 is a checklist with a check for each item and a design for permanent deletion; section 17 (launch plan) is new.

## 1. Product overview

SolarKatha is an Android and web app for Indian rooftop solar installers. It runs a job from the first site visit to the PM Surya Ghar subsidy credit: scan the electricity bill, size the system, work out subsidy and EMI, survey the roof, send a Hindi or English proposal on WhatsApp, collect the advance, and track all 10 subsidy stages.

| | |
| --- | --- |
| Website | https://www.solarkatha.in |
| Android app | Going to Google Play (app ID `in.solarkatha.app`). Not offered as a download on the website |
| Contact | info@tychonsoftware.com |
| Access | By invitation only; accounts are created by the administrator |
| Languages | Hindi and English |

### Users and roles

| Role | Opens on | Can do |
| --- | --- | --- |
| Owner | Dashboard | Everything in the company: all leads and projects, subsidy tracker, team, products, config, branding |
| Sales rep | Home | Own leads only: bill scan, sizing, survey, proposals, signature, payment link |
| Installer | Projects | Assigned projects only: update stages, add photos and documents |
| Customer | Tracking link, no login | View the proposal, sign, pay, follow the stages |
| Website visitor | Landing page, no login | Savings calculator, solar news, AI assistant, request access |

### Scope assumptions

- The national subsidy portal has no public API, so the team updates stages by hand.
- Subsidy, tariff and loan figures change over time, so they are stored as editable settings and never hard-coded.
- Out of scope: iOS, direct portal or DISCOM integration, inverter monitoring, commercial and industrial projects, GST invoicing.

## 2. Main workflow

1. A rep adds a lead, even with no signal.
2. The rep photographs the electricity bill. AI reads it and the rep confirms the values.
3. The app recommends a system size with subsidy, net price, EMI and payback.
4. The rep surveys the roof on satellite imagery. Panels are placed automatically.
5. The rep builds a proposal, passes the compliance checklist and shares the PDF on WhatsApp.
6. The customer signs on the rep's phone or through the tracking link, and pays the advance.
7. Signing creates the project and its 10 stages automatically, and notifies the owners and the rep.
8. The team completes the stages. The customer follows them on the tracking link and gets WhatsApp updates.
9. The owner records the subsidy received.

## 3. Features

### 3.1 Login and session

- Sign-in with mobile number and password.
- An account's first sign-in claims its team invite, which sets its company and role.
- After the first sync the app opens without internet.
- Signing out removes the push token and clears local data and photos from the device.

### 3.2 Leads

- Fields: name, phone, alternate phone, address, district, state, PIN code, GPS location, source, notes, follow-up date.
- Statuses: new, surveyed, proposal sent, won, lost.
- Search, filters, and call and WhatsApp buttons.
- Customer consent is recorded with a time, and is required before any photo can be added.
- Each record not yet uploaded shows a "not yet synced" marker.

### 3.3 AI bill scan

- The photo is compressed to a maximum of 1600 px at 80% quality, uploaded, then read by Gemini.
- It extracts the DISCOM, consumer number, customer name, tariff category, sanctioned load, billing period, monthly units and bill amount, with a confidence level for each.
- Medium- and low-confidence fields are highlighted. Nothing is saved until the rep confirms.
- Offline scans wait in a queue and run on reconnection, with up to 5 attempts. Manual entry is always available.
- Limit: 50 scans per company per day (configurable).
- The form warns if the consumer number is already on another lead.

### 3.4 Sizing, subsidy and EMI

- Recommends a size and compares it with 2 kW and 3 kW options, or a custom size.
- Shows monthly generation, central and state subsidy, net price, EMI against the current bill, payback and 25-year savings.
- Warns when the size is above the sanctioned load, or is limited by the roof.
- The formulas are in [section 4](#4-calculation-rules).

### 3.5 Roof survey

- Satellite map using Google tiles, with automatic fallback to Esri World Imagery.
- Address search limited to India. A typed address with no GPS is located automatically.
- The rep taps the roof corners, or uses **Detect roof (Google)**, which fills in the building outline, direction and shading where Google has data.
- Panels are fitted automatically using the product's real size, a 0.6 m edge setback, and the better of portrait and landscape.
- Records roof type, floors, direction, tilt, shading and notes, plus a photo checklist: roof, meter, DB box and wiring path.
- The layout is saved as an image and used in the proposal PDF.

### 3.6 Proposals

- Choose the panel, inverter, size, price, loan and language. Proposals are versioned, and a sent proposal is read-only.
- **Compliance checklist:**
  - panels are DCR
  - panels are ALMM-listed
  - inverter is on the approved list
  - connection is in the customer's own name
  - consumer number is entered
  - at least 4 site photos are taken
  - roof type is recorded
  - consumer number is not a duplicate
- PDF, sharing, signature and payment stay blocked until every check passes or an owner overrides. The override is recorded against that owner.
- The PDF has 4 A4 pages, in Hindi or English: cover; recommendation, roof layout and generation; price, EMI and savings; products, process, terms and signature.
- The WhatsApp link to the PDF is valid for 7 days.

### 3.7 Payments

- A Razorpay payment link is created for the advance. The default is 20% of the net price, and the rep can change it.
- The amount can never exceed what is still due.
- A signed webhook marks the payment paid automatically.
- The links run on Razorpay's **test mode**. Live keys are needed before real money can be collected.

### 3.8 Projects

Every signed proposal becomes a project with these stages:

| # | Stage | Default deadline (days) |
| --- | --- | --- |
| 1 | Portal registration | 3 |
| 2 | DISCOM feasibility | 15 |
| 3 | Vendor selected | 3 |
| 4 | Installation | 10 |
| 5 | Net meter applied | 3 |
| 6 | Net meter installed | 20 |
| 7 | Inspection | 10 |
| 8 | Commissioning certificate | 5 |
| 9 | Subsidy claimed | 5 |
| 10 | Subsidy credited | 30 |

- Finishing a stage starts the next one. Only an owner can reopen a finished stage.
- Each stage has a due date, an overdue flag, a note and documents.
- Owners assign installers. A finished stage can be sent to the customer on WhatsApp in one tap.

### 3.9 Customer tracking page (`/t/<token>`)

- Shows the first name, system size, price, subsidy, PDF download and stage timeline, with sign and pay buttons.
- Uses the company's colour and has its own Hindi/English switch.
- The token is 32 random bytes. The link can be turned off, is rate limited, and is hidden from search engines.

### 3.10 Owner tools

| Screen | Contents |
| --- | --- |
| Dashboard | Leads this month, conversion, kW sold, revenue, active projects, subsidies pending, pipeline, projects by stage |
| Subsidy tracker | Days in stage, overdue list, expected subsidy |
| Team | Invite, cancel an invite, activate or deactivate, leads and wins per member |
| Products | Panels, inverters and structures with price, warranty, panel size, and DCR, ALMM and approved-list flags |
| Config | Subsidy rules, tariffs, loan presets and app settings. Company values override platform defaults |
| Branding | Company name, address, phone, GSTIN, MNRE vendor ID, brand colour |
| Export | Leads and projects as CSV that shows Hindi correctly in Excel |

### 3.11 Notifications

- Sent to the owners and the assigned rep when a project is created (proposal signed) and when a stage is completed.
- Shown in the app's bell list and as Android push notifications with sound. Tapping one opens the project.

### 3.12 Public website

- Landing page with the pitch, features and contact details.
- **For installers** (`/installers`, `/hi/installers`): how the product works, common questions, and a demo booking form. Requests are saved in `demo_requests` and sent as a notification to the platform administrators, who can tap it to call. Requests are deleted after 12 months.
- **Privacy policy** (`/privacy`, `/hi/privacy`), linked from the landing page, login and settings.
- **Savings calculator** using the same maths as the app, with the platform default settings.
- **Solar news** refreshed daily at 06:00 IST from Google News in English and Hindi. Only the headline, source, date and link are stored.
- **Ask SolarKatha**, an AI assistant that answers from a fixed fact sheet in Hindi or English. It has no access to customer data. Limits are 30 questions per hour per visitor and 1,000 per day in total.
- SEO: canonical domain, page title and description, social share image, structured data, `robots.txt` and `sitemap.xml`. Vercel Web Analytics is installed.

### 3.13 Usability

- Large touch targets, high-contrast theme, large-text option, and layouts tested at 360 dp width.
- Indian number and currency format.
- A banner appears when the app is offline.

## 4. Calculation rules

All solar maths is in `packages/solar_core`, in pure Dart, so it runs offline and is tested separately.

| Calculation | Rule |
| --- | --- |
| Required kW | Average monthly units ÷ monthly generation per kW, rounded up to 0.5 kW |
| Roof limit | The smaller of the panels that physically fit and area ÷ 10 m² per kW |
| Installed kW | Panel count (rounded up) × panel watts, for example 6 × 540 W = 3.24 kW |
| Generation | PVGIS for the location, tilt and direction, or 4.2 units per kW per day as the fallback |
| Subsidy | Central plus state; ₹0 unless the panels are DCR and ALMM-listed |
| Savings | Own use valued at the tariff slabs, surplus at the export rate |
| EMI | P × r × (1+r)ⁿ ÷ ((1+r)ⁿ − 1) on the net price after subsidy |
| Payback | Year by year, with tariff increases and panel degradation |

### Default settings

| Setting | Default |
| --- | --- |
| Central subsidy | ₹30,000 per kW for the first 2 kW, ₹18,000 for the 3rd, maximum ₹78,000 |
| UP state top-up | ₹15,000 per kW, maximum ₹30,000 |
| UP domestic tariff | ₹5.50 up to 150 units, ₹6.00 up to 300, ₹6.50 above; ₹110 fixed charge |
| Loans | SBI and Bank of Baroda 7% for 10 years; other bank 10.5% for 7 years |
| System price | ₹60,000 per kW |
| Export rate | ₹2 per unit |
| Tariff increase / degradation | 3% / 0.5% per year |
| Shading loss | None 0%, low 3%, medium 8%, high 15% |
| System loss | 14% |
| Proposal validity | 15 days |

> **Check before commercial use.** The UP subsidy and tariff figures were entered as approximate examples and must be checked against current official notifications. UP is the only state with a seeded state subsidy and tariff.

## 5. Architecture

```mermaid
flowchart LR
  A["Android app"] <--> PS["PowerSync"]
  W["Web app"] <--> PS
  PS <--> DB[("Supabase Postgres, Mumbai")]
  A --> EF["Edge Functions"]
  W --> EF
  C["Customer tracking page"] --> EF
  V["Website visitor"] --> EF
  EF --> DB
  EF --> G["Gemini"]
  EF --> M["Google Maps + Solar"]
  EF --> PV["PVGIS"]
  EF --> PDF["PDF service"]
  EF <--> RZ["Razorpay"]
  EF --> FCM["Firebase push"]
```

- **Local first.** Android and web read and write a local SQLite copy. PowerSync syncs it with Postgres.
- **Secrets on the server.** Only Edge Functions hold secret keys and call paid services. The one exception is the Google map-tiles key, which must be in the app and therefore has to be restricted to it.
- **Rules in the database.** Project creation, stage order and notifications are database triggers, so the app and the tracking page behave the same.

### Tech stack

| Layer | Technology |
| --- | --- |
| App | Flutter 3.47 / Dart 3.13, Material 3, Riverpod 3, go_router, freezed |
| Offline sync | PowerSync Cloud over SQLite |
| Backend | Supabase Postgres, Auth, Storage and Edge Functions (TypeScript), Mumbai |
| AI | Gemini (bill scan, website assistant) |
| Maps | flutter_map, Google Map Tiles, Geocoding, Places, Solar API, Esri fallback |
| Solar data | PVGIS |
| PDF | HTML rendered by headless Chromium on Vercel, Mumbai |
| Payments / push | Razorpay Payment Links / Firebase Cloud Messaging |
| Hosting | Vercel (web, PDF service) |

### Repository

```
app/                  Flutter app (Android + web)
packages/solar_core/  solar calculations
supabase/             migrations, Edge Functions, database tests
powersync/            sync rules
pdf-service/          proposal PDF renderer
.github/workflows/    CI, web deploy, APK release
docs/                 this specification, screenshots
```

## 6. Data model

Postgres with Row Level Security on business tables. Most records use UUID keys created on the device and are soft-deleted.

| Group | Tables |
| --- | --- |
| Company and team | `companies`, `profiles`, `team_invites` |
| Sales | `leads`, `lead_photos`, `bills`, `sites`, `proposals`, `payments` |
| Delivery | `projects`, `project_stages`, `project_assignees` |
| Catalogue and settings | `products`, `app_config`, `subsidy_rules`, `tariffs`, `loan_presets` |
| Messaging | `notifications`, `device_tokens` |
| Website | `news_items`, `demo_requests`, `platform_admins` |
| Server only | `ai_usage`, `generation_cache`, `track_hits`, `assistant_hits` |
| Audit | `activity_log` |

- In the four settings tables, a row with no company is a platform default; a company's own row overrides it.
- `lead_photos` holds site photos, bill photos, roof layout images and stage documents.

## 7. Edge Functions

| Function | Called by | Purpose |
| --- | --- | --- |
| `bill-scan` | Signed-in user | Read a bill photo with Gemini |
| `generation-estimate` | Signed-in user | Monthly generation from PVGIS, cached by location |
| `maps` | Signed-in user | Geocoding, address search, roof detection |
| `proposal-pdf-request` | Signed-in user | Create and store the PDF, return a signed link |
| `payment-link` | Signed-in user | Create a Razorpay link |
| `razorpay-webhook` | Razorpay, signature checked | Mark a payment paid |
| `track` | Public, by token | Tracking page data and customer signature |
| `push` | Database trigger, shared secret | Send phone notifications |
| `assistant` | Public, rate limited | Website AI assistant |
| `news-refresh` | Daily schedule, shared secret | Fetch solar news |
| `demo-request` | Public, rate limited | Save a demo booking |
| `purge-deleted-leads` | Daily schedule, shared secret | Permanently delete old deleted leads |

**Scheduled jobs:** news refresh daily at 06:00 IST, permanent deletion daily at 03:30 IST, clean-up of rate-limit logs and old demo requests daily, and the demo company rebuilt every Monday at 03:00 IST.

> Work saved in **Demo Solar Solutions** is erased by the Monday reset. Real customers need their own company.

## 8. Offline behaviour

| Works offline | Needs internet |
| --- | --- |
| Leads, photos, manual bill entry, sizing, roof drawing, draft proposals, signature, stage updates, dashboard | First login, AI bill scan (queued), PDF, payment link, address search, roof detection, new map imagery, team invites |

**What syncs to each device:** owners get the whole company, reps get their assigned leads, and installers get their assigned projects. Everyone in the company gets its products, settings and team list, plus their own notifications.

## 9. Security and privacy

- Row Level Security separates companies and limits reps and installers to their own work.
- Files are in private storage and opened through signed links.
- The main database and files are in Mumbai. Bill photos are sent to Google Gemini for reading.
- Consent is recorded before photos are stored.
- A deleted customer's tracking link stops working at once, and their data is permanently deleted after 30 days.
- Webhooks and PDF requests are verified by signature.
- Anonymous visitors can read only news and platform default settings.
- Leads, proposals, stages and subsidy receipts are written to an audit log.
- Secret keys are not stored in the repository.

## 10. Configuration

**App build** (`app/env/*.json`): `APP_ENV`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `POWERSYNC_URL`, `MAPS_API_KEY`

**Edge Function secrets:** `GEMINI_API_KEY`, `GEMINI_MODEL` (optional), `GOOGLE_MAPS_SERVER_KEY`, `PDF_SERVICE_URL`, `PDF_SERVICE_SECRET`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `FCM_SERVICE_ACCOUNT`, `PUSH_HOOK_SECRET`, `CRON_SECRET`

**Android signing:** `solarkatha-release.jks` and `key.properties`, kept out of git. If they are lost, installed apps can no longer be updated.

## 11. Deployment

| Part | Where | How |
| --- | --- | --- |
| Database | Supabase | `supabase db push` |
| Edge Functions | Supabase | `supabase functions deploy` |
| Sync rules | PowerSync Cloud | Pasted into the dashboard |
| Web app | Vercel | Built locally, then `vercel deploy --prebuilt --prod` |
| Android app | Google Play | `flutter build appbundle --release`, uploaded in Play Console |
| PDF service | Vercel | Separate project |

`www.solarkatha.in` is the main address. The bare `.in` domain, the `.com` domain and the old `solarkatha.vercel.app` address redirect to it.

GitHub workflows exist for CI, web deployment and APK release. The last two need their GitHub secrets set; releases so far were made by hand.

## 12. Design

- White background with solar orange `#EA580C` for actions, navy `#0F1B2D` for text and green `#16A34A` for done.
- Noto Sans and Noto Sans Devanagari are bundled, so Hindi displays correctly offline.
- Phones use a bottom bar; screens 900 px and wider use a side rail.

## 13. Testing

- About 140 Flutter and Dart tests, and 54 Edge Function tests.
- PDF template and signing tests, and database tests for access to the foundation and leads tables and for permanent deletion.
- CI is set up to check formatting, analysis, tests, 95% coverage of `solar_core`, and the APK build.
- External services are never called by the automated tests.

## 14. Changes from the original spec

| Original | Now |
| --- | --- |
| SuryaPro | SolarKatha |
| Phone OTP, and email OTP for owners | Mobile number and password, private accounts |
| Public demo login on the landing page | Removed; access by invitation |
| Web app reads Supabase directly | Web also uses PowerSync, so both share one code path |
| Google Maps widget | `flutter_map` with Google tiles and Esri fallback |
| `stage-notify` function | Database trigger plus the `push` function |
| APK on GitHub Releases | Google Play; the website download was removed because people do not trust APK files |

**Added beyond the original spec:** Google roof detection, public landing page, savings calculator, daily news, AI assistant, custom domains and SEO, analytics, app icon and visual refresh.

## 15. Not built yet

**Priority 1: needed before the first paying installer**

- Nothing left to build. The remaining work is deployment and the setup tasks in [section 16](#16-before-going-commercial).

**Priority 2: after the first 3 paying installers**

- Company logo upload. The database field exists, but there is no screen, and proposals use the name and colour only.
- Push notifications for a new lead assignment or a stage falling due.
- Balance payments from the app. The server supports them; the app creates advance links only.
- Automatic WhatsApp messages through the WhatsApp Cloud API (optional in the original).
- Activity timeline on the lead page. Events are logged but not shown.

**Priority 3: later**

- Automatic offline queue for PDFs and payment links. Only bill scans are queued.
- Automatic draft saving on every form. The lead form has it.
- AI-written proposal summary.
- Play Store listing.
- PM-KUSUM solar-pump subsidy tracking, for a second installer segment.
- Golden-image tests, the end-to-end emulator test, the 15-bill accuracy set, and database access tests for the newer tables.

**Proposed for the website**

- Public lead form on the savings calculator (name and phone, with consent), so homeowner enquiries can be passed to installers.
- Subsidy guide in Hindi and English, separate calculator and FAQ pages, state pages and guides.
- Case study and demo video, once the first installer is live.

## 16. Before going commercial

| # | Task | How to check |
| --- | --- | --- |
| 1 | Back up the Android signing key (`solarkatha-release.jks` and `key.properties`) to two places: cloud storage and an offline USB drive | Both copies open, and the SHA-1 matches the release build |
| 2 | Turn off public sign-ups in Supabase and remove the old test phone numbers | Signing up with a new number fails |
| 3 | Restrict the Google keys: the web key to `www.solarkatha.in`, the app key to `in.solarkatha.app` and its SHA-1, and allow the Map Tiles API on the app key | The map loads on the web and in the APK |
| 4 | Create a separate company for real work, away from the weekly demo reset | Its data is unchanged after a Monday reset |
| 5 | Complete Razorpay KYC and switch the Edge Function secrets to live keys | A ₹1 live payment link works and appears in the Razorpay dashboard |
| 6 | Deploy permanent deletion (built, design below) | A lead deleted 31 days ago is gone from the database, Storage and devices |
| 7 | Publish the privacy policy (written; have a lawyer check it, and add the registered company name and address) | It is linked from the landing page and the app login |
| 8 | Verify subsidy, tariff and loan figures for the first target state; add other states later | Figures match the PM Surya Ghar portal and the current DISCOM tariff order |
| 9 | If the Esri fallback stays in use, get an ArcGIS account | Fallback tiles load with our own key |
| 10 | Set the GitHub secrets for the web deploy and APK release workflows | The next release goes out through CI |

### Permanent deletion design

- **Clock:** the 30 days count from the server's time, so a phone with a wrong date cannot cause an early deletion.
- **Order:** files are deleted before records. If a file cannot be deleted, the records stay and the next run tries again.
- **Trigger:** a daily `pg_cron` job calls a new Edge Function, `purge-deleted-leads`, through `pg_net`, using `CRON_SECRET`.
- **Selection:** leads whose soft-delete time is more than 30 days old.
- **For each lead:**
  - Delete its Storage files: bill photos, site photos, roof layout images, stage documents (all referenced from `lead_photos`) and proposal PDFs.
  - Hard-delete its child rows in `lead_photos`, `bills`, `sites`, `proposals`, `projects`, `project_stages`, `project_assignees` and related `notifications`.
  - Keep `payments` rows (amount, status, dates, Razorpay IDs) for financial records. They never held a name, phone or address; their links to the customer and the payment page are removed.
  - Remove personal fields from its `activity_log` entries and keep the entries themselves.
  - Hard-delete the `leads` row.
- **Devices:** PowerSync syncs the hard deletes, so the data is also removed from phones and browsers.
- **Audit:** one `activity_log` row per purge, with the lead ID, time and counts deleted, and no personal data.
- **Tests:** a database test that a lead deleted 31 days ago is purged and one deleted 29 days ago is not, and that payments keep their amounts without a link to the customer.

## 17. Launch plan

1. Finish [section 16](#16-before-going-commercial) items 1 to 7.
2. Verify the figures for one state only (item 8), the state where the first installers are.
3. Deploy the "For installers" page and demo booking form (built).
4. Email 20 rooftop installers from the PM Surya Ghar registered-vendor list for that state. Offer: free for 2 months, then a monthly fee per company (proposed ₹1,499).
5. Onboard the first 3 installers personally, each in their own company, and collect feedback every week.
6. Build Priority 2 items from [section 15](#15-not-built-yet) in the order those installers ask for them.
