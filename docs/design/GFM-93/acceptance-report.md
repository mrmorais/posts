# GFM-100 — Relatório de aceite do redesign (go/no-go)

**Data da revisão:** 5 de dezembro de 2026
**Commit revisado:** `a24d33c32dd5d964c43733a5f20d2418bc47a7da` (`main`, merge do GFM-99)
**Issue:** GFM-100 — Fase 4: validação de aceite do redesign no preview
**Revisor:** Blog Quality Reviewer
**Ambiente de preview:** build local de `npm test` (`hexo generate`) servido por HTTP estático com suporte a `Range`; Chrome for Testing 152, Lighthouse 13.7.0, axe-core 4.14.1, Puppeteer 26.0.0.

## Veredito

**NO-GO.**

O redesign está visualmente muito próximo dos mockups, o conteúdo dos 14 posts foi preservado e os templates principais passam nos limites de Lighthouse e axe. Porém, a validação encontrou **8 bloqueadores** que violam critérios explícitos da seção 13, além de riscos de conteúdo e de acessibilidade que precisam de correção antes do lançamento.

Não há perda de texto nos 14 posts: a comparação pré/pós normalização encontrou 100% de cobertura dos tokens de conteúdo em todos eles. O problema não é o conteúdo autoral; são defeitos de implementação, conteúdo externo quebrado e duas URLs antigas removidas.

### Resumo executivo

| Dimensão | Situação |
| --- | --- |
| Estrutura e navegação (§13.1) | 9 PASS, 1 FAIL (`/home/` e `/menu/` viraram 404) |
| Artigo (§13.2) | 10 PASS, 1 PARCIAL (medida no mobile), 1 FAIL (imagens sem dimensão) |
| Visual (§13.3) | 5 PASS, 2 PARCIAIS (1 cor hard-coded; emoji no laboratório) |
| Acessibilidade (§13.4) | 6 PASS, 1 PARCIAL, 2 FAIL (âncoras invisíveis no teclado; zoom em 320 px), 1 não verificado (leitores de tela) |
| Desempenho e SEO (§13.5) | 7 PASS, 2 FAIL (Best Practices 73 em um artigo; gists bloqueando renderização) |
| Conteúdo (§13.6) | 3 PASS, 1 FAIL (âncora interna quebrada), 1 PARCIAL (imagens sem dimensão) |
| **Bloqueadores** | **8** |
| **Correções recomendadas sem bloquear** | **8** |

---

## 1. Testes e verificações executados

| Verificação | Ferramenta / comando | Resultado |
| --- | --- | --- |
| Build e validações do repositório | `npm test` | 1069 verificações passaram; 14 posts; 26 páginas verificadas |
| Conteúdo dos posts | `node tools/check-content.js` | 136 verificações passaram; 14/14 com `description`; 0 H1/data duplicados |
| Lighthouse mobile | Lighthouse 13.7.0, home, artigo, arquivo, laboratório, sobre, 404 e os 14 artigos | Templates e 13/14 artigos dentro dos limites; 1 artigo falha em Best Practices |
| axe | axe-core 4.14.1, WCAG 2.0/2.1/2.2 A/AA + best-practice, 28 páginas geradas | 0 violações críticas/sérias nas 5 páginas de amostra; 1 violação séria em artigo específico no mobile |
| Teclado | Puppeteer/Chrome, Tab/Shift+Tab/Esc, home, artigo, arquivo e menu mobile | Fluxo completo, foco visível 2 px/offset 4 px; 42 paradas invisíveis encontradas |
| Zoom | viewport efetivo de 160 CSS px (= 320 px a 200%) | Scroll horizontal em todas as páginas |
| Larguras | 320, 390, 768, 1024 e 1440 px | Sem scroll horizontal em todas as páginas |
| Toque | medição de alvos no mobile | Menu, TOC e post-nav ≥ 44 px; links de corpo/rodapé com largura menor |
| Links internos | crawler próprio em todo o `public/` | 0 links de arquivo quebrados; 1 âncora interna quebrada |
| Links externos | `curl -L`, 90 URLs únicas | 74×200, 6×404, 5×timeout, 2×429, 2×403, 1×301 |
| Conteúdo pré/pós | diff contra `7aef4a5` e texto renderizado | 14/14 posts com 100% dos tokens de conteúdo preservados |
| Fidelidade visual | capturas 1440/390 e tema escuro comparadas a `docs/design/GFM-93/assets/` | Alta fidelidade; desvios pontuais listados |
| Orçamento de recursos | gzip | CSS 5.985 B; JS 785 B |

### O que não foi executado

- VoiceOver (macOS/iOS) e NVDA (Windows) em artigo longo. A ordem e os nomes acessíveis foram inspecionados no DOM, mas não substituem teste com leitor de tela real.
- Os 5 testes de leitura com pessoas previstos na Fase 4.
- Safari, Firefox, iOS e Android reais. A validação foi feita em Chrome headless.
- Core Web Vitals de campo (CrUX). Os números de LCP/CLS são de laboratório, no preview local.

