# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Static single-page PWA: a multi-size dilation timer. Markup, CSS, and all app logic live in `index.html`; there is no framework, package manager, build step, test suite, or linter. It is deployed to GitHub Pages at https://suzumi-nagata.github.io/dilation-timer/ by `.github/workflows/pages.yml`, which uploads the whole repository root on every push to `main` (so every committed root file is public).

## Development

- Serve locally from the repo root: `python3 -m http.server 8000`, then open http://localhost:8000. A real HTTP server is required because the app fetches JSON and registers a service worker; `file://` will not work.
- There are no build, lint, or test commands. Verify changes manually in a browser.
- `sw.js` is cache-first, so a changed `index.html` may not appear on the first reload. While testing, use DevTools → Application → Service Workers ("Update on reload" / "Bypass for network") or unregister the worker.
- App state is real `localStorage`: clear the `dilation-timer-*` keys (and `theme`) in DevTools to test first-run behavior. Export/import JSON in the UI exercises the same configurable data.

## Architecture

### index.html

- A small inline script in `<head>` applies the saved theme before first paint; the IIFE at the end of the file contains all app logic.
- CSS variables define two palettes: dark by default and Rosé Pine Dawn under `[data-theme="light"]`.
- Rendering is full `innerHTML` regeneration of stage pills, routine rows, library rows, and the history calendar (`renderUi`, `renderHistory`), with `renderClockOnly` doing the per-tick updates. All interpolated user strings pass through `esc()`.
- Event listeners are delegated on containers (`#dilationRoutineList`, `#dilationLibraryList`, `#historyCalendarBody`, etc.) because their children are re-created on every render.

### Data model and persistence

- Library (`dilation-timer-library-v1`): `{id, name, color}` dilator sizes.
- Routine (`dilation-timer-routine-v1`): `{uid, sizeId, minutes}` steps. `uid` is the stable identity that keeps the active/completed step attached across drag-and-drop and arrow reordering. `sizeId` references a library item; `resolvedRoutine()` joins both for display.
- Session (`dilation-timer-session-v1`): active index, remaining/total seconds, `endMs`, running/sessionDone flags, completed `uid`s, `runId`, and `lastSessionId`. `runId` identifies the current run and becomes the auto-logged history session id so completion stays idempotent across reloads and restores. `lastSessionId` is the auto-logged session targeted by the post-session card and is cleared by `loadStage` (with a `runId` fallback for older saved states).
- History (`dilation-timer-history-v1`): `{version: 1, sessions: [{id, date: "YYYY-MM-DD", time: "HH:MM", score: 0..5|null, notes, sizes: [{id, name, color}], createdAt, updatedAt}]}`. Multiple sessions per day are allowed; `sizes` are display snapshots so history survives library renames/deletions. `time` is local 24-hour time; older sessions without it derive it from `createdAt`. Daily views, averages, calendar tinting, the trend chart, and the Notes tab are derived in memory. `autoLogCompletedSession()` snapshots the dilators of completed steps when the final stage finishes.
- Preferences: `theme`, `dilation-timer-muted`, `dilation-timer-coach`, `dilation-timer-alerts`, `dilation-timer-notes-page-size` (5 default; 5/10/20/30/50), and `dilation-timer-trend-dilators` (local-only display toggle, not in backups); `dilation-timer-notes-show-empty` (local-only, default shown) controls whether the Notes tab lists sessions without notes. Session times are stored, exported, and shown in lists as 24-hour `HH:MM`; the editor's native time field follows the device/browser locale. Dates are stored as `YYYY-MM-DD`; native `<input type="date">` fields display in the device/browser locale because the `lang` attribute cannot reliably force their format.
- Backup format: `{version: 2, exportedAt, library, routine, muted, notesPageSize, history: {version: 1, sessions}}`. v1 config-only files still import, and older backups with a `timeFormat` field are accepted (the field is ignored). Import merges by session `id` (newest `updatedAt` wins) or replaces history; library/routine/preferences import is optional.
- Every `localStorage` read/write is wrapped in try/catch because storage can be blocked (private mode); keep this pattern or startup breaks.

### Timer engine

- Deadline-based, not decrement-based: `endMs = Date.now() + remainingSec * 1000`, and a 200ms `tick()` recomputes remaining from the wall clock so background-tab throttling does not drift.
- State transitions are `startTimer`, `pauseTimer`, `loadStage`, and `completeCurrentStage`; each persists the session. A running timer holds a Screen Wake Lock, re-acquired on `visibilitychange`.
- Sizes stop automatically between stages: chime, mark the step complete, load the next stage paused, show a transition phrase. Finishing the last stage sets `sessionDone`, shows a finish phrase, and silently appends a history session built from the completed steps' dilators, dated and timed at completion. `runId` makes that auto-log idempotent. Optional notifications go through the service worker registration. While the finished state is shown, a post-session card below the timer card shows the auto-logged session's score, dilator chips, and notes; `savePostSessionDetails()` upserts those fields, and its "Save & reset session" button saves them before resetting the timer to the first stage. The card keeps unsaved edits across re-renders via a dirty flag, and the completion toast's "Add details" action scrolls to and focuses it.

### Session history

