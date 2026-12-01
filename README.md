# Dilation timer

Small static timer for multi-size dilation sessions.

Live page: https://suzumi-nagata.github.io/dilation-timer/

## Features

- Multi-size routine with independent durations per step
- Custom dilator library (names, colors, and progression order)
- Drag-and-drop and arrow-button reordering for both routine and library
- Press `Space` or use Start/Pause; tap the clock to edit the remaining time (`N` for next size, `R` to reset size)
- Optional audio chime and Screen Wake Lock while running
- Optional motivational and breathing reminders at random intervals (editable in `support_messages.json`)
- Transition phrases between sizes (`transition_phrases.json`) and completion phrases (`finish_phrases.json`)
- Optional browser notifications when a size or session completes
- Phrase files are cached by the service worker for offline use
- Dark and light themes (shared with the main blog and garden)
- Settings saved locally in browser `localStorage` (no backend, no tracking)
