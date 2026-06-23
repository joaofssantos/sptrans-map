# ADR-002 — Stack: React + Vite (TS) + Node.js/Express

**Data:** 2026-06-23
**Status:** Aceita
**Autor:** João Felipe Santos

---

## Contexto

Definir a stack de frontend e backend para o projeto, alinhada com o padrão do playbook (`React, TypeScript, Node.js`).

---

## Decisão

- **Frontend:** React 18 + Vite + TypeScript
- **Backend:** Node.js + Express (CommonJS, sem build step)

---

## Opções consideradas

| Camada | Escolhida | Alternativas descartadas | Motivo da escolha |
|---|---|---|---|
| Frontend framework | React + Vite | Next.js, Vue 3 | SPA suficiente para dashboard; SSR desnecessário |
| Linguagem frontend | TypeScript | JavaScript | Padrão do playbook; type-safety nos contratos da API |
| Backend | Node.js/Express | Next.js API Routes, Fastify | Mais simples; sem build step; fácil de manter |
| Backend linguagem | JavaScript (CJS) | TypeScript | Backend é proxy simples; TS adicionaria complexidade sem benefício real |

---

## Proxy como servidor separado

A API SPTrans usa autenticação por **cookie de sessão** — chamadas diretas do browser são bloqueadas por CORS. O backend atua como proxy com `axios-cookiejar-support` + `tough-cookie`, mantendo a sessão autenticada entre requisições.

O frontend usa o proxy do Vite (`/api → localhost:3001`) em dev, eliminando CORS no desenvolvimento.

---

## Consequências

- Dois processos para rodar localmente (backend + frontend)
- TypeScript no frontend garante contratos claros com as interfaces da API
- `tsconfig.json` com `strict: true` — erros de tipo capturados em dev
