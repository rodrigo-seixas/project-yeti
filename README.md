# Project Yeti

**A montanha é sua. Até ela começar a te perseguir.**

Project Yeti é um jogo arcade de esqui para o navegador, com visual 2.5D em low-poly. Você desce uma montanha sem fim, desvia de árvores e pedras e tenta ir o mais longe possível antes que o Yeti te alcance.

**[▶ Jogar agora no navegador](https://rodrigo-seixas.github.io/project-yeti/)** (computador com teclado)

![Uma corrida no Project Yeti: o esquiador desvia de obstáculos até o Yeti alcançá-lo](docs/media/perseguicao.gif)

## Por que este jogo existe

Os jogos de esqui clássicos dos anos 90 tinham algo raro: em dez segundos você entendia tudo e queria jogar de novo. Project Yeti é uma releitura moderna dessa sensação, com personagens, arte, sons e regras próprios.

Também é um projeto de aprendizado. Nunca tinha feito um jogo e quis aplicar aqui o mesmo processo que uso para construir produtos com IA: especificar antes de construir, validar com playtests e decidir com base no que os jogadores fazem.

## Como se joga

| | |
|---|---|
| **← →** | esquiar para os lados |
| **Espaço** | começar e jogar de novo |
| **Esc / P** | pausar (menu: continuar ou sair para o início) |

- **Árvores e pedras** encerram a corrida.
- **Montes de neve** deixam você mais lento.
- **O Yeti** aparece depois de alguns segundos e vai se aproximando. Ninguém escapa para sempre: o desafio é ir mais longe que da última vez.
- **Seu recorde** fica salvo no navegador.

| Tela inicial | Yeti em perseguição | Fim da corrida |
|---|---|---|
| ![Tela inicial](docs/media/tela-inicial.png) | ![Yeti em perseguição](docs/media/yeti-em-perseguicao.png) | ![Fim da corrida](docs/media/fim-de-corrida.png) |

## Os princípios do jogo

1. **Fácil de entender:** dois botões e obstáculos que se reconhecem de longe.
2. **Uma perseguição que dá tensão:** o Yeti pressiona, mas a derrota nunca parece injusta.
3. **Vontade de jogar de novo:** corridas curtas e um recorde para bater.
4. **Visual próprio:** um mundo de inverno low-poly em 2.5D, criado do zero.
5. **Feito para o navegador:** carrega rápido e roda liso no computador.

## Onde estamos

**Fase atual:** MVP pronto, aguardando o playtest com outras pessoas.

| Etapa | Status |
|---|---|
| 1–3. Conceito, protótipo cinza e validação do core loop | Concluído |
| 4. Vertical slice: arte, sons e visual 2.5D | Concluído |
| 5. MVP: telas de início e fim, recorde salvo, pausa e testes | Concluído, playtest em andamento |
| 6. Publicação | Próximo passo |

O que já aprendemos nos playtests:

- Nenhuma morte pareceu injusta, e a distribuição de obstáculos está boa.
- A melhor corrida fica perto de 26 segundos. Isso é curto, e já temos ideias para alongar as corridas.
- O monte de neve foi confundido com uma pedra e precisa de um visual mais claro.

O registro completo está no [diário de playtests](docs/playtest-log.md), e as próximas melhorias estão nas [issues do projeto](https://github.com/rodrigo-seixas/project-yeti/issues).

## Como foi construído

O projeto segue **Spec-Driven Development**. Cada etapa começa com uma spec (problema, histórias de usuário e critérios de aceitação), é construída em pequenos PRs revisáveis e fecha com um playtest. As decisões ficam registradas e separadas das propostas.

- [Specs de cada etapa](specs/)
- [Decisões e perguntas em aberto](docs/decisions-and-open-questions.md)
- [Game Design Document](docs/game-design-document.md)
- [Mecânicas do jogo](docs/game-mechanics.md)
- [Guia visual e de áudio](docs/visual-guidelines.md)
- [Como a arte é gerada](docs/asset-pipeline.md)
- [Metas de performance](docs/performance.md)

Os documentos de detalhe estão em inglês.

## Fora do escopo do MVP

O MVP prova só o core loop: esquiar, desviar, ser perseguido, ver a distância e jogar de novo. Ranking online, contas, controles por toque, monetização e progressão ficam para depois.

## Originalidade

Project Yeti é um projeto original, inspirado no gênero de jogos arcade de esqui com perseguição. Todo o código, a arte (modelos 3D procedurais renderizados como sprites) e os sons (sintetizados no próprio código) foram criados para este projeto.

## Para quem quer rodar o código

Feito com **Phaser 3**, **TypeScript** e **Vite**, com testes em **Vitest**.

```bash
npm install
npm run dev    # jogar localmente
npm test       # testes automatizados
npm run build  # build de produção
```
