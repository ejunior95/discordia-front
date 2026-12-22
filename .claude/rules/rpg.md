---
paths:
  - "src/features/rpg/**"
  - "src/pages/RolePlaying.tsx"
---

# RPG (front)

O fluxo de ponta a ponta, com o backend, está na skill `rpg-pipeline`, na raiz do workspace.

## Estado

- `useRpgCampaign` (`hooks/useRpgCampaign.ts`) é dono da campanha.
- `RpgCampaign` é a fonte da verdade e vai inteira no payload: `id`, `scenario` (`fantasy | sci-fi | horror | custom`), `customPrompt`, `master`, `players`, `turnOrder`, `currentTurnIndex`, `characters`, `turns` e `status`.
- Persistência em `localStorage['discordia-rpg-campaign']` (`RPG_STORAGE_KEY`). `sanitizeLoaded` transforma turnos `loading` em `error` ao carregar.
- `campaign.id` precisa ser estável durante toda a campanha. O backend agrupa estatísticas por ele (`game_id`).
- O RPG não usa `CurrentIAContext`. Os atores vêm de `master` e `players`.

## Fluxo

- `start(...)`:
  - Monta `characters` e `turnOrder` no front; o backend não recalcula nada disso.
  - Com cenário `custom`, valida o `customPrompt` (`rpg-campaign-theme`).
- `submitUserTurn(content, roll?)`:
  - Valida o texto: `rpg-master-narration` para mestre humano, `rpg-player-action` para jogador humano.
  - Cria o turno localmente, sem chamar a IA, e avança `turnOrder`.
- A validação passa pelo helper privado `validateContent`, que chama `validateOrchestratorInput`.
- `generateAITurn()`:
  1. Aborta o turno anterior.
  2. Num jogador IA, rola `d20` + modificador do atributo principal (`rollWithModifier`) e injeta como `roll`.
  3. Chama `askGameAction('rpg', actor, { campaign }, signal)`.
- A resposta traz `response`, `audio_url?` e `voice_id?`.
  - Se o ator é o **mestre**, aplique `parseHpTags(content, characters)` (`rpg.constants.ts`) e `applyHpDeltas`. Só o mestre mexe em HP, e o backend não parseia as tags.
  - Se chegou `voice_id`, grave em `characters[actor].voiceId` via `applyCharacterVoiceId`. Sem isso, o personagem muda de voz a cada turno.
- `pause()` e `resume()` chamam `syncGameStatus('rpg', campaign.id, 'paused' | 'playing')`, com `.catch(() => undefined)`.
  - Sincronize só em transições de estado, nunca a cada turno.

## Áudio

- Renderize `<AudioPlayer>` (`@/custom-components/AudioPlayer`) **somente** quando houver `turn.audioUrl`.
- Uma falha de TTS no backend aborta o turno com erro, que vira `status: 'error'`. A UI permite retry sem resetar a campanha.
- Não guarde o áudio localmente além da URL.

## Plano

- A rota `/rpg` exige a capability `audio`, porque cada turno narrado custa `TTS_RESPONSE`. Não relaxe esse gate só no front.
