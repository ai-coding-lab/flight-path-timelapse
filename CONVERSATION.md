# Design Decisions

## Data Source: Synthetic Generation

**Decision**: Generate flight data programmatically in JavaScript rather than using Kaggle/OpenSky datasets.

**Why**: External datasets require download, preprocessing, and bundling. Synthetic generation with seeded random produces deterministic, reproducible results and avoids large file sizes. Major routes are modeled on real-world traffic patterns (transpacific, transatlantic, Middle East hubs).

**Trade-off**: Not real historical data, but visually indistinguishable for the YouTube short format.

## Rendering: Canvas overlay on Leaflet

**Decision**: Draw trails and aircraft on a separate full-screen `<canvas>` positioned on top of the Leaflet map, rather than using Leaflet's built-in Canvas layer.

**Why**: Full control over composite operations, shadow blur (glow), and per-frame clearing. Leaflet's canvas layer resets on each tile event, causing flicker with accumulate/heatmap modes.

## Trail Modes

Three distinct modes serve different visual stories:
- **Fade**: Shows current traffic at a glance (best for speed demonstration)
- **Accumulate**: Shows all routes flown so far (shows route density over time)
- **Heatmap**: Shows congestion hotspots (most dramatic visual)

## Performance

- `requestAnimationFrame` throttled to 30 FPS
- Off-screen canvas reused for accumulate mode
- Flights filtered by active window before rendering
- Canvas off-screen for accumulate avoids full redraws
