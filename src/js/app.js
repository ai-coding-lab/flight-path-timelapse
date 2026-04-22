// Flight Path Timelapse - Main Application

const SIM_DAY = 86400; // seconds in a day
const DEFAULT_SPEED = 60; // 1 real second = 60 sim seconds (1min/s)
const SPEEDS = [30, 60, 120, 300, 600]; // sim-sec per real-sec
const SPEED_LABELS = ['0.5x', '1x', '2x', '5x', '10x'];
const TRAIL_MODES = ['fade', 'accumulate', 'heatmap'];

let map, canvasLayer, ctx;
let flights = [];
let simSec = 0;
let playing = true;
let speedIdx = 1; // default 1x
let lastRealTime = null;
let trailMode = 'fade';
let accumulatedTrails = null; // for accumulate mode
let heatmapData = null;       // for heatmap mode
let totalDistanceKm = 0;
let animationFrame = null;
let hoveredFlight = null;
let activeRegion = 'world';

// Tooltip element
const tooltip = document.getElementById('tooltip');

// Region zoom settings [lat, lon, zoom]
const REGIONS = {
  world:   { center: [20, 10],    zoom: 2 },
  japan:   { center: [36, 138],   zoom: 5 },
  europe:  { center: [50, 10],    zoom: 4 },
  namerica:{ center: [42, -95],   zoom: 3 },
};

function initMap() {
  map = L.map('map', {
    center: REGIONS.world.center,
    zoom: REGIONS.world.zoom,
    zoomControl: false,
    attributionControl: false,
  });

  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    subdomains: 'abcd',
    maxZoom: 19,
  }).addTo(map);

  // Add zoom control at bottom-left
  L.control.zoom({ position: 'bottomleft' }).addTo(map);

  // Canvas overlay
  canvasLayer = L.canvas({ padding: 0.5 }).addTo(map);

  // We'll draw on a separate full-screen canvas on top of the map
  setupCanvas();

  map.on('moveend zoomend', () => {
    if (trailMode === 'accumulate') accumulatedTrails = null;
    if (trailMode === 'heatmap') heatmapData = null;
    drawCanvas();
  });

  // Mouse move for hover
  document.getElementById('canvas-overlay').addEventListener('mousemove', onMouseMove);
  document.getElementById('canvas-overlay').addEventListener('mouseleave', () => {
    hoveredFlight = null;
    tooltip.style.display = 'none';
  });
}

function setupCanvas() {
  const overlay = document.getElementById('canvas-overlay');
  ctx = overlay.getContext('2d');

  // Resize canvas when window resizes
  const ro = new ResizeObserver(() => {
    ensureCanvasSize();
    if (trailMode === 'accumulate') accumulatedTrails = null;
    if (trailMode === 'heatmap') heatmapData = null;
  });
  ro.observe(document.getElementById('app'));
}

// Called at start of every drawCanvas to guarantee correct dimensions
function ensureCanvasSize() {
  const overlay = document.getElementById('canvas-overlay');
  const app = document.getElementById('app');
  const rect = app.getBoundingClientRect();
  const w = Math.round(rect.width);
  const h = Math.round(rect.height);
  if (w > 0 && h > 0 && (overlay.width !== w || overlay.height !== h)) {
    overlay.width  = w;
    overlay.height = h;
    ctx = overlay.getContext('2d');
    accumulatedTrails = null;
    heatmapData = null;
  }
}

function latLonToCanvas(lat, lon) {
  const point = map.latLngToContainerPoint([lat, lon]);
  return { x: point.x, y: point.y };
}

function drawCanvas() {
  ensureCanvasSize();
  if (!ctx) return;
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  if (W === 0 || H === 0) return;

  if (trailMode === 'accumulate') {
    drawAccumulate(W, H);
  } else if (trailMode === 'heatmap') {
    drawHeatmap(W, H);
  } else {
    drawFade(W, H);
  }

  drawAircraft(W, H);
}

