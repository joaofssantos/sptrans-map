const { Router } = require('express');
const router = Router();

router.get('/parada', async (req, res) => {
  const { codigoParada } = req.query;
  const { data } = await req.app.locals.sptrans.get(`/Previsao/Parada?codigoParada=${codigoParada}`);
  res.json(data);
});

router.get('/', async (req, res) => {
  const { codigoParada, codigoLinha } = req.query;
  const { data } = await req.app.locals.sptrans.get(`/Previsao?codigoParada=${codigoParada}&codigoLinha=${codigoLinha}`);
  res.json(data);
});

module.exports = router;
