const { Router } = require('express');
const router = Router();

router.get('/', (req, res) => {
  const { codigoLinha } = req.query;
  const { tripsByRoute, shapeByTrip, shapes } = req.app.locals.gtfs;

  const tripIds = tripsByRoute.get(codigoLinha) || [];
  for (const tripId of tripIds) {
    const shapeId = shapeByTrip.get(tripId);
    if (shapeId && shapes.has(shapeId)) {
      return res.json({ shapeId, points: shapes.get(shapeId) });
    }
  }

  res.json({ shapeId: null, points: [] });
});

module.exports = router;
