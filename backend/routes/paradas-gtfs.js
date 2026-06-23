const { Router } = require('express');
const router = Router();

router.get('/', (req, res) => {
  const { q, all } = req.query;
  const { stops } = req.app.locals.gtfs;
  let results = [...stops.values()];
  if (q) {
    const term = q.toLowerCase();
    results = results.filter((s) => s.name.toLowerCase().includes(term));
  }
  const limit = all === 'true' ? Infinity : 100;
  res.json(results.slice(0, limit).map((s) => ({
    cp: s.id,
    np: s.name,
    ed: '',
    py: s.lat,
    px: s.lng,
  })));
});

router.get('/linha', (req, res) => {
  const { codigoLinha } = req.query;
  const { stopsByRoute } = req.app.locals.gtfs;
  const paradas = stopsByRoute.get(codigoLinha) || [];
  res.json(paradas.map((s) => ({ cp: s.id, np: s.name, ed: '', py: s.lat, px: s.lng })));
});

module.exports = router;
