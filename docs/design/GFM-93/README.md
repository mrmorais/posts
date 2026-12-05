# GFM-93 — Proposta de redesign do blog

**Projeto:** Personal Blog — [posts.mrmorais.com](https://posts.mrmorais.com)
**Autor da proposta:** Product Designer, squad New Blog Team
**Data:** 5 de dezembro de 2026
**Status:** proposta para validação técnica e de conteúdo; 6 decisões de design fechadas e 4 pendências do autor (seção 16).
**Escopo:** direção de experiência, arquitetura de informação, design system e critérios de aceite. **Sem implementação no tema.**

---

## 1. Sumário executivo

O blog tem conteúdo e voz. O que falta é uma interface que deixe esse conteúdo respirar e ser encontrado.

Hoje o site usa o tema `book`, uma metáfora de livro que se sobrepõe ao blog: uma sidebar com todo o arquivo em ano/mês, um índice de página duplicado, uma home que mistura apresentação pessoal, publicações, model zoo, projetos e status do home lab, e uma página de artigo sem data, tempo de leitura, resumo ou hierarquia editorial clara. O resultado é um site funcional, mas com aparência de documentação e não de caderno pessoal.

A proposta parte de três restrições:

1. **O conteúdo original não é reescrito.** Nenhum texto autoral é substituído; no máximo adicionamos metadados (descrição, tags) e normalizamos duplicações de título/data que já existem no HTML.
2. **A identidade é do autor, não da tendência.** O redesign não deve parecer um template de IA: sem gradientes, vidro, cards flutuantes, ícones decorativos ou animações gratuitas.
3. **Mobile é o caso principal.** A leitura em 390 px foi desenhada antes da versão desktop, não adaptada depois.

**Direção recomendada: “Caderno”.** Papel levemente quente, tinta quase preta, um único azul de caneta. Tipografia sans para interface e serifada para leitura longa. Muito espaço, poucas linhas, nenhum card. A influência Apple está na hierarquia, no ritmo e na contenção — não na cópia de macOS ou iOS.

**Resultado esperado:** uma home que apresenta o autor e os escritos em uma tela; um artigo confortável de ler, com contexto e navegação; um arquivo simples de percorrer; uma identidade reconhecível em qualquer página; e uma base mais acessível, rápida e fácil de manter.

### Entregáveis desta proposta

| Entregável | Caminho |
| --- | --- |
| Esta especificação | [`README.md`](README.md) |
| Protótipo visual estático | [`mockups/home.html`](mockups/home.html), [`mockups/article.html`](mockups/article.html), [`mockups/archive.html`](mockups/archive.html) |
| Tokens e componentes no protótipo | [`mockups/style.css`](mockups/style.css) |
| Como visualizar e regerar o protótipo | [`mockups/README.md`](mockups/README.md) |
| Telas de referência (PNG) | [`assets/redesign-home-desktop.png`](assets/redesign-home-desktop.png), [`assets/redesign-article-desktop.png`](assets/redesign-article-desktop.png), [`assets/redesign-archive-desktop.png`](assets/redesign-archive-desktop.png), [`assets/redesign-home-dark.png`](assets/redesign-home-dark.png), [`assets/redesign-home-mobile.png`](assets/redesign-home-mobile.png), [`assets/redesign-article-mobile.png`](assets/redesign-article-mobile.png) |
| Auditoria do estado atual | [`assets/audit-home-desktop.png`](assets/audit-home-desktop.png), [`assets/audit-article-mobile.png`](assets/audit-article-mobile.png) |

> O protótipo é um artefato de design, não código de produção. Ele não tem menu funcional, busca ou integração com o Hexo. Serve para validar direção, hierarquia, tipografia, espaçamento e comportamento responsivo antes de qualquer implementação.

---

## 2. Contexto e método

### 2.1 O que foi avaliado

- O site no ar em 5 de dezembro de 2026, em desktop (1440 px) e mobile (390 px).
- O repositório [`mrmorais/posts`](https://github.com/mrmorais/posts): Hexo 6.3, tema `themes/book`, 14 posts reais, 3 páginas de conteúdo (`home.md`, `menu.md`, `about.md`), 15 imagens e 3 vídeos.
- O HTML gerado, a ordem dos elementos, os estilos carregados e o peso dos assets.
- Referências de blogs pessoais e de engenharia com foco em leitura, além das Human Interface Guidelines da Apple.

### 2.2 Como avaliar sem inventar dados

Esta é uma proposta de design; não é um relatório de analytics. Onde não há medição, o texto diz “não medido” e propõe como medir. As estimativas de peso vêm dos arquivos públicos carregados pela home. As capturas de tela são evidência do estado atual, não uma opinião sobre o autor.

### 2.3 Números do estado atual

| Indicador | Estado atual |
| --- | --- |
| Posts publicados | 14 (o mais recente em 29/03/2024) |
| Palavras nos posts | ≈ 13,9 mil (média ≈ 991 por post) |
| Imagens/vídeos | 15 imagens, 3 vídeos MP4 |
| CSS carregado na home | ≈ 112 KB não comprimidos, de 7 arquivos (Spectre × 3, `book.css`, tocbot, highlight.js, KaTeX) |
| JS carregado na home | ≈ 63 KB não comprimidos, de 6 arquivos (highlight.js, tocbot, scripts do tema, meteorito, homelab) |
| Origens externas | unpkg, cdnjs, Google Fonts, Google Analytics, além do domínio do blog |
| Fontes | Open Sans (Google Fonts) |
| Meta description | ausente |
| Open Graph / Twitter Card | ausentes |
| Sitemap/RSS | não configurados no `_config.yml` |
| `url` no `_config.yml` | `https://mrmorais.github.io`, diferente do domínio publicado (`posts.mrmorais.com`) |

O peso acima é o que o navegador baixa sem compressão de rede. Mesmo com gzip/brotli, o problema de arquitetura permanece: **KaTeX, highlight.js e tocbot são carregados em todas as páginas**, inclusive na home e em posts que não usam matemática. É custo sem retorno de leitura.

---

## 3. Problemas observados

A auditoria olha para seis dimensões: hierarquia, navegação, leitura, identidade, acessibilidade e desempenho. A classificação de prioridade é sobre **impacto na experiência de leitura**, não sobre esforço de implementação.

### 3.1 Evidência visual

![Auditoria da home desktop](assets/audit-home-desktop.png)

*Home atual em 1440 px. Os números correspondem à tabela abaixo.*

![Auditoria do artigo no mobile](assets/audit-article-mobile.png)

*Artigo atual em 390 px. A leitura começa direto no título, sem data, tempo ou resumo; o conteúdo e a mídia ocupam a tela sem um sistema claro de ritmo.*

### 3.2 Tabela de problemas

| # | Prioridade | Problema observado | Evidência | Impacto | Direção |
| --- | --- | --- | --- | --- | --- |
| 1 | P0 | A identidade da home é um emoji `🤠` como H1, enquanto o nome do autor só aparece na sidebar. | `home.md`, captura 1 | Um visitante novo não entende de imediato quem escreve nem sobre o quê. A página parece um índice de documentação. | Home com nome, uma frase de posicionamento e o monograma `M` como marca. O emoji pode continuar no conteúdo, não como identidade da página. |
| 2 | P0 | O arquivo aparece duas vezes na mesma tela: sidebar com ano/mês à esquerda e TOC à direita. | Capturas 2 e 6 | Duas navegações competindo; 14 posts viram uma árvore de 6 anos e 9 meses, a maioria com um item. Em mobile, a sidebar desaparece atrás de um menu, perdendo contexto. | Uma navegação global curta (Escritos, Arquivo, Laboratório, Sobre, RSS). Arquivo em uma página própria, agrupado apenas por ano. |
| 3 | P0 | A home mistura escritos, model zoo, projetos, status do home lab e selo Creative Commons. | Captura 3 e 4 | O leitor precisa atravessar uma página longa e heterogênea para encontrar o próximo texto. A leitura deixa de ser a ação principal. | Home: identidade + 6 escritos recentes + um aside curto. Model zoo, projetos e status vão para `/laboratorio/`. Licença vai para o rodapé global. |
| 4 | P0 | O artigo não exibe data, tempo de leitura, resumo, tags ou contexto de autoria. O título vem do próprio Markdown, não do template. | Captura do artigo atual; `themes/book/layout/post.ejs` | O leitor não sabe se o texto é atual, quanto tempo vai levar ou se é o que procura. Datas duplicadas no corpo (ex.: “22 de outubro de 2019”) ficam visualmente iguais ao texto. | Cabeçalho editorial com data, tempo de leitura e resumo opcional (`description`). Título e data vindos do frontmatter; duplicações removidas com revisão de diff. |
| 5 | P0 | A tipografia é genérica e o ritmo de leitura é uniforme: Open Sans em 17 px, linha 1.8, títulos com borda inferior em todos os níveis. | Capturas desktop e mobile | Sem contraste entre interface e conteúdo; as bordas sob cada heading criam ruído; links azuis saturados competem com o texto. | Sans de sistema para UI, serifada para leitura, escala tipográfica clara, headings sem borda, um único azul de caneta para links e foco. |
| 6 | P0 | Acessibilidade frágil: `user-scalable=no`, sem skip link, sem foco visível, TOC em 12 px, H1 duplicado em página, links externos abrindo em nova aba sem aviso, sem dark mode. | `head.ejs`, HTML ao vivo | Impede zoom; dificulta navegação por teclado e leitores de tela; contraste e tamanho de alvos não foram desenhados. | WCAG 2.2 AA como critério de aceite; remover restrição de zoom; skip link; landmarks; foco visível; TOC e menu acessíveis; modo escuro automático. |
| 7 | P0 | Desempenho desperdiçado: três arquivos do Spectre, KaTeX e highlight.js em todas as páginas, tocbot e fontes de terceiros bloqueando a renderização. | `head.ejs`; pesos da seção 2.3 | Em conexão móvel, o conteúdo chega depois de CSS/JS que não usa. O leitor espera por decoração de framework. | CSS único, sem framework; highlight em build time; TOC gerado em build; KaTeX só onde há matemática; fontes self-hosted e com `preload` seletivo. |
| 8 | P1 | SEO e compartilhamento incompletos: sem `description`, canonical, Open Graph, Twitter Card ou JSON-LD. O `_config.yml` aponta para outro domínio. O único “OG image” é um `<img display:none>` dentro de um post. | HTML ao vivo, `_config.yml` | Links compartilhados não têm título/imagem; buscadores recebem sinal canônico conflitante. | Metadados por página, canonical no domínio publicado, OG/Twitter, JSON-LD `BlogPosting`, RSS e sitemap. |
| 9 | P1 | Mobile funcional, mas não desenhado: status flutuante quebra linha, título de 17 px sem contexto, TOC oculto, mídia com estilos inline e rolagem horizontal. | `current-home-mobile.png`, `current-post-mobile.png` | O celular é o ambiente mais provável de leitura, mas recebe a versão “sem sidebar” do desktop. | Layout mobile-first: 20 px de gutter, corpo 18 px/1.7, título 34–37 px, metadados, TOC em `<details>`, mídia empilhada e responsiva. |
| 10 | P2 | Personalidade dispersa: emoji, status do home lab, selo CC, meteorito escondido, links em azul forte. | Home e scripts | Elementos divertidos, mas sem um sistema; a soma parece acaso, não identidade. | Uma assinatura intencional (monograma + “Caderno” + azul de caneta). O meteorito pode continuar como easter egg opt-in, respeitando `prefers-reduced-motion`. |
| 11 | P2 | Conteúdo duplicado e frágil: `home.md` e `menu.md` repetem listas de posts manualmente; a home ficou desatualizada (não inclui Wildfly, por exemplo); tags estão vazias; datas aparecem no frontmatter e no corpo. | `home.md`, `menu.md`, frontmatters | Toda publicação exige edição em vários lugares; o arquivo pode divergir da realidade. | Home e arquivo gerados a partir de `site.posts`; frontmatter como fonte da verdade; `description` e `tags` opcionais, revisados pelo autor. |

### 3.3 O que já funciona e deve ser preservado

- A voz em primeira pessoa e a mistura de engenharia, dados e experimentos pessoais.
- A profundidade técnica dos posts e os exemplos reais (Kafka, Pinot, Clojure, Wildfly, IoT).
- O arquivo completo: 14 textos desde 2016, com URLs estáveis.
- O caráter pessoal de projetos como o home cluster, o FinGPT e o model zoo.
- O easter egg do meteorito — desde que não atrapalhe leitura, teclado ou movimento reduzido.

---

## 4. Referências e princípios

### 4.1 O que observamos nas referências

| Referência | O que funciona | O que não copiamos |
| --- | --- | --- |
| [Apple Human Interface Guidelines — Layout](https://developer.apple.com/design/human-interface-guidelines/layout) | Hierarquia visual, alinhamento, agrupamento por espaço negativo, *progressive disclosure*, adaptação a tamanhos de tela e respeito a áreas seguras. | A estética de app nativo, Liquid Glass, barras de ferramentas e componentes de sistema. O blog não é um app. |
| [Apple Human Interface Guidelines — Typography](https://developer.apple.com/design/human-interface-guidelines/typography) | Legibilidade, hierarquia, poucos estilos, tamanho e peso com intenção. | Fontes proprietárias ou imitação literal da SF Pro. Usamos a pilha de sistema para UI. |
| [Rauno Freiberg](https://rauno.me) | A ideia de que restrição é uma assinatura: “make it fast, beautiful, consistent, careful, timeless, soulful”. | O minimalismo extremo de portfólio, que esconde conteúdo. |
| [Steph Ango](https://stephango.com) | Uma home curta: autor, um texto em destaque, tópicos, links e RSS. O site parece uma pessoa, não uma plataforma. | A densidade de tópicos e a estética de notas; o blog precisa de arquivo e de leitura longa. |
| [Overreacted](https://overreacted.io) | Lista de textos com título e data, sem cards; o conteúdo é o protagonista. | A ausência de contexto sobre o autor e a ausência de arquivo visível. |
| [Simon Willison](https://simonwillison.net) | Descoberta por tags, datas e links explícitos; sensação de caderno vivo. | A densidade e a quantidade de informação por tela, que não cabem em um blog pessoal pequeno. |
| [Julia Evans](https://jvns.ca) | Arquivo completo por categoria e uma lista de recentes; o leitor sabe onde está. | A árvore de categorias extensa; nosso volume não justifica. |
| [Craig Mod](https://craigmod.com) | Ritmo editorial, imagens com respiro, personalidade na composição. | A home de livraria, com muitas seções e chamadas; o foco aqui é leitura. |
| [Dieter Rams — 10 princípios](https://www.vitsoe.com/us/about/good-design) | “Less, but better”; o design é invisível e serve ao conteúdo. | Nostalgia de produto físico; usamos o princípio, não o visual. |

**Síntese:** a inspiração Apple-like que interessa não é “site da Apple”. É a combinação de **hierarquia clara, espaço generoso, poucos elementos e nenhuma decoração que não tenha função**. Um blog de engenharia pode ter essa calma sem abandonar a voz técnica e pessoal do autor.

### 4.2 Princípios de design

1. **Conteúdo primeiro.** Em cada tela existe uma ação principal: na home, abrir um texto; no artigo, ler; no arquivo, encontrar um texto. Tudo o mais é secundário.
2. **Hierarquia por tipografia e espaço, não por caixas.** Sem cards, sombras, gradientes ou bordas decorativas. Uma linha de 1 px separa o que é diferente; espaço separa o que é próximo.
3. **Identidade silenciosa.** Um monograma, uma paleta de papel e tinta, um azul de caneta. A personalidade aparece na voz, nos projetos e em pequenos gestos — não em efeitos.
4. **Ler é o produto.** Largura de medida, entrelinha, contraste, código, imagens e legendas são especificados como componentes de primeira classe.
5. **Mobile primeiro.** As decisões de 390 px são a base; o desktop ganha colunas e ar, não funcionalidades novas.
6. **Sistema, não página.** Tokens, estados e critérios de aceite garantem que a implementação não “escapa” do design.
7. **Acessibilidade é requisito, não acabamento.** Zoom, teclado, contraste, foco, movimento reduzido e semântica entram no aceite.
8. **Nada de estética genérica de IA.** Sem roxo/índigo, gradientes, vidro, ilustrações 3D, cards flutuantes, ícones em cada link ou animação de entrada.

---

## 5. Conceito: “Caderno”

### 5.1 A ideia

**Um caderno técnico aberto sobre a mesa.** Papel levemente quente, tinta quase preta, uma caneta azul. O leitor deve sentir que está lendo o caderno de alguém, não navegando em um produto.

- **Papel:** `#FBFAF7`, não branco puro. Reduz o brilho e dá temperatura editorial.
- **Tinta:** `#191817`, quase preto, para leitura longa.
- **Caneta:** `#1D4ED8`, um azul de anotação, usado em links, foco e no item atual da navegação.
- **Marca:** um `M` serifado em um quadrado de tinta. É o único símbolo gráfico do sistema.
- **Voz:** a primeira pessoa do autor continua; o emoji pode aparecer no texto, não no lugar do nome.
- **Easter egg:** o meteorito continua possível, mas é opt-in, não automático, e não deve causar *layout shift*.

### 5.2 O que “Caderno” não é

- Não é um clone de macOS/iOS.
- Não é um template de portfólio minimalista que esconde o conteúdo.
- Não é uma revista com hero gigante, fotos de stock e tipografia display.
- Não é um “design system” com 40 componentes. São poucos componentes, bem especificados.
- Não é uma reescrita dos posts. É uma nova moldura para o mesmo conteúdo.

### 5.3 Personalidade preservada

| Traço do autor | Como aparece no redesign |
| --- | --- |
| Engenheiro curioso, mão na massa | Projetos e model zoo em `/laboratorio/`, sem roubar a home; links para notebook/demo continuam. |
| Voz pessoal, às vezes bem-humorada | Mantida no texto e nos títulos; o emoji deixa de ser a marca da home. |
| Gosto por sistemas e infraestrutura | Home lab e cluster aparecem em “Agora” e no laboratório, com status discreto. |
| Leitor de tecnologia e cultura | RSS como cidadão de primeira classe; sem newsletter forçada. |
| Brazilidade | Português como idioma principal; o texto em inglês continua com seu rótulo original. |

---

## 6. Arquitetura de informação

### 6.1 Mapa do site

```text
/                      Home — quem escreve, o que escreve, por onde começar
/arquivo/              Todos os textos, agrupados por ano
/laboratorio/          Model zoo, projetos e home lab
/sobre/                Bio, agora, contato e links
/:title/               Post (URLs atuais preservadas)
/rss.xml               Feed completo
/404.html              Página não encontrada
```

**Fora de escopo agora:** busca, páginas de tag, comentários, newsletter. O volume atual (14 posts) não justifica. A arquitetura deixa espaço para entrar depois sem refazer a navegação.

### 6.2 Navegação

**Desktop:** cabeçalho fixo em altura (72 px), não necessariamente *sticky*; marca à esquerda, links à direita.

```text
[M] Maradona Morais                    Escritos   Arquivo   Laboratório   Sobre   RSS
```

- `Escritos` leva à home.
- `Arquivo` leva a `/arquivo/`.
- `Laboratório` leva a `/laboratorio/`.
- `Sobre` leva a `/sobre/`.
- `RSS` é um link de texto, não um ícone decorativo.
- O item atual é indicado por `aria-current="page"` **e** por um sublinhado azul de 1 px — não só por cor.

**Mobile:** a mesma marca; `Menu` como texto (não três linhas sem rótulo). O menu abre uma folha de tela cheia com os quatro destinos e RSS, linhas de 56 px, foco preso, fecha com `Esc` e devolve o foco ao botão. Não há sidebar.

### 6.3 Jornadas principais

**Leitor novo que chega de busca ou rede social**

```text
post → entende título/data/tempo → lê → vê autor e licença → “mais textos” / arquivo → RSS
```

O artigo precisa se explicar sozinho: título, data, tempo, resumo e contexto. Hoje ele começa no texto.

**Leitor recorrente**

```text
home → 6 textos recentes → artigo; ou RSS
```

A home não deve pedir que o leitor role uma página inteira para achar o próximo texto.

**Pessoa avaliando o autor (recrutador, colega, cliente)**

```text
home → Sobre → Laboratório → GitHub / Medium
```

`Sobre` e `Laboratório` assumem o papel que hoje é dividido entre a home e a sidebar.

### 6.4 Regras de conteúdo e geração

| Hoje | Proposta |
| --- | --- |
| `home.md` lista posts manualmente | Home gerada de `site.posts`; intro em `_data/site.yml` (ou frontmatter da página) para o autor editar sem tocar em lista. |
| `menu.md` repete o arquivo em ano/mês | Removido do fluxo de posts; `/arquivo/` gerado de `site.posts` agrupado por ano. |
| Model zoo e projetos dentro de `home.md` | Conteúdo movido para `/laboratorio/`; home exibe 3 links de laboratório no aside. |
| Licença CC em cada post e na home | Uma menção no rodapé global e uma nota curta no fim do artigo. |
| Data no frontmatter e no corpo | Frontmatter é a fonte da verdade; linhas de data duplicadas no corpo são removidas com revisão de diff. |
| Título no frontmatter e como `#` no corpo | Título vem do frontmatter; o `#` duplicado do corpo é normalizado (sem reescrever o texto). |
| Tags vazias | Tags opcionais, curadas pelo autor; não inventamos taxonomia. Enquanto não houver tags, não exibimos uma seção vazia. |

**Trade-off:** a home deixa de ser uma página “livre” em Markdown e passa a ter um template com dados. Ganha consistência e atualização automática; perde um pouco de liberdade de composição. Para um blog pessoal com 14 textos, a consistência vale mais.

---

## 7. Direção visual e design system

### 7.1 Tipografia

A combinação é intencional: **sans de sistema para interface, serifada para leitura**. A sans dá a sensação nativa e Apple-like; a serifada dá ritmo e personalidade ao texto longo, algo que Open Sans não faz.

| Uso | Família | Tamanho | Peso | Entrelinha | Tracking |
| --- | --- | --- | --- | --- | --- |
| UI e navegação | `system-ui`, `-apple-system`, `Segoe UI`, `Inter` (fallback) | 13,5 px | 400–500 | 1.2 | −0.01em |
| Título display (home) | UI | `clamp(2.45rem, 5.2vw, 3.6rem)` | 500 | 1.03 | −0.042em |
| Título de artigo | UI | `clamp(2.05rem, 4.4vw, 3rem)` | 500 | 1.07 | −0.038em |
| Deck/resumo | Serif | 21 px | 400 | 1.42 | −0.012em |
| Corpo do artigo | Serif (`Source Serif 4`) | 19,5 px desktop / 18 px mobile | 400 | 1.64 / 1.7 | −0.003em |
| H2 | UI | 27 px | 500 | 1.18 | −0.028em |
| H3 | UI | 19,5 px | 600 | 1.3 | −0.015em |
| Metadados, datas, código | Mono (`ui-monospace`) | 10,5–13 px | 400 | 1.4–1.65 | 0 |
| Legendas | UI | 12 px | 400 | 1.45 | 0 |

**Decisão:** usar a pilha de sistema para UI e self-hostar **Source Serif 4** (SIL Open Font License) para o corpo. A serifada é o único download de fonte obrigatório; deve ser subsetada para latim e pré-carregada. Se a consistência entre plataformas for mais importante que o peso, Inter pode substituir a pilha de sistema na UI — mas isso adiciona mais um download e deve ser validado pelo Engineer.

**Regras:**

- Máximo de duas famílias + monoespaçada.
- Corpo nunca justificado; alinhado à esquerda.
- Medida de leitura entre 45 e 75 caracteres; alvo de 65–70.
- Sem `letter-spacing` positivo em texto corrido.
- Rótulos em caixa alta só em 10,5–11 px com tracking de 0.12em; nunca em parágrafos.

### 7.2 Cores e contraste

| Token | Light | Dark | Uso | Contraste |
| --- | --- | --- | --- | --- |
| `paper` | `#FBFAF7` | `#121211` | Fundo | — |
| `paper-raised` | `#F4F2EC` | `#1A1A18` | Código inline, figuras | — |
| `ink` | `#191817` | `#F1EFE9` | Texto principal | 16,99:1 / 16,30:1 |
| `ink-2` | `#4F4C47` | `#BCB8AE` | Texto secundário | 8,19:1 / 9,47:1 |
| `muted` | `#6D6961` | `#918D84` | Metadados, legendas | 5,23:1 / 5,67:1 |
| `line` | `#E4E0D6` | `#2B2A27` | Linhas de 1 px | — |
| `line-strong` | `#D3CEC2` | `#3A3935` | Divisórias de seção | — |
| `accent` | `#1D4ED8` | `#A8BFFF` | Links, foco, item atual | 6,42:1 / 10,32:1 |
| `accent-ink` | `#173BA6` | `#C4D2FF` | Texto de link no corpo | 9,09:1 / 12,50:1 |
| `status` | `#2F7A4F` | `#79C79B` | Ponto de status do lab | 5,01:1 / 9,33:1 |

Todos os pares de texto passam em **WCAG 2.2 AA** (4,5:1 para texto normal) e a maioria atinge AAA. O azul do link no corpo é `accent-ink`, mais escuro que o azul de interface, para garantir leitura confortável em texto pequeno.

**Modo escuro:** automático via `prefers-color-scheme`, sem botão na v1. A decisão reduz chrome e respeita o sistema operacional. O tema claro não deve “piscar” no carregamento: o CSS deve declarar os dois conjuntos de tokens e o `<meta name="theme-color">` deve acompanhar. **Trade-off:** quem quiser forçar o tema não terá controle; se houver demanda, um toggle discreto entra no rodapé sem refazer o header.

**Cor não é o único sinal:** links são sublinhados no corpo; o item atual tem sublinhado e `aria-current`; o foco tem contorno de 2 px.

### 7.3 Espaçamento, grid e superfícies

| Token | Valor | Uso |
| --- | --- | --- |
| `space-1` | 4 px | Ajustes ópticos |
| `space-2` | 8 px | Dentro de metadados |
| `space-3` | 12 px | Ícones, TOC |
| `space-4` | 16 px | Blocos próximos |
| `space-5` | 24 px | Parágrafos e linhas |
| `space-6` | 32 px | Blocos de código |
| `space-7` | 48 px | Seções internas |
| `space-8` | 64 px | Separação de seções |
| `space-9` | 96 px | Respiro de cabeçalho |
| `space-10` | 128 px | Entre grandes blocos editoriais |

- Container: `max-width: 1160px`.
- Coluna de leitura: `700px`; TOC: `190px`; gap: `92px` no desktop. Home: `1fr` + `236px` de aside; gap de `104px`.
- Gutters: `clamp(20px, 5vw, 48px)`.
- Breakpoints: `680px` (mobile), `900px` (colapso do TOC/aside), `1160px` (container).
- Superfícies: **sem sombras**. Apenas linhas de 1 px. Cantos arredondados só em mídia (8 px) e blocos de código (10 px).
- Nada de card, vidro, gradiente ou cor de fundo em seção. O espaço faz o agrupamento.

### 7.4 Componentes

| Componente | Especificação |
| --- | --- |
| Cabeçalho | 72 px desktop / 62 px mobile. Marca com monograma `M` de 30×30 px. Links de 13,5 px. Linha de 1 px embaixo. Não é sticky por padrão. |
| Item de post | Linha com data (mono), título, resumo, tempo. 23–24 px de padding vertical; borda inferior de 1 px; sem card. Hover apenas muda a cor do título. |
| Cabeçalho de artigo | Eyebrow com data, H1, deck opcional, meta (tempo, tags). Sem imagem de capa obrigatória. |
| TOC | Desktop: coluna direita, sticky a 32 px, 12,5 px, trilho de 1 px com marcador ativo. Mobile: `<details>` “Neste texto”, fechado por padrão. |
| Corpo | Serif, 19,5/18 px, parágrafos de 26 px, H2 com 56 px de espaço acima, listas com 8 px entre itens. |
| Link no corpo | Sublinhado de 1 px com 38% de opacidade, `text-underline-offset: 3px`; hover fecha a cor. |
| Citação | Borda esquerda de 2 px no accent, itálico, 19 px, sem fundo. |
| Código | Bloco com barra de linguagem e “Copiar”, fundo `paper-raised`, borda de 1 px, 13 px mono, scroll horizontal interno. Sem números de linha por padrão. |
| Imagem | Largura da coluna, borda de 1 px, raio de 8 px, legenda centralizada de 12 px. Sem sombra. |
| Vídeo | `aspect-ratio`, controles nativos, **sem autoplay**. Mídia empilhada no mobile. |
| Rodapé do artigo | Licença, data de publicação e links anterior/próximo em duas colunas (uma no mobile). |
| Rodapé global | Licença, arquivo, laboratório, sobre, RSS. 12 px. |
| Botão de menu | Texto “Menu”, borda de 1 px, 44 px de altura. Sem ícone de hambúrguer sem rótulo. |

### 7.5 Movimento

- Nenhuma animação de entrada, parallax, *reveal on scroll* ou transformação de hover.
- Transições permitidas: cor de link (120 ms), marcador do TOC (120 ms), abertura do menu (160 ms, opacidade/translate de 4 px).
- `prefers-reduced-motion: reduce` desliga tudo.
- O meteorito é opt-in; se mantido, não pode deslocar layout nem iniciar sozinho. A tecla `m` continua sendo um easter egg, mas o canvas deve ser removido no fim e respeitar movimento reduzido.

---

## 8. Especificação por tela

### 8.1 Home

**Objetivo:** em uma tela, o leitor entende quem escreve, o que escreve e qual texto abrir.

**Hierarquia:**

1. Marca e navegação.
2. Nome + frase de posicionamento em uma linha editorial (`Software, dados e as coisas que construo.`).
3. Parágrafo curto de contexto (máx. 2 linhas no desktop, 3 no mobile).
4. Ações secundárias: Sobre, RSS.
5. “Escritos recentes”: 6 posts, com data, título, resumo de uma linha e tempo.
6. Aside: Agora, No laboratório (3 links), Em outro lugar.
7. Rodapé.

**Desktop:** `hero` começa com 104 px de respiro; headline de até 3 linhas; grid de 2 colunas; o aside é texto, não card. A home não mostra model zoo nem projetos completos.

**Mobile:** uma coluna; hero com 52 px; título 34–37 px; posts empilhados com metadados em linha; aside desce para depois dos posts; “Ver arquivo completo” permanece visível.

**Regras de conteúdo:**

- Título da home: até 60 caracteres; pode usar itálico serifado em uma expressão para dar voz.
- Intro: 120–180 caracteres; primeira pessoa; sem “bem-vindo ao meu blog”.
- Resumo de cada post: 80–140 caracteres, derivado de `description`; se não houver, primeiras 140 letras do texto, sem cortar palavra.
- “Agora”: 1–2 frases, atualizadas manualmente; não é um blog dentro do blog.
- Status do home lab: apenas no `/laboratorio/`; no máximo um ponto de status discreto no aside, nunca um bloco flutuante.

**Imagens de referência:** [`assets/redesign-home-desktop.png`](assets/redesign-home-desktop.png), [`assets/redesign-home-mobile.png`](assets/redesign-home-mobile.png), [`assets/redesign-home-dark.png`](assets/redesign-home-dark.png).

### 8.2 Artigo

**Objetivo:** ler sem atrito e saber onde se está.

**Hierarquia:**

1. Cabeçalho global.
2. Eyebrow: data de publicação.
3. H1: título do frontmatter.
4. Deck: resumo de 1–2 linhas (`description`), opcional.
5. Meta: tempo de leitura + tags (se existirem).
6. TOC no desktop; `<details>` no mobile.
7. Corpo.
8. Licença, data, anterior/próximo.
9. Rodapé global.

**Desktop:** coluna de 700 px + TOC de 190 px; H1 de até 48 px; deck 21 px; corpo 19,5 px/1.64. O TOC é estático (links âncora), sem scroll spy obrigatório. Se o Engineer quiser destacar a seção atual, um `IntersectionObserver` de ~1,5 KB é aceitável, mas não é requisito.

**Mobile:** H1 de 31–37 px; deck 18 px; corpo 18 px/1.7; TOC em `<details>`; código com scroll interno; imagens na largura da coluna; post-nav empilhado.

**Conteúdo:**

- Data no frontmatter como fonte da verdade; formato `29 mar 2024`.
- Tempo de leitura calculado em build (`palavras / 200`, arredondado, mínimo 1).
- `description` obrigatório no novo fluxo; para os 14 posts, o autor revisa uma sugestão. Sem descrição, o build usa um fallback de texto, mas a meta é 14/14 com descrição curada.
- Título e data duplicados no corpo: remover apenas o `#` inicial e a linha de data que repetem o frontmatter, com diff revisado. Nenhuma frase do corpo é alterada.
- Código: sem números de linha por padrão; linguagem exibida na barra; “Copiar” é *progressive enhancement*; se o JS falhar, o código continua legível.
- Imagens: `alt` obrigatório; legenda visível quando o `alt` for descritivo; se a imagem for decorativa, `alt=""` e sem legenda.
- Vídeos: sem autoplay; `controls`; `playsinline`; legenda/transcrição quando houver fala. Os três vídeos atuais não têm áudio, mas isso deve ser verificado.
- Links externos: abrir na mesma aba por padrão. Se abrir em nova aba, avisar com texto ou `aria-label`.

**Imagens de referência:** [`assets/redesign-article-desktop.png`](assets/redesign-article-desktop.png), [`assets/redesign-article-mobile.png`](assets/redesign-article-mobile.png).

### 8.3 Arquivo

**Objetivo:** encontrar qualquer texto em poucos segundos.

**Estrutura:** eyebrow “Arquivo”, H1 “Tudo o que já escrevi.”, uma frase com contagem e RSS, depois anos em ordem decrescente. Cada ano é uma seção com uma lista de três colunas: dia/mês (mono), título e tempo. Sem agrupamento por mês; com 14 posts, mês é ruído. Sem busca na v1.

**Mobile:** o ano vira um rótulo acima da lista; o tempo de leitura fica oculto se não couber; o título ocupa a linha.

**Trade-off:** sem busca, um leitor que procura um termo específico depende do “find” do navegador. Com 14 posts, isso é aceitável; a busca entra quando o arquivo passar de ~40 textos ou quando houver tags úteis. Não implementar busca agora evita um campo que parece uma promessa e não funciona bem.

**Imagem de referência:** [`assets/redesign-archive-desktop.png`](assets/redesign-archive-desktop.png).

### 8.4 Laboratório

**Objetivo:** dar casa ao que hoje disputa espaço com os escritos.

**Conteúdo:** model zoo, projetos pessoais e home lab. Pode reutilizar a largura e a tipografia do artigo, com seções:

```text
Laboratório
O que estou construindo e experimentando.

Model zoo
  Knee Osteoarthritis Classifier — ResNet-18, demo, notebook
Projetos
  FinGPT — contexto, status, link da demo
  Home cluster — k3s, Istio, Kiali, Zipkin, Prometheus, Grafana, ArgoCD; status atual
```

**Regras:** status do home lab com timestamp (“verificado há 2 min”) e fallback para “indisponível” sem quebrar o layout. Nada de badge animado. O conteúdo original é preservado; a mudança é de lugar e hierarquia.

### 8.5 Sobre

**Objetivo:** apresentar o autor e dar contexto ao blog.

**Estrutura:** H1 “Sobre”, texto atual revisado pelo autor (sem reescrever a voz), uma seção “Agora” (1–3 frases), contato (GitHub, Medium, email/RSS). Foto opcional; se não houver, o monograma resolve.

**Nota:** o texto atual fala de interesses em data science, microsserviços, arquitetura e Clojure. Preservar. Se o autor quiser atualizar, é decisão dele; o design não inventa bio.

### 8.6 404 e RSS

- **404:** “Esta página não existe.” + links para Home, Arquivo e RSS. Sem ilustração, sem busca quebrada.
- **RSS:** link visível no header e no footer; `<link rel="alternate" type="application/rss+xml">` no `<head>`; feed com conteúdo completo ou resumo? Recomendação: resumo + link, para respeitar a licença e o contexto. Decisão do autor.

---

## 9. Conteúdo: melhorias sem reescrever os posts

O projeto pede “identificar melhorias de conteúdo (mantendo os blog posts originais)”. A proposta separa **moldura** de **texto**:

| Mudança | Tipo | Risco | Controle |
| --- | --- | --- | --- |
| Adicionar `description` aos 14 posts | Metadado | Baixo | Autor revisa cada frase; a descrição aparece na home e no topo do artigo. |
| Adicionar tags curadas | Metadado | Baixo | Só se houver valor de navegação; não preencher por preencher. |
| Remover H1/data duplicados do corpo | Normalização estrutural | Médio | Diff por post; nenhuma frase alterada; revisão do autor. |
| Mover model zoo/projetos/homelab para `/laboratorio/` | Reorganização | Baixo | Conteúdo idêntico; links antigos da home passam a apontar para a nova página. |
| Remover listas manuais de `home.md`/`menu.md` | Reorganização | Médio | Gerar de `site.posts`; validar que todos os 14 aparecem. |
| Corrigir links externos quebrados, imagens mortas e caminhos `../images` | Manutenção | Médio | Link checker; substituir só quando necessário; registrar no PR. |
| Padronizar blocos de código (linguagem, largura, cópia) | Apresentação | Baixo | CSS/template; não altera o código dos exemplos. |
| Padronizar legendas de figuras | Apresentação | Baixo | Usar `figcaption` existente ou `alt`; não inventar descrição técnica. |

**O que não fazer:** reescrever títulos para “SEO”, trocar a voz do autor, cortar textos longos, traduzir o post em inglês, remover piadas ou opiniões, transformar posts em “conteúdo evergreen” genérico. O valor do blog é a voz.

---

## 10. Acessibilidade

**Meta:** WCAG 2.2 nível AA, verificado com axe e teste manual; Lighthouse de acessibilidade ≥ 98 (ideal 100).

### 10.1 Requisitos verificáveis

| Requisito | Critério de aceite |
| --- | --- |
| Zoom | remover `maximum-scale=1, user-scalable=no`; 200% de zoom em 320 px sem scroll horizontal (exceto código/tabela). |
| Contraste | todos os tokens de texto ≥ 4,5:1; foco ≥ 3:1; tabela da seção 7.2. |
| Semântica | `header`, `nav`, `main`, `article`, `aside`, `footer`; um único `h1` por página; hierarquia sem saltos. |
| Skip link | primeiro elemento focável; visível ao receber foco; leva a `#main`/`#content`. |
| Teclado | todos os links, menu, TOC e “Copiar” alcançáveis; ordem lógica; foco visível; sem armadilha. |
| Menu mobile | `aria-expanded`, foco preso, `Esc` fecha, foco volta ao botão; fundo não scrolla. |
| TOC | desktop e mobile navegáveis; `<details>` com `summary` claro; âncoras com `scroll-margin-top`. |
| Imagens | `alt` descritivo ou vazio para decorativas; legendas não substituem `alt`. |
| Vídeo | sem autoplay; controles; `playsinline`; legenda/transcrição quando houver áudio. |
| Links | texto descritivo; links externos com aviso se abrirem nova aba; não usar “clique aqui”. |
| Movimento | `prefers-reduced-motion` desliga transições e easter eggs. |
| Toque | alvos ≥ 44×44 px; espaçamento adequado no menu, TOC e post-nav. |
| Leitura | corpo ≥ 18 px no mobile; medida 45–75 caracteres; texto não justificado; sem texto em imagem. |
| Dark mode | contraste AA nos dois temas; sem flash de tema errado; `color-scheme` declarado. |

### 10.2 Testes manuais

- Navegar a home, um artigo e o arquivo só com teclado.
- Ativar zoom de 200% e largura de 320 px.
- Testar com VoiceOver (macOS/iOS) e NVDA (Windows) em um artigo longo.
- Testar `prefers-reduced-motion: reduce`.
- Verificar os dois temas com o inspector de contraste.
- Rodar axe DevTools em home, artigo, arquivo e laboratório.

---

## 11. Desempenho e viabilidade técnica

### 11.1 Orçamento

| Métrica | Meta | Como medir |
| --- | --- | --- |
| LCP (p75, mobile) | < 1,5 s (aceitável < 2,5 s) | CrUX / Lighthouse |
| CLS | < 0,05 | CrUX / Lighthouse |
| INP | < 200 ms | CrUX / RUM |
| CSS inicial | < 25 KB gzip | build |
| JS inicial | < 15 KB gzip (ideal < 8 KB) | build |
| Fontes | ≤ 120 KB no total; só o corpo é obrigatório | Network |
| HTML | < 30 KB por página | build |
| Terceiros bloqueantes | 0 | Network |
| Lighthouse mobile | Performance ≥ 90, Acessibilidade ≥ 98, Best Practices ≥ 95, SEO 100 | Lighthouse |

### 11.2 O que remover ou condicionar

- **Spectre CSS (3 arquivos, ≈79 KB):** remover. O design system é pequeno e próprio.
- **tocbot (≈9 KB JS):** substituir por TOC gerado no build a partir de H2/H3; sem JS.
- **highlight.js (≈48 KB JS):** usar o highlight do Hexo em build time. O HTML já sai com classes; não é preciso carregar o script no cliente.
- **KaTeX (≈22 KB CSS):** carregar apenas em posts com matemática, via flag no frontmatter ou detecção de `$` no build.
- **Open Sans (Google Fonts):** remover; usar a pilha de sistema para UI e Source Serif 4 self-hosted para leitura.
- **GA:** manter apenas se o autor quiser; carregar de forma assíncrona e considerar uma alternativa privacy-friendly (Plausible/Umami). Não bloquear a renderização.
- **Imagens:** `width`/`height` ou `aspect-ratio` para evitar CLS; `loading="lazy"` abaixo da dobra; formatos modernos quando possível.

### 11.3 Abordagem recomendada para o Engineer

Não implementar nesta issue. A recomendação para validação é:

1. **Tema novo (`themes/caderno`) em vez de adaptar o `book`.** O `book` tem scripts acoplados a `home.md`/`menu.md`, sidebar e TOC; adaptar tende a carregar legado. Um tema novo, pequeno, com os mesmos permalinks, é mais previsível. Trade-off: reimplementar templates; ganho: menos CSS/JS e liberdade para a estrutura correta.
2. **Templates:** `layout.ejs`, `index.ejs`, `post.ejs`, `page.ejs`, `archive.ejs`, `tag.ejs` (futuro), parciais `head`, `header`, `footer`, `post-list`, `toc`, `post-nav`.
3. **Dados:** `_data/site.yml` para intro/agora/links; `_data/lab.yml` para model zoo/projetos; scripts de build para `readingTime` e `excerpt`.
4. **CSS:** um arquivo com custom properties; sem framework; alvo de 10–15 KB.
5. **JS:** menu mobile (foco/escape), copiar código, talvez scroll spy; alvo < 5 KB. Se possível, menu com `<details>`/`dialog` nativo para reduzir JS.
6. **Conteúdo:** migrar `home.md`/`menu.md` para páginas geradas; mover laboratório; adicionar `description`; normalizar H1/data com diff revisado.
7. **SEO:** `description`, canonical, OG/Twitter, JSON-LD, RSS, sitemap, `url` correto no `_config.yml`.
8. **Validação:** build local, preview, Lighthouse/axe, teste em 320/390/768/1024/1440, link checker, diff de conteúdo.

**Pontos para o Engineer confirmar:**

- O tema novo consegue manter exatamente os permalinks `/:title/` e as imagens relativas?
- O highlight em build time cobre todas as linguagens usadas nos posts (JSON, JS, Java, Clojure, shell, YAML)?
- O TOC em build time lida com headings duplicados e IDs gerados pelo markdown-it?
- A normalização de H1/data pode ser feita em um script de migração com diff controlado?
- O feed RSS e o sitemap são suportados pelas versões atuais do Hexo e dos plugins?
- Qual o impacto real de remover o GA ou trocar por uma alternativa?

---

## 12. Plano de implementação e lançamento

| Fase | Escopo | Saída |
| --- | --- | --- |
| 0. Baseline | Instrumentar analytics, medir Core Web Vitals, rodar axe/Lighthouse, inventariar links e imagens. | Números de partida e lista de pendências. |
| 1. Fundação (P0) | Tema novo, tokens, header/footer, home, artigo, arquivo, tipografia, responsivo, acessibilidade, performance, SEO básico. | Preview navegável com os 14 posts renderizados. |
| 2. Conteúdo e laboratório (P1) | `/laboratorio/`, `/sobre/` atualizado, `description` dos 14 posts, normalização de H1/data, imagens/links, RSS/sitemap, 404. | Site completo, conteúdo revisado pelo autor. |
| 3. Refinamento (P2) | Busca (se >40 posts), tags, decisão sobre comentários, toggle de tema se houver demanda. | Backlog priorizado, não bloqueia o lançamento. |
| 4. Validação | axe, Lighthouse, teclado, leitores de tela, 5 testes de leitura, revisão do Blog Quality Reviewer. | Relatório de aceite e go/no-go. |

**Estratégia de lançamento:** preview deploy em URL temporária; revisão do autor; merge na branch principal; deploy estático. Manter o tema `book` acessível para rollback. Não alterar URLs.

**Riscos e mitigação:**

| Risco | Probabilidade | Impacto | Mitigação |
| --- | --- | --- | --- |
| Perda de conteúdo na migração | Média | Alto | Script de migração + diff por post + inventário de 14 títulos/URLs. |
| Posts antigos com HTML inline quebrado | Alta | Médio | Testar todos os posts no preview; CSS de conteúdo tolerante; corrigir só o que quebrar. |
| Fontes self-hosted aumentam peso | Média | Médio | Subset latim, `woff2`, `preload`; medir LCP. |
| Dark mode com contraste ruim | Baixa | Médio | Tokens testados; axe nos dois temas. |
| SEO cair por canonical/URL errados | Média | Alto | Manter permalinks; canonical no domínio publicado; sitemap; Search Console. |
| Escopo crescer para “reescrever o blog” | Alta | Alto | Fases e não-objetivos explícitos; conteúdo autoral preservado. |
| Menu mobile inacessível | Média | Alto | `<dialog>`/foco preso; teste de teclado; axe. |

---

## 13. Critérios de aceite

Os critérios abaixo são a definição de “pronto” para a implementação. Cada um deve ser verificável no preview.

### 13.1 Estrutura e navegação

- [ ] O cabeçalho exibe marca (monograma + nome), `Escritos`, `Arquivo`, `Laboratório`, `Sobre` e `RSS` em todas as páginas.
- [ ] O item atual é indicado por `aria-current="page"` e por um sinal visual que não depende só de cor.
- [ ] O menu mobile abre, prende o foco, fecha com `Esc`, devolve o foco e tem alvos ≥ 44×44 px.
- [ ] A home exibe no máximo 6 posts recentes, gerados automaticamente de `site.posts`.
- [ ] A home não repete manualmente títulos nem datas; publicar um post novo atualiza a home sem edição extra.
- [ ] O arquivo lista os 14 posts agrupados por ano, em ordem decrescente; não há agrupamento por mês.
- [ ] `/laboratorio/` contém model zoo, projetos e home lab; a home apenas linka para ele.
- [ ] `/sobre/` existe e preserva o texto atual, com seção “Agora” e contato.
- [ ] URLs antigas (`/assistente-visual-.../`, `/about`, etc.) continuam funcionando.
- [ ] Existe uma página 404 com links de recuperação.

### 13.2 Artigo

- [ ] Cada artigo tem exatamente um `h1`, igual ao título do frontmatter.
- [ ] O cabeçalho mostra data de publicação, tempo de leitura e `description` (quando houver).
- [ ] Não há título nem data duplicados no corpo do artigo.
- [ ] O TOC é gerado de H2/H3, tem âncoras funcionais e `scroll-margin-top` para não ficar sob o header.
- [ ] No mobile, o TOC é um `<details>` acessível, fechado por padrão.
- [ ] O corpo usa 18–19,5 px, entrelinha ≥ 1.6 e medida de 45–75 caracteres.
- [ ] Links no corpo são sublinhados e têm contraste ≥ 4,5:1.
- [ ] Blocos de código têm linguagem, scroll interno e botão “Copiar” com fallback sem JS.
- [ ] Imagens têm `alt`, largura/altura (ou `aspect-ratio`) e legenda quando descritivas.
- [ ] Vídeos não têm autoplay e são responsivos.
- [ ] O rodapé do artigo tem licença, data e links anterior/próximo.
- [ ] Nenhum post perdeu texto, imagem ou link na migração (diff revisado).

### 13.3 Visual

- [ ] Cores, tipografia e espaçamento usam tokens; não há valores hard-coded fora do arquivo de tokens.
- [ ] Não há cards, sombras, gradientes, vidro ou animações de entrada.
- [ ] A paleta clara e a escura passam contraste AA em todos os textos.
- [ ] O layout não tem scroll horizontal em 320, 390, 768, 1024 e 1440 px (exceto código/tabela com scroll interno).
- [ ] O modo escuro é automático, sem flash de tema errado.
- [ ] O monograma é o único símbolo gráfico; não há biblioteca de ícones.
- [ ] A home e o artigo mantêm o mesmo ritmo de espaço e a mesma escala tipográfica.

### 13.4 Acessibilidade

- [ ] `user-scalable=no` e `maximum-scale` removidos.
- [ ] Skip link funcional e visível ao foco.
- [ ] Landmarks semânticos em todas as páginas.
- [ ] Foco visível (2 px, offset 3–4 px) em links, botões, `<summary>` e menu.
- [ ] Navegação completa por teclado na home, artigo, arquivo e menu mobile.
- [ ] axe sem violações críticas/sérias em home, artigo, arquivo, laboratório e 404.
- [ ] Lighthouse de acessibilidade ≥ 98.
- [ ] `prefers-reduced-motion` desliga transições e easter eggs.
- [ ] Zoom de 200% em 320 px sem perda de conteúdo.
- [ ] Leitores de tela anunciam título, data, TOC e conteúdo na ordem correta.

### 13.5 Desempenho e SEO

- [ ] Lighthouse mobile: Performance ≥ 90, Acessibilidade ≥ 98, Best Practices ≥ 95, SEO 100.
- [ ] LCP < 1,5 s (p75) e CLS < 0,05 no preview/produção.
- [ ] JS inicial < 15 KB gzip; CSS inicial < 25 KB gzip.
- [ ] Nenhum recurso de terceiro bloqueia a renderização.
- [ ] KaTeX e highlight não são carregados onde não são usados.
- [ ] Todas as páginas têm `title`, `meta description`, canonical, OG e Twitter Card.
- [ ] Posts têm JSON-LD `BlogPosting`.
- [ ] `url` do `_config.yml` aponta para `https://posts.mrmorais.com`.
- [ ] RSS e sitemap respondem 200; feed linkado no `<head>` e no rodapé.

### 13.6 Conteúdo

- [ ] 14/14 posts têm `description` revisada pelo autor.
- [ ] Títulos e datas vêm do frontmatter; duplicações removidas.
- [ ] Nenhum texto autoral foi reescrito, cortado ou traduzido sem decisão do autor.
- [ ] O link checker não encontra links internos quebrados; links externos quebrados estão listados para decisão.
- [ ] Imagens e vídeos têm `alt`/legendas quando aplicável.

---

## 14. Métricas de sucesso

### 14.1 Baseline necessário

Antes de implementar, medir:

- Pageviews e sessões por página (home, posts, arquivo).
- Visitantes recorrentes e novos.
- Origem de tráfego (busca, social, direto, referência).
- Assinantes de RSS (se houver leitura do feed).
- Core Web Vitals no campo (CrUX) e laboratório (Lighthouse).
- axe/Lighthouse de acessibilidade.
- Links externos quebrados e imagens mortas.

**Não medido nesta proposta:** taxa de leitura, scroll depth, tempo na página e conversão para RSS. Precisam de instrumentação e consentimento/privacidade.

### 14.2 Métricas e alvos

| Dimensão | Métrica | Como medir | Alvo |
| --- | --- | --- | --- |
| Leitura | Sessões com > 60 s em artigos | Analytics | +20% relativo após 8 semanas (vs. baseline) |
| Leitura | Profundidade de leitura 75% (se instrumentado) | Evento `read_75` | ≥ 40% das sessões de artigo |
| Descoberta | Cliques em posts da home | Evento `post_open` | ≥ 50% das sessões da home |
| Descoberta | Visitas ao arquivo / visitas à home | Analytics | ≥ 20% |
| Retenção | Assinantes RSS / retornantes | Feed + analytics | Crescimento mês a mês; sem meta artificial no primeiro mês |
| Performance | LCP p75 mobile | CrUX | < 1,5 s |
| Performance | CLS p75 | CrUX | < 0,05 |
| Performance | INP p75 | CrUX | < 200 ms |
| Acessibilidade | Violações axe | axe | 0 críticas/sérias |
| Acessibilidade | Lighthouse a11y | Lighthouse | ≥ 98 |
| Qualidade | Posts com `description` | Inventário | 14/14 |
| Qualidade | Links internos quebrados | Link checker | 0 |
| Qualidade | Imagens sem `alt` | Auditoria | 0 |
| Experiência | Teste de leitura com 5 pessoas: achar o post mais recente, achar um post de 2019, ler um bloco de código, assinar RSS | Teste moderado | ≥ 90% de sucesso; 0 bloqueios de teclado |

### 14.3 O que não é meta

- Aumentar tráfego a qualquer custo.
- Aumentar tempo na página com conteúdo escondido ou paginação artificial.
- “Modernizar” com animações que não ajudam a ler.
- Reescrever os posts para agradar buscadores.
- Adicionar newsletter, comentários ou busca sem demanda real.

---

## 15. Decisões e trade-offs

| Decisão | Alternativas | Por que escolhemos | O que perdemos |
| --- | --- | --- | --- |
| **Um único azul de caneta** | Paleta multicolorida, gradientes, dark neon | Identidade calma, contraste previsível, foco no conteúdo | Menos “impacto visual” imediato; a distinção vem da tipografia e do espaço. |
| **Serifada no corpo** | Sans em tudo (mais “tech”) | Leitura longa, personalidade editorial, contraste com a UI | Pode parecer menos “produto Apple”; mitigado pela UI de sistema e pelo respiro. |
| **Sans de sistema na UI** | Inter/webfont própria | Performance, sensação nativa, zero dependência | Variação entre Windows/macOS/Android; perda de controle tipográfico. |
| **Sem busca na v1** | Busca client-side / Algolia | 14 posts cabem no arquivo; evita campo que promete mais do que entrega | Quem procura um termo específico usa o navegador. Revisitar em ~40 posts. |
| **Sem toggle de tema** | Botão claro/escuro | Menos chrome, respeito ao sistema, menos JS | Usuário não força o tema; revisitar se houver demanda. |
| **Sem comentários** | Disqus/Gitalk | Já estão desativados; comentários adicionam peso, moderação e ruído | Conversa fica em email/GitHub/Mastodon; aceitável para blog pessoal. |
| **Laboratório separado** | Manter projetos na home | Home com uma ação principal: ler | Projetos ganham um clique a mais; a home linka os três principais. |
| **Tema novo** | Adaptar `book` | Evita legado de sidebar/TOC/scripts e remove 79 KB de Spectre | Mais trabalho inicial de templates; menos risco de regressão. |
| **Preservar o easter egg** | Remover | Personalidade do autor | Precisa de cuidado com movimento e layout; fica opt-in. |
| **Normalizar H1/data duplicados** | Não tocar no conteúdo | Semântica e leitura corretas | Altera arquivos de post; exige diff e revisão do autor. |

---

## 16. Matriz de decisões

As 10 perguntas da versão anterior estão consolidadas abaixo. A matriz separa o que o design pode decidir com segurança do que depende do autor. **Nenhum dado de contato, foto, analytics ou domínio foi inventado.**

**Status:** 6 decisões de design fechadas; 4 pendências do autor. O done desta etapa fica condicionado à confirmação do autor nas pendências 2, 4, 6 e 9.

### 16.1 Matriz decisão/recomendação

| # | Tema | Owner | Decisão recomendada | Default seguro | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | Laboratório | Design | Criar `/laboratorio/` e mover model zoo, projetos e home lab para lá; a home linka os três principais. | Se a página não entrar na v1, a home mantém uma seção curta “Laboratório” com link, sem reproduzir o model zoo completo. | Fechada (design) |
| 2 | Sobre: foto, contato e “Agora” | Autor | O autor define foto, email público e texto de “Agora”. | Sem foto, sem email público e “Agora” oculto; manter GitHub, Medium e RSS. | Pendente (autor) |
| 3 | Tags | Design | Não exibir taxonomia na v1. Aceitar `tags` no frontmatter, mas não renderizar seção vazia nem inventar conjunto. | Sem tags visíveis; navegação por arquivo e RSS. Revisitar quando houver ≥ 3 tags úteis. | Fechada (design) |
| 4 | Analytics | Autor | O autor escolhe: manter GA, trocar por Plausible/Umami ou não medir. | Nenhum novo script de analytics; se GA permanecer, carregar async e documentar privacidade. | Pendente (autor) |
| 5 | RSS | Design | Feed de resumo + link, visível no header e no rodapé, com `<link rel="alternate">`; sem newsletter na v1. | Resumo + link; feed completo pode ser habilitado depois por decisão do autor. | Fechada (design) |
| 6 | Conteúdo em inglês | Autor | O autor decide entre manter “(English)” no título ou usar selo/`lang`. | Preservar o título exatamente como está; nenhuma tradução ou edição de texto. | Pendente (autor) |
| 7 | Easter egg do meteorito | Design | Manter como opt-in (tecla `m` ou `?meteor=1`), desligado por padrão, sem autoplay, sem CLS e desativado em `prefers-reduced-motion`. | Remover da carga padrão; se o Engineer apontar risco, não entra na v1. | Fechada (design) |
| 8 | Normalização de H1/data | Design | Remover apenas o `#` e a linha de data que duplicam o frontmatter, com diff por post e revisão do autor; nenhuma frase alterada. | Se houver dúvida em um post, manter o original e registrar a exceção. | Fechada (design, com revisão) |
| 9 | Domínio canônico | Autor | Confirmar `https://posts.mrmorais.com` e corrigir o `url` do `_config.yml`; canonical, OG e sitemap usam esse domínio. | Nenhuma mudança de canonical/`url` até confirmação; não trocar URLs de posts. | Pendente (autor) |
| 10 | Busca | Design | Sem busca na v1; arquivo completo + “find” do navegador. Revisitar com > 40 posts ou tags úteis. | Sem campo de busca; não instalar Algolia/lunr agora. | Fechada (design) |

### 16.2 Decisões de design: racional, trade-off e aceite

**1. Laboratório.** Separar projetos do fluxo de leitura. A home tem uma ação principal: abrir um texto. O laboratório preserva o conteúdo e dá contexto aos experimentos. *Trade-off:* um clique a mais para projetos, mitigado pelos três links no aside. *Aceite:* `/laboratorio/` contém model zoo, projetos e home lab; a home não reproduz o conteúdo completo; links antigos continuam funcionando.

**3. Tags.** Com 14 posts e tags vazias, uma taxonomia visível seria ruído e promessa de navegação que não existe. O campo `tags` fica no frontmatter para uso futuro, mas a UI não mostra seção vazia. *Trade-off:* menos descoberta por assunto; o arquivo por ano e o RSS cobrem o volume atual. *Aceite:* nenhuma página de tag na v1; nenhum post exibe “Tags” vazio.

**5. RSS.** RSS é canal de primeira classe para leitor recorrente. Feed de resumo + link respeita a licença e traz o leitor para o site; feed completo pode ser habilitado depois. *Trade-off:* quem lê em agregador precisa de um clique; aceitável para um blog pessoal. *Aceite:* `/rss.xml` responde 200, link no header/footer e `<link rel="alternate">`; sem newsletter.

**7. Easter egg.** Personalidade sem custo de leitura. Opt-in, sem autoplay, sem layout shift, desligado em movimento reduzido. *Trade-off:* menos gente vê o easter egg; a leitura fica previsível. *Aceite:* não roda no carregamento padrão; `prefers-reduced-motion` desliga; o canvas é removido ao terminar; não altera CLS.

**8. Normalização.** Título e data duplicados no corpo são resíduo de template, não conteúdo. A remoção é limitada ao `#` e à linha de data que repetem o frontmatter, com diff por post e revisão do autor. *Trade-off:* toca arquivos de post; mitigado por diff e possibilidade de manter exceções. *Aceite:* 14/14 posts com um único H1; nenhuma frase alterada; diff revisado.

**10. Busca.** Com 14 posts, busca é mais complexidade do que ajuda. O arquivo completo e o “find” do navegador resolvem. Revisitar com > 40 posts ou tags úteis. *Trade-off:* quem procura um termo específico depende do navegador. *Aceite:* nenhum campo de busca na v1; arquivo lista os 14 posts.

### 16.3 Pendências do autor

Estas quatro decisões não podem ser resolvidas pelo design sem inventar dados. O done da etapa fica condicionado à confirmação do autor.

| # | O que precisamos | Por que importa | Se não houver resposta |
| --- | --- | --- | --- |
| 2 | Foto (sim/não), email público (qual) e texto de “Agora” (1–3 frases). | A página `/sobre/` pode ir ao ar sem esses dados, mas não podemos publicar contato ou foto sem autorização. | Sem foto, sem email público, “Agora” oculto; manter GitHub, Medium e RSS. |
| 4 | Manter GA, trocar por Plausible/Umami ou não medir. | Define o baseline das métricas de leitura e o custo de terceiros. | Nenhum novo analytics; GA existente não é expandido. Métricas de leitura ficam “não medidas”. |
| 6 | Manter “(English)” no título do post de Clojure ou usar selo/`lang`. | Evita alterar o título autoral sem decisão. | Título preservado como está; nenhuma tradução. |
| 9 | Confirmar `https://posts.mrmorais.com` como domínio canônico. | Canonical, OG, sitemap e `_config.yml` dependem disso; um erro afeta SEO. | Nenhuma mudança de canonical/`url` até confirmação; o site continua como está. |

### 16.4 Critérios de done

- [x] As 10 perguntas foram convertidas em decisões com owner explícito.
- [x] As 6 decisões de design têm default seguro e critério de aceite.
- [x] As 4 pendências do autor estão explícitas, sem dados inventados.
- [ ] O autor confirmou as pendências 2, 4, 6 e 9.
- [ ] O Blog Engineer validou a viabilidade técnica após as confirmações.

### 16.5 Próximo passo

O autor confirma as pendências 2, 4, 6 e 9. Com isso, a proposta fica fechada e o Blog Engineer valida a viabilidade técnica (seção 11.3). Sem essas confirmações, a implementação pode começar apenas nas partes que não dependem delas — estrutura, home, artigo, arquivo, acessibilidade e performance —, mas o lançamento fica condicionado.

---

## 17. Próximo passo

O design está proposto, mas **não foi validado por outra pessoa** — e o Product Designer não aprova o próprio trabalho. A matriz da seção 16 fecha o que era decisão de design e deixa explícitas quatro pendências que dependem do autor.

**Próximo owner: o autor.** Confirmar as pendências 2 (foto/contato/“Agora”), 4 (analytics), 6 (conteúdo em inglês) e 9 (domínio canônico). Sem essas confirmações, esta etapa não é considerada done; os defaults seguros só valem como fallback, não como decisão tomada.

Depois da confirmação, o **Blog Engineer** valida a viabilidade técnica (seção 11.3): tema novo vs. adaptação do `book`, geração de home/arquivo, TOC e highlight em build time, normalização de conteúdo, orçamento de performance, SEO e riscos. Em seguida, o Blog Quality Reviewer valida a experiência contra os critérios de aceite da seção 13.

**Fora de escopo desta issue:** implementar o tema, alterar textos autorais, publicar em produção.

---

## 18. Referências

- Apple, [Human Interface Guidelines — Layout](https://developer.apple.com/design/human-interface-guidelines/layout).
- Apple, [Human Interface Guidelines — Typography](https://developer.apple.com/design/human-interface-guidelines/typography).
- Apple, [Human Interface Guidelines — Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode).
- W3C, [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/).
- web.dev, [Core Web Vitals](https://web.dev/articles/vitals).
- Vitsoe, [Dieter Rams: ten principles for good design](https://www.vitsoe.com/us/about/good-design).
- Rauno Freiberg, [rauno.me](https://rauno.me).
- Steph Ango, [stephango.com](https://stephango.com).
- Dan Abramov, [overreacted.io](https://overreacted.io).
- Simon Willison, [simonwillison.net](https://simonwillison.net).
- Julia Evans, [jvns.ca](https://jvns.ca).
- Craig Mod, [craigmod.com](https://craigmod.com).
