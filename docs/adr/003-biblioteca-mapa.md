# ADR-003 — Biblioteca de mapa: Leaflet + OpenStreetMap

**Data:** 2026-06-23
**Status:** Aceita
**Autor:** João Felipe Santos

---

## Contexto

O projeto exige renderização de mapa com 22k+ marcadores, shapes de rotas (polylines) e clustering. A escolha da biblioteca impacta performance, custos e manutenibilidade.

---

## Decisão

**Leaflet** via `react-leaflet` com tiles do **OpenStreetMap**.

---

## Opções consideradas

| Biblioteca | Prós | Contras | Decisão |
|---|---|---|---|
| **Leaflet + OSM** | Open source, gratuito, sem limite de requisições, `react-leaflet` maduro | Visual menos polido que concorrentes pagos | ✅ Escolhida |
| Google Maps | Visual de alta qualidade, familiar para usuários | Pago após threshold, chave de API obrigatória | ❌ Descartada |
| Mapbox GL JS | Visual moderno, plano gratuito generoso, suporte a WebGL | Plano gratuito tem limite; vendor lock-in | ❌ Descartada |

---

## Clustering

22.145 marcadores simultâneos travaria qualquer biblioteca sem clustering. Solução: `react-leaflet-cluster` com ícones customizados (círculos coloridos por densidade).

| Quantidade | Cor | Tamanho |
|---|---|---|
| < 10 | Verde | 32px |
| 10–49 | Azul | 40px |
| 50–199 | Roxo | 48px |
| 200+ | Laranja | 56px |

---

## Problema de compatibilidade

`react-leaflet-cluster` requer `--legacy-peer-deps` na instalação devido a conflito de peer deps com a versão do React. Sem impacto em runtime.

---

## Fix necessário para ícones Leaflet em bundlers

Leaflet não resolve corretamente os caminhos de ícones padrão quando bundlado com Vite. Correção aplicada em `MapView.tsx`:

```typescript
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';
L.Icon.Default.mergeOptions({ iconUrl, shadowUrl, iconRetinaUrl: iconUrl });
```

Requer declaração de tipo para `.png` em `vite-env.d.ts`.
