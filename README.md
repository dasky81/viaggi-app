# Viaggi.app

Static interface plus Vercel Node API functions. Production deploys from `main`.

## Features
- Stays planning, local saved trips and destination guides.
- AI-generated five-question quiz with bounded recent-question history.
- Personalized vacation plan via the existing Gemini provider.
- Dedicated links to Meteo.travel and Oroscopo.travel.
- Supabase magic-link accounts, opt-in newsletter preference and browser push subscriptions.
- Private-by-default journals with one photo or video (50 MB max), public discovery, bookmarks, reports and owner controls.

## Configuration
Public project URL, publishable key and VAPID public key are in `app-config.js`. Never add service-role or private keys there. Vercel requires `GEMINI_API_KEY` and `VAPID_PRIVATE_KEY` (server secrets). The Supabase project has site URL `https://viaggi.app`, custom SMTP and the schema in `db/schema.sql`.

Media bucket `travel-diaries` is private. Access uses RLS and authenticated downloads. Public post media can be downloaded by anonymous visitors while the post is public. Making content private does not recall copies already downloaded by third parties. Newsletter consent is stored only after verified login; no automatic campaign was enabled. Push requires explicit browser permission; `/api/push-test` sends only to the authenticated user's registered endpoint.

## Development
`npm ci`; rebuild the locally bundled Supabase SDK with `node scripts/build-client.mjs`. JavaScript modules use pinned versions in the lockfile. No frontend build is required to deploy the checked-in assets.

## Checks
`node --check community.js`, `node --check travel.js`, `node --check api/ask-ai.js`, `node --check api/push-test.js`. Database owner/public/cross-user RLS boundaries were tested with transaction-scoped fixtures and rolled back.

## Operational limits
This is the first community release, not a fully moderated social network. Reports are recorded in `travel_reports` for review. AI outputs are suggestions, not live booking inventory. AI request throttling is best effort per warm instance; platform-wide abuse controls and volume-based limits must be set before large-scale promotion. Newsletter campaign delivery is not scheduled.

## Search and saved itineraries (December 2026)
- Search-first responsive home; five recent searches retained locally with a clear control.
- Filterable editorial guides and existing partner/network services. These are planning resources, not hotel inventory; no fabricated prices or availability.
- Day-by-day editable itinerary, including the return day, plus optional AI proposal and personal notes. Search accepts 1–60 nights.
- Save/reopen on the same device, copy and download as plain text. Existing local v1 records remain readable. Changing a search warns about unsaved edits.
- `Salva nel profilo` stores an explicit private snapshot in the existing RLS-protected `travel_cloud_trips` table; no database migration. The existing text column also accepts a versioned JSON document (`viaggi.trip.v2`), decoded before display. Earlier plain-text plans remain readable. Each cloud save creates a copy and is capped at the existing 40,000 character limit.
- Mobile bottom navigation: Esplora, Cerca, I miei viaggi, Diario, Profilo. No new frontend dependency.

Validation: `node --test tests/trip-model.test.mjs` verifies dates, daylight saving boundaries, legacy record migration and itinerary serialization. Browser QA covers desktop and a 390px embedded viewport, filters, manual edits and save/reopen after reload. Local static preview does not run Vercel API functions; AI and weather require the deployed environment. Authenticated cloud save requires a signed-in session.

## Visual refresh
Photographic destination cards use local optimized WebP files in `assets/`; the hero has a responsive source and other photographs load lazily. Sources are linked from “Crediti foto”. Section colours distinguish nature, cities, experiences and planning, while body copy stays on solid light backgrounds. Mobile search tabs have short labels; the vacation planner uses full-width dates. Decorative motion only affects photographs and the weather/horoscope icons, and is disabled by `prefers-reduced-motion`. Text and form controls never fade during scroll.

Visual checks cover desktop plus 320/360/390px embedded mobile viewports. No new runtime dependency was added.

## Mobile and network refresh (23 December 2026)
- Search category links, quick destination choices and explicit departure/return labels.
- Sticky mobile header, touch targets, horizontal destination cards, two-column network cards and more readable itinerary/dialog controls. Native dates use full rows on screens below 360px.
- Agriturismi.app, Cantine.app and Crociera.app linked from the home, footer and search resources. Network links stay in the same tab; Logitravel retains its existing sponsored link and separate tab. BnB.city stays clearly described as prelaunch, without bookable inventory claims.
- Uses existing optimized photographs and a small CSS stylesheet. No added dependency, database, paid service or AI call.
- Existing date/itinerary tests pass. Browser check at 390px covered quick destination selection, search, itinerary edits, local save, reload and reopen with notes preserved. Responsive QA uses a preview-branch-only iframe page; it is excluded from production.

## Internal network sections
Four hash-addressable sections (`#bnb`, `#crociere`, `#agriturismi`, `#cantine`) live within Viaggi.app. Each has a local text/region filter, editorial cards, same-page advice dialogs and an action that seeds the existing editable itinerary using the current journey dates and travellers. External portal links remain secondary. No iframe, duplicated login, new API service or database migration is used. Cantine entries are selected from the current editorial directory and carry no price or availability claims. BnB and agriturismi are described as prelaunch; cruise routes are explicitly inspiration, not confirmed departures.

Validation: existing four trip-model tests pass; desktop navigation between all four sections, region filtering, an empty search/reset, advice dialogs and mobile itinerary creation/save were checked in the browser. At 320px and 390px the page had no horizontal overflow. Top shortcuts expose all four internal sections; their selected link is kept visible in the section navigation. No paid dependency or service added.

## Pin-Aereo colours and mobile readability
The approved sky-blue and coral palette now covers navigation, search, planning, network panels, guides, weather, horoscope and quiz. Coral action buttons use dark text; blue buttons and links use a darker blue for contrast. Mobile search actions use a full row, form inputs use 16px text, and principal touch controls are at least 44px high.

Validation: browser checks at 320px and 390px plus desktop covered home, expanded journey dates, account dialog, vacation form, search results and manual itinerary. No horizontal page overflow or failures were found by the scoped computed-colour text contrast check (4.5:1 for normal text, 3:1 for large text; gradients/images excluded). This is not a full accessibility certification or a physical-device test. Existing trip-model tests pass. No dependencies or paid services added.
