# discordIA — frontend (React + Vite)

SPA da arena de IAs: chat competitivo com voto, jogos (xadrez, jokenpo, forca, RPG, batalha de rima), home com ranking, perfil, configurações e assinatura com créditos. Os contratos com a API estão em `../CLAUDE.md`.

## Stack

- React 19, TypeScript `strict` (com `noUnusedLocals` e `noUnusedParameters`) e Vite 6.
- Tailwind 4 via `@tailwindcss/vite`, sem `tailwind.config`. Os tokens ficam em `src/index.css`.
- shadcn/ui no estilo `new-york` sobre Radix (`components.json`), React Router 7 e Axios.
- Bibliotecas de UI: `sonner` (toasts), `framer-motion`, `recharts`, `lucide-react`, `@lobehub/icons`. A landing usa `three` e `@react-three/fiber`. O xadrez usa `chess.js` e `react-chessboard`.
- Node 22.16 (`.node-version`) e pnpm 10 (`packageManager`). Alias `@/*` → `src/*`.

## Comandos e validação

```bash
pnpm install
pnpm run dev                                # Vite em :5173, precisa da API em VITE_API_BASE_URL
pnpm run build                              # tsc -b + vite build = checagem de tipos
pnpm exec eslint <arquivos alterados>       # lint só do que mudou
```

- Não há testes automatizados nem script `test`. Valide com `build` e `eslint`. Em mudança visual, rode `pnpm run dev` e confira o fluxo no navegador.
- `pnpm run lint` (`eslint .`) não altera arquivos e hoje passa sem erros. Os avisos de `react-refresh` e `exhaustive-deps` já existiam; não deixe sua mudança acrescentar outros.
- ESLint: o `no-unused-vars` **não** isenta variáveis com prefixo `_`. Ele só aceita omitir campos com rest (`const { campo: _x, ...resto } = obj`, via `ignoreRestSiblings`). Fora desse caso, remova a variável em vez de renomear.
- Não há Prettier e o estilo é misto. Siga o do arquivo que estiver editando.

## Variáveis de ambiente

- `VITE_API_BASE_URL` é obrigatória: `src/server/api.ts` lança erro no import se ela faltar.
- `VITE_FLAG_ISWORKING=true` liga o modo "em construção" (`PageCreating`) em `/`, `/login`, `/register` e `/auth/verify-email`. Não é feature flag por funcionalidade.
- `VITE_EASYCHAT_LICENSE` só aparece em código comentado.

## Deploy (Cloudflare Pages)

- Push em `master` publica direto em `https://discordia.app.br`. Build com `pnpm run build`, saída em `dist`.
- As `VITE_*` de produção ficam nas variáveis do Pages e entram no bundle **na hora do build**. Trocar uma delas só vale depois de um novo deploy.
- Em produção, `VITE_API_BASE_URL=https://api.discordia.app.br`. Não use o domínio `*.up.railway.app`: o cookie `access_token` vira cookie de terceiro e é bloqueado no Safari e em abas anônimas.
- O projeto não tem `404.html`, então o Pages já faz o fallback de SPA para o `index.html`. Não acrescente um `404.html` em `public/` sem configurar `_redirects`.

## Mapa do código

- `src/main.tsx` monta `StrictMode > AuthProvider > CurrentIAProvider > AgentsProvider > App`.
  - O CSS do `@ejunior95/easy-chat` é importado, mas o widget está comentado. **Não reative sem pedido.**
- `src/App.tsx` monta `ThemeProvider > BrowserRouter > ErrorBoundary > Suspense` e as rotas `lazy()` dentro de `Layout`. `Toaster` e `CookieConsentBanner` ficam fora do `ErrorBoundary`.
- `src/server/api.ts`: a **única** instância Axios e os interceptors.
- `src/contexts/`:
  - `AuthContext` (com os tipos `CurrentUser`, `UserPlan`, `UserCredits` e `UserRole`);
  - `CurrentIAContext` (a IA escolhida para os jogos);
  - `AgentsContext` (nomes e modelos vindos de `find-all-agents`).
- `src/hooks/`: `useAuth` e `useAgentDisplay`/`useAgentsDisplay`, que juntam `IA_CONFIG` com os dados do backend.
- `src/services/`: um arquivo por domínio, com funções async. `src/features/home/home.api.ts` também é service.
- `src/features/<feature>/` existe para `account`, `chat`, `chess`, `hangman`, `home`, `jokenpo`, `rap-battle` e `rpg`. Cada uma tem `components/`, `hooks/`, `types.ts` e `<feature>.constants.ts`.
- `src/pages/`: páginas de rota com `export default`, por causa do `lazy`.
- `src/components/ui/`: primitives do shadcn. Instale com o CLI do shadcn em vez de escrever à mão.
- `src/components/*` fora de `ui/` segue o padrão do shadcn, com nomes em kebab-case (`login-form.tsx`, `theme-provider.tsx`).
- `src/custom-components/`: componentes da app (Layout, Navbar, guards, `FeatureGate`, `CreditsBadge`, `Loader/`, `AudioPlayer`, `GameScoreboard`, `DialogSelectIA` e outros).
- `src/config/navigation.ts` (itens da navbar) e `src/config/legal.ts`. Os textos legais em `src/legal/*.md` são importados com `?raw`.
  - Mudou o conteúdo desses textos? Aumente `TERMS_VERSION` e `LAST_UPDATED` em `legal.ts` **e** `CURRENT_TERMS_VERSION` no backend (`discordia/src/shared/legal.constants.ts`).
  - Hoje o backend só grava `terms_accepted_version` no cadastro e **não** exige novo aceite, apesar do que diz o comentário de `legal.ts`.
