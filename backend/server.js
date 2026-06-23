require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { wrapper } = require('axios-cookiejar-support');
const { CookieJar } = require('tough-cookie');
const axios = require('axios');

const jar = new CookieJar();
const client = wrapper(axios.create({ jar, baseURL: 'https://api.olhovivo.sptrans.com.br/v2.1' }));

async function authenticate() {
  const token = process.env.SPTRANS_TOKEN;
  if (!token) throw new Error('SPTRANS_TOKEN não definido no .env');
  const { data } = await client.post(`/Login/Autenticar?token=${token}`, '', {
    headers: { 'Content-Type': 'application/json', 'Content-Length': '0' },
  });
  if (!data) throw new Error('Falha na autenticação com a SPTrans');
  console.log('Autenticado com SPTrans');
  return client;
}

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.locals.sptrans = null;

app.use('/api/linhas', require('./routes/linhas'));
app.use('/api/paradas', require('./routes/paradas'));
app.use('/api/posicao', require('./routes/posicao'));
app.use('/api/previsao', require('./routes/previsao'));
app.use('/api/corredores', require('./routes/corredores'));

const PORT = process.env.PORT || 3001;

authenticate()
  .then((c) => {
    app.locals.sptrans = c;
    app.listen(PORT, () => console.log(`Proxy rodando em http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