---

## 2. Conferência item a item da seção 13

Legenda: **PASS** = critério atendido com evidência; **FAIL** = critério violado; **PARCIAL** = parte atendida, parte violada; **N/A** = não aplicável (explica-se).

### 13.1 Estrutura e navegação

| Critério | Resultado | Evidência |
| --- | --- | --- |
| Cabeçalho exibe marca, Escritos, Arquivo, Laboratório, Sobre e RSS em todas as páginas | **PASS** | Verificado em home, artigo, arquivo, laboratório, sobre, 404 e nos 14 artigos; marca com monograma `M` e nome. |
| Item atual com `aria-current="page"` e sinal visual não só de cor | **PASS** | `aria-current` correto em home/artigo/arquivo/lab/sobre; item atual tem `text-decoration: underline` além da cor. 404 não tem item atual, como esperado. |
| Menu mobile abre, prende foco, fecha com Esc, devolve foco e alvos ≥ 44×44 | **PASS** | `<dialog>` nativo; botão 69×44; links 56 px; fechar 70×44; `Esc` fecha; foco volta ao botão; `aria-expanded` alterna; `body` com overflow hidden. Observação: no ciclo de Tab o `body` chega a receber foco antes de voltar ao diálogo, mas nenhum controle de fundo fica alcançável. |
| Home com no máximo 6 posts recentes, automáticos de `site.posts` | **PASS** | 6 `.post-row`; helper `caderno_posts(6)` em `themes/caderno/layout/index.ejs`. |
| Home não repete título/data manualmente; novo post atualiza sem edição | **PASS** | Lista derivada de `site.posts`; `source/_data/site.yml` não contém títulos/datas de posts. |
| Arquivo lista 14 posts por ano, decrescente, sem agrupamento por mês | **PASS** | 14 links; anos 2024, 2023, 2022, 2019, 2017, 2016; nenhum nome de mês. |
| `/laboratorio/` contém model zoo, projetos e home lab; home só linka | **PASS** | `check-build` valida as três seções e o conteúdo; home tem exatamente 3 links `/laboratorio/#...`, sem reproduzir o model zoo. |
| `/sobre/` existe, preserva texto atual, com “Agora” e contato | **PASS** | Bio, data science, Clojure, seções `#agora` e `#contato`, GitHub/Medium/RSS. |
| URLs antigas continuam funcionando | **FAIL** | `/about/` redireciona para `/sobre/` e os permalinks dos posts continuam iguais, mas **`/home/` e `/menu/` agora retornam 404**. Ambos eram gerados pelo site antigo a partir de `source/_posts/home.md` e `source/_posts/menu.md`. |
| Página 404 com links de recuperação | **PASS** | `/404.html` com Home, Arquivo, Laboratório, Sobre e RSS; `noindex`; title e H1 próprios. |

### 13.2 Artigo

| Critério | Resultado | Evidência |
| --- | --- | --- |
| Exatamente um `h1`, igual ao título do frontmatter | **PASS** | `check-build` valida os 14 posts; contagem de H1 no browser = 1. |
| Cabeçalho com data, tempo de leitura e `description` | **PASS** | Ex.: “30 nov 2023”, “7 min de leitura” e deck com a description. |
| Sem título nem data duplicados no corpo | **PASS** | `check-content`: 0 duplicações nos 14 posts. |
| TOC de H2/H3, âncoras funcionais e `scroll-margin-top` | **PASS** | Todos os links do TOC apontam para IDs existentes; `scroll-margin-top: 88px`; TOC desktop e mobile. |
| No mobile, TOC em `<details>` acessível, fechado por padrão | **PASS** | `openByDefault: false`; summary 52 px; abre com Enter; links de 44 px. |
| Corpo com 18–19,5 px, entrelinha ≥ 1,6 e medida 45–75 caracteres | **PASS no desktop / PARCIAL no mobile** | Desktop: 19,5 px, 1,64, ~66 caracteres. Mobile 390 px: 18 px, 1,70, ~36 caracteres. A medida de 45–75 não é atingível no mobile com 18 px em 350 px de coluna; é uma tensão do próprio critério, não um defeito de implementação. |
| Links do corpo sublinhados e contraste ≥ 4,5:1 | **PASS** | `text-decoration: underline`; `accent-ink` #173BA6 sobre #FBFAF7 = 9,09:1; axe sem violação de contraste. |
| Blocos de código com linguagem, scroll interno e “Copiar” com fallback sem JS | **PASS** | Todos os blocos têm rótulo; `pre` com `overflow-x: auto`; botão oculto sem JS e código permanece legível. |
| Imagens com `alt`, largura/altura (ou `aspect-ratio`) e legenda quando descritivas | **FAIL** | 3 imagens visíveis não têm `width`, `height` nem `aspect-ratio`: imgur em `/IoT-1-.../` e `/Scraprice-.../`, e a imagem do Washington Post em `/Medindo-.../`. Todas têm `alt`. A imagem OG oculta é decorativa e pode ficar sem dimensões. |
| Vídeos sem autoplay e responsivos | **PASS** | 3 vídeos em Assistente Visual com `controls`, `playsinline`, dimensões e sem `autoplay`. |
| Rodapé do artigo com licença, data e links anterior/próximo | **PASS** | Licença CC BY-NC 4.0, data longa e post-nav com anterior/próximo. |
| Nenhum post perdeu texto, imagem ou link na migração | **PASS (texto e mídia) / ressalva de links externos** | 100% dos tokens de conteúdo preservados nos 14 posts; conjunto de imagens/vídeos idêntico ao commit anterior. Links externos quebrados existem, mas não foram removidos pela migração. |

