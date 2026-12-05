# Protótipo estático — GFM-93

Artefatos de **design**, não código de produção. Servem para validar hierarquia, tipografia, espaçamento, responsividade e estados antes de qualquer implementação no tema Hexo.

## Arquivos

| Arquivo | O que representa |
| --- | --- |
| `home.html` | Home: identidade, escritos recentes, aside com status/laboratório/links |
| `article.html` | Post: cabeçalho editorial, TOC desktop e mobile, corpo, figura, código, licença, anterior/próximo |
| `archive.html` | Arquivo completo agrupado por ano |
| `style.css` | Tokens, grade, componentes e breakpoints do conceito “Caderno” |

Screenshots renderizados correspondentes ficam em [`../assets/`](../assets/).

## Como visualizar

Basta abrir os arquivos HTML no navegador; não há build. O CSS e a imagem do artigo são referenciados por caminho relativo (`style.css` e `../../../../source/images/demo-data-product.png`).

Para testar o tema escuro na home:

```text
home.html?theme=dark
```

O tema escuro é apenas uma prévia do protótipo. A proposta completa prevê detecção automática por `prefers-color-scheme` com override manual.

## Como regerar os screenshots

Requer Chromium headless (ou Chrome) e captura em tamanho de viewport pré-definido:

```bash
cd docs/design/GFM-93/mockups
chromium --headless=new --no-sandbox --disable-gpu --hide-scrollbars \
  --disable-dev-shm-usage --virtual-time-budget=6000 \
  --window-size=1440,1480 \
  --screenshot=../assets/redesign-home-desktop.png \
  "file://$PWD/home.html"

chromium --headless=new --no-sandbox --disable-gpu --hide-scrollbars \
  --disable-dev-shm-usage --virtual-time-budget=6000 \
  --window-size=390,1900 \
  --screenshot=../assets/redesign-article-mobile.png \
  "file://$PWD/article.html"
```

Dimensões usadas:

| Screenshot | Viewport |
| --- | --- |
| `redesign-home-desktop.png` | `1440×1480` |
| `redesign-article-desktop.png` | `1440×1860` |
| `redesign-archive-desktop.png` | `1440×1500` |
| `redesign-home-dark.png` | `1440×1480` (`?theme=dark`) |
| `redesign-home-mobile.png` | `390×1900` |
| `redesign-article-mobile.png` | `390×1900` |

## Limites intencionais

- **Sem JavaScript de produção.** Os HTMLs são estáticos; os botões de menu/copiar e o `<details>` do TOC mobile são apenas representação visual. A única exceção é o script de 2 linhas que lê `?theme=dark` para a prévia.
- **Tipografia de sistema + fallback.** Inter e Source Serif 4 são carregadas via `@import` do Google Fonts no protótipo; a implementação deve auto-hospedar ou usar fallback de sistema para não bloquear a renderização.
- **Conteúdo real, estrutura ilustrativa.** Títulos, datas e trechos vêm dos posts publicados; alguns textos de apoio são exemplos.
- **Não é a implementação.** Nenhum arquivo de tema, layout EJS, script Hexo ou configuração de produção foi alterado nesta issue.
