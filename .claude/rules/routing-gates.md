---
paths:
  - "src/App.tsx"
  - "src/config/**"
  - "src/pages/**"
  - "src/custom-components/FeatureGate.tsx"
  - "src/custom-components/ProtectedRoute.tsx"
  - "src/custom-components/PublicRoute.tsx"
  - "src/custom-components/Layout.tsx"
  - "src/custom-components/Navbar.tsx"
---

# Rotas, guards e gates de plano

## Tabela de rotas (`src/App.tsx`)

| Rota | Guard | Capability (`FeatureGate`) |
|---|---|---|
| `/` (landing) | nenhum; vira `PageCreating` com `VITE_FLAG_ISWORKING=true` | — |
| `/login`, `/register`, `/auth/verify-email` | `PublicRoute`; também viram `PageCreating` com a flag | — |
| `/home`, `/profile`, `/settings`, `/subscription` | `ProtectedRoute` | — |
| `/chat` | `ProtectedRoute` | `chat` |
| `/games`, `/games/chess`, `/games/jokenpo`, `/games/hangman`, `/rap-battle` | `ProtectedRoute` | `games` |
| `/rpg` | `ProtectedRoute` | `audio` |
| `/terms`, `/privacy`, `/cookies` | nenhum | — |
| `*` | `NotFound` | — |

## Página nova

1. Crie o componente em `src/pages/<Nome>.tsx` com `export default`. A lógica fica em `src/features/<f>/`.
2. Importe em `App.tsx` com `lazy(() => import('./pages/<Nome>'))`. O `Suspense` com `<Loader />` já existe; não crie outro.
3. Envolva em `<ProtectedRoute>`, e em `<FeatureGate capability="...">` se depender do plano. Para login ou cadastro, use `<PublicRoute>`.
4. Se a página aparecer na navbar, adicione o item em `src/config/navigation.ts` com o mesmo `requiresCapability` do `FeatureGate`.
5. O `FeatureGate` é só UX. O backend precisa recusar com 403 `FEATURE_NOT_ALLOWED` também.

## Componentes de gate

- `FeatureGate`:
  - Sem usuário, redireciona para `/login`.
  - Sem a capability, redireciona para `/subscription`, a menos que receba a prop `fallback`.
  - Usa `hasCapability()`, que libera tudo para `admin` e `beta_tester`.
- `navigation.ts`: `filterNavigationByCapabilities(items, capabilities)` esconde os itens sem capability. O bypass de admin e beta fica no `Navbar.tsx`.
- `Layout` esconde a navbar em `/`, `/login` e `/register`. Ao criar uma rota pública "sem chrome", inclua-a ali (hoje `/auth/verify-email` não está).

## IA selecionada nos jogos

- `CurrentIAContext` guarda a IA escolhida em `localStorage['currentIA']`. Ela é escolhida em `/games` pelo `DialogSelectIA`.
- `Chess.tsx`, `Jokenpo.tsx` e `Hangman.tsx` fazem `<Navigate to="/games" replace />` quando não há IA selecionada. Jogo novo de 1 IA segue o mesmo padrão.
- RPG e rap-battle **não** usam `CurrentIA`; os agentes são escolhidos no setup de cada um.