### 13.3 Visual

| Critério | Resultado | Evidência |
| --- | --- | --- |
| Cores, tipografia e espaçamento usam tokens; sem valores hard-coded fora dos tokens | **PARCIAL** | Quase tudo usa `var(--...)`; há uma exceção intencional: `#a04100 !important` para contraste de gist em `themes/caderno/source/css/caderno.css:964`. |
| Sem cards, sombras, gradientes, vidro ou animações de entrada | **PASS** | `grep` não encontra `box-shadow`, `gradient`, `backdrop-filter`; capturas confirmam linhas de 1 px e espaço em vez de cartões. |
| Paleta clara e escura passam AA em todos os textos | **PASS** | Contrastes calculados: 16,99/8,19/5,23/6,42/9,09 (claro) e 16,30/9,47/5,67/10,32/12,50 (escuro); axe sem violações de contraste. |
| Sem scroll horizontal em 320, 390, 768, 1024 e 1440 px | **PASS** | 0 casos em todas as páginas e larguras; código/tabela têm scroll interno quando necessário. |
| Dark mode automático, sem flash de tema errado | **PASS** | `prefers-color-scheme: dark` no CSS do `<head>`, `color-scheme` e `theme-color` declarados; captura escura consistente. |
| Monograma é o único símbolo gráfico; sem biblioteca de ícones | **PARCIAL** | Não há biblioteca de ícones. Porém os rótulos do laboratório preservam emoji 🔗 e 📄 do conteúdo antigo, que funcionam como símbolos gráficos adicionais. |
| Home e artigo mantêm o mesmo ritmo e escala tipográfica | **PASS** | Comparação visual em 1440 e 390: mesmos tokens, header, espaçamento e escala editorial. |

### 13.4 Acessibilidade

| Critério | Resultado | Evidência |
| --- | --- | --- |
| `user-scalable=no` e `maximum-scale` removidos | **PASS** | Viewport `width=device-width, initial-scale=1` em todas as páginas. |
| Skip link funcional e visível ao foco | **PASS** | Primeiro Tab = “Ir para o conteúdo”; visível; alvo `#main` existe. |
| Landmarks semânticos em todas as páginas | **PASS** | `header`, `nav`, `main`, `footer` presentes; um `main` por página; axe sem erro de landmark crítico. |
| Foco visível 2 px, offset 3–4 px em links, botões, summary e menu | **PASS** | Computado 2 px solid, offset 4 px, cor `accent`; varredura de teclado confirma. |
| Navegação completa por teclado na home, artigo, arquivo e menu mobile | **FAIL** | Home/arquivo/menu passam. Em 10 artigos há **42 âncoras `a.headerlink` vazias, com largura 0 e `tabIndex=0`**, criando paradas de Tab invisíveis (7 no artigo de exemplo). |
| axe sem violações críticas/sérias em home, artigo, arquivo, laboratório e 404 | **PARCIAL / FAIL na varredura completa** | As 5 páginas de amostra passam com 0 críticas/sérias. Na varredura dos 14 artigos, `/Retorno-de-processamento-assincrono-com-Redis-e-GraphQL-Subscriptions/` no mobile tem **3 violações sérias `scrollable-region-focusable`** nos códigos embutidos via gist. |
| Lighthouse de acessibilidade ≥ 98 | **PASS** | Home/arquivo/lab/sobre/404 e 12 artigos = 100; IoT e Web Scraping = 98. |
| `prefers-reduced-motion` desliga transições e easter eggs | **PASS** | Com `reduce`, transition/animation = 0.00001 s e `scroll-behavior: auto`. |
| Zoom de 200% em 320 px sem perda de conteúdo | **FAIL** | Em 160 CSS px (320 px a 200%), `scrollWidth` = 217 contra `clientWidth` = 160 em todas as páginas. O header estoura; o botão “Menu” fica parcialmente fora da tela. Na home, “Ver arquivo completo” chega a 179 px. |
| Leitores de tela anunciam título, data, TOC e conteúdo na ordem correta | **NÃO VERIFICADO** | Sem VoiceOver/NVDA no ambiente. No DOM, o TOC mobile vem antes do conteúdo; o TOC desktop (`aside`) vem depois do artigo, o que pode não corresponder à ordem esperada por leitor de tela. Precisa de teste manual. |