function drawFade(W, H) {
  ctx.clearRect(0, 0, W, H);

  const TRAIL_SECS = 900; // 15 min trail (shorter = faster)
  const TRAIL_PTS  = 10;  // fewer points per trail
  const margin = 60;
  const activeFlights = flights.filter(f => simSec >= f.departSec && simSec <= f.arriveSec);

  // Group trails by color to batch strokes and minimize state changes
  const byColor = {};
  for (const f of activeFlights) {
    if (!byColor[f.color]) byColor[f.color] = [];
    byColor[f.color].push(f);
  }

  ctx.lineWidth = 1.2;
  ctx.shadowBlur = 0; // no shadow - massive perf win

  for (const [color, group] of Object.entries(byColor)) {
    // Draw dim tail segments (alpha 0→0.5) as one batch
    ctx.strokeStyle = hexToRgba(color, 0.35);
    ctx.beginPath();
    for (const f of group) {
      const trail = FlightData.getFlightTrail(f, simSec, TRAIL_SECS, TRAIL_PTS);
      if (trail.length < 2) continue;
      const half = Math.floor(trail.length / 2);
      for (let i = 1; i < half; i++) {
        const p0 = latLonToCanvas(trail[i-1].lat, trail[i-1].lon);
        const p1 = latLonToCanvas(trail[i].lat,   trail[i].lon);
        if (!isSegmentVisible(p0, p1, trail[i-1].lon, trail[i].lon, W, H, margin)) continue;
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
      }
    }
    ctx.stroke();

    // Draw bright tip segments (alpha 0.5→1) as another batch
    ctx.strokeStyle = hexToRgba(color, 0.85);
    ctx.beginPath();
    for (const f of group) {
      const trail = FlightData.getFlightTrail(f, simSec, TRAIL_SECS, TRAIL_PTS);
      if (trail.length < 2) continue;
      const half = Math.floor(trail.length / 2);
      for (let i = half; i < trail.length; i++) {
        const p0 = latLonToCanvas(trail[i-1].lat, trail[i-1].lon);
        const p1 = latLonToCanvas(trail[i].lat,   trail[i].lon);
        if (!isSegmentVisible(p0, p1, trail[i-1].lon, trail[i].lon, W, H, margin)) continue;
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
      }
    }
    ctx.stroke();
  }
}

// Returns false when segment crosses antimeridian or is off-screen
function isSegmentVisible(p0, p1, lon0, lon1, W, H, margin) {
  // Antimeridian crossing: geodetic longitude difference > 180°
  if (Math.abs(lon1 - lon0) > 180) return false;
  if (p0.x < -margin && p1.x < -margin) return false;
  if (p0.x > W+margin && p1.x > W+margin) return false;
  if (p0.y < -margin && p1.y < -margin) return false;
  if (p0.y > H+margin && p1.y > H+margin) return false;
  return true;
}

function drawAccumulate(W, H) {
  // Init offscreen accumulation canvas
  if (!accumulatedTrails) {
    accumulatedTrails = document.createElement('canvas');
    accumulatedTrails.width = W;
    accumulatedTrails.height = H;
  }
  const accCtx = accumulatedTrails.getContext('2d');

  // Draw current positions onto accumulation canvas
  const activeFlights = flights.filter(f => simSec >= f.departSec && simSec <= f.arriveSec);
  for (const f of activeFlights) {
    const pos = FlightData.getFlightPosition(f, simSec);
    if (!pos) continue;
    const p = latLonToCanvas(pos.lat, pos.lon);
    accCtx.beginPath();
    accCtx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
    accCtx.fillStyle = hexToRgba(f.color, 0.4);
    accCtx.fill();
  }

  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(accumulatedTrails, 0, 0);
}

