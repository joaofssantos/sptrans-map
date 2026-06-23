# ADR-004 — Modo de exibição: paradas vs veículos

**Data:** 2026-06-23
**Status:** Aceita
**Autor:** João Felipe Santos

---

## Contexto

A versão inicial do projeto exibia veículos em movimento no mapa. A decisão de produto foi simplificar: **mostrar apenas paradas**, com informações de horário/linha no popup.

---

## Decisão

Remover marcadores de veículos do mapa. Focar em paradas como entidade primária, com dois modos de exibição:

- **Todas as paradas** — 22k marcadores clusterizados, sem filtro de linha
- **Por linha** — paradas da linha selecionada + shape da rota desenhado no mapa

---

## Motivação

- Veículos simulados (sem API em tempo real) geravam posições pouco confiáveis
- O objetivo central do PoC é "painel digital de parada" — a parada é a entidade de interesse
- Reduz complexidade do frontend (remove `useVehiclePositions`, `VehicleMarker`)

---

## Impacto no modo "todas as paradas"

Exibir 22k marcadores simultâneos é inviável sem clustering. Benchmark feito antes de implementar:

```
shapes.txt   — 1.136.712 linhas, 57MB — carrega em 120ms
stops.txt    — 22.145 linhas, 2.1MB  — carrega em 6ms
```

Clustering via `MarkerClusterGroup` com `chunkedLoading` resolve o problema de performance.

---

## Consequências

- `VehicleMarker.tsx` e `useVehiclePositions.ts` mantidos no repo mas não usados na UI atual
- Popup de parada exibe: linhas que passam + próximos horários (90 min) calculados via GTFS
- Toggle "Todas as paradas / Por linha" no painel lateral controla o modo ativo