### 13.5 Desempenho e SEO

| Critério | Resultado | Evidência |
| --- | --- | --- |
| Lighthouse mobile: Performance ≥ 90, Acessibilidade ≥ 98, Best Practices ≥ 95, SEO 100 | **FAIL** | Templates e 13/14 artigos passam. `/Medindo-qualidade-do-servico-Uber-X-em-Natal-RN/` tem **Best Practices 73** por imagem externa do Washington Post (HTTP 400, erro no console, cookies de terceiros). 404 tem SEO 63 por `noindex` intencional e não conta como falha. |
| LCP < 1,5 s e CLS < 0,05 no preview | **PASS** | LCP 0,8–0,9 s; CLS 0 em todas as páginas medidas, incluindo artigos com vídeo. |
| JS inicial < 15 KB gzip; CSS inicial < 25 KB gzip | **PASS** | JS 785 B gzip; CSS 5.985 B gzip. |
| Nenhum recurso de terceiro bloqueia a renderização | **FAIL** | `/Retorno-.../` carrega 3 `<script src="https://gist.github.com/...js">` síncronos no corpo (`source/_posts/Retorno-...md:45,49,55`). Lighthouse aponta `render-blocking-insight`; os gists também são a origem da violação séria de axe. |
| KaTeX e highlight não são carregados onde não são usados | **PASS** | Nenhuma página carrega KaTeX; highlight é CSS local, sem highlight.js. |
| Todas as páginas têm title, meta description, canonical, OG e Twitter Card | **PASS** | Validado por `check-build`; 404, `/about/`, tags e `/portifolio/` também têm as tags. |
| Posts têm JSON-LD `BlogPosting` | **PASS** | `check-build` valida `@type`, `url`, `headline` e `datePublished` nos 14 posts. |
| `url` do `_config.yml` aponta para `https://posts.mrmorais.com` | **PASS** | Config e canonicals usam o domínio correto. |
| RSS e sitemap respondem 200; feed linkado no `<head>` e no rodapé | **PASS** | `/rss.xml` 200, 14 itens; `/sitemap.xml` 200; `<link rel="alternate">` e link no rodapé em todas as páginas. |

### 13.6 Conteúdo

| Critério | Resultado | Evidência |
| --- | --- | --- |
| 14/14 posts com `description` revisada pelo autor | **PASS (com ressalva de sign-off)** | 14/14 presentes e exibidas; não há evidência no repositório de revisão editorial explícita do autor além do commit do GFM-99. |
| Títulos e datas vêm do frontmatter; duplicações removidas | **PASS** | 0 duplicações; 2 posts tinham data no corpo diferente do frontmatter (Clojure: 08/10 vs 2019-10-22; Wildfly: 22/10 vs 2019-11-09); o frontmatter passou a ser a fonte exibida. |
| Nenhum texto autoral reescrito, cortado ou traduzido | **PASS** | Diff pré/pós e cobertura de tokens: 100% em 14/14. Mudanças são metadados, alt, caminhos de mídia, links corrigidos e remoção de H1/data duplicados. |
| Link checker sem links internos quebrados; externos quebrados listados | **FAIL** | 1 âncora interna quebrada: `#pact-broker` em `/Testes-com-Consumer-Driven-Contracts/` (`source/_posts/Testes-...md:44`), sem seção correspondente. Lista de links externos quebrados no Apêndice B. |
| Imagens e vídeos com alt/legendas quando aplicável | **PARCIAL** | Todos os `img` têm `alt`; todas as legendas existentes foram preservadas. 3 imagens visíveis não têm dimensões; legendas descritivas não são renderizadas para as figuras de Data Product (o `alt` contém “Fig. 1/2/3”). |

---

## 3. Bloqueadores

### B1 — Zoom de 200% em 320 px gera scroll horizontal e corta o menu

**Critério:** §13.4 (zoom) e §10.1.
**Evidência:** em viewport efetivo de 160 CSS px, todas as páginas têm `scrollWidth: 217`, `clientWidth: 160`. O `.site-header__inner` não encolhe: marca + nome + botão Menu não cabem. Na home, “Ver arquivo completo” também chega a 179 px. O botão Menu fica parcialmente fora da tela (captura de 160 px).
**Causa provável:** `themes/caderno/source/css/caderno.css:201` (header flex sem quebra), `:231` (nome sem truncamento), `:269` (botão com padding fixo), `:436` (`.section-head` em flex sem wrap).
**Correção pontual sugerida:** em larguras muito estreitas, reduzir gutter/gap, permitir quebra do nome ou ocultá-lo, permitir `flex-wrap` no `.section-head` e garantir que o botão Menu permaneça inteiro. Revalidar em 160 CSS px.

### B2 — Violação séria de axe em artigo com gists (mobile)

