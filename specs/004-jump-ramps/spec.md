# Spec 004: Rampas de salto

- **Status:** Aprovada pelo designer (2026-12-20), em implementação
- **Issue:** #31 (continua a fase 2 da spec 003)
- **Depende de:** spec 003 fase 1 (Yeti tropeça), sessão de playtest 9

## Problema

Na rodada 2, os jogadores pararam depois de cerca de 5 partidas porque o jogo "ficou repetitivo e sem muitas opções". Quando o Yeti aparece, a única coisa a fazer é desviar e atraí-lo para os obstáculos. Sem que ninguém sugerisse, três testadores pediram a mesma coisa: passar por cima de algo para acelerar, uma "tampa de gelo" para sair voando e a possibilidade de pular. Um deles notou que, com o Yeti muito perto, não dá tempo de atraí-lo para uma pedra.

## Objetivo (outcome)

Dar ao jogador uma segunda ação durante a perseguição, para a corrida ficar menos repetitiva, **sem deixar a fuga fácil**.

As rampas entram **sozinhas, sem o Yeti bravo (#25)**, para o próximo playtest medir o efeito delas isoladamente (decisão do designer, 2026-12-20).

**Métricas de sucesso (próximo playtest, 3 ou mais jogadores):**
- Os jogadores citam as rampas por conta própria como algo a fazer (meta: a maioria).
- "Repetitivo" deixa de ser o principal motivo para parar.
- Partidas por jogador continuam em 5 ou mais, e a nota para compartilhar continua em 7/10 ou mais.
- Ninguém diz que ficou fácil demais ("pular é roubado"), e continua sem mortes injustas.

## Restrições decididas

- A captura continua inevitável: a rampa dá tempo, nunca uma fuga.
- Só teclado (← →). Passar pela rampa dispara o salto automaticamente, sem tecla nova.
- O ganho da rampa é menor que o de um tropeço do Yeti, para que atrair o Yeti continue sendo a habilidade principal.
- **As rampas só aparecem a partir dos 20 s de corrida** (decisão do designer, 2026-12-20).

## Histórias de usuário

1. Como jogador, vejo rampas de gelo na pista, claramente diferentes dos obstáculos e dos montes, e sei que posso passar por cima delas.
2. Como jogador, quando passo por uma rampa, salto, voo por cima de tudo por um instante e ganho um pouco de distância do Yeti.
3. Como jogador, vejo e ouço claramente o salto e a aterrissagem, então a sensação é boa e quero achar a próxima rampa.
4. Como jogador, ainda preciso escolher: ir atrás de uma rampa pode me custar uma boa linha para atrair o Yeti.

## Regras (valores aprovados como ponto de partida, ajustáveis jogando)

| Regra | Valor |
|---|---|
| Início | A partir dos 20 s de corrida |
| Frequência | Uma rampa a cada 7–10 s |
| Posição | Uma faixa própria na fileira, a pelo menos `MIN_LANE_GAP` dos obstáculos, para nunca ficar bloqueada |
| Gatilho | O esquiador passa por cima da rampa (mesmo teste de colisão dos obstáculos) |
| Tempo no ar | 1,3 s (era 900 ms, revisado em #39). No ar, o esquiador fica imune a árvores, pedras e montes |
| Altura do salto | Pico de 42 px (era 30 px, revisado em #39) |
| Aterrissagem | 150 ms de tolerância depois de aterrissar, para que pousar na borda de um obstáculo não seja batida instantânea |
| Boost | No ar, a velocidade de descida é × 1,4 (mais distância) |
| Yeti | Recua 30 px na decolagem (metade dos 60 px de um tropeço) e não se aproxima enquanto o esquiador está no ar |
| Yeti e rampas | O Yeti passa por cima das rampas sem efeito |
| Direção | Funciona normalmente no ar |

## Critérios de aceitação

1. As rampas surgem a partir dos 20 s, na frequência acima, nunca se sobrepõem aos obstáculos da fileira e usam escala e ordenação de profundidade como os outros objetos.
2. Passar por uma rampa inicia um salto. Durante o salto, o esquiador ignora colisões, desce mais rápido e o Yeti não ganha terreno.
3. Na decolagem, o Yeti recua 30 px, nunca além da posição inicial.
4. Feedback: sprite de rampa de **neve compactada**, quase de frente para o esquiador, com montes de neve fofa nas laterais e sulcos azulados no sentido do salto, maior que os obstáculos e diferente do monte de neve redondo (revisado em #39: antes era uma cunha de gelo azul, na diagonal), visual de salto (esquiador erguido, com sombra na neve), "SALTO!" na área de mensagens do HUD, e um som de decolagem e outro de aterrissagem.
5. As regras (início, tempo no ar, tolerância, boost, recuo) ficam em `src/game/rules.ts`, com testes unitários.
6. Sem regressões: a mistura de obstáculos continua 40/40/20, e tropeços, pausa, reinício, recorde e alarme continuam funcionando. `npm test` passa e a performance segue em cerca de 60 fps.

## Fora do escopo

- Yeti bravo (#25): vem depois deste playtest.
- Bônus de pontos, moedas ou manobras no ar.
- Controles novos ou tecla de pulo.
- Celular (#30), novo visual do esquiador (#15) e novos sons (#16).

## Perguntas em aberto

1. ~~As rampas começam no segundo 0 ou só com o Yeti?~~ **Decidido:** a partir dos 20 s.
2. 30 px de recuo é demais com rampas a cada 7–10 s? Ajustar jogando. Se ficar "roubado", reduzir primeiro o recuo e depois a frequência.

## Tasks

1. Regras e testes: início, tempo no ar, tolerância, multiplicador de boost e recuo do Yeti em `rules.ts`.
2. Modelo da rampa em `procedural-models.js`, renderizado em `public/sprites/ramp.png`.
3. Rampas no `RunScene`: timer e faixa próprios, desviando dos obstáculos da fileira.
4. Estado de salto no `RunScene`: gatilho, imunidade, boost, pausa e recuo do Yeti, tolerância na aterrissagem.
5. Feedback: visual do salto (esquiador erguido e sombra), mensagem "SALTO!", sons de decolagem e aterrissagem em `sfx.ts`.
6. Ajustar com um bot e com o jogo do designer, registrar os valores em `game-mechanics.md` e publicar.
7. Playtest com 3 ou mais jogadores usando as perguntas da rodada 2. Registrar a sessão 10.

## Revisão 1 (2026-12-21, #39)
Ajustes pedidos pelo designer depois de jogar a primeira versão:
- **Salto:** tempo no ar de 900 ms para **1,3 s**.
- **Feedback:** o esquiador salta mais alto (pico de 30 px para **42 px**).
- **Rampa:** mais reta (de frente para o esquiador), com visual de **neve** em vez de "madeira azul", e um pouco maior (largura de 66 px para **80 px**, área de acionamento de 28 para 32 px).

Efeito esperado: com 1,3 s no ar, o Yeti fica parado por mais tempo e o esquiador anda ×1,4 por mais tempo. Cada rampa vale cerca de 45% a mais de vantagem. Observar no playtest se ficou fácil demais. Se ficar, reduzir primeiro o recuo do Yeti (30 px).


## Revisão 2 (2026-12-21, #41)
- **Bug corrigido:** uma fileira de obstáculos podia nascer em cima de uma rampa recém-criada. Agora as fileiras evitam a faixa das rampas que ainda estão no alto da pista.
- **Rampa:** um pouco mais azul e 10% maior (88 px de largura, acionamento de 35 px).
