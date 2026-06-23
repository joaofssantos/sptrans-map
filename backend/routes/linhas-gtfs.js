const { Router } = require('express');
const router = Router();

router.get('/', (req, res) => {
  const { q } = req.query;
  const { routes } = req.app.locals.gtfs;
  let results = [...routes.values()];
  if (q) {
    const term = q.toLowerCase();
    results = results.filter(
      (r) => r.short.toLowerCase().includes(term) || r.long.toLowerCase().includes(term)
    );
  }
  res.json(results.slice(0, 50).map((r) => ({
    cl: r.id,
    lt: r.short,
    tp: r.long.split(' - ')[0] || r.long,
    ts: r.long.split(' - ')[1] || '',
    color: r.color,
  })));
});

module.exports = router;
