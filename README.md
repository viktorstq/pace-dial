# pace-dial

A modern, zero-dependency running pace and distance calculator for timed endurance events (6h, 12h, 24h, or custom durations).

Check out the [demo](https://viktorstq.github.io/pace-dial/)

## Features

- **Interactive Pace Dial (`<distance-slider>`)**: Accessible native range slider with Shadow DOM encapsulation, Constructable Stylesheets, 1-second keyboard steps, `-5s` / `+5s` fine-tuning controls, and `aria-valuetext` announcements.
- **Bidirectional Planning**: Dial in a target pace to see projected distance and speed, or enter a target distance to calculate the required pace.
- **Timed Race Presets & Custom Duration**: Quick presets for `1h`, `3h`, `6h`, `12h`, and `24h`, plus custom hours/minutes.
- **Metric & Imperial Units**: Instant conversion between `km` and `mi`.
- **Milestone Splits**: Live ETAs for 5K, 10K, Half Marathon, Marathon, 50K, 50 mi, 100K, and 100 mi checkpoints.
- **Light, Dark & High-Contrast Support**: Automatic adaptation via `color-scheme: light dark`, `light-dark()`, and `forced-colors`.
- **Shareable URL State**: Current duration, pace, and unit sync to query parameters.

## Scripts

```sh
npm run dev       # Start Vite development server
npm run build     # Build production bundle into dist/
npm run preview   # Preview production build locally
npm test          # Run unit and component tests with Vitest
npm run typecheck # Run TypeScript type checking
npm run lint      # Check formatting and lint rules with Biome
npm run check     # Run typecheck, lint, and tests
```
