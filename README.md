# discordIA Frontend

Um chat competitivo entre as principais IAs do mercado, disputando para dar a melhor resposta para as suas perguntas.

## Sobre

discordIA é uma arena digital onde múltiplos modelos de IA respondem à mesma pergunta. O usuário compara as respostas, vota nas melhores, pode repetir a consulta de uma IA específica e acompanha o vencedor de cada rodada.

O frontend também reúne áreas protegidas para jogos, batalha de rima, RPG, dashboard, perfil, assinatura, créditos e configurações. Recursos sensíveis a plano usam gates de capacidade retornados pelo backend.

## Stack

- React 19
- TypeScript
- Vite 6
- TailwindCSS 4
- shadcn/ui + Radix UI
- React Router 7
- Axios com autenticação por cookies
- Framer Motion, Recharts e Sonner
- React Three Fiber/Three.js para elementos 3D
- pnpm

## Requisitos

- Node.js 22.16 (versão em `.node-version`; o `package.json` aceita Node 20 ou superior)
- pnpm 10.24.0 ou superior
- Backend do discordIA disponível e configurado para autenticação por cookies
- `VITE_API_BASE_URL` apontando para a API

## Variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto com as variáveis abaixo:

```env
VITE_API_BASE_URL=http://localhost:3000
VITE_FLAG_ISWORKING=false
```

`VITE_API_BASE_URL` é obrigatória. A aplicação falha na inicialização se ela não estiver definida.

`VITE_FLAG_ISWORKING=true` exibe a página temporária de criação (`PageCreating`) na landing, no login, no cadastro e em `/auth/verify-email`. É um modo de manutenção geral, não uma feature flag por funcionalidade.

## Instalação

```bash
pnpm install
```

## Scripts

```bash
pnpm run dev      # inicia o servidor Vite em desenvolvimento
pnpm run build    # executa typecheck com tsc e gera build de produção
pnpm run lint     # valida o código com ESLint (não altera arquivos)
pnpm run preview  # serve localmente o build de produção
```

Para validar só o que mudou: `pnpm exec eslint <arquivos>`.

## Estrutura principal

```text
src/
  App.tsx                    # rotas, lazy loading e proteção de páginas
  main.tsx                   # bootstrap com StrictMode, AuthProvider, CurrentIAProvider e AgentsProvider
  config/navigation.ts       # itens e capacidades usados na navegação principal
  config/legal.ts            # versão (TERMS_VERSION) e placeholders dos textos legais em src/legal/*.md
  contexts/AuthContext.tsx   # autenticação, plano, capacidades e créditos
  contexts/CurrentIAContext.tsx # IA escolhida para os jogos de uma IA
  contexts/AgentsContext.tsx # nomes e modelos das IAs vindos de GET /find-all-agents
  components/theme-provider.tsx # tema light/dark/system
  custom-components/         # layout, navbar, guards, gates e componentes do app
  features/chat/             # experiência principal do chat competitivo
  features/home/             # dashboard, leaderboard e atividades recentes
  features/account/          # perfil, preferências, billing e estatísticas do usuário
  features/chess/            # xadrez com chess.js e react-chessboard
  features/hangman/          # forca com contextos chooser/guesser
  features/jokenpo/          # jokenpô contra IA
  features/rap-battle/       # batalha de rima com polling de música
  features/rpg/              # campanha RPG com narração opcional
  pages/                     # páginas de rota
  server/api.ts              # instância Axios compartilhada
  services/                  # chamadas HTTP para auth, usuário, agentes, IA, billing, créditos, stats e áudio
```

## Rotas

- Públicas: `/`, `/login`, `/register`, `/auth/verify-email`
- Legais, sem guard: `/terms`, `/privacy`, `/cookies`
- Protegidas: `/home`, `/chat`, `/games`, `/games/chess`, `/games/jokenpo`, `/games/hangman`, `/rap-battle`, `/rpg`, `/profile`, `/settings`, `/subscription`
- Fallback: `*` renderiza a página `NotFound`

As páginas protegidas usam `ProtectedRoute`. Login, cadastro e verificação de e-mail usam `PublicRoute` quando a aplicação não está em modo de página em criação.

Xadrez, jokenpô e forca redirecionam para `/games` quando nenhuma IA foi escolhida (`CurrentIAContext`, salvo em `localStorage['currentIA']`).

As rotas abaixo também usam `FeatureGate`:

- `/chat`: capacidade `chat`
- `/games`, `/games/chess`, `/games/jokenpo`, `/games/hangman`, `/rap-battle`: capacidade `games`
- `/rpg`: capacidade `audio`

O frontend esconde ou redireciona recursos indisponíveis, mas o backend continua sendo a fonte de verdade para autorização.

## Chat competitivo

O chat vive em `src/features/chat` e funciona por rodadas:

- `useChatRounds` controla envio, cancelamento, retry, votos, vencedor e persistência em `localStorage`.
- `askToAll(question, signal)` consulta ChatGPT, Gemini, DeepSeek e Grok em uma única rodada e recebe `roundId`.
- `askToOne(question, agent)` refaz a resposta de uma IA específica.
- `voteOnRound(roundId, agent)` registra no backend a IA vencedora escolhida pelo usuário. O voto é otimista, e um `409` (voto já registrado) mantém o voto na tela.
- Cada resposta possui estado `loading`, `success` ou `error`.
- Rodadas reabertas com respostas pendentes são marcadas como erro, sem reiniciar requests antigas.

Chamadas de chat e jogos consomem créditos. Saldo e erros de plano são tratados pelo interceptor global em `src/server/api.ts`.

