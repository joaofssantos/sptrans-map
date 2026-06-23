# ADR-001 — Fonte de dados: API Olho Vivo vs GTFS estático

**Data:** 2026-06-23
**Status:** Aceita (substituída parcialmente — ver seção de revisão)
**Autor:** João Felipe Santos

---

## Contexto

O projeto precisa de dados sobre linhas, paradas e posições de ônibus em São Paulo. Existem duas fontes disponíveis oficialmente pela SPTrans:

1. **API Olho Vivo** (`api.olhovivo.sptrans.com.br/v2.1`) — dados em tempo real de veículos e previsões
2. **GTFS estático** (`herebr_gtfs/`) — feed com horários programados, shapes e paradas

---

## Decisão

Usar o **GTFS estático como fonte primária** durante o desenvolvimento, com a API Olho Vivo como caminho de upgrade quando a autenticação for resolvida.

---

## Opções consideradas

| Opção | Prós | Contras |
|---|---|---|
| API Olho Vivo | Tempo real, veículos em movimento | Requer autenticação por cookie de sessão; token retornou `false` mesmo homologado |
| GTFS estático | Sem autenticação, dados completos de paradas e shapes | Sem posições em tempo real |
| Gateway Prefeitura SP (`gateway.apilib.prefeitura.sp.gov.br`) | Alternativa para contornar auth SPTrans | Requer cadastro OAuth2 separado; retornou 500 nos testes |

---

## Investigação da falha de autenticação (SPTrans)

Foram testadas todas as variações conhecidas sem sucesso:

- `POST /Login/Autenticar?token=...` com `Content-Length: 0` → `false`
- HTTPS e HTTP → `false`
- Headers de browser completos (User-Agent, Referer, Origin) → `false`
- Pré-requisição GET para inicializar sessão Cloudflare → `false`
- Teste direto via `fetch()` no browser → `false`
- Segundo token regenerado no portal → `false`

**Conclusão:** o token é válido no portal ("homologada e em uso") mas rejeitado pelo backend. Prováveis causas: aprovação de API separada por parte da SPTrans, ou bug no sistema deles.

---

## Consequências

- `server-gtfs.js` usa GTFS — carrega 1.353 linhas, 22.145 paradas, shapes e horários em ~2s
- `server.js` mantido para integração futura com a API Olho Vivo
- Posições de veículos são simuladas via `frequencies.txt` + interpolação entre paradas
- Previsões de chegada calculadas em tempo real a partir dos horários programados

---

## Revisão futura

Quando o token SPTrans for aprovado: trocar `npm run start:gtfs` por `npm start`. Nenhuma mudança de frontend necessária — os endpoints do proxy têm o mesmo contrato.
