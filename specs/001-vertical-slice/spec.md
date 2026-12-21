# Spec 001: Fatia vertical, com arte real sobre o core loop validado

- **Status:** Implementada; fecha depois da nova checagem do monte de neve
- **Etapa do roadmap:** 4 de 6 (fatia vertical)
- **Depende de:** validação do core loop (playtests 1–3, ver `docs/playtest-log.md`)

## Problema

O graybox provou que o loop funciona. Os jogadores acharam ok os obstáculos, o movimento lateral e a perseguição do Yeti, e ninguém sentiu uma morte injusta (corrida média de ~25 s). Mas ele é feito de formas geométricas. Ainda não sabemos se o visual confirmado (low-poly 3D pré-renderizado em sprites, pista 2.5D em trapézio) mantém o jogo legível, nem quanto nos custa produzir essa arte. As duas coisas são riscos para o MVP.

## Objetivo (outcome)

Responder duas perguntas com o menor build possível:
1. **Legibilidade:** com arte real, o jogador ainda distingue na hora o esquiador, o Yeti, os obstáculos e a neve livre, na velocidade do jogo?
2. **Custo de produção:** conseguimos produzir um conjunto completo de sprites com o pipeline confirmado num tempo razoável, para que a arte do MVP não vire gargalo?

## Fora do escopo

- Mecânicas novas (Yeti contra obstáculos, rampas de salto): estacionadas, ver o registro de decisões.
- Telas de início e de fim, recorde salvo, menus (etapa 5 do roadmap).
- Música, cenário decorativo além da pista, vários biomas, celular.
- 3D em tempo real no navegador.

## Histórias de usuário

1. Como jogador, vejo um esquiador reconhecível que se inclina quando eu viro, então os controles parecem de esqui.
2. Como jogador, reconheço árvores, pedras e montes de neve num relance, e os montes parecem claramente "mais macios" que árvores e pedras.
3. Como jogador, vejo um Yeti original, e a aproximação dele fica óbvia antes de me pegar.
4. Como jogador, ouço sons diferentes para uma batida, para o Yeti chegando perto e para a captura.
5. Como designer, tenho um jeito repetível e documentado de levar um modelo 3D até um sprite no jogo.

## Escopo (lista de assets)

| Asset | Quadros / variações | Notas |
|---|---|---|
| Esquiador | reto, inclinado à esquerda, inclinado à direita; caído | Cor de destaque viva |
| Yeti | corrida (2–4 quadros); pose de captura | Design original, não a criatura do SkiFree |
| Árvore | 2 variações | Encerra a corrida |
| Pedra | 2 variações | Encerra a corrida |
| Monte de neve | 1 variação | Desacelera; precisa parecer macio |
| Pista | textura/tom de neve para o trapézio | Manter a faixa jogável limpa |
| Áudio | batida, aviso do Yeti, captura | Original ou com licença adequada |

## Critérios de aceitação

1. Todas as formas provisórias foram trocadas por sprites do pipeline confirmado (modelo 3D → render offline → sprite sheet → Phaser).
2. As caixas de colisão continuam iguais às do graybox: a arte não muda a jogabilidade. O contorno visual de cada sprite bate com a área de colisão o bastante para nenhum testador dizer "eu não encostei".
3. Os sprites mudam de escala com a profundidade na pista em trapézio, como no graybox.
4. Os três sons tocam nos seus eventos.
5. Todo asset tem fonte e licença registradas em `docs/asset-sources.md`. Nada vem do SkiFree.
6. O jogo continua dentro da meta de performance (60 fps no Chrome, Edge e Firefox de desktop; carregamento < 3 s).
7. Playtest com 3–5 pessoas: ninguém confunde o monte com pedra ou árvore, todos percebem o Yeti antes da captura, e o tempo médio de corrida não cai em relação ao graybox (~25 s).
8. O pipeline fica documentado em `docs/asset-pipeline.md`, para ser repetido no MVP.

## Perguntas em aberto

- **P1 — Fonte dos assets: decidida em 2026-12-16 → opção (a).** Pacotes low-poly CC0 gratuitos para árvores, pedras e monte (licença conferida e registrada por pacote); esquiador e Yeti originais, modelados por nós no Blender com ajuda de IA. Pode ser trocado por arte encomendada depois. **Revisado em 2026-12-16:** os obstáculos são modelos procedurais nossos (o Rodrigo gostou da árvore); os pacotes CC0 ficam como plano B.
  - (a) Pacotes low-poly CC0 gratuitos para árvores, pedras e monte, mais esquiador e Yeti originais feitos por nós no Blender com ajuda de IA. A mais barata; a licença precisa ser conferida pacote a pacote.
  - (b) Encomendar tudo a um artista. A mais consistente; custa dinheiro e tempo.
  - (c) Ferramentas de IA texto-para-3D para tudo, com limpeza no Blender. Rápida; a qualidade e os termos de licença variam por ferramenta.
- **P2:** resolução dos sprites e número de ângulos de rotação (provavelmente 1 ângulo, já que a câmera é fixa).
- **P3 — Fonte do áudio: resolvida em 2026-12-16.** Sintetizado no código (Web Audio), coerente com a decisão de assets próprios.

## Tasks (pequenas e revisáveis)

1. ~~Decidir P1 (fonte dos assets).~~ Feito: pacotes CC0 + esquiador e Yeti nossos.
2. ~~Spike do pipeline com uma árvore: modelo → render → sprite → no jogo. Documentar os passos.~~ Feito com uma árvore procedural provisória; ver `docs/asset-pipeline.md`. Trocar pela árvore CC0 quando o pacote estiver disponível.
3. ~~Árvores, pedras e monte no jogo.~~ Feito com modelos procedurais nossos.
4. ~~Esquiador com poses de inclinação.~~ Feito: poses reto, esquerda, direita e caído.
5. ~~Yeti correndo + captura.~~ Feito: ciclo de corrida em dois quadros, pose de captura, cresce quando chega perto da câmera.
6. ~~Visual da pista.~~ Feito: gradiente atmosférico, bancos de neve suaves, floresta decorativa fora da pista (sem colisão, tom enevoado), painéis do HUD.
7. ~~Três sons.~~ Feito: batida, aviso do Yeti (quando a perseguição começa) e captura, sintetizados com Web Audio.
8. Documento de fontes e licenças dos assets.
9. ~~Medir a performance.~~ Feito no Chromium: ~60 fps, carregamento estimado em ≈1 s; Firefox e Edge ainda a confirmar (ver `docs/performance.md`).
10. ~~Playtest e registro dos resultados.~~ Feito (playtest log, sessão 5). A confusão entre monte e pedra foi corrigida; falta a nova checagem.
