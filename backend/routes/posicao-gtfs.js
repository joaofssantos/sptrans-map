const { Router } = require('express');
const { computeVehicles } = require('../gtfs');
const router = Router();

router.get('/linha', (req, res) => {
  const { codigoLinha } = req.query;
  const gtfs = req.app.locals.gtfs;
  const route = gtfs.routes.get(codigoLinha);
  if (!route) return res.json({ hr: new Date().toISOString(), l: [] });

  const vs = computeVehicles(codigoLinha, gtfs);
  res.json({
    hr: new Date().toISOString(),
    l: vs.length ? [{
      c: route.short,
      cl: route.id,
      sl: 1,
      lt0: route.long.split(' - ')[0] || route.long,
      lt1: route.long.split(' - ')[1] || '',
      qv: vs.length,
      vs,
    }] : [],
  });
});

// Retorna veículos das primeiras 20 rotas ativas para o mapa geral
router.get('/', (req, res) => {
  const gtfs = req.app.locals.gtfs;
  const routeIds = [...gtfs.routes.keys()].slice(0, 20);
  const linhas = [];

  for (const id of routeIds) {
    const route = gtfs.routes.get(id);
    const vs = computeVehicles(id, gtfs);
    if (vs.length) {
      linhas.push({
        c: route.short,
        cl: route.id,
        sl: 1,
        lt0: route.long.split(' - ')[0] || route.long,
        lt1: route.long.split(' - ')[1] || '',
        qv: vs.length,
        vs,
      });
    }
  }

  res.json({ hr: new Date().toISOString(), l: linhas });
});

module.exports = router;