function drawHeatmap(W, H) {
  if (!heatmapData) {
    heatmapData = ctx.createImageData(W, H);
    heatmapData._counts = new Float32Array(W * H);
  }

  const activeFlights = flights.filter(f => simSec >= f.departSec && simSec <= f.arriveSec);
  for (const f of activeFlights) {
    const pos = FlightData.getFlightPosition(f, simSec);
    if (!pos) continue;
    const p = latLonToCanvas(pos.lat, pos.lon);
    const px = Math.round(p.x);
    const py = Math.round(p.y);
    if (px < 0 || px >= W || py < 0 || py >= H) continue;

    // Spread 5x5
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const nx = px + dx, ny = py + dy;
        if (nx >= 0 && nx < W && ny >= 0 && ny < H) {
          heatmapData._counts[ny * W + nx] += Math.max(0, 1 - (dx*dx + dy*dy) / 10);
        }
      }
    }
  }

  const max = Math.max(...heatmapData._counts) || 1;
  const data = heatmapData.data;
  for (let i = 0; i < heatmapData._counts.length; i++) {
    const v = heatmapData._counts[i] / max;
    const [r, g, b] = heatColor(v);
    data[i*4]   = r;
    data[i*4+1] = g;
    data[i*4+2] = b;
    data[i*4+3] = v > 0.01 ? Math.round(v * 200) : 0;
  }

  ctx.clearRect(0, 0, W, H);
  ctx.putImageData(heatmapData, 0, 0);
}

function heatColor(v) {
  // black -> blue -> cyan -> green -> yellow -> red
  const stops = [[0,0,128],[0,128,255],[0,255,200],[128,255,0],[255,200,0],[255,0,0]];
  const idx = v * (stops.length - 1);
  const lo = Math.floor(idx), hi = Math.min(lo+1, stops.length-1);
  const f = idx - lo;
  return stops[lo].map((c, i) => Math.round(c + (stops[hi][i] - c) * f));
}

function drawAircraft(W, H) {
  const activeFlights = flights.filter(f => simSec >= f.departSec && simSec <= f.arriveSec);

  for (const f of activeFlights) {
    const pos = FlightData.getFlightPosition(f, simSec);
    if (!pos) continue;
    const p = latLonToCanvas(pos.lat, pos.lon);
    if (p.x < -10 || p.x > W+10 || p.y < -10 || p.y > H+10) continue;

    // Compute heading purely from geodetic bearing (never from canvas coords)
    const pos2 = FlightData.getFlightPosition(f, Math.min(simSec + 600, f.arriveSec));
    let angle = 0;
    if (pos2) {
      // Normalize dLon to [-π, π] to handle antimeridian crossing
      let dLonDeg = pos2.lon - pos.lon;
      if (dLonDeg > 180) dLonDeg -= 360;
      if (dLonDeg < -180) dLonDeg += 360;
      const dLon = dLonDeg * Math.PI / 180;
      const lat1 = pos.lat  * Math.PI / 180;
      const lat2 = pos2.lat * Math.PI / 180;
      const sinY = Math.sin(dLon) * Math.cos(lat2);
      const cosX = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
      // bearing: 0=north, clockwise. Leaflet uses north-up with y flipped → subtract π/2
      angle = Math.atan2(sinY, cosX) - Math.PI / 2;
    }

    const isHovered = hoveredFlight && hoveredFlight.id === f.id;
    const size = isHovered ? 7 : 4;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(angle + Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.5, size * 0.3);
    ctx.lineTo(0, size * 0.1);
    ctx.lineTo(-size * 0.5, size * 0.3);
    ctx.closePath();
    ctx.fillStyle = isHovered ? '#ffffff' : f.color;
    ctx.shadowBlur = 0; // no shadow for perf
    ctx.fill();
    ctx.restore();
  }
}

function onMouseMove(e) {
  const rect = e.target.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;

  let closest = null;
  let minDist = 20; // px threshold

  const activeFlights = flights.filter(f => simSec >= f.departSec && simSec <= f.arriveSec);
  for (const f of activeFlights) {
    const pos = FlightData.getFlightPosition(f, simSec);
    if (!pos) continue;
    const p = latLonToCanvas(pos.lat, pos.lon);
    const dist = Math.hypot(mx - p.x, my - p.y);
    if (dist < minDist) {
      minDist = dist;
      closest = f;
    }
  }

  hoveredFlight = closest;
  if (closest) {
    const alt = 9000 + Math.floor(closest.id * 137 % 3000);
    const vel = 800 + Math.floor(closest.id * 71 % 200);
    tooltip.innerHTML = `
      <div class="tt-callsign">${closest.callsign}</div>
      <div class="tt-route">${closest.fromName} → ${closest.toName}</div>
      <div class="tt-detail">${closest.airline} · ${alt.toLocaleString()}m · ${vel}km/h</div>
    `;
    tooltip.style.left = (e.clientX + 12) + 'px';
    tooltip.style.top  = (e.clientY - 10) + 'px';
    tooltip.style.display = 'block';
  } else {
    tooltip.style.display = 'none';
  }
}

