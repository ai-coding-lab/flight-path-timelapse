// Flight data generator - creates realistic synthetic flight paths
// between major world airports along great circle routes

const AIRPORTS = [
  { code: 'HND', name: 'Tokyo Haneda',      lat: 35.55,  lon: 139.78, region: 'asia' },
  { code: 'NRT', name: 'Tokyo Narita',       lat: 35.77,  lon: 140.39, region: 'asia' },
  { code: 'JFK', name: 'New York JFK',       lat: 40.64,  lon: -73.78, region: 'namerica' },
  { code: 'ORD', name: 'Chicago O\'Hare',    lat: 41.98,  lon: -87.91, region: 'namerica' },
  { code: 'LAX', name: 'Los Angeles',        lat: 33.94,  lon: -118.41,region: 'namerica' },
  { code: 'SFO', name: 'San Francisco',      lat: 37.62,  lon: -122.38,region: 'namerica' },
  { code: 'YYZ', name: 'Toronto',            lat: 43.68,  lon: -79.63, region: 'namerica' },
  { code: 'MIA', name: 'Miami',              lat: 25.80,  lon: -80.29, region: 'namerica' },
  { code: 'MEX', name: 'Mexico City',        lat: 19.44,  lon: -99.07, region: 'namerica' },
  { code: 'ATL', name: 'Atlanta',            lat: 33.64,  lon: -84.43, region: 'namerica' },
  { code: 'DFW', name: 'Dallas',             lat: 32.90,  lon: -97.04, region: 'namerica' },
  { code: 'DEN', name: 'Denver',             lat: 39.86,  lon: -104.67,region: 'namerica' },
  { code: 'SEA', name: 'Seattle',            lat: 47.45,  lon: -122.31,region: 'namerica' },
  { code: 'LAS', name: 'Las Vegas',          lat: 36.08,  lon: -115.15,region: 'namerica' },
  { code: 'PHX', name: 'Phoenix',            lat: 33.44,  lon: -112.01,region: 'namerica' },
  { code: 'BOS', name: 'Boston',             lat: 42.37,  lon: -71.00, region: 'namerica' },
  { code: 'MSP', name: 'Minneapolis',        lat: 44.88,  lon: -93.22, region: 'namerica' },
  { code: 'DTW', name: 'Detroit',            lat: 42.21,  lon: -83.35, region: 'namerica' },
  { code: 'PHL', name: 'Philadelphia',       lat: 39.87,  lon: -75.24, region: 'namerica' },
  { code: 'IAH', name: 'Houston',            lat: 29.99,  lon: -95.34, region: 'namerica' },
  { code: 'MCO', name: 'Orlando',            lat: 28.43,  lon: -81.31, region: 'namerica' },
  { code: 'YVR', name: 'Vancouver',          lat: 49.19,  lon: -123.18,region: 'namerica' },
  { code: 'YUL', name: 'Montreal',           lat: 45.47,  lon: -73.74, region: 'namerica' },
  { code: 'SJU', name: 'San Juan',           lat: 18.44,  lon: -66.00, region: 'namerica' },
  { code: 'LHR', name: 'London Heathrow',    lat: 51.48,  lon: -0.45,  region: 'europe' },
  { code: 'CDG', name: 'Paris CDG',          lat: 49.01,  lon:  2.55,  region: 'europe' },
  { code: 'FRA', name: 'Frankfurt',          lat: 50.03,  lon:  8.57,  region: 'europe' },
  { code: 'AMS', name: 'Amsterdam',          lat: 52.31,  lon:  4.76,  region: 'europe' },
  { code: 'MAD', name: 'Madrid',             lat: 40.47,  lon: -3.56,  region: 'europe' },
  { code: 'MUC', name: 'Munich',             lat: 48.35,  lon: 11.79,  region: 'europe' },
  { code: 'ZRH', name: 'Zurich',             lat: 47.46,  lon:  8.55,  region: 'europe' },
  { code: 'FCO', name: 'Rome Fiumicino',     lat: 41.80,  lon: 12.24,  region: 'europe' },
  { code: 'IST', name: 'Istanbul',           lat: 41.28,  lon: 28.75,  region: 'europe' },
  { code: 'SVO', name: 'Moscow',             lat: 55.97,  lon: 37.41,  region: 'europe' },
  { code: 'CPH', name: 'Copenhagen',         lat: 55.62,  lon: 12.66,  region: 'europe' },
  { code: 'DXB', name: 'Dubai',              lat: 25.25,  lon: 55.36,  region: 'mideast' },
  { code: 'DOH', name: 'Doha',               lat: 25.27,  lon: 51.61,  region: 'mideast' },
  { code: 'AUH', name: 'Abu Dhabi',          lat: 24.44,  lon: 54.65,  region: 'mideast' },
  { code: 'CAI', name: 'Cairo',              lat: 30.12,  lon: 31.41,  region: 'africa' },
  { code: 'JNB', name: 'Johannesburg',       lat: -26.14, lon: 28.24,  region: 'africa' },
  { code: 'ADD', name: 'Addis Ababa',        lat:  8.98,  lon: 38.80,  region: 'africa' },
  { code: 'DEL', name: 'Delhi',              lat: 28.56,  lon: 77.10,  region: 'asia' },
  { code: 'BOM', name: 'Mumbai',             lat: 19.09,  lon: 72.87,  region: 'asia' },
  { code: 'BKK', name: 'Bangkok',            lat: 13.69,  lon: 100.75, region: 'asia' },
  { code: 'SIN', name: 'Singapore',          lat:  1.35,  lon: 103.99, region: 'asia' },
  { code: 'KUL', name: 'Kuala Lumpur',       lat:  2.74,  lon: 101.70, region: 'asia' },
  { code: 'CGK', name: 'Jakarta',            lat: -6.13,  lon: 106.66, region: 'asia' },
  { code: 'PEK', name: 'Beijing',            lat: 40.08,  lon: 116.58, region: 'asia' },
  { code: 'HKG', name: 'Hong Kong',          lat: 22.31,  lon: 113.92, region: 'asia' },
  { code: 'ICN', name: 'Seoul Incheon',      lat: 37.46,  lon: 126.44, region: 'asia' },
  { code: 'TPE', name: 'Taipei',             lat: 25.08,  lon: 121.23, region: 'asia' },
  { code: 'SYD', name: 'Sydney',             lat: -33.95, lon: 151.18, region: 'oceania' },
  { code: 'MEL', name: 'Melbourne',          lat: -37.67, lon: 144.84, region: 'oceania' },
  { code: 'AKL', name: 'Auckland',           lat: -37.01, lon: 174.79, region: 'oceania' },
  { code: 'GRU', name: 'Sao Paulo',          lat: -23.43, lon: -46.47, region: 'samerica' },
  { code: 'EZE', name: 'Buenos Aires',       lat: -34.82, lon: -58.54, region: 'samerica' },
  { code: 'BOG', name: 'Bogota',             lat:  4.70,  lon: -74.15, region: 'samerica' },
  { code: 'LIM', name: 'Lima',               lat: -12.02, lon: -77.11, region: 'samerica' },
];

