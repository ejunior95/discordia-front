---
paths:
  - "src/features/account/**"
  - "src/pages/Subscription.tsx"
  - "src/pages/Profile.tsx"
  - "src/pages/Settings.tsx"
  - "src/custom-components/FeatureGate.tsx"
  - "src/custom-components/CreditsBadge.tsx"
  - "src/services/billing.service.ts"
  - "src/services/credits.service.ts"
---

# Créditos, planos e conta

## Fonte da verdade

- O backend decide custo, saldo e acesso. O front só exibe e esconde.
- Planos: `free`, `basic` e `premium`. Capabilities: `chat`, `games`, `audio` e `music`. Use os tipos `PlanSlug` e `PlanCapability` de `src/services/billing.service.ts`.
- **Não** use os tipos duplicados de `features/account/types.ts`: estão desatualizados e ninguém os importa.
- Campos de `user` (de `GET /auth/me`, via `useAuth()`):
  - `user.role`: `'user' | 'admin' | 'beta_tester'`;
  - `user.plan`: `slug`, `capabilities`, `monthlyCredits`, `unlimitedSoftCap`;
  - `user.credits`: `balance`, `monthlyAllowance`, `isUnlimited`, `periodEnd`.

## Regras

- Para checar acesso, use `hasCapability(cap)`. Nunca use `user.plan.capabilities.includes(cap)`, porque não cobre `admin` e `beta_tester`.
- Saldo:
  - Vem do bootstrap (`/auth/me`), do header `X-Credits-Balance` via interceptor, ou de `refreshCredits()` (`GET /credits/me`).
  - Não faça polling de saldo e não subtraia custos localmente.
  - Como o header hoje quase não chega, chame `refreshCredits()` depois de uma ação cobrada quando o saldo exibido precisar estar certo.
- 402 e 403 de crédito e plano já mostram toast no interceptor. Não repita.
- `CreditsBadge` é o **único** lugar que exibe saldo:
  - "ilimitado" para `admin` e `beta_tester`;
  - vermelho com `balance <= 0`;
  - âmbar com `0 < balance < 10`.
  - Ele leva a `/subscription`. Reaproveite em vez de criar outro badge.
- O premium aparece com `isUnlimited: true`, mas o backend continua debitando. Não diga "ilimitado" ao premium na UI sem confirmar a regra de produto.

## Hooks de conta (`src/features/account/hooks/`)

- `useBilling()` carrega em paralelo planos, assinatura, faturas e meio de pagamento, já com loading, erro e cancelamento. Não refaça essas chamadas em outro hook.
- `useChatStats()` junta `stats/me` e `stats/me/rounds` para o perfil.
- `usePreferences()` persiste em `localStorage['discordia-preferences']` com **merge profundo** sobre os defaults. Ao mudar o formato das preferências, mantenha a compatibilidade com o que já está salvo.

## Placeholders atuais

- Pagamento, cancelamento e download de fatura em `Subscription.tsx` só mostram o toast "ainda não disponível".
- Revogar sessão e excluir conta em `settings/AccountTab.tsx` são mock.
- As preferências de densidade e idioma estão como TODO.
- Antes de implementar algo de verdade aqui, confirme o endpoint no backend; vários ainda não existem.