**Critério:** §13.4 (axe sem críticas/sérias em artigo).
**Evidência:** `/Retorno-de-processamento-assincrono-com-Redis-e-GraphQL-Subscriptions/` em 390 px: 3 nós `scrollable-region-focusable` (sério) nas regiões de código do gist. Em 1440 px a violação desaparece porque o código não transborda; no mobile ele transborda e não é focável. Lighthouse a11y não acusa porque essa regra não entra no score, mas o critério de aceite cita axe explicitamente.
**Correção pontual sugerida:** tornar as regiões roláveis do gist focáveis (`tabindex="0"` com `role="region"` e nome acessível) ou substituir os embeds por blocos de código estáticos no build. Se os gists forem mantidos, carregá-los como iframe com `title` e `loading="lazy"`.

### B3 — Âncoras vazias de heading entram na ordem de Tab

**Critério:** §13.4 (navegação por teclado, foco visível) e §13.2 (links com texto descritivo).
**Evidência:** 42 `a.headerlink` com largura 0 e `tabIndex=0` em 10 artigos. Exemplo no artigo de Data Product: 7 links vazios, `w=0`, `h=31`, focáveis. A varredura de Tab mostra paradas “A:” sem texto nem anel visível.
**Causa:** o renderer de Markdown gera `<a href="#..." class="headerlink" title="..."></a>`; o tema não tem regra `.headerlink` e o config `markdown.anchors.permalink: false` não impede a âncora vazia.
**Correção pontual sugerida:** remover as âncoras vazias no filtro de render (`transformedContent`), ou torná-las visíveis e nomeadas (`#` com `aria-label`), ou pelo menos `tabindex="-1"`/`aria-hidden="true"` se forem decorativas. Revalidar Tab em artigo com H2/H3.

### B4 — Lighthouse Best Practices 73 no artigo do Uber

**Critério:** §13.5 (Best Practices ≥ 95).
**Evidência:** `/Medindo-qualidade-do-servico-Uber-X-em-Natal-RN/`: Performance 100, Acessibilidade 100, Best Practices **73**, SEO 100. Causas: imagem do Washington Post retorna HTTP 400, gera erro no console e cookies de terceiros (`wp_ak_*`, `wp_geo`). A imagem também não tem dimensões.
**Correção pontual sugerida:** baixar a imagem para o repositório (com atribuição e dimensões) ou substituí-la por uma captura própria/arquivada; remover a dependência de domínio de terceiros. Reexecutar Lighthouse.

### B5 — URLs antigas `/home/` e `/menu/` retornam 404

**Critério:** §13.1 (URLs antigas continuam funcionando) e §13.5 (risco de SEO).
**Evidência:** `/about/` e os permalinks dos posts continuam funcionando; `/archives/` responde 200. Porém `/home/` e `/menu/` retornam 404 porque `home.md` e `menu.md` foram removidos sem alias.
**Correção pontual sugerida:** criar páginas de alias com o layout `alias` já existente (`redirect: /` para `/home/` e `redirect: /arquivo/` para `/menu/`), `sitemap: false`, como foi feito em `/about/`. Se as URLs não eram públicas, documentar a decisão e excluir do plano de URLs preservadas.

### B6 — Âncora interna quebrada `#pact-broker`

**Critério:** §13.6 (link checker sem links internos quebrados).
**Evidência:** `/Testes-com-Consumer-Driven-Contracts/` tem um link `href="#pact-broker"` no corpo, mas não existe elemento com esse id. O link é pré-existente no texto, mas continua quebrado no preview.
**Correção pontual sugerida:** apontar o link para `https://docs.pact.io/pact_broker` (mesmo destino da nota de rodapé) ou adicionar um heading/âncora “Pact Broker”. Não é necessário reescrever o texto.

### B7 — Imagens visíveis sem largura/altura ou `aspect-ratio`

**Critério:** §13.2 (imagens com dimensões) e §13.5 (CLS).
**Evidência:** 3 imagens visíveis sem dimensões: imgur em `/IoT-1-.../` (`source/_posts/IoT-...md:109`), imgur em `/Scraprice-.../` (`source/_posts/Scraprice-...md:19`) e Washington Post em `/Medindo-.../` (`source/_posts/Medindo-...md:15`). Todas têm `alt`. O Lighthouse marca `unsized-images`; o CLS medido foi 0 somente porque as imagens falharam ou carregaram antes da medição.
**Correção pontual sugerida:** localizar/substituir as imagens quebradas e declarar `width`/`height` (ou `aspect-ratio`) em todas as três. O helper já calcula dimensões para arquivos locais.

### B8 — Hierarquia de headings com saltos em 2 artigos

**Critério:** §10.1 (“hierarquia sem saltos”); §13.4 (semântica).
**Evidência:** `/IoT-1-.../` começa em H3 após o H1 (1→3, “Express + Node JS”). `/Web-Scraping-.../` tem H1→H4 (“Por quê?”). Lighthouse a11y fica em 98 (limite aceitável), mas a hierarquia não é sequencial.
**Correção pontual sugerida:** promover o primeiro nível de seção para H2 e rebaixar os demais níveis de forma consistente, ou ajustar o conteúdo para H2/H3. Não altera o texto autoral.

