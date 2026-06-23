const { Router } = require('express');
const router = Router();

router.get('/', async (req, res) => {
  const { q } = req.query;
  const { data } = await req.app.locals.sptrans.get(`/Linha/Buscar?termosBusca=${encodeURIComponent(q || '')}`);
  res.json(data);
});

module.exports = router;