// High-frequency routes (will be added multiple times)
const MAJOR_ROUTES = [
  // Transpacific
  ['LAX','NRT'], ['SFO','HND'], ['LAX','ICN'], ['SFO','PEK'], ['LAX','HKG'],
  ['SFO','SIN'], ['LAX','SYD'], ['ORD','NRT'], ['JFK','NRT'], ['LAX','TPE'],
  // Transatlantic
  ['JFK','LHR'], ['JFK','CDG'], ['JFK','FRA'], ['JFK','AMS'], ['ORD','LHR'],
  ['LAX','LHR'], ['JFK','MAD'], ['JFK','FCO'], ['MIA','LHR'], ['YYZ','LHR'],
  // Europe - Asia
  ['LHR','DXB'], ['LHR','SIN'], ['LHR','HKG'], ['LHR','BKK'], ['FRA','DXB'],
  ['CDG','SIN'], ['AMS','HKG'], ['FRA','PEK'], ['LHR','DEL'], ['FRA','BOM'],
  ['IST','DXB'], ['IST','DEL'], ['IST','BKK'],
  // Intra-Asia
  ['HND','ICN'], ['NRT','PEK'], ['HND','HKG'], ['ICN','HKG'], ['HND','SIN'],
  ['PEK','SIN'], ['BKK','SIN'], ['HKG','SIN'], ['DEL','SIN'], ['DEL','DXB'],
  // Intra-Europe
  ['LHR','FRA'], ['LHR','AMS'], ['LHR','CDG'], ['FRA','MAD'], ['AMS','CDG'],
  ['LHR','MAD'], ['LHR','MUC'], ['FRA','IST'], ['AMS','IST'],
  // Middle East hub
  ['DXB','SIN'], ['DXB','BOM'], ['DXB','DEL'], ['DXB','ICN'], ['DOH','LHR'],
  ['DOH','JFK'], ['DOH','SYD'],
  // Africa
  ['LHR','JNB'], ['FRA','JNB'], ['DXB','JNB'], ['DOH','ADD'], ['CDG','CAI'],
  // Oceania
  ['SYD','SIN'], ['SYD','HKG'], ['SYD','NRT'], ['MEL','SIN'],
  // South America
  ['GRU','LHR'], ['GRU','MAD'], ['GRU','JFK'], ['GRU','EZE'], ['BOG','MIA'],
  // Intra-North America (domestic US - high frequency)
  ['JFK','LAX'], ['JFK','SFO'], ['JFK','ORD'], ['JFK','ATL'], ['JFK','MIA'],
  ['JFK','BOS'], ['JFK','DFW'], ['JFK','IAH'], ['JFK','DEN'], ['JFK','SEA'],
  ['LAX','ORD'], ['LAX','ATL'], ['LAX','DFW'], ['LAX','DEN'], ['LAX','SEA'],
  ['LAX','LAS'], ['LAX','PHX'], ['LAX','MIA'], ['LAX','BOS'], ['LAX','IAH'],
  ['ORD','ATL'], ['ORD','DFW'], ['ORD','DEN'], ['ORD','MIA'], ['ORD','SEA'],
  ['ORD','LAX'], ['ORD','BOS'], ['ORD','PHX'], ['ORD','LAS'],
  ['ATL','DFW'], ['ATL','MIA'], ['ATL','DEN'], ['ATL','SEA'], ['ATL','LAX'],
  ['ATL','BOS'], ['ATL','IAH'], ['ATL','MCO'], ['ATL','PHX'],
  ['DFW','DEN'], ['DFW','SEA'], ['DFW','MIA'], ['DFW','PHX'], ['DFW','LAS'],
  ['DEN','SEA'], ['DEN','LAX'], ['DEN','PHX'], ['DEN','LAS'], ['DEN','MSP'],
  ['SFO','SEA'], ['SFO','LAX'], ['SFO','LAS'], ['SFO','PHX'], ['SFO','DEN'],
  ['SFO','ORD'], ['SFO','ATL'], ['SFO','DFW'],
  ['MIA','MCO'], ['MIA','IAH'], ['MIA','MEX'], ['MIA','SJU'],
  ['BOS','ORD'], ['BOS','ATL'], ['BOS','MIA'], ['BOS','DFW'],
  // Canada
  ['YYZ','YVR'], ['YYZ','YUL'], ['YYZ','YVR'], ['YVR','LAX'], ['YVR','SFO'],
  ['YYZ','LAX'], ['YYZ','LHR'], ['YUL','LHR'],
  // Transborder US-Canada/Mexico
  ['LAX','MEX'], ['ORD','MEX'], ['MIA','MEX'], ['DFW','MEX'],
];