---

## 4. Correções recomendadas (não bloqueiam o veredito, mas devem entrar antes do lançamento)

| # | Achado | Evidência | Correção sugerida |
| --- | --- | --- | --- |
| N1 | `/portifolio/` publica apenas “Oi”, está no sitemap e não tem H1 | `source/portifolio/index.html` tem 2 bytes; `public/sitemap.xml` inclui `/portifolio/`; axe `page-has-heading-one` | Remover a página, substituir por conteúdo real ou marcar `noindex` e excluir do sitemap |
| N2 | Status do home lab não implementado como §8.4 | `/laboratorio/` mostra apenas “Mais recentemente atualizado em 29 de março de 2024”; não há status/timestamp nem fallback “indisponível” | Se descopo for intencional, registrar a decisão; caso contrário, adicionar status estático com timestamp e fallback |
| N3 | Medida de 36 caracteres no mobile contra 45–75 do critério | 390 px: 350 px de coluna, 18 px, ~36 caracteres | Ajustar o critério para “45–75 no desktop; 30–40 no mobile” ou aceitar a tensão documentada |
| N4 | Cor hard-coded fora dos tokens | `themes/caderno/source/css/caderno.css:964` (`#a04100 !important`) | Criar token de token de linguagem/gist ou reutilizar `--tok-*` com contraste validado |
| N5 | Emoji e aspas retas em títulos | 🔗/📄 nos rótulos do laboratório; títulos com `"tempo real"` vs “tempo real” do mockup | Se o design exige “monograma como único símbolo”, trocar emoji por texto; aplicar tipografia curial aos títulos |
| N6 | Alvos de toque menores que 44 px em links de corpo/rodapé | Rodapé “RSS” 24×44, “Sobre” 35×44; links inline 23–25 px de altura | Revisar se a regra 44×44 vale só para menu/TOC/post-nav; se valer para todo link, aumentar área de toque |
| N7 | Foco do menu passa pelo `body` no ciclo | Após RSS, Tab foca `BODY` e depois volta ao diálogo | Adicionar sentinela de foco ou tratar `keydown` para manter o ciclo estritamente dentro do `<dialog>` |
| N8 | Ordem do TOC no DOM difere da ordem visual no desktop | `.toc` desktop vem depois de `<article>` no HTML; TOC mobile vem antes | Mover o `aside` para antes do artigo no DOM e posicioná-lo com grid, ou validar com leitor de tela antes de decidir |

---

## 5. Evidências de acessibilidade e responsividade

### 5.1 axe por página

| Página | 1440 px claro | 390 px escuro |
| --- | --- | --- |
| Home | 0 violações | 0 violações |
| Artigo (Data Product) | 0 | 0 |
| Arquivo | 0 | 0 |
| Laboratório | 0 | 0 |
| Sobre | 0 | 0 |
| 404 | 0 | 0 |

**Varredura dos 14 artigos em 390 px:** 0 críticas; 1 séria em `/Retorno-.../` (3 nós); moderadas: `landmark-unique` em 8 artigos, `heading-order` em IoT e Web Scraping. `/portifolio/` tem `page-has-heading-one` (moderada).

### 5.2 Lighthouse por página (mobile)

| Página | Performance | Acessibilidade | Best Practices | SEO |
| --- | --- | --- | --- | --- |
| Home | 100 | 100 | 100 | 100 |
| Artigo (Data Product) | 100 | 100 | 100 | 100 |
| Arquivo | 100 | 100 | 100 | 100 |
| Laboratório | 100 | 100 | 100 | 100 |
| Sobre | 100 | 100 | 100 | 100 |
| 404 | 100 | 100 | 100 | 63 (esperado: `noindex`) |
| Assistente Visual | 100 | 100 | 100 | 100 |
| Data Product | 100 | 100 | 100 | 100 |
| Retorno (gists) | 100 | 100 | 100 | 100 |
| IoT | 100 | 98 | 100 | 100 |
| Uber | 100 | 100 | **73** | 100 |
| Scraprice | 100 | 100 | 96 | 100 |
| Web Scraping | 100 | 98 | 96 | 100 |
| C++eleste | 100 | 100 | 96 | 100 |
| Demais 6 artigos | 100 | 100 | 100 | 100 |

LCP entre 0,8 e 1,1 s; CLS 0 em todas as execuções. O 404 com SEO 63 é intencional (`noindex`) e não é contado como falha.

### 5.3 Larguras e zoom

| Condição | Resultado |
| --- | --- |
| 320, 390, 768, 1024, 1440 px | 0 páginas com scroll horizontal; 0 elementos fora da viewport |
| 160 CSS px (320 px a 200%) | 7/7 páginas com scroll horizontal; header 217 px; home com link a 179 px |

### 5.4 Teclado e alvos

