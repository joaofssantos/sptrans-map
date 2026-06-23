# Tasks realizadas

Registro das tarefas executadas na construção do projeto.

---

## Fase 1 — Planejamento e arquitetura

- [x] Levantamento dos endpoints da API Olho Vivo (v2.1)
- [x] Definição da stack: React + Vite + TypeScript / Node.js + Express
- [x] Decisão pela biblioteca de mapa: Leaflet + OpenStreetMap
- [x] Definição da arquitetura de proxy (CORS + cookie de sessão SPTrans)
- [x] Estrutura de pastas acordada com o usuário antes da implementação

## Fase 2 — Backend (SPTrans proxy)

- [x] `server.js` — Express com `axios-cookiejar-support` + `tough-cookie`
- [x] Autenticação via `POST /Login/Autenticar?token=...`
- [x] Rotas proxy: `/api/linhas`, `/api/paradas`, `/api/posicao`, `/api/previsao`, `/api/corredores`
- [x] Variável de ambiente `SPTRANS_TOKEN` via `.env`
- [x] `.gitignore` protegendo `.env`

## Fase 3 — Frontend base

- [x] Scaffolding com Vite + React + TypeScript
- [x] `vite.config.ts` com proxy `/api → localhost:3001`
- [x] `MapView.tsx` com `react-leaflet` centralizado em São Paulo
- [x] Fix de ícones Leaflet em bundlers (import PNG + `L.Icon.Default.mergeOptions`)
- [x] `StopMarker.tsx` com popup de previsões
- [x] `VehicleMarker.tsx` com ícone customizado
- [x] `SearchPanel.tsx` com busca com debounce (400ms)
- [x] `useVehiclePositions.ts` — polling a cada 30s
- [x] `useStops.ts` — cache por `codigoLinha`

## Fase 4 — Diagnóstico da falha de autenticação SPTrans

- [x] Identificado erro `HTTP 411` (faltava `Content-Length: 0`)
- [x] Corrigido para HTTPS (API migrou de HTTP)
- [x] Testados: headers de browser, pré-requisição GET, `Referer`, `Origin`
- [x] Testado: body como form-data e JSON (resultou em 404)
- [x] Testado: novo token regenerado no portal
- [x] Testado: gateway da Prefeitura SP (retornou 500 — requer OAuth2 próprio)
- [x] Testado: fetch direto do browser — também retornou `false`
- [x] **Conclusão:** problema no lado da SPTrans; token homologado mas rejeitado pelo backend

## Fase 5 — Backend GTFS (servidor alternativo)

- [x] `gtfs.js` — parser CSV para GTFS (lida com CRLF, campos quoted, 1M+ linhas)
- [x] Fix de bug: headers com `\r` causavam `stop_lon` e `shape_id` undefined → fix: `.trim()` no header
- [x] Índices em memória: `routes`, `stops`, `tripsByRoute`, `stopsByTrip`, `stopsByRoute`, `freqsByTrip`, `shapes`, `stopToTrips`, `routeByTrip`
- [x] `server-gtfs.js` como servidor separado (não sobrescreve `server.js`)
- [x] Rotas GTFS: `linhas-gtfs`, `paradas-gtfs`, `posicao-gtfs`, `previsao-gtfs`, `shapes-gtfs`
- [x] Simulação de veículos via interpolação entre paradas (frequencies + stop_times)
- [x] Previsões de chegada para os próximos 90 minutos por parada
- [x] Scripts `npm run start:gtfs` e `npm run dev:gtfs`

## Fase 6 — Refatoração de UX (paradas como foco)

- [x] Removidos veículos do mapa (decisão de produto)
- [x] `StopMarker` popup redesenhado: badge colorido por linha + próximos horários
- [x] `MapView` simplificado: sem `posicao`, sem `VehicleMarker`
- [x] `App.tsx` simplificado: sem hook `useVehiclePositions`

## Fase 7 — Modo dual de exibição

- [x] Toggle "Todas as paradas / Por linha" no `SearchPanel`
- [x] `useAllStops.ts` — fetch único com cache singleton (22k paradas)
- [x] Backend: `GET /api/paradas?all=true` remove limite de 100 registros
- [x] `react-leaflet-cluster` instalado (`--legacy-peer-deps`)
- [x] `MapView` com `MarkerClusterGroup` condicional (`chunkedLoading`)
- [x] Ícones de cluster customizados: círculos coloridos por densidade

## Fase 8 — Publicação

- [x] `git init` no diretório `sptrans-map/`
- [x] `mock.js` removido (arquivo não utilizado)
- [x] Commit inicial com 35 arquivos
- [x] `gh` CLI instalado via Homebrew
- [x] Repositório criado e publicado: `github.com/joaofssantos/sptrans-map`
- [x] Documentação: ADRs + tasks + changes + README
