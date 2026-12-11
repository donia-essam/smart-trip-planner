# Performance analysis and evidence

## Analysis (design-based; trace still required)

The 520-activity seed is distributed across 13 columns, which makes each column’s card list—not the total page count—the main rendering pressure point. Rendering every card would create hundreds of interactive nodes even though most cards sit below the fold. Columns with more than 30 visible activities therefore render a scroll window with a small overscan region. `ActivityCard` is memoized, and day rollups are computed with `useMemo`; the detail and conflict dialogs are loaded only when needed. These choices reduce mounted card count, repeated selector work and initial modal code. The horizontal board still mounts each day column, and filtering changes the visible list, so profiling should include rapid search input and moving cards across days. Fixed-height virtual rows are a deliberate trade-off: they keep scroll offsets predictable but constrain long notes in very large columns. This analysis describes the implementation and likely bottlenecks; it is not a measured claim. Before submission, record a React Profiler export or Chrome Performance trace while loading the seed, scrolling a large day, typing a filter and moving a card. Include the browser, device profile, capture date, commit, and any observed long tasks or render counts, then revise this section to separate measured findings from expectations.

## Evidence status

- Seed data generator: `npm run seed` (520 activities).
- React Profiler export / Chrome Performance trace: **not captured yet**.
- Screenshot of the trace and final measured analysis: **add before submission**.
