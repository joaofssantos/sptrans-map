const { Router } = require('express');
const router = Router();

router.get('/', async (req, res) => {
  const { data } = await req.app.locals.sptrans.get('/Posicao');
  res.json(data);
});

router.get('/linha', async (req, res) => {
  const { codigoLinha } = req.query;
  const { data } = await req.app.locals.sptrans.get(`/Posicao/Linha?codigoLinha=${codigoLinha}`);
  res.json(data);
});

module.exports = router;
