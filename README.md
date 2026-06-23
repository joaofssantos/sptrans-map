# SPTrans Map

Mapa interativo de paradas e linhas de ônibus da cidade de São Paulo, construído como PoC para um painel digital de parada.

Renderiza **22.145 paradas** em um mapa com clustering, previsões de chegada por linha e visualização da rota no mapa — tudo alimentado por dados [GTFS](https://gtfs.org/) estáticos.

![Stack](https://img.shields.io/badge/React_18-blue) ![Stack](https://img.shields.io/badge/TypeScript-blue) ![Stack](https://img.shields.io/badge/Leaflet-green) ![Stack](https://img.shields.io/badge/GTFS-orange)

---

## Funcionalidades

| Feature | Descrição |
|---|---|
| Mapa de todas as paradas | 22k+ marcadores clusterizados com performance |
| Clusters coloridos | Cor por densidade: verde → azul → roxo → laranja |
| Filtro por linha | Buscar uma linha exibe apenas suas paradas + shape da rota |
| Previsões de chegada | Popup na parada mostra próximos horários por linha (90 min) |
| Shape da rota | Polyline desenhada no mapa ao filtrar por linha |

---

## Arquitetura

```
Browser (React 18 + Leaflet)
         │  /api/*  (Vite proxy em dev)
         ▼
Node.js + Express (porta 3001)
         │  GTFS em memória
         ▼
/herebr_gtfs/*.txt  (arquivos GTFS estáticos da SPTrans)
```

### Por que GTFS e não a API Olho Vivo?

O projeto começou com a [API Olho Vivo v2.1](https://www.sptrans.com.br/desenvolvedores/) da SPTrans, que fornece dados em tempo real. O token foi homologado pelo portal, mas o endpoint de autenticação retornou `false` em todas as variações testadas — incluindo chamadas diretamente do browser. O Cloudflare Bot Management na frente da API parece bloquear requisições não-browser.

O `server.js` original (proxy SPTrans) foi mantido intacto para quando o token funcionar. O servidor ativo é o `server-gtfs.js`, que usa dados GTFS estáticos com simulação de frequências.

Ver [ADR-001](docs/adr/001-fonte-de-dados.md) para o log completo de diagnóstico.

---

## Estrutura do projeto

```
sptrans-map/
├── backend/
│   ├── server.js             # Proxy SPTrans (API Olho Vivo) — inativo
│   ├── server-gtfs.js        # Servidor GTFS — ativo
│   ├── gtfs.js               # Parser CSV + índices em memória
│   └── routes/
│       ├── linhas-gtfs.js
│       ├── paradas-gtfs.js   # suporta ?all=true para 22k paradas
│       ├── previsao-gtfs.js  # previsões via frequencies.txt
│       └── shapes-gtfs.js    # shapes para polyline
│
├── frontend/
│   └── src/
│       ├── App.tsx
│       ├── api/sptrans.ts      # todos os wrappers de fetch
│       ├── components/
│       │   ├── MapView.tsx     # react-leaflet + clustering
│       │   ├── StopMarker.tsx  # marcador com popup de previsões
│       │   ├── RouteShape.tsx  # polyline da rota selecionada
│       │   └── SearchPanel.tsx # toggle modo + busca por linha
│       └── hooks/
│           ├── useAllStops.ts  # cache singleton para 22k paradas
│           └── useStops.ts     # paradas por linha (cache por codigoLinha)
│
└── docs/
    ├── adr/                    # Architecture Decision Records
    │   ├── 001-fonte-de-dados.md
    │   ├── 002-stack.md
    │   ├── 003-biblioteca-mapa.md
    │   └── 004-modo-exibicao.md
    ├── tasks.md                # histórico de tarefas por fase
    └── changes.md              # pontos de mudança e pivôs
```

---

## Pré-requisitos

- Node.js 18+
- Dados GTFS da SPTrans descompactados (ver abaixo)

### Obtendo os dados GTFS

Baixe o arquivo GTFS da SPTrans em [transitfeeds.com](https://transitfeeds.com/p/sptrans/1043) ou via [herebr](https://developer.here.com/) e descompacte em `/herebr_gtfs/`. Os arquivos necessários são:

```
routes.txt       # linhas (~3k registros)
stops.txt        # paradas (~22k registros)
trips.txt        # viagens (~40k registros)
stop_times.txt   # horários por parada (~1.3M registros)
frequencies.txt  # frequências de partida
shapes.txt       # coordenadas das rotas (~1.1M registros, 57MB)
```

O servidor carrega tudo em memória na inicialização (~2.1 segundos).

---

## Como rodar

### 1. Backend GTFS

```bash
cd backend
npm install
npm run start:gtfs
# ou em modo watch:
npm run dev:gtfs
```

O servidor sobe na porta `3001`. Log de inicialização:

```
GTFS carregado: 3.095 rotas, 22.145 paradas, 40.123 viagens
Servidor rodando em http://localhost:3001
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Acesse `http://localhost:5173`.

---

## Endpoints do backend

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/linhas?q=` | Busca linhas por nome ou número |
| `GET` | `/api/paradas?q=` | Busca paradas (limite 100) |
| `GET` | `/api/paradas?all=true` | Todas as 22k paradas |
| `GET` | `/api/paradas/linha?codigoLinha=` | Paradas de uma linha específica |
| `GET` | `/api/previsao?codigoParada=` | Próximas chegadas por parada |
| `GET` | `/api/shapes?codigoLinha=` | Coordenadas do shape da rota |

---

## Modo de exibição

O painel lateral oferece dois modos:

**Todas as paradas** — exibe todas as 22.145 paradas de SP clusterizadas. Os clusters se expandem conforme o zoom. Cores indicam densidade:

| Marcadores no cluster | Cor |
|---|---|
| < 10 | Verde |
| 10–49 | Azul |
| 50–199 | Roxo |
| 200+ | Laranja |

**Por linha** — busque uma linha (ex: `8000`, `TERM LAPA`) e veja apenas as paradas dessa linha com o shape da rota desenhado no mapa. Clicar em uma parada exibe os próximos horários dessa linha.

---

## Previsões de chegada

Calculadas sem API em tempo real, usando `frequencies.txt` + `stop_times.txt`:

1. Para cada parada, busca todas as linhas que passam por ela via índice `stopToTrips`
2. Para cada linha, itera os horários de partida da frequência
3. Calcula `chegada = partida + offset_da_parada_na_viagem`
4. Filtra chegadas nos próximos 90 minutos
5. Retorna até 3 próximos horários por linha

O resultado é uma estimativa baseada nos horários programados — não reflete atrasos em tempo real.

---

## Decisões de arquitetura

| Documento | Tema |
|---|---|
| [ADR-001](docs/adr/001-fonte-de-dados.md) | Por que GTFS em vez da API Olho Vivo |
| [ADR-002](docs/adr/002-stack.md) | React + Vite + TypeScript + Express |
| [ADR-003](docs/adr/003-biblioteca-mapa.md) | Leaflet + OpenStreetMap + clustering |
| [ADR-004](docs/adr/004-modo-exibicao.md) | Paradas como foco, modo dual |

Histórico de mudanças e pivôs: [docs/changes.md](docs/changes.md)

---

## Limitações conhecidas

- **Sem dados em tempo real** — posições e previsões são calculadas a partir dos horários programados no GTFS
- **API Olho Vivo inativa** — `server.js` preservado, mas o endpoint de autenticação retorna `false` (ver [ADR-001](docs/adr/001-fonte-de-dados.md))
- **GTFS pode estar desatualizado** — a SPTrans atualiza o feed periodicamente; baixe a versão mais recente
- **Memória** — todos os dados GTFS são carregados em RAM (~300MB estimado para shapes.txt completo)

---

## Tecnologias

**Frontend:** React 18 · TypeScript · Vite · react-leaflet · Leaflet · react-leaflet-cluster

**Backend:** Node.js · Express · axios · cors · dotenv

**Dados:** GTFS (General Transit Feed Specification)
