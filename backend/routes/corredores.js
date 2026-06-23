const { Router } = require('express');
const router = Router();

router.get('/', async (req, res) => {
  const { data } = await req.app.locals.sptrans.get('/Corredor');
  res.json(data);
});

module.exports = router;