function toRad(deg) { return deg * Math.PI / 180; }
function toDeg(rad) { return rad * 180 / Math.PI; }

// Great circle interpolation
function interpolateGreatCircle(lat1, lon1, lat2, lon2, t) {
  const φ1 = toRad(lat1), λ1 = toRad(lon1);
  const φ2 = toRad(lat2), λ2 = toRad(lon2);

  const Δφ = φ2 - φ1;
  const Δλ = λ2 - λ1;
  const a = Math.sin(Δφ/2)**2 + Math.cos(φ1)*Math.cos(φ2)*Math.sin(Δλ/2)**2;
  const d = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  if (d < 0.0001) return { lat: lat1, lon: lon1 };

  const sinD = Math.sin(d);
  const A = Math.sin((1-t)*d) / sinD;
  const B = Math.sin(t*d) / sinD;

  const x = A*Math.cos(φ1)*Math.cos(λ1) + B*Math.cos(φ2)*Math.cos(λ2);
  const y = A*Math.cos(φ1)*Math.sin(λ1) + B*Math.cos(φ2)*Math.sin(λ2);
  const z = A*Math.sin(φ1) + B*Math.sin(φ2);

  return {
    lat: toDeg(Math.atan2(z, Math.sqrt(x*x+y*y))),
    lon: toDeg(Math.atan2(y, x))
  };
}

