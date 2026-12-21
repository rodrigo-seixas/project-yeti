# Spec 003: Corridas mais longas, em que a habilidade aumenta o recorde

- **Status:** Fase 1 implementada (2026-12-16); playtest do designer pendente
- **Aprovada pelo designer (2026-12-16):** começar só pela fase 1; montes seguram o Yeti; sem dica de "atrair" no começo.
- **Issue:** #13
- **Depende de:** spec 002 (MVP), sessão de playtest 6

## Problema

Toda corrida termina no mesmo ponto. O designer e dois jogadores externos chegaram, todos, a cerca de 26 s (525–527 m). A aproximação do Yeti depende só do tempo, então nada do que o jogador faz rende terreno. A única habilidade é "não bater". Os jogadores reiniciam algumas vezes, encontram o teto e vão embora. A vontade de jogar de novo ficou em 2/10 e 3/10, e os dois jogadores apontaram a causa: "não é possível ir além" e "não consigo vantagem".

## Objetivo (outcome)

O recorde do jogador cresce com a habilidade dele. Um bom jogador deve bater com frequência quem joga pela primeira vez, e o playtest precisa mostrar isso.

**Métricas de sucesso (próximo playtest, 3 jogadores ou mais):**
- A melhor corrida varia pelo menos 30% entre os jogadores (hoje: 525 contra 527 m).
- A média das melhores corridas fica na faixa de saída do core loop, de 30–90 s (hoje: ~26 s).
- A vontade de jogar de novo tem média de 6/10 ou mais (hoje: 2,5).
- Continua sem nenhuma morte relatada como injusta.

## Restrições decididas

- A captura continua inevitável (P1 #2). As corridas ficam mais longas, não infinitas.
- Só teclado (← →). Nenhum controle novo.
- Uma mecânica nova por vez, com um playtest entre elas.

## Proposta: duas fases

### Fase 1: o Yeti tropeça nos obstáculos (proposta, recomendada primeiro)

Os obstáculos continuam descendo depois de passar pelo esquiador, até chegar à linha do Yeti. O Yeti segue o x do esquiador com atraso. Um jogador que passa raspando numa árvore ou pedra pode levar o Yeti a bater nela.

Por que primeiro: usa obstáculos que já existem, não precisa de arte nova e transforma o perigo que o jogador já lê numa ferramenta. É habilidade pura.

**Histórias de usuário**
1. Como jogador, posso atrair o Yeti para uma árvore ou pedra, para ele tropeçar e ficar para trás, o que me dá mais tempo.
2. Como jogador, vejo e ouço claramente quando o Yeti tropeça, então aprendo o truque sem tutorial.
3. Como jogador, vejo resultados diferentes entre uma corrida cuidadosa e uma corrida esperta, então tenho motivo para tentar de novo.

**Critérios de aceitação**
1. Quando o Yeti, visível e perseguindo, encosta numa árvore ou pedra, ele tropeça. Ele é empurrado para baixo na tela em `YETI_TRIP_PUSHBACK` (proposta: 60 px, cerca de 4–5 s de perseguição) e para de se aproximar por `YETI_TRIP_STUN` (proposta: 1 s).
2. Um Yeti que tropeçou não tropeça de novo durante o atordoamento, para que um único obstáculo não o empurre para fora da tela de uma vez.
3. O Yeti nunca vai mais para trás que a posição inicial (logo abaixo da tela).
4. Feedback: uma pose de tropeço ou um tremor curto, o HUD mostra "YETI TROPEÇOU!" por cerca de 1 s e toca um som curto de tropeço.
5. Montes de neve não fazem o Yeti tropeçar. Proposta: o monte desacelera o Yeti do mesmo jeito que desacelera o esquiador, o que mantém a regra simétrica. Decidir durante a construção.
6. As regras ficam em `src/game/rules.ts` e são cobertas por testes unitários (limite do recuo, atordoamento, sem tropeço duplo).
7. Sem regressões: a justiça no spawn, a pausa, o reinício e o recorde continuam funcionando, `npm test` passa e a performance fica em cerca de 60 fps.

### Fase 2: rampas de salto (proposta, só se a fase 1 não atingir o objetivo)

A rampa é um elemento novo da pista. Passar por ela lança o esquiador: cerca de 1 s no ar, imune a obstáculos e montes, e o Yeti é empurrado para trás.

Ficou para depois porque precisa de um sprite novo, uma pose de salto e regras de spawn. Também corre o risco de adicionar um segundo truque antes de sabermos se o primeiro basta.

## Fora do escopo

- Power-ups, vidas, escudos ou qualquer forma de escapar de vez.
- Ranking online, contas, música.
- Revisões de arte do monte e do esquiador (#14, #15) e redesenho dos sons (#16).
- Yeti adaptativo (#17): rever só se a fase 1 deixar as corridas monótonas.

## Perguntas em aberto

1. Valores de recuo e de atordoamento: ajustar no jogo do próprio designer antes do playtest externo.
2. A aceleração do Yeti mantém o teto de 25 s, ou continua crescendo devagar para que corridas muito longas também terminem? Proposta: manter o teto e observar a duração das corridas no playtest.
3. Os tropeços precisam de uma dica visível de "atrair", por exemplo a sombra do Yeti ou a linha dele marcada na pista? Proposta: sem dica no começo. Adicionar uma só se os jogadores não descobrirem o truque.

## Tasks (fase 1)

1. Regras: estado de `yetiTripPushback` / atordoamento em `rules.ts`, com testes.
2. Colisão entre o Yeti e árvores ou pedras no `RunScene`, com recuo e atordoamento.
3. Feedback: texto no HUD, um som curto de tropeço em `sfx.ts` e uma pose de tropeço ou tremor.
4. Ajustar os valores com um bot e com o jogo do designer, e registrá-los em `game-mechanics.md`.
5. Publicar e fazer o playtest com 3 jogadores ou mais, usando as mesmas 8 perguntas. Registrar a sessão 7.

## Notas da construção (fase 1)

- O Yeti só tropeça quando já está na tela, para que o tropeço pareça obra do jogador e não sorte fora da tela.
- Um bot que só desvia foi pego entre 24,7 e 32,5 s (0–2 tropeços). Um bot que passa raspando nos obstáculos chegou a 28–39 s (1–4 tropeços). Sem tropeços, o teto continua em ~25 s. O bot rodou com as batidas do esquiador desligadas para isolar o Yeti, então esses números são limites superiores: jogadores reais também precisam desviar.