- Skip link: primeiro Tab, visível, `#main` existe.
- Anel de foco: 2 px solid, offset 4 px, em todos os elementos focáveis amostrados.
- Home/arquivo: ordem completa, sem armadilha; 28 alvos únicos no arquivo.
- Menu mobile: abre, `aria-expanded=true`, `Esc` fecha, foco volta ao botão; alvos 69×44/56/70×44.
- TOC mobile: summary 52 px, fechado por padrão, abre com Enter; links 350×44.
- Post-nav: 350×77.
- Artigo: 45 Tabs sem armadilha, mas com 7 paradas invisíveis de `headerlink` no exemplo. Total de 42 paradas invisíveis em 10 artigos.

---

## 6. Comparação de conteúdo antes e depois dos 14 posts

Método: corpo do post em `7aef4a5` (antes de GFM-97/98/99), removendo apenas o H1/data duplicados, imagens e sintaxe Markdown, comparado ao texto renderizado do artigo. Cobertura = proporção de tokens únicos (≥ 2 caracteres) do texto antigo presentes no novo. Nenhuma palavra autoral foi perdida.

| Post | Rota | Palavras antes → depois | Cobertura | Tokens ausentes |
| --- | --- | --- | --- | --- |
| Aplicação real-time com socket.io (parte 1) | `/Aplicacao-real-time-com-socket-io-pt-1/` | 1154 → 1219 | 100,0% | — |
| C++eleste - Jogo da cobrinha autônomo | `/C-eleste-Jogo-da-cobrinha-autonomo/` | 429 → 430 | 100,0% | — |
| [IoT 1] Que haja luz com Johnny-Five, Express e Arduino | `/IoT-1-Que-haja-luz-com-Johnny-Five-Express-e-Arduino/` | 746 → 825 | 99,9% | `git` (rótulo de nota de rodapé, não texto visível) |
| Medindo qualidade do serviço Uber X em Natal/RN | `/Medindo-qualidade-do-servico-Uber-X-em-Natal-RN/` | 383 → 384 | 100,0% | — |
| Retorno de processamento assíncrono com Redis e GraphQL Subscriptions | `/Retorno-de-processamento-assincrono-com-Redis-e-GraphQL-Subscriptions/` | 472 → 479 | 100,0% | — |
| Scraprice - API de monitoramento de preços | `/Scraprice-API-de-monitoramento-de-precos/` | 123 → 124 | 100,0% | — |
| Testes com Consumer-Driven Contracts | `/Testes-com-Consumer-Driven-Contracts/` | 1357 → 1663 | 100,0% | — |
| (English) The Lazy World of Clojure | `/The-Lazy-World-of-Clojure/` | 371 → 384 | 100,0% | — |
| Web Scraping com produtos da Submarino.com | `/Web-Scraping-com-produtos-da-Submarino-com/` | 321 → 320 | 100,0% | — |
| Wildfly no Modo de Operação Domain | `/Wildfly-no-Modo-de-Operacao-Domain/` | 1118 → 1535 | 100,0% | — |
| Assistente Visual: Integrando LLMs e Dispositivos Móveis | `/assistente-visual-integrando-llms-e-dispositivos-moveis/` | 371 → 371 | 100,0% | — |
| Criando um jogo interativo "real-time" com Kafka, kSQL e Vert.x | `/criando-um-jogo-interativo-real-time-com-kafka-ksql-e-vert-x/` | 1233 → 1270 | 100,0% | — |
| Data Product com Apache Pinot: Personalização em "tempo real" | `/data-product-com-apache-pinot-personalizacao-em-tempo-real/` | 1683 → 2040 | 100,0% | — |
| ECMAScript 6 e como usar | `/ecmascript-6-e-como-usar/` | 1386 → 1580 | 100,0% | — |

Mudanças intencionais revisadas no diff: remoção de H1/data duplicados; adição de `description`; `alt` e dimensões; normalização de caminhos `../images/` → `/images/` e `../videos` → `/videos`; correção de links `pact.io` → `https://pact.io` e `es6-features.org` → `https://es6-features.org/`; remoção de `autoplay` dos vídeos; iframe do YouTube com `title`; imagem OG oculta com `alt=""` e `aria-hidden`.

---

## 7. Fidelidade visual em relação aos mockups e assets

