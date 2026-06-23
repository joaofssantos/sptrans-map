const fs = require('fs');
const path = require('path');

const GTFS_DIR = process.env.GTFS_DIR || '/Users/joaofsantos/Downloads/herebr_gtfs';

function parseLine(line) {
  const result = [];
  let cur = '';
  let inQ = false;
  for (const c of line) {
    if (c === '"') { inQ = !inQ; continue; }
    if (c === ',' && !inQ) { result.push(cur); cur = ''; continue; }
    cur += c;
  }
  result.push(cur);
  return result;
}

function readCSV(filename) {
  const raw = fs.readFileSync(path.join(GTFS_DIR, filename), 'utf8');
  const lines = raw.split('\n');
  const headers = parseLine(lines[0].trim());
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const l = lines[i].trim();
    if (!l) continue;
    const vals = parseLine(l);
    const obj = {};
    for (let j = 0; j < headers.length; j++) obj[headers[j]] = vals[j] ?? '';
    rows.push(obj);
  }
  return rows;
}

function toSecs(t) {
  const [h, m, s] = t.split(':').map(Number);
  return h * 3600 + m * 60 + (s || 0);
}

function load() {
  console.log('Carregando GTFS...');
  const t = Date.now();

  // Routes
  const routes = new Map();
  for (const r of readCSV('routes.txt')) {
    routes.set(r.route_id, {
      id: r.route_id,
      short: r.route_short_name,
      long: r.route_long_name,
      color: r.route_color || '509E2F',
    });
  }

  // Stops
  const stops = new Map();
  for (const s of readCSV('stops.txt')) {
    stops.set(s.stop_id, {
      id: s.stop_id,
      name: s.stop_name,
      lat: parseFloat(s.stop_lat),
      lng: parseFloat(s.stop_lon),
    });
  }

  // Trips (route_id → trips, trip_id → shape_id)
  const tripsByRoute = new Map();
  const shapeByTrip = new Map();
  for (const t of readCSV('trips.txt')) {
    if (!tripsByRoute.has(t.route_id)) tripsByRoute.set(t.route_id, []);
    tripsByRoute.get(t.route_id).push(t.trip_id);
    shapeByTrip.set(t.trip_id, t.shape_id);
  }

  // Stop times → Map<trip_id, Array<{stopId, offsetSecs}>> (sorted, offsets from first stop)
  const stopsByTrip = new Map();
  for (const st of readCSV('stop_times.txt')) {
    if (!stopsByTrip.has(st.trip_id)) stopsByTrip.set(st.trip_id, []);
    stopsByTrip.get(st.trip_id).push({
      seq: parseInt(st.stop_sequence),
      stopId: st.stop_id,
      secs: toSecs(st.arrival_time),
    });
  }
  for (const [tid, arr] of stopsByTrip) {
    arr.sort((a, b) => a.seq - b.seq);
    const base = arr[0].secs;
    for (const e of arr) e.offset = e.secs - base;
  }

  // Stops by route
  const stopsByRoute = new Map();
  for (const [routeId, tripIds] of tripsByRoute) {
    const seen = new Set();
    const stopList = [];
    for (const tid of tripIds) {
      for (const st of stopsByTrip.get(tid) || []) {
        if (!seen.has(st.stopId)) {
          seen.add(st.stopId);
          const s = stops.get(st.stopId);
          if (s) stopList.push(s);
        }
      }
    }
    stopsByRoute.set(routeId, stopList);
  }

  // Frequencies → Map<trip_id, Array<{startSecs, endSecs, headway}>>
  const freqsByTrip = new Map();
  for (const f of readCSV('frequencies.txt')) {
    if (!freqsByTrip.has(f.trip_id)) freqsByTrip.set(f.trip_id, []);
    freqsByTrip.get(f.trip_id).push({
      startSecs: toSecs(f.start_time),
      endSecs: toSecs(f.end_time),
      headway: parseInt(f.headway_secs),
    });
  }

  // Shapes → Map<shape_id, Array<[lat, lng]>>
  const shapesRaw = new Map();
  for (const s of readCSV('shapes.txt')) {
    if (!shapesRaw.has(s.shape_id)) shapesRaw.set(s.shape_id, []);
    shapesRaw.get(s.shape_id).push({
      seq: parseInt(s.shape_pt_sequence),
      lat: parseFloat(s.shape_pt_lat),
      lng: parseFloat(s.shape_pt_lon),
    });
  }
  const shapes = new Map();
  for (const [id, pts] of shapesRaw) {
    shapes.set(id, pts.sort((a, b) => a.seq - b.seq).map(p => [p.lat, p.lng]));
  }

  // routeByTrip: trip_id → route_id (lookup reverso, O(1))
  const routeByTrip = new Map();
  for (const [routeId, tripIds] of tripsByRoute) {
    for (const tid of tripIds) routeByTrip.set(tid, routeId);
  }

  // stopToTrips: stop_id → Array<{tripId, routeId, offsetSecs}>
  const stopToTrips = new Map();
  for (const [tripId, stopTimes] of stopsByTrip) {
    const routeId = routeByTrip.get(tripId);
    if (!routeId) continue;
    for (const st of stopTimes) {
      if (!stopToTrips.has(st.stopId)) stopToTrips.set(st.stopId, []);
      stopToTrips.get(st.stopId).push({ tripId, routeId, offsetSecs: st.offset });
    }
  }

  console.log(`GTFS carregado em ${Date.now() - t}ms — ${routes.size} linhas, ${stops.size} paradas`);

  return { routes, stops, tripsByRoute, shapeByTrip, stopsByTrip, stopsByRoute, freqsByTrip, shapes, stopToTrips };
}

function nowSecs() {
  const d = new Date();
  return d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
}

function computeVehicles(routeId, { tripsByRoute, stopsByTrip, freqsByTrip, stops }) {
  const tripIds = tripsByRoute.get(routeId) || [];
  const now = nowSecs();
  const vehicles = [];

  for (const tripId of tripIds) {
    const stopTimes = stopsByTrip.get(tripId);
    if (!stopTimes?.length) continue;
    const totalDuration = stopTimes[stopTimes.length - 1].offset;

    for (const freq of freqsByTrip.get(tripId) || []) {
      for (let dispatch = freq.startSecs; dispatch <= now && dispatch <= freq.endSecs; dispatch += freq.headway) {
        const elapsed = now - dispatch;
        if (elapsed > totalDuration) continue;

        // Interpolate position between stops
        for (let i = 0; i < stopTimes.length - 1; i++) {
          const cur = stopTimes[i];
          const next = stopTimes[i + 1];
          if (elapsed >= cur.offset && elapsed <= next.offset) {
            const t = (next.offset - cur.offset) > 0
              ? (elapsed - cur.offset) / (next.offset - cur.offset)
              : 0;
            const s1 = stops.get(cur.stopId);
            const s2 = stops.get(next.stopId);
            if (s1 && s2) {
              vehicles.push({
                p: `${tripId}-${dispatch}`,
                a: false,
                ta: new Date().toISOString(),
                py: s1.lat + t * (s2.lat - s1.lat),
                px: s1.lng + t * (s2.lng - s1.lng),
              });
            }
            break;
          }
        }
      }
    }
  }

  return vehicles;
}

module.exports = { load, computeVehicles, nowSecs };
