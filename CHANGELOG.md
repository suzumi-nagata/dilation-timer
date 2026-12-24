# Changelog

Notable changes to Dilation Timer, newest first. Dates are YYYY-MM-DD.

## 2026-12-24

### Added
- The Notes tab now lists every session, including ones without a note, so scores and dilators can be scanned across the whole history. Empty sessions show a "No note yet" card; clicking it opens the session editor to add a note. A "Show empty notes" checkbox (remembered locally) hides sessions without notes when unchecked.

## 2026-12-20

### Added
- A "Color by largest dilator" checkbox on the ease trend chart colors each scored day's dot by the largest dilator used that day (ordered by the dilator library), so harder days can be matched to the dilators used. A legend under the chart lists the colors, tooltips list the day's dilators, and the toggle is remembered locally.

## 2026-12-15

### Added
- A "Save & reset session" button on the post-session details card saves the score, dilators, and notes, then resets the timer to the first size.

### Fixed
- Saving post-session details updates the ease trend chart even when the app was left open past the end of the original 90-day range; the default range now follows today until a custom From/To range is chosen.

## 2026-12-02

### Added
- Post-session details card: after the final size, a persistent card below the timer shows the auto-logged session's score (0–5), dilator chips with the used dilators preselected, and notes. Saving updates the history entry, and the completion toast's "Add details" action jumps to the card.

### Fixed
- Long notes and dilator names stay contained inside day-list session cards instead of widening the list.

## 2026-12-01

### Added
- Session history with a calendar, multiple sessions per day, optional 0–5 ease scores, notes, and a snapshot of the dilators used. Completed timer sessions are logged automatically.
- Session times in local HH:MM, ordered early to late within a day, with a recent-notes feed. Older sessions derive their time from `createdAt`.
- Calendar and Notes tabs, including paginated notes with a page size of 5, 10, 20, 30, or 50.
- Ease trend chart with 0–5 lane labels and an adjustable From/To range (last 90 days by default), plus calendar tinting by daily average.
- Backup export and import with merge or replace; legacy config-only backups still import. Sessions can be backfilled to past dates and have editable dates and times.
- Native time picker for session times; stored and listed times remain 24-hour HH:MM.

### Changed
- Removed the short-lived 12/24-hour display toggle in favor of the native picker and canonical 24-hour storage.
- History rendering is faster with large histories: only the active tab renders, month navigation skips the chart, and chart dots are sampled while the line keeps all points.
- The trend chart labels each score lane and drops the rolling-average line.

## 2026-11-30

### Added
- Initial static dilation timer: multi-size routine with per-size durations, a custom dilator library, drag-and-drop and arrow reordering, keyboard shortcuts (`Space`, `N`, `R`), optional chime, Screen Wake Lock, dark/light themes, and local settings.
- Timer state persists across reloads, including a running countdown.
- JSON config export and import for the library, routine, and preferences.
- Installable offline PWA with a service worker, manifest, icons, and GitHub Pages deployment.
- Optional motivational messages, transition and finish phrases, and completion notifications. Phrase files fall back to built-in lines when fetching fails.
- Tap the clock to edit the remaining time (00:01–90:00), with consistent timer status text and a phrase when restoring a running session.

### Changed
- The completion chime is ambient, so it mixes with background music instead of interrupting it.
- Motivational messages arrive at random 30–45 second intervals; phrase pools were cleaned of em dashes.
- Startup is resilient to blocked `localStorage` and flaky networks, and the service worker is cache-first with a mandatory app shell.
- The theme key is shared with the blog and garden, so theme changes follow across tabs and sites.

### Fixed
- Resume prompts and completion notifications.
- Native number-input spin buttons appeared in the minute stepper.
