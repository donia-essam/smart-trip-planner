# Wayfarer — Smart Trip & Itinerary Planner

Wayfarer is an offline-first React planner for arranging a trip one day at a time. It starts with a sample Lisbon itinerary, so the board is useful before any setup. Activities carry a title, notes, duration, estimate and category tags. Edit a day title in place, add or archive days, and move activities between columns with drag and drop or the card’s keyboard-accessible move control. Daily and trip totals recalculate from the same activity data; days longer than 12 hours show a warning. Search and category filters are reflected in the URL, so a filtered plan can be refreshed or shared.

## Run it

Install Node.js 20.17+ or 22.13+ and npm. Then run:

```sh
npm install
npm run seed
npm run dev
```

Vite prints the local address. The seed command creates `public/seed-data.json` with 520 varied activities across 13 days. Select **Load 520-card demo** above the board to load it. The board virtualizes days containing more than 30 visible activities. `npm run build` creates production assets, `npm run preview` serves that build, and `npm run lint` runs ESLint. `npm run seed` is optional; the app has a smaller sample plan of its own.

## Architecture and engineering trade-offs

`App` composes the trip summary, filters, board and transient dialogs. `ItineraryBoard` owns the horizontal day layout, while each `DayColumn` computes its own schedule and budget totals from its activities. `ActivityCard` is memoized to keep stable cards inexpensive to render. Long columns use a small fixed-row window with overscan; this deliberately keeps the implementation dependency-light, but it trades natural card height for a compact card layout when a day has more than 30 activities. The generated seed uses consistent row content to exercise that path. The detail and conflict dialogs are lazy-loaded so their code is not part of the initial view.

Trip metadata, day columns, activity cards, undo/redo history and sync queue live in a Context and `useReducer`; UI edits go through reducer actions. The reducer also advances each changed entity’s version and timestamp. `storage.js` persists the trip and pending queue in localStorage, so reading and editing remain available without a connection. Search and tags are separate UI state synchronized with `URLSearchParams`, not saved into the trip. Theme and display-currency preferences are also local UI preferences.

An edit dispatches its reducer action immediately, which means totals and the board update before the mock request completes. `api.js` sends that mutation to the MSW endpoint. A simulated HTTP 500 restores the prior trip snapshot and shows a toast; an offline edit stays in the persisted queue and is retried on reconnect and every 45 seconds. A 409 opens a comparison dialog so the traveler can choose which version to keep. The demo response toggle lives under Trip preferences. This is a front-end synchronization exercise: MSW stands in for a server and does not provide durable multi-user collaboration.

The board uses HTML5 drag and drop for ordering; the move selector gives the same operation a keyboard-accessible route. Global shortcuts support undo, redo and quick add, while modal inputs retain local controlled state. A specific UI challenge was making card drops and empty-column drops both work without a board-level drop handler swallowing the card index. Card handlers stop event propagation and pass the destination index to the reducer; the reducer removes the item and inserts it in one state transition, so the daily rollups never depend on a second render. The accessibility report in `docs/` records what can be checked statically and what still needs a browser audit.

The remaining hooks serve clear boundaries: `useEffect` owns hydration, persistence, URL listeners, theme application and reconnect/timer cleanup, while `useState` holds dialog visibility and draft form values. `useMemo` keeps per-day filtered lists and trip rollups derived from source data instead of storing duplicate totals that can drift. Stable callbacks are passed into memoized activity cards. The production Vite build uses a PWA service worker to precache the app shell and seed dataset; development uses MSW for delayed network responses and error demonstrations. This keeps the planner useful without a server after its first install while preserving a realistic sync exercise during development.

## Project map

See `src/components/` for the planner UI, `src/context/` for reducer state, `src/services/` for persistence and requests, `src/mocks/` for MSW behavior, and `src/utils/` for validation and rollups. Run `npm run lint` before committing; use small commits that describe one focused change.
