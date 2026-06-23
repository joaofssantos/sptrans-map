# Pontos de mudança

Registro das decisões que mudaram de direção durante o desenvolvimento.

---

## [CHANGE-001] HTTP → HTTPS na URL base da API SPTrans

**Quando:** Fase de diagnóstico de autenticação
**Motivo:** A API Olho Vivo migrou de HTTP para HTTPS em janeiro de 2024. Usando HTTP retornava `HTTP 411 Length Required` via Cloudflare.

**Antes:**
```js
baseURL: 'http://api.olhovivo.sptrans.com.br/v2.1'
```
**Depois:**
```js
baseURL: 'https://api.olhovivo.sptrans.com.br/v2.1'
```

---

## [CHANGE-002] POST de autenticação sem body → com `Content-Length: 0`

**Quando:** Fase de diagnóstico de autenticação
**Motivo:** O Cloudflare na frente da API exigia `Content-Length` explícito no POST, mesmo sem body. Sem esse header retornava `HTTP 411`.

**Antes:**
```js
client.post(`/Login/Autenticar?token=${token}`)
```
**Depois:**
```js
client.post(`/Login/Autenticar?token=${token}`, '', {
  headers: { 'Content-Type': 'application/json', 'Content-Length': '0' },
})
```

---

## [CHANGE-003] API SPTrans → GTFS estático como fonte primária

**Quando:** Após exaustão das tentativas de autenticação
**Motivo:** Token homologado pela SPTrans retornou `false` em todas as variações testadas — incluindo fetch direto no browser. O GTFS local contém todos os dados necessários para o PoC.

**Impacto:**
- Criado `server-gtfs.js` como servidor alternativo (sem sobrescrever `server.js`)
- Dados em tempo real de veículos substituídos por simulação via `frequencies.txt`
- Previsões calculadas a partir de `stop_times.txt` + `frequencies.txt`

**Reversão:** Nenhuma mudança de frontend necessária. Basta trocar `npm run start:gtfs` por `npm start` quando o token for aprovado.

---

## [CHANGE-004] `server.js` reescrito → revertido para arquivo secundário

**Quando:** Durante criação do servidor GTFS
**Motivo:** Ao reescrever `server.js` para GTFS, o usuário sinalizou preferência por manter o original intacto e criar um arquivo separado.

**Decisão:** `server-gtfs.js` criado como alternativa; `server.js` restaurado ao estado original (proxy SPTrans).

---

## [CHANGE-005] Veículos no mapa → removidos, foco em paradas

**Quando:** Após primeira versão funcional com GTFS
**Motivo:** Decisão de produto — o PoC é para "painel digital de parada". Veículos simulados sem dado em tempo real geravam ruído sem valor.

**Removido da UI:**
- `VehicleMarker` do `MapView`
- `useVehiclePositions` do `App.tsx`
- Prop `posicao` e `vehicleCount`

**Mantido no repo** (não deletado): `VehicleMarker.tsx`, `useVehiclePositions.ts` — para reuso quando a API Olho Vivo estiver acessível.

---

## [CHANGE-006] Popup de parada simplificado → redesenhado com linhas + horários

**Quando:** Refatoração de UX
**Motivo:** Popup original mostrava previsões genéricas. Novo popup mostra badge colorido por linha, nome do destino e próximos horários nos próximos 90 min.

**Formato anterior:**
```
Nome da parada
Carregando previsões...
Linha X → Y | em 5 min
```

**Formato atual:**
```
🚏 Terminal Lapa - Plat. 1
[8000-10] Term. Lapa → Pça. Ramos De Azevedo
  16 min (20:00)  •  36 min (20:20)  •  56 min (20:40)
```

---

## [CHANGE-007] Exibição única → modo dual (todas as paradas / por linha)

**Quando:** Solicitação de feature após versão com paradas por linha
**Motivo:** O usuário queria visualizar todas as paradas de SP ao mesmo tempo, além de filtrar por linha.

**Adicionado:**
- Toggle "Todas as paradas / Por linha" no `SearchPanel`
- `useAllStops.ts` com cache singleton para os 22k registros
- `MarkerClusterGroup` no `MapView` (condicional por modo)
- Ícones de cluster customizados (círculos coloridos por densidade)
- Parâmetro `?all=true` no endpoint `/api/paradas`

---

## [CHANGE-008] Clusters com número simples → círculos coloridos customizados

**Quando:** Ajuste visual pós-implementação do clustering
**Motivo:** Os clusters padrão do `react-leaflet-cluster` exibiam números sem contexto visual. Solicitado um visual circular com cores por densidade.

**Implementado:** `clusterIcon()` em `MapView.tsx` com escala de cor:

| Faixa | Cor |
|---|---|
| < 10 | Verde `#276749` |
| 10–49 | Azul `#2b6cb0` |
| 50–199 | Roxo `#6b46c1` |
| 200+ | Laranja `#c05621` |