| Tela | Comparação | Resultado |
| --- | --- | --- |
| Home desktop | `redesign-home-desktop.png` vs captura 1440 | Estrutura, header, hero, grid, aside, linhas e tipografia equivalentes. Diferenças: tempos de leitura reais (2 vs 3 min no mockup), textos reais de `description`/“Agora”, fonte de UI renderizada pelo sistema Linux (não SF Pro). |
| Home mobile | `redesign-home-mobile.png` vs captura 390 | Hero, posts empilhados, metadados em linha, aside após posts e “Ver arquivo completo” preservados. |
| Home dark | `redesign-home-dark.png` vs captura com `prefers-color-scheme: dark` | Tokens escuros, contraste e composição equivalentes. |
| Artigo desktop | `redesign-article-desktop.png` vs captura 1440 | Eyebrow/data, H1, deck, TOC à direita, corpo serifado e medida equivalentes. Diferenças: título com aspas retas vs curvas; itens reais de TOC; descrição aprovada no GFM-99. |
| Artigo mobile | `redesign-article-mobile.png` vs captura 390 | H1, deck, meta, `<details>` “Neste texto”, citação e corpo equivalentes. |
| Arquivo | `redesign-archive-desktop.png` vs captura 1440 | Anos, linhas, datas, títulos e tempos equivalentes; tempos reais diferem dos ilustrativos do mockup. |
| Laboratório/Sobre/404 | Sem mockup dedicado; comparação com a linguagem visual | Consistente com home/artigo. Laboratório mantém emoji nos rótulos e não tem status ao vivo; 404 segue o padrão editorial. |

**Conclusão visual:** fidelidade alta. As diferenças são de dados reais, fonte do sistema operacional e dois detalhes tipográficos/simbólicos listados em N5. Não há cartões, sombras, gradientes ou animações de entrada.

---

## 8. Apêndice A — Comandos e evidências reproduzíveis

```bash
cd /data/posts
npm install
npm test
node tools/check-content.js

# preview com suporte a Range (importante para vídeos)
npx serve -l 4001 public &

# Lighthouse mobile
CHROME_PATH=/usr/bin/google-chrome npx lighthouse \
  http://127.0.0.1:4001/ \
  --only-categories=performance,accessibility,best-practices,seo \
  --chrome-flags="--headless=new --no-sandbox"

# axe (exemplo)
node -e "..." # axe-core 4.14.1 injetado via Puppeteer em 28 páginas
```

O servidor Python `http.server` não suporta `Range`; ele fazia o navegador baixar os três vídeos inteiros e derrubava artificialmente a Performance do artigo do Assistente Visual para 82. Com `serve` (206 Partial Content), o mesmo artigo mede Performance 100 e baixa apenas metadados/trechos. Todos os números de Lighthouse neste relatório usam o servidor com `Range`.

## 9. Apêndice B — Links externos quebrados (para decisão do autor)

Resultado de 90 URLs externas verificadas com `curl -L` (User-Agent de navegador, timeout 15 s). Códigos 403/429 podem ser bloqueio anti-bot, não necessariamente link morto.

**404**

- `https://developer.uber.com/docs/riders/ride-requests/tutorials/api/python`
- `https://fingpt-app-git-main-mrmorais.vercel.app/`
- `https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Suporte_ao_ECMAScript_6_na_Mozilla`
- `https://docs.pinot.apache.org/configuration-reference/functions/histogram`
- `https://github.com/mrmorais/pig_web_dice`
- `http://goo.gl/8FrA5d`

**403 / 429 (verificar manualmente)**

- `https://medium.com/@mrmorais` (403)
- `https://www.npmjs.com/package/submarino-scrap` (403)
- `https://i.imgur.com/q5jEcTe.png` (429)
- `https://i.imgur.com/UUynpp0.png` (429)

**Timeout / redirect não resolvido**

- `https://www.washingtonpost.com/news/wonk/wp/2016/03/10/uber-seems-to-offer-better-service-in-areas-with-more-white-people-that-raises-some-tough-questions/?utm_term=.21414a6a4db8` (timeout)
- `https://img.washingtonpost.com/wp-apps/imrs.php?...` (301 → 400 na imagem final)

As duas imagens do Washington Post e as duas do imgur são conteúdo visível de posts. A do Washington Post é a causa do Best Practices 73 do artigo do Uber.

---

## 10. Critérios de saída para revalidação

O go/no-go muda para **GO** quando, no preview:

1. Nenhuma página tiver scroll horizontal em 160 CSS px (320 px a 200%); header e “Ver arquivo completo” couberem.
2. A varredura axe dos 14 artigos em 390 px e 1440 px tiver 0 violações críticas/sérias.
3. Nenhum artigo tiver paradas de Tab invisíveis; a varredura de teclado em artigo, home, arquivo e menu passar sem foco vazio.
4. Lighthouse mobile dos templates e dos 14 artigos tiver Performance ≥ 90, Acessibilidade ≥ 98, Best Practices ≥ 95 e SEO 100 (404 isento de SEO por `noindex`).
5. `/home/` e `/menu/` redirecionarem para destinos válidos; `/about/` continuar funcionando.
6. O link checker interno retornar 0 links internos quebrados, incluindo âncoras no corpo.
7. As 3 imagens visíveis tiverem `width`/`height` ou `aspect-ratio`; imagens externas quebradas forem substituídas ou removidas.
8. A hierarquia de headings dos 14 posts for sequencial (sem saltos), ou a exceção for aprovada e documentada.
9. Os testes manuais pendentes (VoiceOver/NVDA e 5 testes de leitura) forem executados e registrados.

**Veredito final:** NO-GO até a correção dos bloqueadores B1–B8 e revalidação.