## Jogos

Todos os jogos chamam `askGameAction(context, agent, payload, signal?)`, mantendo payloads serializáveis e alinhados com o backend.

- Xadrez usa `chess.js` e `react-chessboard`; regras não devem ser reimplementadas manualmente.
- Jokenpô envia histórico de rodadas `{ user, ai }`.
- Forca usa contextos `hangman-chooser` e `hangman-guesser`.
- RPG suporta cenários `fantasy`, `sci-fi`, `horror` e `custom`. Turnos de mestre IA e de jogadores IA podem trazer `audio_url`. Os jogadores IA também recebem `voice_id`, que é salvo no personagem para manter a mesma voz.
- Batalha de rima usa dois agentes, três rounds, retries e pode receber `musicTaskId` para polling em `src/services/audio.service.ts`. Quando pronta, a música traz `lyricsTimings` para o karaokê. Os votos da batalha são calculados só no frontend e não entram no ranking do backend.
- Textos livres (tema do RPG ou do rap, palavra e categoria da forca, narração e ações do RPG) podem ser validados antes do envio com `validateOrchestratorInput`, que chama `POST /orchestrator/validate`.

Cada jogo salva seu estado em `localStorage`, numa chave própria com prefixo `discordia-` definida no `<feature>.constants.ts` (ex.: `discordia-chess-game`, `discordia-rpg-campaign`).

## Integração com backend

A instância Axios fica em `src/server/api.ts` e usa:

- `baseURL` a partir de `VITE_API_BASE_URL`
- `withCredentials: true` para cookies de autenticação
- interceptor de `401` que redireciona para `/login` fora das rotas públicas

Endpoints usados atualmente:

- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/me`
- `POST /auth/verify-email`
- `POST /auth/resend-verification`
- `POST /users`
- `PATCH /users/:id` (multipart com avatar ou JSON para dados de perfil)
- `GET /find-all-agents`
- `POST /ask-to-all`
- `POST /ask-to-one`
- `POST /rounds/:id/vote`
- `POST /ai/game-action`
- `POST /orchestrator/validate`
- `POST /stats/game-status`
- `GET /billing/plans`
- `GET /billing/subscription/me`
- `GET /billing/invoices/me`
- `GET /billing/payment-method/me`
- `GET /credits/me`
- `GET /credits/me/transactions`
- `GET /stats/home`
- `GET /stats/me`
- `GET /stats/me/rounds`
- `GET /music/rap-verse/:taskId/status`

O interceptor também:

- atualiza o saldo exibido quando o backend envia `X-Credits-Balance`. Hoje a API quase nunca envia esse header e o CORS não o expõe; use `refreshCredits()` quando o saldo precisar estar certo logo após uma ação cobrada;
- redireciona `401` para `/login` fora de rotas públicas;
- mostra toast e link para `/subscription` em `402/INSUFFICIENT_CREDITS`;
- mostra toast e link para `/subscription` em `403/FEATURE_NOT_ALLOWED`.

## Planos, créditos e assinatura

O usuário autenticado retornado por `/auth/me` inclui `plan` e `credits`. O `AuthContext` expõe:

- `hasCapability(capability)` para `chat`, `games`, `audio` e `music`;
- `refreshCredits()` para recarregar saldo;
- `setCreditsBalance()` para refletir o header `X-Credits-Balance`.

A página `/subscription` usa `useBilling()` para carregar planos, assinatura, faturas e método de pagamento. `CreditsBadge` mostra saldo ou status ilimitado na navegação e aponta para assinatura.

Roles `admin` e `beta_tester` devem aparecer como acesso total/ilimitado, em paridade com o backend.

## Dashboard e estatísticas

- `/home` usa `src/features/home` e `GET /stats/home` para totais, leaderboard, IA da semana, gráfico semanal e atividades recentes.
- Áreas de conta usam `useChatStats()` com `GET /stats/me` e `GET /stats/me/rounds`.

## Padrões de desenvolvimento

- Use imports internos com o alias `@/`.
- Componentes reutilizáveis de UI ficam em `src/components/ui`.
- Componentes específicos da aplicação ficam em `src/custom-components` ou dentro da feature correspondente.
- Novas features com estado e componentes próprios devem preferir `src/features/<feature>`.
- Use `cn()` de `src/lib/utils.ts` para compor classes Tailwind.
- Use `lucide-react` para ícones de interface e `@lobehub/icons` para ícones das IAs.
- O tema usa o provider próprio de `src/components/theme-provider.tsx` (`useTheme`), salvo em `localStorage['discordia-theme-select']`. Não use `next-themes`.
- Novas rotas devem ser importadas com `lazy()` em `App.tsx` e protegidas conforme o tipo de acesso.
- Recursos por plano devem ter `FeatureGate` e `requiresCapability` na navegação quando aparecerem no menu principal.
- Preserve a normalização de respostas em `main.service.ts`, pois a API pode retornar `{ response }` ou `{ [agent]: { response } }`.
- Ao mudar formatos persistidos em `localStorage`, sanitize estados antigos e transforme `loading` abandonado em erro/estado neutro.

## Observações

O projeto ainda não possui scripts de teste configurados no `package.json`. Hoje a validação disponível é feita com `pnpm run build` (que inclui o typecheck `tsc -b`) e `pnpm run lint`, que passa sem erros, com alguns avisos de `react-refresh` e `react-hooks/exhaustive-deps` que já existiam.

## Autor

- [Edvaldo de Ramos Junior](https://www.linkedin.com/in/deved-jr100/)