- The inline history panel has **Calendar** and **Notes** tabs. Calendar renders the month table (roving tabindex with arrow/Home/End and PageUp/PageDown month navigation), the score legend and month summary, and an inline SVG trend. Notes lists every session newest first with date, time, and score (sessions without notes show a "No note yet" placeholder, the tab badge counts notes only, and the "Show empty notes" checkbox filters to notes-only when unchecked); clicking a row edits that session. Notes paginates with `notesPageSize` (default 5; 5/10/20/30/50 select) and the Load more button (`notesShown`), and only the active tab is fully rendered: the chart returns early while Notes is active, the note list skips rendering while Calendar is active, and month navigation uses `renderHistory({ chart: false })`. Chart dots are sampled to ~400 for long ranges while the line keeps all points.
- The trend has From/To date inputs, a "Last 90 days" reset, and a "Color by largest dilator" checkbox (`historyTrendDilators`) persisted in `dilation-timer-trend-dilators` and synced across tabs. `historyTrendFrom`/`historyTrendTo` drive the chart scale, stats, labels, and filtered points; the range is independent of the calendar month. While `historyTrendAuto` is true, the default range is recomputed against today on every chart render so long-lived sessions don't miss new days; editing From/To switches to a custom range, and "Last 90 days" restores auto. The SVG labels each 0–5 horizontal lane with its score; the line connects daily averages and dots are sampled for very long ranges. With the checkbox off, dots keep the ease-score colors. With it on, `dayDilatorSummary` picks the largest dilator used that day (highest library index across all sessions that day; snapshots are grouped by library id or lowercased orphan name, and the newest snapshot supplies name and color). If any used dilator matches the library it wins over unmatched/deleted snapshots; if only unmatched snapshots exist, the last one in routine order is used. Dots without any recorded dilator fall back to `--text-dim`. A legend under the chart lists the colors shown, and score-dot tooltips always append the dilators used that day.
- List times show the stored 24-hour `HH:MM`; the editor's native time field follows the browser/device locale (for example, en-GB shows 14:30 while en-US shows 02:30 PM). The time field uses a native `<input type="time">` with the browser picker. The date field is also a native `<input type="date">` so its calendar picker works; its display format likewise follows the browser/device locale (the `lang` attribute is ignored), while session `date` stays `YYYY-MM-DD`.
- One `<dialog>` holds the day list and session editor; a second handles backup imports with Merge / Replace / Cancel. Views are toggled with `hidden`; Escape, Cancel, and Back route through an unsaved-changes confirm.
- Clicking any calendar day always opens the day list, even for 0 or 1 sessions. Sessions are ordered early to late by `time`, each card opens the editor, and the day view has an add-session button (the empty state keeps the same modal).
- The editor's date and time inputs default to today/now (or the tapped day). New sessions can be backfilled and existing sessions reassigned; new sessions and moves of past sessions cannot be future-dated, while imported future-dated sessions remain editable. Saving a moved session switches the calendar month to the new date.
- Session edits are upserts by id with a fresh `updatedAt`; import merge keeps the newer timestamp for the same id and drops invalid records. Imported/library data is sanitized and escaped; nothing mutates before the user chooses Merge or Replace.
- Scores are 0–5 (0 = very hard, 5 = very easy) and 0 is valid, so check `score != null` / `isScore()`, never truthiness. Date keys are local `YYYY-MM-DD` and are parsed at local noon to avoid UTC/DST shifts.
- A `storage` event reloads history for other tabs but never re-renders an open editor form.

### Phrases

- `support_messages.json` (coach lines, shown only while running at random 30–45s intervals), `transition_phrases.json` (`{done}`/`{next}` placeholders), and `finish_phrases.json`. The arrays hardcoded in `index.html` are fallbacks used when fetching fails; the JSON files are canonical, and lines that exist in both must be updated in both.
- Keep each file a JSON array of non-empty strings. Phrase pools avoid em dashes (they were deliberately removed across the pools).
- `pickPhrase` avoids showing the same line twice in a row.

### Service worker (sw.js)

- Cache-first with a background refresh. `index.html` is required to install, while `ESSENTIALS` (phrase JSON, manifest, icons) is best-effort so a flaky connection cannot break updates. Navigations fall back to the cached shell.
- `CACHE_NAME` is versioned manually. Bump it when shipping changes to cached shell assets so old caches are purged; if it is not bumped, updates still arrive on a later launch via the background refresh.
- Add any new static file the app fetches at runtime to `ESSENTIALS` if it must work offline.

## Conventions

- Stay single-file vanilla HTML/CSS/JS; do not introduce frameworks, bundlers, or dependencies without being asked.
- The `theme` key is shared with the user's blog and garden; do not rename it, and keep the `storage`-event sync so theme changes propagate across tabs and sites.
- Button/toggle labels use emoji prefixes (e.g. `▶ Start`, `📲 Alerts off`, `🔔 Chime on`).
- Export/import format is `{version: 2, exportedAt, library, routine, muted, notesPageSize, history: {version: 1, sessions}}` (see the data model above). Import sanitizes names, colors (`#hex` only), durations (1–90 min), size id references, dates, scores, notes, and size snapshots before saving; v1 config-only files remain supported and older `timeFormat` fields are ignored.
