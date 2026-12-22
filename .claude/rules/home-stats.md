---
paths:
  - "src/features/home/**"
  - "src/services/stats.service.ts"
  - "src/pages/Home.tsx"
---

# Home e ranking (front)

## Dados

- `useHomeSnapshot(scope)` chama `getHomeSnapshot(scope)` (`home.api.ts`), que faz `GET /stats/home`, com `?scope=user` no escopo do usuário.
- O switch "Globais / Minhas" de `pages/Home.tsx` só troca o `scope`. A UI consome sempre o mesmo `HomeSnapshot`.
- `HomeSnapshot` (`home.types.ts`) precisa refletir 1:1 o retorno de `StatsService.getHomeSnapshot` no backend.
  - Ao mudar `totals`, `leaderboard`, `iaOfWeek`, `weekly` ou `recent`, mude o backend (`getHomeSnapshot` e `recompute`), os tipos e os componentes na mesma tarefa.
- `stats.service.ts` (`stats/me` e `stats/me/rounds`) é do perfil. Não use na home.
- Não guarde o snapshot em cache nem no `localStorage`: ele muda a cada voto e a cada jogo.

## Leitura correta dos números

- Só existe vitória quando o backend gravou `winner_agent` e `voted_at`. Em `RecentActivityItem`, `winner: null` quer dizer round sem voto.
- `rapBattles` e `rpgCampaigns` em `totals` contam **partidas** (`game_id`), não turnos. `miniGames` conta rounds de chess, jokenpo e hangman.
- `iaOfWeek` usa uma janela móvel de 7 dias e pode ser `null`; trate o estado vazio (o `IAOfTheWeekCard` já trata).
- O winrate é `wins / rounds`. Não calcule por `votes`, que pode divergir em snapshots antigos.

## Componentes

- `LeaderboardCard`:
  - Ordena por `wins` (desc) e mostra medalha no top 3, ícone e label via `IA_CONFIG`/`useAgentDisplay`, `wins`, uma barra proporcional, `wins/rounds` em %, `rounds` e uma chama quando `streak >= 3`.
  - `votes` e `lastWinAt` existem no tipo, mas não são exibidos.
- `StatsOverview` mostra os cards de `totals`. Uma métrica nova de `totals` precisa de um card aqui.
- As cores dos gráficos ficam em `home.constants.ts` e os gráficos usam `recharts`.
- Mostre loading e erro com os estados que já existem em `Home.tsx`. Não renderize sem `data`.
