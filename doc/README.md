# Flight Path Timelapse - Technical Documentation

## Directory Structure

```
flight-path-timelapse/
├── PROMPT.md                    # Requirements spec
├── README.md                    # Project overview
├── CONVERSATION.md              # Design decisions
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
├── .gitignore
├── doc/
│   └── README.md                # This file
└── src/
    ├── index.html               # Main application
    ├── summary.html             # Video intro page
    ├── narration-script.json    # Narration script
    └── js/
        ├── data.js              # Flight data generator
        └── app.js               # Main application logic
```

## Libraries Used

| Library | Version | Purpose |
|---------|---------|---------|
| Leaflet.js | 1.9.4 | Interactive world map |
| CartoDB Dark Matter | CDN | Dark tile layer |
| Canvas API | Native | Trail & aircraft rendering |

## Container Data Flow

```mermaid
graph LR
    Browser -->|HTTP :8888| nginx
    nginx -->|serve static| HTML/CSS/JS
    JS -->|CDN| Leaflet_Tiles
    JS -->|generateFlights| FlightData
    FlightData -->|positions| Canvas
    Canvas -->|requestAnimationFrame| Display
```

## Module Data Flow

```mermaid
graph TD
    data.js -->|generateFlights| flights_array
    flights_array -->|getFlightPosition| current_positions
    flights_array -->|getFlightTrail| trail_segments
    current_positions -->|drawAircraft| canvas
    trail_segments -->|drawFade/Accumulate/Heatmap| canvas
    app.js -->|animate loop| data.js
    app.js -->|UI events| controls
    controls -->|simSec/speed/mode| app.js
```
