const { Router } = require('express');
const router = Router();

router.get('/', async (req, res) => {
  const { q } = req.query;
  const { data } = await req.app.locals.sptrans.get(`/Parada/Buscar?termosBusca=${encodeURIComponent(q || '')}`);
  res.json(data);
});

router.get('/linha', async (req, res) => {
  const { codigoLinha } = req.query;
  const { data } = await req.app.locals.sptrans.get(`/Parada/BuscarParadasPorLinha?codigoLinha=${codigoLinha}`);
  res.json(data);
});

router.get('/corredor', async (req, res) => {
  const { codigoCorredor } = req.query;
  const { data } = await req.app.locals.sptrans.get(`/Parada/BuscarParadasPorCorredor?codigoCorredor=${codigoCorredor}`);
  res.json(data);
});

module.exports = router;
