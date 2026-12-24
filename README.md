# Dilation timer

Small static timer for multi-size dilation sessions.

Live page: https://suzumi-nagata.github.io/dilation-timer/

## Features

- Multi-size routine with independent durations per step
- Custom dilator library (names, colors, and progression order)
- Drag-and-drop and arrow-button reordering for both routine and library
- Press `Space` or use Start/Pause; tap the clock to edit the remaining time (`N` for next size, `R` to reset size)
- Session history calendar with multiple sessions per day, optional 0–5 ease scores, session times, notes, and the dilators used
- Clicking any day opens the same session list, ordered early to late, with an add-session button
- Separate **Calendar** and **Notes** tabs: browse progress or scan every session (with or without a note) with its date, time, score, and dilators. Notes loads 5 at a time (configurable to 10, 20, 30, or 50 per page) with a **Load more** button, so a large history stays fast; a "Show empty notes" checkbox includes or hides sessions without notes.
- Finished timer sessions are logged automatically; tap a day to add details, or use **+ Log session** with the editor's date and time fields to backfill any past date
- Times are shown as 24-hour; the editor uses your device's native time picker, whose display follows the locale
- Calendar tinting by daily average ease plus a trend chart with 0–5 score labels and an adjustable From/To date range (last 90 days by default); a "Color by largest dilator" checkbox colors each day's dot by the largest dilator used that day, with a color legend and the day's dilators in the tooltip
- Backup export includes the library, routine, and session history; import can merge or replace history
- Optional audio chime and Screen Wake Lock while running
- Optional motivational and breathing reminders at random intervals (editable in `support_messages.json`)
- Transition phrases between sizes (`transition_phrases.json`) and completion phrases (`finish_phrases.json`)
- Optional browser notifications when a size or session completes
- Phrase files are cached by the service worker for offline use
- Dark and light themes (shared with the main blog and garden)
- Settings saved locally in browser `localStorage` (no backend, no tracking)

## Backups

The history panel's **Export backup** button downloads
`dilation-timer-backup-YYYY-MM-DD.json`, containing the dilator library, routine, mute
preference, notes page size, and every session. **Import backup**
also accepts old config-only files. When a backup contains sessions, you can merge it into the current history
(for the same session, the most recently edited version wins) or replace the current history.
The library, routine, and preferences in the backup can be imported, or left untouched when
syncing history between devices with different setups.
