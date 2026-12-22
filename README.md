# TimeTimeTime

A retro neon-purple multi-timezone clock app built with HTML, CSS, JavaScript, and Materialize CSS. It displays live clocks across multiple locations, shifts each clock's neon glow by time of day, and lets you search, add, edit, and delete locations with `localStorage` persistence.

## Features

- **Live Multi-Timezone Clocks:** Uses `Intl.DateTimeFormat` and IANA time zones (starting with Boulder, Sydney, and Hyderabad by default).
- **Time-of-Day Neon Glow:** Dynamically shifts each clock's `.glow` shadow colors based on its local hour (morning, afternoon, evening, and night).
- **Location CRUD & Time Zone Lookup:** Add new locations, filter IANA time zones (via `Intl.supportedValuesOf("timeZone")` with a fallback list), edit existing entries, and delete locations you no longer need.
- **Local Persistence:** Saves your custom location list in `localStorage` so changes stay across page reloads.
- **Datepicker Included:** Integrates Materialize's datepicker input alongside the clock display.

## Built With

- HTML5
- CSS3 (custom animations & CSS variables)
- JavaScript (`Intl.DateTimeFormat`, `Intl.supportedValuesOf`, `localStorage`)
- [Materialize CSS](https://materializecss.com/) (v1.0.0)

## Project Structure

- `index.html` — Page layout, Materialize CSS/JS imports, clock container, CRUD form, and datepicker input.
- `script.js` — Time zone lookup, cached `Intl.DateTimeFormat` formatters, CRUD actions, `localStorage` sync, hour-based glow classes, and 1-second clock ticks.
- `main.css` — Electric purple background, pulsing `.glow` animation, time-of-day color variables, responsive rules, and CRUD panel/datepicker styles.

## Getting Started

Open `index.html` in your browser (or use a local server like VS Code's Live Server) to run the app.
