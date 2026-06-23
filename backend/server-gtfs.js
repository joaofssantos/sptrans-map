require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { load } = require('./gtfs');

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.locals.gtfs = load();

app.use('/api/linhas', require('./routes/linhas-gtfs'));
app.use('/api/paradas', require('./routes/paradas-gtfs'));
app.use('/api/posicao', require('./routes/posicao-gtfs'));
app.use('/api/previsao', require('./routes/previsao-gtfs'));
app.use('/api/shapes', require('./routes/shapes-gtfs'));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Servidor GTFS rodando em http://localhost:${PORT}`));
