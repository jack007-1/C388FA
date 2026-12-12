# SG First-Timer (C388 FA)

Laptop web app that plans a first trip to Singapore: chat on the left, a 3D map on the right.
Design: `../C388_FA_Interface_Design.md`.

**Current stage:** interface. Plans come from a fixed sample planner (`lib/samplePlanner.js`); the LLM is not connected yet.

## Run
```
npm install      # also copies the map worker into public/
npm run dev      # http://localhost:3000
npm test         # node --test
npm run build
```
No API key is needed yet. The map uses OpenFreeMap (free, no key).

## Files
| File | What it does |
|---|---|
| `app/page.js` | Planner: chat + 3D map + itinerary card |
| `app/explore/page.js` | Explore: search, category chips, place list + map |
| `app/saved/page.js` | Saved places and plans (this browser only) |
| `app/api/plan/route.js` | `POST /api/plan`: checks input, returns `{ plan, reply }` |
| `components/Map3D.js` | MapLibre 3D map: intro fly-over, pins, route drawing |
| `components/ChatPanel.js` | Greeting, option chips, example prompts, messages, message bar |
| `components/ItineraryCard.js` | Day tabs + stop list floating over the map |
| `components/PlaceDetails.js` | Slide-in details panel (Save, Add to plan, website) |
| `lib/places.js` | Our 15 places. Hours, price, photo, website stay `null` until checked |
| `lib/inputChecks.js` | Input rules used by the page and the server |
| `lib/storage.js` | localStorage helpers for Saved |
| `scripts/copy-map-worker.mjs` | Copies MapLibre's worker file into `public/` |

## Facts and sources
Facts in `lib/places.js` were copied from official pages on 2026-12-13 (each place lists its `sources`).
Still not checked (shown as "Not checked yet" in the app):
- Hours and prices: Buddha Tooth Relic Temple (official site shows hours only after accepting cookies), Maxwell Food Centre, Tekka Centre, Clarke Quay, Haji Lane, Orchard Road; Lau Pa Sat price
- MRT names marked `mrtChecked: false`
- Photos (need a free-licence photo with credit)

To add a fact: read the official page, fill in the field, add the URL to `sources`, set `checkedOn`.
The test `places.test.mjs` fails if a fact has no date or source.