// Haversine distance in km
function distanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const φ1 = toRad(lat1), φ2 = toRad(lat2);
  const Δφ = toRad(lat2-lat1), Δλ = toRad(lon2-lon1);
  const a = Math.sin(Δφ/2)**2 + Math.cos(φ1)*Math.cos(φ2)*Math.sin(Δλ/2)**2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

// Seeded random
function seededRandom(seed) {
  let s = seed;
  return function() {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

// Generate flight waypoints along great circle
function generateWaypoints(from, to, numPoints = 30) {
  const points = [];
  for (let i = 0; i <= numPoints; i++) {
    const t = i / numPoints;
    points.push(interpolateGreatCircle(from.lat, from.lon, to.lat, to.lon, t));
  }
  return points;
}

// Airlines with colors
const AIRLINES = [
  { name: 'JAL',       color: '#ff3333' },
  { name: 'ANA',       color: '#00aaff' },
  { name: 'United',    color: '#0055aa' },
  { name: 'Delta',     color: '#cc0000' },
  { name: 'American',  color: '#0088cc' },
  { name: 'British',   color: '#003388' },
  { name: 'Lufthansa', color: '#ffcc00' },
  { name: 'Air France',color: '#cc0033' },
  { name: 'Emirates',  color: '#cc0033' },
  { name: 'Qatar',     color: '#8b0000' },
  { name: 'Singapore', color: '#00aa44' },
  { name: 'Cathay',    color: '#006633' },
  { name: 'Korean',    color: '#003399' },
  { name: 'Qantas',    color: '#ee2222' },
  { name: 'Turkish',   color: '#cc0000' },
];

function generateFlights() {
  const rng = seededRandom(20240115);
  const airportMap = {};
  AIRPORTS.forEach(a => { airportMap[a.code] = a; });

  const flights = [];
  let id = 0;

  // For each major route, generate multiple flights throughout the day
  for (const [fromCode, toCode] of MAJOR_ROUTES) {
    const from = airportMap[fromCode];
    const to   = airportMap[toCode];
    if (!from || !to) continue;

    const dist = distanceKm(from.lat, from.lon, to.lat, to.lon);
    // avg speed ~900 km/h
    const durationSec = (dist / 900) * 3600;

    // Number of daily flights per route (1-4)
    const numFlights = 1 + Math.floor(rng() * 3);

    for (let f = 0; f < numFlights; f++) {
      const departSec = rng() * 86400;
      const arriveSec = departSec + durationSec;
      const airline = AIRLINES[Math.floor(rng() * AIRLINES.length)];
      const callsign = airline.name.replace(' ', '').substring(0, 3).toUpperCase() + Math.floor(100 + rng() * 900);

      const waypoints = generateWaypoints(from, to);

      flights.push({
        id: id++,
        callsign,
        airline: airline.name,
        color: airline.color,
        from: fromCode,
        to: toCode,
        fromName: from.name,
        toName: to.name,
        departSec,
        arriveSec,
        dist: Math.round(dist),
        waypoints,
      });
    }

    // Reverse direction too
    const numFlightsRev = 1 + Math.floor(rng() * 2);
    for (let f = 0; f < numFlightsRev; f++) {
      const departSec = rng() * 86400;
      const arriveSec = departSec + durationSec;
      const airline = AIRLINES[Math.floor(rng() * AIRLINES.length)];
      const callsign = airline.name.replace(' ', '').substring(0, 3).toUpperCase() + Math.floor(100 + rng() * 900);

      const waypoints = generateWaypoints(to, from);

      flights.push({
        id: id++,
        callsign,
        airline: airline.name,
        color: airline.color,
        from: toCode,
        to: fromCode,
        fromName: to.name,
        toName: from.name,
        departSec,
        arriveSec,
        dist: Math.round(dist),
        waypoints,
      });
    }
  }

  // Add some random short/medium haul flights
  for (let i = 0; i < 150; i++) {
    const from = AIRPORTS[Math.floor(rng() * AIRPORTS.length)];
    const to   = AIRPORTS[Math.floor(rng() * AIRPORTS.length)];
    if (from.code === to.code) continue;

    const dist = distanceKm(from.lat, from.lon, to.lat, to.lon);
    if (dist < 200) continue; // too short

    const durationSec = (dist / 850) * 3600;
    const departSec = rng() * 86400;
    const airline = AIRLINES[Math.floor(rng() * AIRLINES.length)];
    const callsign = airline.name.replace(' ', '').substring(0, 3).toUpperCase() + Math.floor(100 + rng() * 900);

    flights.push({
      id: id++,
      callsign,
      airline: airline.name,
      color: airline.color,
      from: from.code,
      to: to.code,
      fromName: from.name,
      toName: to.name,
      departSec,
      arriveSec: departSec + durationSec,
      dist: Math.round(dist),
      waypoints: generateWaypoints(from, to),
    });
  }

  return flights;
}

// Get flight position at given simulation second (0-86400)
function getFlightPosition(flight, simSec) {
  if (simSec < flight.departSec || simSec > flight.arriveSec) return null;
  const t = (simSec - flight.departSec) / (flight.arriveSec - flight.departSec);
  const idx = t * (flight.waypoints.length - 1);
  const lo  = Math.floor(idx);
  const hi  = Math.min(lo + 1, flight.waypoints.length - 1);
  const frac = idx - lo;
  const p0 = flight.waypoints[lo];
  const p1 = flight.waypoints[hi];
  return {
    lat: p0.lat + (p1.lat - p0.lat) * frac,
    lon: p0.lon + (p1.lon - p0.lon) * frac,
    progress: t,
  };
}

// Get trail points (past N seconds of path)
function getFlightTrail(flight, simSec, trailDurationSec = 900, numPoints = 10) {
  const startSec = Math.max(flight.departSec, simSec - trailDurationSec);
  if (startSec >= simSec) return [];
  const trail = [];
  for (let i = 0; i <= numPoints; i++) {
    const s = startSec + (simSec - startSec) * (i / numPoints);
    const pos = getFlightPosition(flight, s);
    if (pos) trail.push({ ...pos, alpha: i / numPoints });
  }
  return trail;
}

window.FlightData = {
  airports: AIRPORTS,
  generateFlights,
  getFlightPosition,
  getFlightTrail,
};
