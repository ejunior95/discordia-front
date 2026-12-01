---
paths:
  - "src/features/chess/**"
  - "src/features/jokenpo/**"
  - "src/features/hangman/**"
  - "src/features/rpg/**"
  - "src/features/rap-battle/**"
  - "src/pages/Games.tsx"
  - "src/pages/Chess.tsx"
  - "src/pages/Jokenpo.tsx"
  - "src/pages/Hangman.tsx"
  - "src/pages/RapBattle.tsx"
  - "src/pages/RolePlaying.tsx"
  - "src/custom-components/GameScoreboard.tsx"
  - "src/custom-components/GameCard.tsx"
---

# Jogos: regras comuns

## Chamada à IA

- Toda jogada da IA passa por `askGameAction(context, agent, payload, signal?)` (`src/services/main.service.ts`), que chama `POST /ai/game-action`.
- O payload tem que bater com o parser do backend (`discordia/src/utils/gamePromptBuilders.ts`):

| Contexto | Payload |
|---|---|
| `chess` | `fen`, `pgn`, `side: 'w' \| 'b'`, `level`, `lastInvalid?` |
| `jokenpo` | `history: { user, ai }[]` com `rock \| paper \| scissors` |
| `hangman-chooser` | `category`, `usedWords` |
| `hangman-guesser` | `category`, `pattern`, `wrongLetters`, `triedLetters` |
| `rap-battle` | ver `.claude/rules/rap-battle.md` |
| `rpg` | `{ campaign }`; ver `.claude/rules/rpg.md` |

- A resposta normalizada traz `response` e, conforme o contexto, `roundId`, `audio_url`, `voice_id` ou `musicTaskId`/`musicStatus`.
- Cada ação de jogo custa `GAME_ACTION` e passa pelo `OrchestratorGuard`. Uma entrada bloqueada retorna 400 com `message`.
- Para validar um texto livre **antes** de enviar (tema, palavra, narração), use `validateOrchestratorInput(kind, text, metadata?, signal?)`, que retorna 422 quando bloqueia. A forca e o RPG já fazem isso.

## Estado e persistência

| Feature | Chave no `localStorage` | Constantes |
|---|---|---|
| chess | `discordia-chess-game` | `chess.constants.ts` |
| jokenpo | `discordia-jokenpo-game` | `WIN_SCORE = 3`, `MAX_ROUNDS = 5` |
| hangman | `discordia-hangman-game` | `MAX_WRONG = 6`, `TOTAL_WORDS = 3` (o arquivo é `hangman.constants.tsx`) |
| rap-battle | `discordia-rap-battle` | `TOTAL_ROUNDS = 3` (`rap.constants.ts`) |
| rpg | `discordia-rpg-campaign` | `rpg.constants.ts` |

- Uma chave por feature, definida no `<feature>.constants.ts`. Não compartilhe chave entre features.
- Salve só estado serializável. Ao restaurar, sanitize: o que estava `loading` vira `error` (ou estado neutro) e **nunca** dispara o request de novo. Shapes antigos recebem defaults.
- Use os limites das constantes; não escreva os números no componente.

## Cancelamento

- Cada hook guarda um `abortRef`. Antes de uma nova jogada da IA, ele aborta a anterior; também aborta ao desmontar ou resetar.
- Cancelamento (`axios.isCancel`) não é erro de UI.

## Regras específicas

- Xadrez: a legalidade vem do `chess.js` e o tabuleiro do `react-chessboard`. Não reimplemente as regras. Lance inválido da IA volta ao backend como `lastInvalid`.
- Jogos de uma IA (xadrez, jokenpo, forca) usam a IA de `CurrentIAContext` e redirecionam para `/games` sem ela.
- O placar usa `GameScoreboard`. O tipo `ScoreboardAgent` dali é uma das três cópias do tipo de agente.
- Um contexto de jogo novo pede mudanças nos dois repos: use a skill `/add-game-context`.
