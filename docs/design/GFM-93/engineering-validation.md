# GFM-96 — Validação técnica e baseline do redesign

**Projeto:** Personal Blog — [posts.mrmorais.com](https://posts.mrmorais.com)
**Issue:** GFM-96
**Referência:** [`docs/design/GFM-93/README.md`](README.md), §11 (viabilidade), §12 Fase 0 e §14.1 (baseline)
**Data:** 5 de dezembro de 2026
**Autor:** Blog Engineer
**Status:** validação concluída; nenhuma alteração de tema, post ou conteúdo nesta issue.

---

## 1. Veredito

A direção do redesign é **tecnicamente viável**, mas a implementação depende de três correções de base que não são de design:

1. **Corrigir o domínio canônico no `_config.yml`.** Hoje `url` aponta para `https://mrmorais.github.io` (`_config.yml:15`), enquanto o site publicado é `https://posts.mrmorais.com`. Sem isso, RSS e sitemap nascem com URLs erradas.
2. **Tirar `home.md`, `menu.md` e `about.md` do fluxo de posts.** `home.md` e `menu.md` não têm frontmatter e viram posts com data de mtime (criando `/archives/2026/`); `about.md` tem data, mas também não deveria ser um post e contamina arquivo, feed e sitemap. O feed e o sitemap só ficam corretos depois dessa migração ou de um filtro explícito.
3. **Decidir o Node do CI antes de adotar `hexo-generator-feed@4`.** O workflow usa Node 16 (`.github/workflows/deploy.yml`), e o plugin 4.x exige Node ≥ 20.19.0. A versão 3.x funciona no stack atual.

O tema novo (`themes/caderno`) é a escolha certa, com ajustes. O `book` é pequeno (≈1.005 linhas, 13,7 KB de CSS/JS próprio), então o argumento de “legado impossível de adaptar” é mais fraco do que o documento sugere; o motivo real para trocar é que o `book` **é** sidebar + Spectre + tocbot + scripts de `home.md`/`menu.md`, exatamente o que o redesign remove. Adaptar exigiria reescrever a maior parte dele de qualquer forma.

**Resumo das respostas da §11.3:**

| Pergunta | Resposta | Evidência |
| --- | --- | --- |
| Permalinks `/:title/` e imagens relativas? | **Sim, se o `_config.yml` e os nomes dos arquivos forem preservados.** Não renomear posts. | `_config.yml:17`; `about.md` (title “Sobre”) gera `/about/`, provando que `:title` vem do nome do arquivo; 14/14 URLs verificadas. |
| Highlight em build time cobre JSON, JS, Java, Clojure, shell e YAML? | **Sim, o engine cobre; o conteúdo atual não cobre Clojure/YAML.** 18 blocos estão sem linguagem, incluindo todos os de Clojure. | `hexo-renderer-marked@5.0.0` + `highlight.js 11.5.1`; blocos de teste geraram spans para todas as linguagens. |
| TOC em build time lida com headings duplicados e IDs do renderer? | **Sim.** O renderer gera IDs e sufixa duplicatas com `-1`, `-2`; o TOC deve ler o DOM final. | Teste com headings repetidos: `Hello-World`, `Hello-World-1`, `Hello-World-2`. |
| Normalização de H1/data com diff controlado? | **Sim, com revisão.** 14/14 H1 são removíveis; 8/10 linhas de data são removíveis; 2 divergem do frontmatter e precisam de decisão do autor. | Dry-run em `/tmp` com diff unificado; nenhum post alterado. |
| RSS e sitemap funcionam nas versões atuais? | **Sim, com ressalvas.** Plugins funcionam no Hexo 6.3.0; feed 4.x não roda no Node 16 do CI. | Build de teste gerou `rss.xml` e `sitemap.xml`; feed 3.0.0 e 4.0.0 testados. |
| Impacto de remover o GA? | **Ganho relevante de performance e privacidade; perda de analytics.** | GA: 183,7 KB de transferência, 546,5 KB sem compressão, 359–385 ms de scripting. |
| Tema novo é melhor que adaptar o `book`? | **Confirmado, com ajustes de escopo.** | `book`: 13 EJS, 3 scripts de build, 5 JS, 1 CSS; acoplado a `home.md`/`menu.md` e CDNs. |

**O que não foi possível medir:** pageviews, sessões, origem de tráfego e Core Web Vitals de campo (CrUX). O ambiente não tem acesso à propriedade GA4 nem chave da CrUX API/PageSpeed Insights; a consulta anônima ao PSI retornou `429` (quota). Esses números precisam ser exportados pelo autor antes da Fase 0.

---

## 2. Ambiente e método

| Item | Valor |
| --- | --- |
| Repositório | `mrmorais/posts` |
| Commit base | `eea09b2` (`main`) |
| Node | 22.23.2 |
| npm | 10.9.8 |
| Hexo | 6.3.0 (`hexo-cli` 4.3.0) |
| Build local | `npm install` + `npx hexo clean && npx hexo generate` — 79 arquivos |
| Servidor local | `python3 -m http.server 4000` em `public/` |
| Lighthouse | 11.7.1, Chrome for Testing 152, preset mobile, throttling simulado |
| axe | axe-core 4.14.1 via Puppeteer, viewport 390×844 |
| Link checker | script próprio sobre as 47 páginas HTML geradas |
| Site ao vivo | `https://posts.mrmorais.com` (GitHub Pages, `last-modified: 2025-03-28`) |

**Método:** o build local foi comparado com o site ao vivo. Os números de Lighthouse e axe abaixo são do **site ao vivo**, porque o servidor local não aplica gzip e distorce a linha de base. O build local foi usado para inspecionar HTML, IDs, rotas, links e conteúdo.

**Limitações:**

- Lighthouse é laboratório, não campo. Uma execução pode variar; os valores são um retrato de 5 de dezembro de 2026.
- O sandbox não é uma rede móvel real; latência de CDNs externos pode variar.
- O link checker externo usa `curl`; sites que bloqueiam bots (403) e rate limits (429) não são necessariamente links mortos.
- Não foram feitos testes manuais de teclado, VoiceOver/NVDA ou zoom; o axe cobre apenas parte dos critérios WCAG.

---

## 3. Viabilidade técnica (§11.3)

### 3.1 Permalinks `/:title/` e imagens relativas

**Resposta: sim, com uma condição explícita: não renomear arquivos de post e não alterar `permalink`, `relative_link`, `pretty_urls` ou `post_asset_folder`.**

O permalink é resolvido pelo Hexo antes do tema. O tema só escolhe o layout; ele não decide a rota. A prova está no `about.md`: o título é “Sobre”, mas a URL é `/about/`, o que mostra que `:title` é o slug do **nome do arquivo**, não o título do frontmatter.

Configuração relevante:

- `permalink: :title/` (`_config.yml:17`)
- `relative_link: false` (`_config.yml:44`)
- `post_asset_folder: false` (`_config.yml:43`)
- `pretty_urls` comentado (`_config.yml:19-22`)

Inventário de URLs dos 14 posts:

| # | Título | Data | URL |
| --- | --- | --- | --- |
| 1 | Aplicação real-time com socket.io (parte 1) | 2017-03-22 | `/Aplicacao-real-time-com-socket-io-pt-1/` |
| 2 | C++eleste - Jogo da cobrinha autônomo | 2017-06-17 | `/C-eleste-Jogo-da-cobrinha-autonomo/` |
| 3 | [IoT 1] Que haja luz com Johnny-Five, Express e Arduino | 2016-05-06 | `/IoT-1-Que-haja-luz-com-Johnny-Five-Express-e-Arduino/` |
| 4 | Medindo qualidade do serviço Uber X em Natal/RN | 2017-09-23 | `/Medindo-qualidade-do-servico-Uber-X-em-Natal-RN/` |
| 5 | Retorno de processamento assíncrono com Redis e GraphQL Subscriptions | 2022-10-15 | `/Retorno-de-processamento-assincrono-com-Redis-e-GraphQL-Subscriptions/` |
| 6 | Scraprice - API de monitoramento de preços | 2016-05-21 | `/Scraprice-API-de-monitoramento-de-precos/` |
| 7 | Testes com Consumer-Driven Contracts | 2019-10-22 | `/Testes-com-Consumer-Driven-Contracts/` |
| 8 | (English) The Lazy World of Clojure | 2019-10-22 | `/The-Lazy-World-of-Clojure/` |
| 9 | Web Scraping com produtos da Submarino.com | 2016-05-17 | `/Web-Scraping-com-produtos-da-Submarino-com/` |
| 10 | Wildfly no Modo de Operação Domain | 2019-11-09 | `/Wildfly-no-Modo-de-Operacao-Domain/` |
| 11 | Assistente Visual: Integrando LLMs e Dispositivos Móveis | 2024-03-29 | `/assistente-visual-integrando-llms-e-dispositivos-moveis/` |
| 12 | Criando um jogo interativo "real-time" com Kafka, kSQL e Vert.x | 2022-12-16 | `/criando-um-jogo-interativo-real-time-com-kafka-ksql-e-vert-x/` |
| 13 | Data Product com Apache Pinot: Personalização em "tempo real" | 2023-11-30 | `/data-product-com-apache-pinot-personalizacao-em-tempo-real/` |
| 14 | ECMAScript 6 e como usar | 2017-03-23 | `/ecmascript-6-e-como-usar/` |

Observações de caixa: as URLs preservam maiúsculas (`/C-eleste...`, `/IoT-...`, `/Retorno-...`) e não podem ser “normalizadas” para minúsculas sem quebrar links. O `about.md` gera `/about/`; `home.md` gera `/home/` e `menu.md` gera `/menu/` — os dois últimos são duplicatas acidentais do fluxo atual.

**Imagens relativas:** o checker interno encontrou **0 imagens locais quebradas**. O renderer atual prefixa a raiz em caminhos `./` (ex.: `./images/cars-race-demo.png` vira `/./images/cars-race-demo.png`) e deixa `../images/...` relativo. Como as páginas de post ficam um nível abaixo da raiz, `../images/x.png` resolve para `/images/x.png`. Isso continua verdade em `/laboratorio/` (também um nível). O risco está em links de conteúdo relativos que só funcionam na raiz: `home.md` usa `ml/knee-osteoarthritis/`; se o conteúdo for movido para `/laboratorio/`, esses links passam a apontar para `/laboratorio/ml/...` e quebram. Use `/ml/...` absoluto na migração.

**Condições para o tema novo:**

- Não adicionar `<base>` no `<head>`.
- Não mudar `permalink` nem renomear arquivos.
- Não usar `post_asset_folder: true` (mudaria a resolução de imagens).
- Manter a profundidade de uma página por post (`/slug/index.html`).

### 3.2 Highlight em build time

**Resposta: o engine cobre todas as linguagens pedidas; o conteúdo atual não as declara.**

O build usa `hexo-renderer-marked@5.0.0`, que delega os blocos de código ao highlighter do Hexo (`highlight.enable: true`, `_config.yml:46-52`), com `highlight.js 11.5.1`. Teste em build controlado, com um bloco de cada linguagem:

| Linguagem / alias | Resultado no HTML | Tokens de highlight |
| --- | --- | --- |
| `json` | `<figure class="highlight json">` | sim |
| `js` / `javascript` | `<figure class="highlight js">` ou `<figure class="highlight javascript">` | sim |
| `java` | `<figure class="highlight java">` | sim |
| `clojure` | `<figure class="highlight clojure">` | sim |
| `shell` / `sh` / `bash` | `<figure class="highlight shell">`, `sh` ou `bash` | sim (o bloco real do Wildfly gera `meta prompt_` e `built-in`) |
| `yaml` / `yml` | `<figure class="highlight yaml">` ou `<figure class="highlight yml">` | sim |
| sem linguagem | `<figure class="highlight plaintext">` | não |

**O que falta no conteúdo:**

- 18 blocos sem linguagem em 4 posts (`Testes`, `The Lazy World of Clojure`, `Wildfly`, `ECMAScript 6`).
- Todos os blocos de Clojure do post “The Lazy World of Clojure” estão sem a tag `clojure`; hoje eles caem em `plaintext`.
- Não há nenhum bloco YAML nos 14 posts. A linguagem funciona, mas não há caso real para validar além do teste sintético.

**Recomendação:** manter `auto_detect: false` e adicionar as tags de linguagem por migração de conteúdo (diff controlado, sem alterar o código dos exemplos). Auto-detecção pode classificar errado e é mais lenta. Também mudar `highlight.line_number` para `false`, porque o design não quer números de linha por padrão; hoje o HTML gera tabelas de gutter em todos os blocos.

O `highlight.js` 9.15.6 carregado no cliente (`head.ejs:35-37`, ≈48,8 KB) é redundante: o HTML já sai com spans do build. Ele deve ser removido do tema novo, não substituído.

### 3.3 TOC em build time, headings duplicados e IDs

**Resposta: sim. O renderer gera IDs estáveis e sufixa duplicatas; o TOC deve ser construído a partir do HTML já renderizado, usando o `id` final.**

Teste com um post temporário (fora do repositório):

```html
<h2 id="Hello-World">Hello World</h2>
<h2 id="Hello-World-1">Hello World</h2>
<h2 id="Acao-amp-Codigo-x">Ação &amp; Código <code>x</code></h2>
<h3 id="Hello-World-2">Hello World</h3>
<h2 id="Same-with-punctuation">Same (with punctuation)!</h2>
<h2 id="Hello-World-3">Hello World</h2>
```

Fatos verificados:

- Duplicatas recebem `-1`, `-2`, `-3`; **não** usam o `collisionSuffix: 'v'` de `_config.yml:132`. Esse campo não governa o `hexo-renderer-marked@5`; não confie nele.
- Acentos são removidos (`Ação` → `Acao`), `&` vira `amp`, pontuação é removida e inline code vira texto.
- O `headerlink` dentro do heading é vazio; o texto do TOC deve ignorá-lo.
- Os IDs são gerados por página, portanto duplicatas entre posts não colidem.
- Nenhum dos 14 posts atuais tem H2/H3 duplicado, mas o parser precisa suportar duplicatas para o futuro.
- Cinco posts têm apenas H1 (sem H2/H3): o TOC deve ser ocultado, não renderizado vazio.
- `IoT-1` começa em H3 sem H2: o gerador precisa de uma pilha para níveis, não de um contador fixo.

**Implementação recomendada:** um filtro `after_post_render` (ou helper EJS) que varre `<h2 id="...">` e `<h3 id="...">` no HTML renderizado e monta `<nav aria-label="Neste texto"><ol>...`. Sem tocbot e sem JS de scroll spy. O TOC atual do `book` é client-side, inclui H1–H5 e gera links `<a onclick=...>` sem `href`; isso é o que faz o Lighthouse apontar `crawlable-anchors`.

### 3.4 Normalização de H1 e data com diff controlado

**Resposta: sim, mas com revisão humana; não é uma transformação totalmente automática.**

Dry-run sobre os 14 posts (script em `/tmp`, nenhum arquivo alterado):

| Caso | Quantidade | Ação segura |
| --- | --- | --- |
| H1 do corpo igual ao título do frontmatter (após normalizar aspas curvas/retas e espaços) | 14/14 | Remover o H1; o título passa a vir do frontmatter |
| Linha de data no corpo igual ao `date` do frontmatter | 8/10 | Remover a linha |
| Linha de data divergente | 2/10 | **Não remover**; autor decide qual data é correta |
| Sem linha de data | 4/14 | Nada a remover |

Divergências encontradas:

- `The-Lazy-World-of-Clojure.md`: frontmatter `2019-10-22 12:48:05`, corpo “08 de outubro de 2019”.
- `Wildfly-no-Modo-de-Operacao-Domain.md`: frontmatter `2019-11-09 19:29:00`, corpo “22 de outubro de 2019”.

Ambas podem ser datas de publicação diferentes (rascunho vs. publicação) e não devem ser “corrigidas” por inferência. O script também precisa:

- Ignorar blocos cercados por ```; comentários de shell começam com `#` e seriam falsos H1 (o Wildfly tem vários).
- Normalizar `“”`/`""` e espaços finais antes de comparar (o H1 de Wildfly termina com espaço).
- Remover apenas o primeiro H1 e a linha de data imediatamente seguinte, nunca uma frase do corpo.
- Emitir `unified diff` por post e falhar em divergência, em vez de escolher silenciosamente.
- Preservar o conteúdo do código e as quebras de linha.

Essa é uma mudança de **estrutura**, não de texto: nenhuma frase autoral precisa ser reescrita.

### 3.5 RSS e sitemap

**Resposta: sim, os plugins funcionam no Hexo 6.3.0; há dois bloqueios operacionais.**

Teste em cópia isolada, com `url: https://posts.mrmorais.com`:

| Plugin | Versão testada | Resultado | Observação |
| --- | --- | --- | --- |
| `hexo-generator-feed` | 4.0.0 | `rss.xml` gerado | Exige Node ≥ 20.19.0; **não roda no Node 16 do CI atual** |
| `hexo-generator-feed` | 3.0.0 | `rss.xml` gerado | Compatível com o stack atual; usar até atualizar o CI |
| `hexo-generator-sitemap` | 3.0.1 | `sitemap.xml` gerado | Requer Node ≥ 12.13.0 |

O build de teste (cópia isolada com 2 posts sintéticos) gerou 85 arquivos, incluindo `rss.xml` (≈12 KB) e `sitemap.xml` (5.548 bytes), com entradas para posts, arquivos e tags. O feed respeita `content: false` e publica `summary`, não o HTML completo.

**Problema de conteúdo:** como `home.md`, `menu.md` e `about.md` estão em `_posts`, o feed inclui entradas vazias/indesejadas (`/home/`, `/menu/`) e o sitemap/indexação as trata como posts. `home.md` e `menu.md` não têm `date`; o Hexo usa mtime, criando `/archives/2026/` e entradas com data de build. Antes de ativar feed/sitemap:

- mover `home.md` e `menu.md` para fora de `_posts` (ou filtrar o feed explicitamente);
- decidir o destino de `about.md` (ver 3.7);
- corrigir `url` no `_config.yml`;
- adicionar `<link rel="alternate" type="application/rss+xml">` no `<head>` e link no rodapé.

Hoje o site ao vivo responde **404** para `/rss.xml`, `/sitemap.xml` e `/favicon.ico`.

### 3.6 Impacto de remover o Google Analytics

**Resposta: o ganho de performance/privacidade é real e mensurável; a perda é a série histórica de analytics, que não pode ser reconstruída por este ambiente.**

O GA4 (`G-NHRGEZLTFH`) está carregado em todas as páginas via `_partials/google-analytics.ejs` e `head.ejs:42`. Medições no site ao vivo:

| Métrica | Valor |
| --- | --- |
| Transferência do `gtag.js` | 183,7 KB |
| Tamanho sem compressão | 546,5 KB |
| Scripting atribuído (home / artigo / about) | 359 / 330 / 385 ms |
| JS não usado estimado | ≈76 KB |
| Requisições extras | 2 fetches + o próprio script |

O script é `async`, mas ainda baixa e executa em todas as páginas. Removê-lo:

- reduz o peso de JS de ~208 KB para ~24 KB de transferência nas páginas medidas;
- reduz TBT/scripting, sobretudo em mobile;
- elimina cookies/consentimento de terceiro e uma origem externa;
- **remove** pageviews, sessões, origem de tráfego e retenção — justamente as métricas de sucesso da §14.2.

**Recomendação:** decidir antes da Fase 0. Se o autor quiser medir, migrar para uma alternativa privacy-friendly (Plausible, Umami ou Cloudflare Web Analytics; scripts da ordem de 1–2 KB, sem cookies) ou manter GA atrás de consentimento e fora do caminho crítico. Em qualquer caso, exportar o histórico do GA4 atual para preencher o baseline da §14.1; sem isso, não há série “antes” confiável. RSS e pageviews atuais não estão disponíveis no repositório.

### 3.7 Tema novo vs. adaptar o `book`

**Resposta: confirmar o tema novo, com ajustes de escopo. O `book` não é “grande”, mas é o produto errado.**

| Item | `book` |
| --- | --- |
| Layouts EJS | 13 |
| Scripts de build | 3 (`1-merge-configs`, `2-render-home`, `3-render-menu`) |
| JS de tema | 5 arquivos (book, book-post, book-sidebar, homelab, meteorite) |
| CSS próprio | 1 arquivo, 9,0 KB |
| Total aproximado | 1.005 linhas |
| Dependências externas | Spectre ×3, tocbot ×2, highlight.js ×2, KaTeX, Google Fonts, GA |

O acoplamento é o problema, não o tamanho:

- `2-render-home.js` transforma `home.md` em `index.html`;
- `3-render-menu.js` intercepta **todos** os renderers EJS e injeta `menu.md` como sidebar;
- `layout.ejs` sempre inclui sidebar e TOC;
- `head.ejs` carrega Spectre, tocbot, highlight.js, KaTeX, Open Sans e GA em toda página;
- `post.ejs` não renderiza título/data do frontmatter, por isso as duplicações de H1/data são estruturais.

Adaptar o `book` significaria remover sidebar, TOC client-side, Spectre e os dois scripts de build — ou seja, reescrever a maior parte dele. O tema novo é mais previsível e permite cumprir o orçamento de CSS/JS. **Manter `themes/book` no repositório para rollback** até o lançamento.

**Ajustes recomendados ao design (redução de risco):**

1. **Preservar URLs de posts e `about`.** Manter `/about/` como canônico, ou criar `/sobre/` com redirect/alias; não renomear `about.md` sem alias. O mesmo vale para `/archives/` vs. `/arquivo/`.
2. **Separar a migração de conteúdo do tema.** Mover `home.md`/`menu.md`/`about.md` e normalizar H1/data em um PR de conteúdo, com diff por post; o PR do tema não deve tocar nos posts.
3. **Não usar `home.md`/`menu.md` como fonte da home.** Gerar a home de `site.posts` + `_data/site.yml`; `/laboratorio/` recebe o conteúdo do model zoo/projetos. Ajustar `ml/...` para `/ml/...`.
4. **Feed/sitemap depois da limpeza.** Ativar só quando não houver `home`/`menu`/`about` no fluxo de posts e o `url` estiver corrigido; se o CI continuar em Node 16, usar feed 3.x.
5. **TOC sem JS e com pilha.** H2/H3, IDs do HTML final, ocultar quando vazio, `scroll-margin-top`; não portar tocbot.
6. **Highlight sem cliente.** Build time; tags explícitas (incluindo `clojure`); sem números de linha; remover highlight.js do `<head>`.
7. **KaTeX condicional.** Hoje são 22 KB de CSS em toda página e **zero** uso de matemática nos 14 posts. Carregar apenas por flag/detecção no build.
8. **Fonte com orçamento.** Self-hostar Source Serif 4 subsetada, `woff2`, `preload` seletivo, fallback serifado; medir LCP. O Open Sans atual custa ~65,7 KB de duas woff2.
9. **Imagens primeiro.** As duas imagens do home cluster somam 2,22 MB e são a maior causa do LCP da home. Redimensionar/comprimir, usar `width`/`height` ou `aspect-ratio`, `loading="lazy"` abaixo da dobra e formatos modernos (WebP/AVIF). Isso deve entrar na Fase 1, não ser “polimento”.
10. **Analytics decidido na Fase 0.** Sem isso, a §14.2 não tem baseline; com GA, ele pesa 183,7 KB em toda página.
11. **Favicon e 404.** `favicon_url: favicon.ico` aponta para um arquivo inexistente; todas as 47 páginas geradas referenciam `/favicon.ico` (404). Criar o arquivo ou remover a referência.
12. **Não prometer highlight de Clojure/YAML sem a migração de tags.** O engine funciona; o conteúdo atual não declara as linguagens.

---

## 4. Baseline (Fase 0)

### 4.1 Lighthouse mobile — site ao vivo

Execução em `https://posts.mrmorais.com`, 5 de dezembro de 2026, Lighthouse 11.7.1, preset mobile.

| Página | Performance | Acessibilidade | Best Practices | SEO | LCP | CLS | TBT | FCP | Transferência total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Home `/` | **84** | **59** | 96 | **75** | 3,5 s | 0 | 110 ms | 3,1 s | 2.650 KB |
| Artigo `/Wildfly-no-Modo-de-Operacao-Domain/` | **90** | **64** | 96 | **75** | 2,8 s | 0 | 130 ms | 2,8 s | 404 KB |
| About `/about/` | **90** | **67** | 96 | **75** | 2,8 s | 0 | 150 ms | 2,8 s | 290 KB |

Leitura:

- A **home falha** a meta de Performance ≥ 90 por causa das imagens não dimensionadas/otimizadas e do JS de terceiros; artigo e about passam no limite.
- **Acessibilidade está muito abaixo da meta 98** nas três páginas. O redesign precisa tratar isso como requisito, não como acabamento.
- **SEO 75** em todas: falta `meta description`, imagem sem `alt` e âncoras não rastreáveis.
- CLS apareceu 0 nesta execução, mas o build local em rede mais lenta mostrou **0,11–0,15** nas mesmas páginas, por imagens sem dimensões. O 0 não deve ser lido como garantia; medir em campo e corrigir as dimensões.
- O `errors-in-console` de Best Practices não é só o favicon: há um `fetch` para `https://bookinfo.mrmorais.com/` bloqueado por CORS em todas as páginas, e `homelab.js` lança `TypeError: Cannot set properties of null (setting 'innerHTML')` em artigo/about (o elemento `#homelab-sts` só existe na home). O favicon 404 também aparece.
- O TBT inclui o GA; o relatório de bootup atribui 359–385 ms de scripting ao `gtag.js`.

**Oportunidades de Lighthouse (home):**

- `modern-image-formats`: economia potencial de ~2.006 KiB;
- `uses-responsive-images`: ~2.007 KiB;
- `unused-javascript`: ~76 KiB (GA);
- `render-blocking-resources`: ~990 ms (Google Fonts CSS, `book.css`, tocbot, KaTeX);
- `uses-long-cache-ttl`: 11 recursos, sobretudo imagens.

**Nota sobre o ambiente local:** no build servido por `http.server` (sem gzip), a home marcou 64/59/78/75 e LCP 9,0 s; artigo 74/64/78/75 e about 80/67/78/75. Esses números não devem ser usados como baseline; são úteis só para mostrar o efeito de compressão e de cache.

### 4.2 axe — site ao vivo, viewport 390×844

`axe-core 4.14.1`, tags WCAG 2.0/2.1/2.2 A/AA + best-practice.

| Página | Violações | Nós afetados | Críticas/sérias |
| --- | ---: | ---: | --- |
| Home | 7 | 13 | `image-alt` (5), `link-name` (1), `color-contrast` (1) |
| Artigo | 8 | 21 | `image-alt` (1), `link-in-text-block` (1), `link-name` (1), `scrollable-region-focusable` (11) |
| About | 5 | 7 | `image-alt` (1), `link-name` (1) |

Detalhamento:

- **Home:** 5 imagens sem `alt` (selo Creative Commons, knee, FinGPT e as duas do home cluster); o link do selo CC não tem texto acessível; contraste insuficiente em texto pequeno de status; `heading-order` (H1 → H3); falta `main`; `meta-viewport` desabilita zoom; 3 regiões fora de landmarks.
- **Artigo:** selo CC sem `alt`; link no corpo distinguível apenas por cor; 11 blocos de código com scroll horizontal não focáveis; `alt` redundante em duas imagens; falta `main`; zoom desabilitado; regiões fora de landmarks.
- **About:** selo CC sem `alt` e sem nome acessível; falta `main`; zoom desabilitado; regiões fora de landmarks.

Problemas globais que o axe não cobre totalmente e que precisam de teste manual: skip link, foco visível, ordem de tabulação, menu mobile, leitores de tela, zoom 200% e `prefers-reduced-motion`.

### 4.3 Core Web Vitals de campo (CrUX)

**Não medido.** O ambiente não tem chave da CrUX API; a consulta anônima ao PageSpeed Insights retornou `429` (quota diária). O domínio é um blog pessoal com 14 posts e provavelmente não atinge o limiar de tráfego do CrUX, mas isso não foi confirmado.

Para fechar a lacuna:

- consultar a CrUX API com uma chave do projeto;
- ou usar o Search Console (Core Web Vitals) do domínio;
- ou instalar RUM/analytics e medir p75 de LCP, INP e CLS após o lançamento.

O baseline de laboratório acima substitui o de campo apenas para orientar o desenvolvimento; não é comparável às metas p75 da §11.1.

### 4.4 Inventário dos 14 posts

| # | Título | Data | URL | Palavras | Imagens (src; alt) | H1/data no corpo |
| --- | --- | --- | --- | ---: | --- | --- |
| 1 | Aplicação real-time com socket.io (parte 1) | 2017-03-22 | `/Aplicacao-real-time-com-socket-io-pt-1/` | 1.249 | — | H1 duplicado; data 22/03/2017 confere |
| 2 | C++eleste - Jogo da cobrinha autônomo | 2017-06-17 | `/C-eleste-Jogo-da-cobrinha-autonomo/` | 526 | — | H1 duplicado; data 17/06/2017 confere |
| 3 | [IoT 1] Que haja luz com Johnny-Five, Express e Arduino | 2016-05-06 | `/IoT-1-Que-haja-luz-com-Johnny-Five-Express-e-Arduino/` | 887 | `imgur/q5jEcTe.png` (sem alt), `johnny-five.io/.../led-13.png` (sem alt) | H1 duplicado; data 06/05/2016 confere |
| 4 | Medindo qualidade do serviço Uber X em Natal/RN | 2017-09-23 | `/Medindo-qualidade-do-servico-Uber-X-em-Natal-RN/` | 545 | Washington Post (sem alt), 2 imagens GitHub raw (sem alt) | H1 duplicado; data 23/09/2017 confere |
| 5 | Retorno de processamento assíncrono com Redis e GraphQL Subscriptions | 2022-10-15 | `/Retorno-de-processamento-assincrono-com-Redis-e-GraphQL-Subscriptions/` | 585 | `/images/demo-async-proc.gif` (sem alt), `/images/async-process-comp.png` (sem alt) | H1 duplicado; sem linha de data |
| 6 | Scraprice - API de monitoramento de preços | 2016-05-21 | `/Scraprice-API-de-monitoramento-de-precos/` | 191 | `imgur/UUynpp0.png` (sem alt) | H1 duplicado; data 21/05/2016 confere |
| 7 | Testes com Consumer-Driven Contracts | 2019-10-22 | `/Testes-com-Consumer-Driven-Contracts/` | 1.336 | `blobscdn.../pact-test-and-verify.png` (sem alt) | H1 duplicado; data 22/10/2019 confere |
| 8 | (English) The Lazy World of Clojure | 2019-10-22 | `/The-Lazy-World-of-Clojure/` | 356 | — | H1 duplicado; data do corpo **08/10/2019 diverge** |
| 9 | Web Scraping com produtos da Submarino.com | 2016-05-17 | `/Web-Scraping-com-produtos-da-Submarino-com/` | 391 | `blogspot.../submarino+logo.jpg` (alt “Logomarca da Submarino”) | H1 duplicado; data 17/05/2016 confere |
| 10 | Wildfly no Modo de Operação Domain | 2019-11-09 | `/Wildfly-no-Modo-de-Operacao-Domain/` | 1.212 | `/images/wildfly-server-group.png` (alt com legenda), `/images/wildfly-topologia.png` (alt com legenda) | H1 duplicado; data do corpo **22/10/2019 diverge** |
| 11 | Assistente Visual: Integrando LLMs e Dispositivos Móveis | 2024-03-29 | `/assistente-visual-integrando-llms-e-dispositivos-moveis/` | 621 | OG image dinâmica (display:none), `/images/vis_assist_overall.png` (sem alt) | H1 duplicado; sem linha de data |
| 12 | Criando um jogo interativo "real-time" com Kafka, kSQL e Vert.x | 2022-12-16 | `/criando-um-jogo-interativo-real-time-com-kafka-ksql-e-vert-x/` | 1.352 | `/images/cars-race-demo.png` (sem alt), `/images/cars-race-diagram.png` (sem alt) | H1 duplicado; sem linha de data |
| 13 | Data Product com Apache Pinot: Personalização em "tempo real" | 2023-11-30 | `/data-product-com-apache-pinot-personalizacao-em-tempo-real/` | 1.543 | 3 imagens locais, todas com alt | H1 duplicado; sem linha de data |
| 14 | ECMAScript 6 e como usar | 2017-03-23 | `/ecmascript-6-e-como-usar/` | 1.537 | — | H1 duplicado; data 23/03/2017 confere |

Resumo:

- 14/14 têm H1 duplicado no corpo (estrutural, não autoral).
- 10/14 têm linha de data no corpo; 8 conferem com o frontmatter, 2 divergem (itens 8 e 10), 4 não têm linha.
- 19 referências de imagem no conteúdo: 6 com `alt`, 13 sem `alt`.
- 3 vídeos locais (9,2 MB, 9,8 MB e 11,5 MB) no post do Assistente Visual; um deles usa `autoplay muted loop`, o que conflita com o requisito de “sem autoplay” do design. Verificar `preload`/`controls`/`playsinline` na migração.
- 3 gists externos no post do Retorno (todos responderam 200, somando ≈26 KB).

### 4.5 Link checker

**Escopo:** 47 páginas HTML geradas (home, 14 posts, about, arquivos, tags, páginas estáticas), 1.715 referências internas, 794 referências externas (77 URLs únicas).

**Internos quebrados:** 52 referências (contando ocorrências; 47 páginas com o mesmo favicon).

| Tipo | Quantidade | Detalhe |
| --- | ---: | --- |
| `/favicon.ico` | 47 | Uma por página; o arquivo não existe |
| `pact.io` (sem `https://`) | 2 ocorrências no post Testes | Resolve para `/Testes.../pact.io` e 404 |
| `es6-features.org/` (sem `https://`) | 1 | Resolve para `/ecmascript-6-e-como-usar/es6-features.org/` e 404 |
| `/home/` duplicata | 2 | Os links `ml/knee...` só funcionam na raiz; na página `/home/` apontam para `/home/ml/...` |

**Imagens locais quebradas:** 0. Os caminhos `/images/...`, `../images/...` e `/./images/...` resolvem corretamente nas páginas de post.

**Externos (URLs únicas):**

| Status | URLs | Observação |
| --- | ---: | --- |
| 200 | 59 | Inclui assets de CDN e conteúdo |
| 301 | 1 | Imagem do Washington Post redireciona |
| 404 | 8 | 6 de conteúdo + 2 origens de fonte (`fonts.googleapis.com`, `fonts.gstatic.com`) usadas só em `preconnect` |
| 403 | 2 | Medium e npm bloqueiam bot; links provavelmente válidos |
| 429 | 2 | Imgur limita taxa; imagens provavelmente válidas |
| 000 / sem conexão | 5 | DNS/rota/TLS; ver abaixo |

**404 de conteúdo (decisão do autor):**

- `goo.gl/8FrA5d` — encurtador descontinuado.
- `developer.mozilla.org/pt-BR/.../Suporte_ao_ECMAScript_6_na_Mozilla` — página MDN movida.
- `developer.uber.com/docs/riders/ride-requests/tutorials/api/python` — documentação Uber removida.
- `docs.pinot.apache.org/configuration-reference/functions/histogram` — caminho antigo.
- `github.com/mrmorais/pig_web_dice` — repositório removido/renomeado.
- `fingpt-app-git-main-mrmorais.vercel.app` — demo do FinGPT desativada; o próprio post avisa que saiu do ar.

**Sem conexão / DNS:**

- `mrmorais.com.br/2017/03/23/ecmascript-6-e-como-usar/` — domínio antigo não resolve.
- `scraprice-mrmorais.rhcloud.com` — domínio OpenShift antigo não resolve.
- `humane.com` — DNS não resolve no sandbox; verificar manualmente.
- `kb.novaordis.com/.../WildFly_Domain_Mode_Concepts` — host sem rota.
- `washingtonpost.com/.../uber-seems-to-offer...` — erro HTTP/2 do servidor; a página provavelmente existe; verificar manualmente.

Nenhum link interno de navegação do site quebrou; os 4 links de conteúdo acima são os únicos que precisam de correção/ação.

### 4.6 Peso atual de CSS, JS e fontes

**CSS carregado em todas as páginas:** 8 requests, 112.715 bytes (110,1 KiB) sem compressão.

| Arquivo | Bytes |
| --- | ---: |
| Spectre `spectre.min.css` | 46.656 |
| Spectre `spectre-exp.min.css` | 23.711 |
| Spectre `spectre-icons.min.css` | 8.854 |
| `book.css` | 9.017 |
| tocbot.css | 565 |
| highlight.js `default.min.css` | 775 |
| KaTeX 0.10.0 CSS | 22.077 |
| Google Fonts CSS (Open Sans) | 1.060 |
| **Total** | **112.715** |

**JS carregado em todas as páginas:** 8 requests.

| Arquivo | Bytes |
| --- | ---: |
| `book.js` | 0 |
| `book-sidebar.js` | 1.829 |
| `book-post.js` | 1.109 |
| `homelab.js` | 244 |
| `meteorite.js` | 1.570 |
| tocbot.min.js | 9.009 |
| highlight.js 9.15.6 | 48.832 |
| `gtag.js` (GA4) | 546.500 |
| **Sem GA** | **62.593 (61,1 KiB)** |
| **Com GA** | **609.093 (594,8 KiB)** |

**Fontes:** 1 família (Open Sans), 2 arquivos woff2, 65.705 bytes (64,2 KiB) de transferência na home; 1 arquivo (~43 KB) nas páginas internas medidas.

**Imagens locais:** as duas do home cluster somam 2.222.039 bytes; `async-process-comp.png` 484.945; `vis_assist_overall.png` 159.472; `knee-class-grad.png` 109.010; `wildfly-server-group.png` 99.067; `demo-data-product.png` 88.830; `cars-race-demo.png` 83.555; `cars-race-diagram.png` 71.450; `histogram-users-books.png` 50.931; `arch-data-product-pinot.png` 47.178; `wildfly-topologia.png` 10.247; `fingpt-logo.png` 3.003.

**Transferência por página (Lighthouse ao vivo):**

| Página | Documento | CSS | JS | Fontes | Imagens | Total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Home | 4,6 KB | 26,2 KB | 208,2 KB | 65,7 KB | 2.338,1 KB | **2.650 KB** |
| Artigo | 8,0 KB | 26,2 KB | 208,3 KB | 43,0 KB | 111,7 KB | **404 KB** |
| About | 3,5 KB | 26,2 KB | 208,3 KB | 43,0 KB | 1,8 KB | **290 KB** |

O JS de 208 KB inclui o GA; sem ele, a ordem de grandeza cai para ~24 KB de transferência. O CSS de 26 KB comprimido inclui Spectre, KaTeX, tocbot, highlight.js e fontes; o design orça <25 KB gzip **inicial**, o que é atingível se essas dependências saírem.

### 4.7 SEO e metadados atuais

| Item | Estado |
| --- | --- |
| `url` no `_config.yml` | `https://mrmorais.github.io` (incorreto; site é `posts.mrmorais.com`) |
| `meta description` | ausente |
| `canonical` | ausente |
| Open Graph / Twitter Card | ausentes |
| JSON-LD | ausente |
| RSS / sitemap | `/rss.xml` e `/sitemap.xml` respondem 404 |
| Favicon | `/favicon.ico` responde 404 |
| `title` | presente |
| `lang` | `pt-br` |
| Viewport | `maximum-scale=1, user-scalable=no` |
| Links externos | `external_link.enable: true` em `_config.yml:37-40`, abrindo nova aba sem aviso |
| Origem externa adicional | `bookinfo.mrmorais.com` é chamado pela home lab; CORS bloqueado, gera erro de console em todas as páginas |
| Lighthouse SEO | 75 nas três páginas |

O Lighthouse aponta `crawlable-anchors` por causa dos controles do TOC atual (`<a onclick=...>` sem `href`) e `image-alt` pelas imagens sem texto alternativo.

---

## 5. Riscos e mitigação

| Risco | Probabilidade | Impacto | Mitigação |
| --- | --- | --- | --- |
| Feed/sitemap publicados com URLs erradas | Alta | Alto | Corrigir `url` antes de ativar; validar `loc`/`id` no build |
| `home`/`menu`/`about` aparecerem como posts no feed/arquivo | Alta | Alto | Migrar para páginas ou filtrar; remover `/home/` e `/menu/` duplicados |
| Renomear posts e quebrar permalinks | Média | Alto | Não renomear; teste de inventário de 14 URLs no CI |
| Perder conteúdo na normalização H1/data | Média | Alto | Script com fence-aware, comparação normalizada, diff por post; 2 datas divergentes exigem revisão |
| CI Node 16 quebrar com feed 4.x | Alta | Médio | Atualizar Node para 20/22 ou usar `hexo-generator-feed@3` |
| TOC com IDs errados/duplicados | Média | Médio | Gerar do HTML renderizado; testar duplicatas e H3 sem H2; ocultar vazio |
| Highlight de Clojure/YAML não aparecer | Alta | Baixo | Adicionar tags `clojure`/`yaml` nos blocos; manter auto-detect desligado |
| GA continuar pesando 183 KB | Alta | Médio | Remover/condicionar; escolher alternativa privacy-friendly na Fase 0 |
| Imagens do home cluster dominarem o LCP | Alta | Alto | Redimensionar/comprimir e dimensionar; priorizar na Fase 1 |
| Fonte self-hosted piorar LCP | Média | Médio | Subset latim, woff2, `preload`, fallback; medir antes/depois |
| `/sobre/` e `/arquivo/` quebrarem URLs antigas | Média | Alto | Manter `/about/` e `/archives/` ou criar redirects/aliases |
| Posts com HTML inline quebrarem | Alta | Médio | `html: true` preservado; CSS tolerante; testar os 14 no preview |
| Dark mode com contraste ruim | Baixa | Médio | Tokens testados; axe nos dois temas |
| Escopo crescer para “reescrever o blog” | Alta | Alto | Fases e não-objetivos; PRs separados de tema e conteúdo |

---

## 6. Recomendação de próximo passo

**Pré-condições para iniciar a Fase 1:**

- [ ] Corrigir `url` para `https://posts.mrmorais.com`.
- [ ] Decidir o destino de `home.md`/`menu.md`/`about.md` e das URLs `/about/` e `/archives/`.
- [ ] Remover ou filtrar `home`/`menu`/`about` do feed/arquivo; validar 14 posts no inventário.
- [ ] Atualizar o CI para Node 20/22 ou fixar `hexo-generator-feed@3`.
- [ ] Aprovar a migração de H1/data com diff; resolver as duas datas divergentes.
- [ ] Adicionar tags de linguagem aos blocos (incluindo Clojure) e `alt` às imagens.
- [ ] Decidir analytics (GA, alternativa ou nenhum) e exportar o baseline GA4.
- [ ] Definir o canônico de `/sobre/` vs. `/about/` e `/arquivo/` vs. `/archives/`.

**Ordem sugerida de PRs:**

1. Correções de infraestrutura sem mudança visual: `url`, favicon, links quebrados, CI Node.
2. Migração de conteúdo estrutural: páginas, frontmatter, H1/data, tags de código, `description`, `alt`.
3. Tema `caderno` em paralelo, consumindo conteúdo já limpo.
4. Feed/sitemap/404/SEO depois da migração.
5. Validação: Lighthouse, axe, teclado, leitores de tela, 320/390/768/1024/1440, diff de conteúdo.

**Não recomendado:** começar pelo tema novo com `home.md`/`menu.md` ainda no fluxo de posts; isso contamina rotas, feed, arquivo e a própria home, e transforma uma mudança de layout em uma migração de conteúdo não planejada.

---

## 7. Reprodução

Comandos usados (nenhum altera posts ou tema):

```bash
npm install
npx hexo clean && npx hexo generate
# servidor local
python3 -m http.server 4000 --directory public
# Lighthouse mobile (site ao vivo)
npx lighthouse https://posts.mrmorais.com/ \
  --output=json --output-path=/tmp/lh-home.json \
  --only-categories=performance,accessibility,best-practices,seo \
  --chrome-flags="--headless=new --no-sandbox"
# axe via Puppeteer + axe-core, viewport 390×844
node axe-run.js
# link checker: script Python sobre public/**/*.html
```

O build de teste de feed/sitemap usou uma cópia isolada do repositório e `hexo-generator-feed@3.0.0`/`4.0.0` + `hexo-generator-sitemap@3.0.1`, com `url` corrigido. O repositório desta issue contém apenas este relatório; nenhum post, layout ou configuração de produção foi alterado.
