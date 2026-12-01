---
paths:
  - "src/features/rap-battle/**"
  - "src/services/audio.service.ts"
  - "src/pages/RapBattle.tsx"
---

# Batalha de rima (front)

O fluxo de ponta a ponta, com a cobrança e a Sunor, está na skill `rap-battle-pipeline`, na raiz do workspace.

## Estado

- `useRapBattle` é dono da batalha. A persistência fica em `localStorage['discordia-rap-battle']` (`RAP_BATTLE_STORAGE_KEY`), e `TOTAL_ROUNDS = 3` vem de `rap.constants.ts`.
- `start({ contenders, theme, voiceGender })` cria a batalha com um `id` estável, que é o `battleId`.
- Batalhas antigas sem `voiceGender` recebem `'male'` ao carregar. Mantenha esse tipo de default ao mudar o formato.
- Ao carregar, versos `loading` viram `error`.

## Verso

- Payload de `askGameAction('rap-battle', agent, payload, signal)`:
  - `battleId`, `agent`, `opponent`, `theme`, `roundIndex` (1–3) e `voiceGender`;
  - `previousOpponentVerse` e `previousOwnVerse`, quando houver.
- Sem `battleId`, as estatísticas contam cada verso como uma batalha.
- A resposta é **plana**: `{ response, roundId, musicTaskId?, musicStatus: 'pending' | 'failed', musicError?, creditsCharged? }`. `creditsCharged` são créditos da Sunor, não do usuário.
- O estado do verso (`loading | success | error`) e o da música (`audioStatus`) são **independentes**. Se a música falhar, o verso continua valendo para voto.
- O voto hoje é **só local**: `voteVerse(roundIndex, agent)` alterna `votes` entre 0 e 1 no verso e zera o do oponente. O vencedor de cada round e da batalha é calculado no front (`RapBattleArena` e `RapBattleResult`).
  - O `roundId` que o backend devolve é descartado, então votos de rap **não entram no ranking** (`wins`).
  - Para levar o voto ao ranking: guarde o `roundId` em cada verso e chame `voteOnRound(roundId, agent)`, o mesmo endpoint do chat (409 se já votou). Ele não permite trocar o voto, ao contrário do toggle atual.

## Música

- `pollRapMusic(taskId, { onReady, onError, signal, intervalMs = 5000, timeoutMs = 360000 })`:
  - Devolve uma função `stop` e ignora erros de rede entre as tentativas.
  - Os status são `processing`, `ready` (com `audio_url`, `lyricsTimings?` e `karaokeStatus?`) e `failed`.
- `startMusicPolling` guarda as funções `stop`. Ao montar, retoma o polling dos versos com `musicTaskId` ainda pendente, porque a task continua viva no backend.
  - Pare todos os pollings ao desmontar ou resetar.
  - Não retome o polling de um verso que já tem `audioUrl`.
- O polling é gratuito. A música custa `MUSIC_GEN` (15), cobrado no backend no momento do verso.
- O karaokê usa `lyricsTimings` e `karaokeStatus`. Se o alinhamento falhar, o áudio continua tocando normalmente.

## Plano

- A rota `/rap-battle` exige `games`. Porém a música cobra `MUSIC_GEN`, cuja capability é `music`, e o backend hoje não checa isso em cobrança manual.
- Mudanças no gate ou na cobrança precisam ser decididas junto com o backend (ver `discordia/.claude/rules/credits-billing.md`).

## Lint atual

- Os avisos de `exhaustive-deps` sobre `startMusicPolling` em `useRapBattle.ts` já existiam.
- Se for mexer nesses `useCallback`, prefira resolver a dependência (estabilizar `startMusicPolling`) a silenciar o aviso.