- `src/lib/utils.ts` tem o `cn()`. `src/utils/pageMotion.ts` tem as animações de página.

As regras de services/API, rotas/gates, billing, jogos, RPG, rap e home ficam em `.claude/rules/` e carregam sozinhas ao abrir arquivos dessas áreas.

## Convenções

- **Código:**
  - Use componentes funcionais e hooks, com imports internos via `@/`.
  - Componentes e hooks de feature usam **export nomeado**. Páginas usam `export default`.
  - Componentes ficam em arquivos `PascalCase.tsx` e hooks em `useAlgo.ts`. Constantes e tipos da feature ficam nos arquivos da própria feature.
- **Estado:**
  - Estado com lógica fica em `src/features/<f>/hooks/`. Componentes só renderizam.
  - Tudo que é salvo no `localStorage` precisa ser serializável. Ao carregar, **sanitize**: um item salvo como `loading` vira `error`, nunca reinicia o request. Shapes antigos recebem default (ex.: `voiceGender ?? 'male'`).
- **Requests:**
  - Chamadas longas aceitam `AbortSignal`. O hook guarda um `abortRef`, aborta o request anterior quando surge um novo e aborta também ao desmontar.
  - Detecte cancelamento com `axios.isCancel(err)` e não mostre erro nesse caso.
  - Mensagem de erro: `err.response?.data?.message ?? 'Mensagem padrão em pt-BR'`. Mostre com `toast` do `sonner`.
  - 401, 402 e 403 já são tratados globalmente. Não repita esse tratamento.
- **Loading e formulários:**
  - Use `<Loader />` (`@/custom-components/Loader`) para a página inteira e o `Loader2` do lucide com `animate-spin` dentro dos componentes.
  - Formulários usam `onSubmit` + `FormData` / `useState`. Não há react-hook-form nem zod; não introduza sem pedido.
- **Estilo:**
  - Use Tailwind com os tokens de `src/index.css` em vez de cores fixas, e `cn()` para compor classes.
  - Use as primitives do shadcn/Radix antes de criar novas, e CVA para variantes.
  - Ícones de interface vêm de `lucide-react`. Marcas de IA vêm de `@lobehub/icons`, via `IA_CONFIG`.
  - O layout precisa ser responsivo, sem overflow no mobile.
- **Tema:** o provider é próprio, em `@/components/theme-provider` (`useTheme`), e salva a escolha na chave `discordia-theme-select`. Tem light, dark e system.
  - **Não use `next-themes`.** Ele só é importado em `components/ui/sonner.tsx`, sem provider montado, e por isso o Toaster ignora o tema escolhido.
- **Animação:** use `pageMotion` de `src/utils/pageMotion.ts` com `framer-motion` nas transições de página.
- **Textos:** toda a UI é em pt-BR.

## Chat (`src/features/chat`)

- `useChatRounds` controla envio, cancelamento, retry por agente (`askToOne`), voto, limpeza e persistência em `discordia-chat-rounds`.
- Ao recarregar, as respostas que estavam `loading` viram `error`.
- O voto (`voteOnRound`) é otimista. Uma resposta 409 (voto já registrado) mantém o voto local.
- `MAX_QUESTION_LENGTH` fica em `chat.constants.ts`. `AGENTS` e o tipo `AgentIA` ficam em `types.ts`, e `IA_CONFIG` (labels, cores e ícones) fica em `chat.constants.ts`.

## Armadilhas atuais

- O tipo de agente existe em três cópias: `AgentIA` (`features/chat/types.ts`), `CurrentIA` (`contexts/CurrentIAContext.tsx`, que também aceita `''`) e `ScoreboardAgent` (`custom-components/GameScoreboard.tsx`). Mude as três juntas.
- `features/account/types.ts` tem tipos de plano duplicados e sem uso (`PlanId`, `Plan`, `CurrentSubscription`, ...). Use os tipos de `src/services/billing.service.ts`.
- Algumas ações ainda são mock ou placeholder:
  - revogar sessão e excluir conta no `AccountTab`;
  - pagamento, cancelamento e download de fatura na página de assinatura;
  - as preferências de densidade e idioma.
- `Layout` esconde a navbar em `/`, `/login` e `/register`, mas não em `/auth/verify-email`.
- Arquivos grandes: `LandingPage.tsx` (~740 linhas), `Subscription.tsx` (~520), `useRapBattle.ts` (~480), `Profile.tsx` (~480), `useHangmanGame.ts` (~430) e `useRpgCampaign.ts` (~390). Extraia componentes e funções em vez de aumentá-los.
