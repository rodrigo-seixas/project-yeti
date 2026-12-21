# Spec 002: Conclusão do MVP, com menus, recorde, pausa e testes

- **Status:** Implementada (tasks 1–7); playtest pendente
- **Etapa do roadmap:** 5 de 6 (conclusão do MVP)
- **Depende de:** spec 001 (fatia vertical), fechada em 2026-12-16

## Problema

O core loop e o visual estão validados, mas o jogo ainda é um protótipo. Ele começa na hora, sem contexto; a corrida termina com uma linha de texto; nada fica guardado entre uma visita e outra; e nada é testado automaticamente. Também não sabemos se os jogadores querem bater o próprio recorde, e isso define a urgência das mecânicas estacionadas de "fazer as corridas durarem mais".

## Objetivo (outcome)

Um MVP completo e compartilhável, que cumpra os critérios de aceitação do GDD (§17), e um primeiro sinal sobre a motivação para jogar de novo: **os jogadores reiniciam para bater a melhor distância?**

## Fora do escopo

- Mecânicas novas (Yeti contra obstáculos, rampas de salto): estacionadas até o playtest desta spec.
- Ranking online, contas, controles por toque, música, menu de configurações.
- Polimento de arte do esquiador, do monte e dos sons (registrado para depois).

## Histórias de usuário

1. Como jogador novo, vejo uma tela inicial com o nome do jogo, como jogar e como começar, para não ser jogado direto numa corrida.
2. Como jogador, quando a corrida termina vejo por que ela terminou, minha distância, meu tempo e minha melhor distância, para saber como fui.
3. Como jogador que volta, minha melhor distância continua lá depois de recarregar a página, para eu ter um recorde a bater.
4. Como jogador, consigo reiniciar rápido na tela de fim com uma tecla.
5. Como jogador, o jogo pausa se eu trocar de aba ou apertar Esc/P, para eu não perder uma corrida por causa de uma interrupção.
6. Como criador, as regras principais são cobertas por testes automatizados, para que mudanças não quebrem o jogo sem ninguém perceber.

## Critérios de aceitação

1. Tela inicial: título, pitch de uma linha, controles (← → esquiar, Espaço começar/reiniciar, Esc/P pausar) e "aperte Espaço para começar". A corrida só começa depois do Espaço.
2. Tela de fim: causa (batida ou captura pelo Yeti), distância (m), tempo, melhor distância, "NOVO RECORDE" quando ele for batido e "Espaço para jogar de novo".
3. A melhor distância fica salva no `localStorage` entre recarregamentos. O jogo continua funcionando se o armazenamento não estiver disponível (sem travar, com o recorde valendo só para a sessão).
4. Reiniciar começa uma corrida limpa, sem nenhum estado da anterior (critério 9 do GDD).
5. Pausa com Esc/P e automaticamente quando a aba perde o foco; retoma com a mesma tecla ou com Espaço; o tempo e o Yeti param durante a pausa.
6. O HUD mostra a melhor distância durante a corrida.
7. Testes unitários (Vitest) cobrem: formatação do tempo, conversão de distância, justiça no spawn (espaço entre faixas), ritmo do Yeti e armazenamento do recorde (inclusive com armazenamento indisponível). `npm test` passa.
8. Sem erros no console numa sessão representativa; a meta de performance continua cumprida.
9. Playtest com 3–5 pessoas: registrar a melhor corrida, se reiniciaram para bater o recorde sem que ninguém pedisse e quantas corridas jogaram.

## Perguntas em aberto

- P1: A tela inicial também mostra a melhor distância? **Resolvida:** sim, se houver uma (o Rodrigo aprovou a spec em 2026-12-16).
- P2: Manter "PROJECT YETI" como título provisório na tela inicial? **Resolvida:** sim.

## Tasks (pequenas e revisáveis)

1. ~~Extrair as regras puras (formato do tempo, distância, faixas de spawn, velocidade do Yeti) para `src/game/rules.ts`; adicionar o Vitest e os testes.~~ Feito.
2. ~~Módulo de armazenamento do recorde com fallback seguro, mais testes.~~ Feito.
3. ~~Cena da tela inicial.~~ Feito.
4. ~~Tela de fim (causa, distância, tempo, recorde, novo recorde) e reinício.~~ Feito.
5. ~~Pausa (Esc/P, perda de foco) e retomada.~~ Feito.
6. ~~Melhor distância no HUD.~~ Feito.
7. ~~Checar de novo os erros no console e a performance.~~ Feito.
8. Playtest e registro dos resultados.
