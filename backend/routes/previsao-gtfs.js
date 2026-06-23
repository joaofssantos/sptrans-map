const { Router } = require('express');
const { nowSecs } = require('../gtfs');
const router = Router();

function toHHMM(secs) {
  const h = Math.floor(secs / 3600) % 24;
  const m = Math.floor((secs % 3600) / 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// Próximas chegadas para uma parada — usa stopToTrips para O(1) lookup
router.get('/parada', (req, res) => {
  const { codigoParada } = req.query;
  const { stops, routes, stopToTrips, freqsByTrip } = req.app.locals.gtfs;

  const stop = stops.get(codigoParada);
  if (!stop) return res.json({ hr: new Date().toISOString(), p: null });

  const now = nowSecs();
  const WINDOW = 90 * 60; // próximos 90 min

  // Agrupa entradas por rota (evita repetir mesma rota de trip diferente)
  const byRoute = new Map();
  for (const { tripId, routeId, offsetSecs } of stopToTrips.get(codigoParada) || []) {
    if (!byRoute.has(routeId)) byRoute.set(routeId, []);
    byRoute.get(routeId).push({ tripId, offsetSecs });
  }

  const linhasComPrevisao = [];

  for (const [routeId, entries] of byRoute) {
    const nextArrivals = [];

    for (const { tripId, offsetSecs } of entries) {
      for (const freq of freqsByTrip.get(tripId) || []) {
        // Primeira partida após (now - offsetSecs) para que o veículo chegue a esta parada depois de now
        const firstDispatch = freq.startSecs;
        const lastDispatch = freq.endSecs;

        for (let d = firstDispatch; d <= lastDispatch; d += freq.headway) {
          const arrivalAbs = d + offsetSecs;
          const diffSecs = arrivalAbs - now;
          if (diffSecs >= 0 && diffSecs <= WINDOW) {
            nextArrivals.push({ diffSecs, hora: toHHMM(arrivalAbs) });
          }
        }
      }
    }

    if (!nextArrivals.length) continue;

    nextArrivals.sort((a, b) => a.diffSecs - b.diffSecs);
    const route = routes.get(routeId);
    const partes = (route?.long || routeId).split(' - ');

    linhasComPrevisao.push({
      cl: routeId,
      lt: route?.short || routeId,
      lt0: partes[0] || routeId,
      lt1: partes[1] || '',
      color: route?.color || '509E2F',
      vs: nextArrivals.slice(0, 3).map((a) => ({
        t: String(Math.round(a.diffSecs / 60)),
        hora: a.hora,
      })),
    });
  }

  // Ordena pela chegada mais próxima de cada linha
  linhasComPrevisao.sort((a, b) => Number(a.vs[0].t) - Number(b.vs[0].t));

  res.json({
    hr: new Date().toISOString(),
    p: {
      cp: stop.id,
      np: stop.name,
      py: stop.lat,
      px: stop.lng,
      l: linhasComPrevisao,
    },
  });
});

module.exports = router;
