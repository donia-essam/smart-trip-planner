# Accessibility audit record

## Status

This is an implementation checklist, not a claim of a completed axe-core or Lighthouse audit. A browser-based audit has not been run yet, so there is no measured “zero critical or serious issues” result to report.

## Included in the interface

- Form controls, icon buttons, search, dialogs, archive actions and drag handles have accessible names or labels.
- Activity and conflict dialogs use dialog roles, modal semantics, Escape dismissal and focus management. Confirm dialogs use alert-dialog semantics.
- Budget-overrun and save feedback use status announcements; form errors are associated with the invalid field in the UI.
- Activities can be moved between days from a labeled select in addition to drag and drop.
- Focus-visible styles, non-color category labels and responsive layouts are provided.

## Audit steps before submission

1. Run `npm run dev`, open the app, then run axe DevTools or Lighthouse Accessibility on the default and seeded board.
2. Exercise search, each filter, the 520-activity seed, all dialog flows, keyboard shortcuts and keyboard-only activity moves.
3. Record the tool/version, date, tested routes/states and issue counts here. Fix critical and serious findings, then rerun the same audit.
4. Check text and control contrast at [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/), including the dark theme, and attach the resulting report or screenshots for the submission.

## Current evidence

Source-level labels and keyboard routes are present. Contrast and runtime focus behavior remain unverified by an automated browser audit.