function updateStats() {
  const activeFlights = flights.filter(f => simSec >= f.departSec && simSec <= f.arriveSec);
  const totalFlights  = flights.filter(f => simSec >= f.departSec).length;

  // Estimate distance: sum of (progress * dist) for completed + in-progress
  let distKm = 0;
  for (const f of flights) {
    if (simSec <= f.departSec) continue;
    const t = Math.min(1, (simSec - f.departSec) / (f.arriveSec - f.departSec));
    distKm += t * f.dist;
  }

  document.getElementById('stat-active').textContent   = activeFlights.length.toLocaleString();
  document.getElementById('stat-total').textContent    = totalFlights.toLocaleString();
  document.getElementById('stat-distance').textContent = Math.round(distKm / 1000) + 'k km';
}

function updateClock() {
  const h = Math.floor(simSec / 3600) % 24;
  const m = Math.floor(simSec / 60) % 60;
  const s = Math.floor(simSec) % 60;
  const hh = String(h).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  document.getElementById('clock').textContent = `${hh}:${mm}:${ss} UTC`;

  const progress = simSec / SIM_DAY;
  document.getElementById('time-slider').value = Math.floor(progress * 1440);
  document.getElementById('timeline-thumb').style.left = (progress * 100) + '%';
}

let lastFrameTime = 0;
const TARGET_FPS = 30;

function animate(timestamp) {
  if (playing) {
    if (lastRealTime !== null) {
      const realDelta = (timestamp - lastRealTime) / 1000; // real seconds
      const simDelta  = realDelta * SPEEDS[speedIdx];
      simSec = (simSec + simDelta) % SIM_DAY;
    }
    lastRealTime = timestamp;
  } else {
    lastRealTime = null;
  }

  // Throttle to TARGET_FPS
  if (timestamp - lastFrameTime >= 1000 / TARGET_FPS) {
    drawCanvas();
    updateClock();
    updateStats();
    lastFrameTime = timestamp;
  }

  animationFrame = requestAnimationFrame(animate);
}

// ---- UI bindings ----

document.getElementById('btn-play').addEventListener('click', () => {
  playing = !playing;
  document.getElementById('btn-play').textContent = playing ? '⏸' : '▶';
});

document.getElementById('btn-speed').addEventListener('click', () => {
  speedIdx = (speedIdx + 1) % SPEEDS.length;
  document.getElementById('btn-speed').textContent = SPEED_LABELS[speedIdx];
});

document.getElementById('time-slider').addEventListener('input', (e) => {
  const minutes = parseInt(e.target.value);
  simSec = minutes * 60;
  if (trailMode === 'accumulate') accumulatedTrails = null;
  if (trailMode === 'heatmap') heatmapData = null;
});

// Region buttons
document.querySelectorAll('[data-region]').forEach(btn => {
  btn.addEventListener('click', () => {
    const region = btn.dataset.region;
    activeRegion = region;
    document.querySelectorAll('[data-region]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const r = REGIONS[region];
    map.flyTo(r.center, r.zoom, { duration: 1.2 });
  });
});

// Trail mode buttons
document.querySelectorAll('[data-trail]').forEach(btn => {
  btn.addEventListener('click', () => {
    trailMode = btn.dataset.trail;
    accumulatedTrails = null;
    heatmapData = null;
    document.querySelectorAll('[data-trail]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

// ---- Helpers ----

function hexToRgba(hex, alpha) {
  hex = hex.replace('#', '');
  if (hex.length === 3) hex = hex.split('').map(c => c+c).join('');
  const r = parseInt(hex.substring(0,2), 16);
  const g = parseInt(hex.substring(2,4), 16);
  const b = parseInt(hex.substring(4,6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

// ---- Init ----

function init() {
  flights = FlightData.generateFlights();
  // Start at 08:00 UTC for busy skies
  simSec = 8 * 3600;
  initMap();
  requestAnimationFrame(animate);
}

window.addEventListener('load', init);
