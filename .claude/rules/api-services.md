---
paths:
  - "src/services/**"
  - "src/server/**"
  - "src/features/home/home.api.ts"
  - "src/contexts/AuthContext.tsx"
---

# API e services

## Instância Axios (`src/server/api.ts`)

- `api` é a **única** instância. Não crie outra nem use `fetch` para a API.
- `baseURL` vem de `VITE_API_BASE_URL` e `withCredentials: true` envia o cookie `access_token`.
- Interceptor de resposta:
  - **401**: redireciona para `/login`, exceto quando a URL contém `/auth/me` (bootstrap) ou a rota atual está em `PUBLIC_PATHS` (`/`, `/login`, `/register`, `/auth/verify-email`).
  - **402 `INSUFFICIENT_CREDITS`** e **403 `FEATURE_NOT_ALLOWED`**: mostram um toast do sonner com ação que leva a `/subscription`. Hooks e componentes **não** repetem esse tratamento; só capturam o erro se precisarem resetar estado local.
  - **`X-Credits-Balance`** (número ou `unlimited`) vai para o callback de `registerCreditsListener`, que o `AuthContext` usa para chamar `setCreditsBalance`.
- O header de saldo **não é confiável hoje**: o backend quase nunca o envia, e o CORS não o expõe. Quando o saldo precisa estar certo logo depois de uma ação cobrada, chame `refreshCredits()` do `useAuth()`. Nunca subtraia custos localmente.

## Padrão de service

```ts
export async function doSomething(input: Input, signal?: AbortSignal) {
  const { data } = await api.request<Output>({ method: 'POST', url: 'some/endpoint', data: input, signal });
  return data;
}
```

- Exporte funções async, não classes. Tipe a entrada e a saída.
- A URL é relativa e **sem barra inicial**. A exceção é o `auth.service`, que usa `api.post`/`api.get` com `/auth/...`.
- Aceite `signal?: AbortSignal` em toda chamada que a UI pode cancelar (IA, jogos, polling, listagens). Hoje billing, credits, stats, user e `syncGameStatus` não aceitam.
- Normalize no service as variações de resposta do backend, para a UI receber sempre o mesmo formato.
- Só tenha `try/catch` dentro do service quando houver fallback de verdade, como `getUserInfo`, que devolve `null`.

## Mapa de endpoints

| Service | Funções → endpoint |
|---|---|
| `auth.service.ts` | `login` POST `/auth/login`, `logout` POST `/auth/logout`, `getUserInfo` GET `/auth/me`, `verifyEmail` POST `/auth/verify-email`, `resendVerification` POST `/auth/resend-verification` |
| `user.service.ts` | `createUser` POST `users` (multipart), `updateUser` PATCH `users/:id` (multipart), `updateUserProfile` PATCH `users/:id` (JSON) |
| `main.service.ts` | `askToAll` POST `ask-to-all`, `askToOne` POST `ask-to-one`, `voteOnRound` POST `rounds/:id/vote`, `askGameAction` POST `ai/game-action`, `validateOrchestratorInput` POST `orchestrator/validate` (422 = bloqueado), `syncGameStatus` POST `stats/game-status` |
| `agents.service.ts` | `getAllAgents` GET `find-all-agents` |
| `billing.service.ts` | `fetchPlans`, `fetchMySubscription`, `fetchMyInvoices`, `fetchMyPaymentMethod` → GET `billing/plans` e `billing/*/me`. Também exporta `PlanSlug` e `PlanCapability` |
| `credits.service.ts` | `fetchMyCredits` GET `credits/me`; `fetchMyCreditTransactions` GET `credits/me/transactions`, que hoje não é chamado em lugar nenhum |
| `stats.service.ts` | `fetchMyStats` GET `stats/me`, `fetchMyRecentRounds` GET `stats/me/rounds?limit=` |
| `audio.service.ts` | `getRapVerseStatus` GET `music/rap-verse/:taskId/status`, `pollRapMusic` (polling que devolve uma função `stop`) |
| `features/home/home.api.ts` | `getHomeSnapshot(scope)` GET `stats/home` (com `?scope=user` quando é o escopo do usuário) |

Endpoint novo: confira o controller e o DTO no backend. O `forbidNonWhitelisted` rejeita qualquer campo extra no body.

## Respostas de IA

- `askToOne` e `askGameAction` passam por `normalizeOneIaResponse`, que aceita `{ response }` direto, `{ [agent]: { response } }` ou a primeira entrada que tiver `response`.
- O normalizador preserva os extras `roundId`, `audio_url`, `voice_id`, `musicTaskId`, `musicStatus`, `creditsCharged` e `musicError`. Campo novo de resposta precisa entrar nele.
- `askToAll` devolve `{ roundId, responses }`. Os votos usam o `roundId`.

## AuthContext

- Expõe `user`, `setUser`, `isLoading`, `refreshCredits`, `setCreditsBalance` e `hasCapability`. Os tipos `CurrentUser`, `UserPlan`, `UserCredits` e `UserRole` são definidos neste arquivo.
- `hasCapability(cap)` sempre devolve `true` para `admin` e `beta_tester`.
- Campo novo em `/auth/me` (`AuthController.getMe()` no backend) precisa entrar nos tipos daqui antes de ser usado.
