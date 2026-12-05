#!/usr/bin/env node
'use strict';

/*
 * Validação de build do tema Caderno (GFM-97 e GFM-98) e do conteúdo dos posts (GFM-99).
 * Não usa dependências externas para manter compatibilidade com Node 16.
 *
 * Uso: node tools/check-build.js
 * Pré-requisito: hexo generate já executado.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');
const SITE_URL = 'https://posts.mrmorais.com';
const EXPECTED_POSTS = 14;
const HOME_POSTS = 6;
const LAB_ANCHORS = ['/laboratorio/#model-zoo', '/laboratorio/#projetos', '/laboratorio/#home-lab'];

const errors = [];
const checks = [];

function ok(message) {
  checks.push(`ok   ${message}`);
}

function fail(message) {
  errors.push(message);
}

function assert(condition, message) {
  if (condition) ok(message);
  else fail(message);
}

function read(file) {
  return fs.readFileSync(file, 'utf8');
}

function exists(file) {
  return fs.existsSync(file) && fs.statSync(file).isFile();
}

function routeFile(route) {
  if (route === '/' || route === '') return path.join(PUBLIC, 'index.html');
  const cleaned = route.replace(/^\/+/, '');
  const base = cleaned.endsWith('/') ? cleaned : `${cleaned}/`;
  return path.join(PUBLIC, base, 'index.html');
}

function internalTargetExists(baseRoute, url) {
  if (!url || url.startsWith('#') || url.startsWith('mailto:') ||
      url.startsWith('tel:') || url.startsWith('javascript:') ||
      /^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith('//')) {
    return true;
  }

  const clean = url.split(/[?#]/)[0];
  if (!clean) return true;

  const resolved = new URL(clean, `${SITE_URL}${baseRoute}`);
  if (resolved.origin !== SITE_URL) return true;

  const pathname = decodeURIComponent(resolved.pathname).replace(/^\/+/, '');
  if (!pathname) return exists(path.join(PUBLIC, 'index.html'));

  const direct = path.join(PUBLIC, pathname);
  if (exists(direct)) return true;
  if (clean.endsWith('/') || !path.extname(pathname)) {
    return exists(path.join(direct, 'index.html'));
  }
  return false;
}

function walk(dir, extension, output) {
  const result = output || [];
  if (!fs.existsSync(dir)) return result;
  fs.readdirSync(dir).forEach(name => {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full, extension, result);
    else if (!extension || full.endsWith(extension)) result.push(full);
  });
  return result;
}

function countMatches(text, regex) {
  const matches = text.match(regex);
  return matches ? matches.length : 0;
}

function decodeEntities(value) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function between(text, start, end) {
  const from = text.indexOf(start);
  if (from === -1) return '';
  const to = text.indexOf(end, from + start.length);
  if (to === -1) return '';
  return text.slice(from + start.length, to);
}

function stripTags(value) {
  return decodeEntities(value.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

if (!fs.existsSync(PUBLIC)) {
  console.error('public/ não existe. Execute `hexo generate` antes do check.');
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Arquivos essenciais
// ---------------------------------------------------------------------------
['index.html', 'arquivo/index.html', 'archives/index.html',
  'laboratorio/index.html', 'sobre/index.html', 'about/index.html', '404.html',
  'rss.xml', 'sitemap.xml',
  'css/caderno.css', 'js/caderno.js', 'favicon.svg',
  'fonts/source-serif-4-latin.woff2', 'fonts/source-serif-4-italic-latin.woff2',
  'fonts/OFL.txt'].forEach(file => {
  assert(exists(path.join(PUBLIC, file)), `asset público existe: ${file}`);
});

assert(!fs.existsSync(path.join(PUBLIC, 'home/index.html')), 'rota antiga /home/ removida');
assert(!fs.existsSync(path.join(PUBLIC, 'menu/index.html')), 'rota antiga /menu/ removida');

// ---------------------------------------------------------------------------
// Home
// ---------------------------------------------------------------------------
const home = read(path.join(PUBLIC, 'index.html'));
assert(countMatches(home, /class="post-row"/g) === HOME_POSTS,
  `home lista ${HOME_POSTS} escritos recentes`);
assert(!/href="\/home\/"/.test(home), 'home não linka para /home/');
assert(!/href="\/menu\/"/.test(home), 'home não linka para /menu/');
assert(home.indexOf('href="/about/" aria-current="page"') === -1, 'Sobre não marcado como atual na home');
assert(/href="\/" aria-current="page"/.test(home), 'Escritos marcado como atual na home');
assert(/Software, dados e as/.test(home), 'home usa o tagline de _data/site.yml');
assert(/Desde 2016/.test(home), 'home usa a introdução de _data/site.yml');
assert(/Estudando práticas de desenvolvimento cloud native/.test(home), 'home exibe a seção Agora');
assert(/<h1 class="display">/.test(home), 'home tem um H1 de display');
assert(/class="[^"]*\bhome-grid\b/.test(home), 'home tem a grade principal');
assert(!/fine-tuned ResNet 18 model/i.test(home), 'home não reproduz o model zoo completo');
assert(!/Finalmente montei o meu home cluster/.test(home), 'home não reproduz o home lab completo');
LAB_ANCHORS.forEach(anchor => {
  assert(home.indexOf(`href="${anchor}"`) !== -1, `home linka o laboratório em ${anchor}`);
});
assert(countMatches(home, /href="\/laboratorio\/#/g) === LAB_ANCHORS.length,
  `home linka exatamente ${LAB_ANCHORS.length} itens do laboratório`);
assert(/<title>Maradona Morais — Caderno<\/title>/.test(home), 'home tem title próprio');
assert(new RegExp(`<link rel="canonical" href="${SITE_URL}/">`).test(home), 'home tem canonical correto');
assert(/<meta property="og:type" content="website">/.test(home), 'home tem OG website');
assert(/<meta name="twitter:card"/.test(home), 'home tem Twitter Card');
assert(/<meta name="description" content="[^"]+">/.test(home), 'home tem meta description');

// ---------------------------------------------------------------------------
// Arquivo
// ---------------------------------------------------------------------------
const archive = read(path.join(PUBLIC, 'arquivo/index.html'));
const archiveLinks = [];
const archiveLinkRegex = /<a href="([^"]+)" class="year__title">/g;
let archiveMatch;
while ((archiveMatch = archiveLinkRegex.exec(archive)) !== null) archiveLinks.push(archiveMatch[1]);

assert(archiveLinks.length === EXPECTED_POSTS,
  `/arquivo/ lista ${EXPECTED_POSTS} textos (encontrado: ${archiveLinks.length})`);
assert(countMatches(archive, /<section class="year"/g) > 0, '/arquivo/ agrupa por ano');
assert(/class="year__label"/.test(archive), '/arquivo/ tem rótulos de ano');
assert(/href="\/arquivo\/" aria-current="page"/.test(archive), 'Arquivo marcado como atual');
assert(/<h1 class="archive-title">/.test(archive), '/arquivo/ tem um H1');
assert(/<title>Arquivo — Maradona Morais<\/title>/.test(archive), '/arquivo/ tem title próprio');
assert(new RegExp(`<link rel="canonical" href="${SITE_URL}/arquivo/">`).test(archive), '/arquivo/ tem canonical correto');
assert(/<meta property="og:type" content="website">/.test(archive), '/arquivo/ tem OG website');
assert(/<meta name="twitter:card"/.test(archive), '/arquivo/ tem Twitter Card');

const compatArchives = read(path.join(PUBLIC, 'archives/index.html'));
assert(/<h1 class="archive-title">/.test(compatArchives), '/archives/ compatível continua renderizando');

// ---------------------------------------------------------------------------
// Laboratório
// ---------------------------------------------------------------------------
const lab = read(path.join(PUBLIC, 'laboratorio/index.html'));
assert(/<h1 class="archive-title">Laboratório<\/h1>/.test(lab), '/laboratorio/ tem H1');
assert(/id="model-zoo"/.test(lab), '/laboratorio/ tem seção de model zoo');
assert(/id="projetos"/.test(lab), '/laboratorio/ tem seção de projetos');
assert(/id="home-lab"/.test(lab), '/laboratorio/ tem seção de home lab');
assert(/Knee Osteoarthritis Classifier/.test(lab), '/laboratorio/ mantém o model zoo');
assert(/fine-tuned ResNet 18 model/i.test(lab), '/laboratorio/ preserva o texto do model zoo');
assert(/href="\/ml\/knee-osteoarthritis\/"/.test(lab), '/laboratorio/ linka a demo do modelo');
assert(/notebook\.html/.test(lab), '/laboratorio/ linka o notebook do modelo');
assert(/FinGPT/.test(lab), '/laboratorio/ mantém o projeto FinGPT');
assert(/Home cluster/.test(lab), '/laboratorio/ mantém o home cluster');
['k3s', 'Istio', 'Kiali', 'Zipkin', 'Prometheus', 'Grafana', 'ArgoCD'].forEach(tech => {
  assert(lab.indexOf(tech) !== -1, `/laboratorio/ menciona ${tech}`);
});
assert(/href="\/laboratorio\/" aria-current="page"/.test(lab), 'Laboratório marcado como atual');
assert(/<title>Laboratório — Maradona Morais<\/title>/.test(lab), '/laboratorio/ tem title próprio');
assert(new RegExp(`<link rel="canonical" href="${SITE_URL}/laboratorio/">`).test(lab),
  '/laboratorio/ tem canonical correto');
assert(/<meta property="og:type" content="website">/.test(lab), '/laboratorio/ tem OG website');
assert(/<meta name="twitter:card"/.test(lab), '/laboratorio/ tem Twitter Card');

// ---------------------------------------------------------------------------
// Sobre e URL antiga /about
// ---------------------------------------------------------------------------
const sobre = read(path.join(PUBLIC, 'sobre/index.html'));
assert(/Olá, eu sou Maradona Morais/.test(sobre), '/sobre/ preserva a abertura da bio');
assert(/data science/.test(sobre), '/sobre/ preserva os interesses do texto atual');
assert(/Clojure/.test(sobre), '/sobre/ preserva a menção a Clojure');
assert(/<h2 id="agora">Agora<\/h2>/.test(sobre), '/sobre/ tem a seção Agora');
assert(/<h2 id="contato">Contato<\/h2>/.test(sobre), '/sobre/ tem a seção de contato');
assert(/href="https:\/\/github\.com\/mrmorais"/.test(sobre), '/sobre/ linka o GitHub');
assert(/href="https:\/\/medium\.com\/@mrmorais"/.test(sobre), '/sobre/ linka o Medium');
assert(/href="\/rss\.xml"/.test(sobre), '/sobre/ linka o RSS');
assert(/href="\/sobre\/" aria-current="page"/.test(sobre), 'Sobre marcado como atual');
assert(/<title>Sobre — Maradona Morais<\/title>/.test(sobre), '/sobre/ tem title próprio');
assert(new RegExp(`<link rel="canonical" href="${SITE_URL}/sobre/">`).test(sobre),
  '/sobre/ tem canonical correto');

const legacyAbout = read(path.join(PUBLIC, 'about/index.html'));
assert(/http-equiv="refresh" content="0; url=\/sobre\/"/.test(legacyAbout),
  '/about/ redireciona para /sobre/');
assert(/href="\/sobre\/"/.test(legacyAbout), '/about/ oferece link para /sobre/');
assert(new RegExp(`<link rel="canonical" href="${SITE_URL}/sobre/">`).test(legacyAbout),
  '/about/ aponta o canonical para /sobre/');
assert(/<meta name="robots" content="noindex">/.test(legacyAbout), '/about/ está fora do índice');

// ---------------------------------------------------------------------------
// 404
// ---------------------------------------------------------------------------
const notFound = read(path.join(PUBLIC, '404.html'));
assert(/Esta página não existe\./.test(notFound), '404 tem a mensagem principal');
['/', '/arquivo/', '/laboratorio/', '/sobre/', '/rss.xml'].forEach(href => {
  assert(notFound.indexOf(`href="${href}"`) !== -1, `404 linka ${href}`);
});
assert(/<meta name="robots" content="noindex">/.test(notFound), '404 está fora do índice');
assert(/<title>Página não encontrada — Maradona Morais<\/title>/.test(notFound),
  '404 tem title próprio');
assert(/<h1 class="not-found__title">/.test(notFound), '404 tem um H1');

// ---------------------------------------------------------------------------
// RSS e sitemap
// ---------------------------------------------------------------------------
const rss = read(path.join(PUBLIC, 'rss.xml'));
assert(/<rss version="2\.0"/.test(rss), 'rss.xml é um feed RSS 2.0');
assert(countMatches(rss, /<item>/g) === EXPECTED_POSTS,
  `rss.xml tem ${EXPECTED_POSTS} itens`);
assert(rss.indexOf(`${SITE_URL}/`) !== -1, 'rss.xml usa o domínio canônico');
assert(!/\/home\/|\/menu\/|\/about\//.test(rss), 'rss.xml não inclui páginas auxiliares');
assert(!/<description>&lt;/.test(rss), 'rss.xml publica resumos em texto, não HTML');

const sitemap = read(path.join(PUBLIC, 'sitemap.xml'));
assert(/<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/.test(sitemap),
  'sitemap.xml tem urlset');
assert(sitemap.indexOf(`<loc>${SITE_URL}/sobre/</loc>`) !== -1, 'sitemap inclui /sobre/');
assert(sitemap.indexOf(`<loc>${SITE_URL}/laboratorio/</loc>`) !== -1, 'sitemap inclui /laboratorio/');
assert(sitemap.indexOf(`<loc>${SITE_URL}/arquivo/</loc>`) !== -1, 'sitemap inclui /arquivo/');
assert(!/\/about\//.test(sitemap), 'sitemap não inclui a URL antiga /about/');

// ---------------------------------------------------------------------------
// Posts
// ---------------------------------------------------------------------------
const seen = new Set();
archiveLinks.forEach(route => {
  assert(route.endsWith('/'), `URL do arquivo termina em barra: ${route}`);
  assert(!seen.has(route), `URL do arquivo única: ${route}`);
  seen.add(route);

  const file = routeFile(route);
  assert(exists(file), `post renderizado: ${route}`);
  if (!exists(file)) return;

  const html = read(file);
  const label = route;

  assert(countMatches(html, /<h1\b/g) === 1, `${label}: exatamente um H1`);
  assert(/<article class="article-body" id="content">/.test(html), `${label}: corpo do artigo presente`);
  assert(/class="article-title"/.test(html), `${label}: título do artigo presente`);
  assert(/min de leitura/.test(html), `${label}: tempo de leitura presente`);
  assert(/class="article-foot"/.test(html), `${label}: rodapé de licença presente`);
  assert(/creativecommons\.org\/licenses\/by-nc\/4\.0/.test(html), `${label}: licença CC BY-NC`);
  assert(/class="post-nav"/.test(html), `${label}: navegação anterior/próximo presente`);
  assert(/href="\/" aria-current="page"/.test(html), `${label}: Escritos marcado como atual`);

  const article = between(html, '<article class="article-body" id="content">', '</article>');
  assert(stripTags(article).length > 200, `${label}: corpo não está vazio`);
  assert(/class="article-deck"/.test(html), `${label}: description exibida como resumo`);
  assert(!/<h1\b/i.test(article), `${label}: corpo sem H1 duplicado`);
  assert(!/<p>\s*\d{1,2} de [a-zçãéêíóôõú]+ de \d{4}\s*<\/p>/i.test(article),
    `${label}: corpo sem linha de data duplicada`);
  assert(!/(?:\.\.\/|\.\/)images\//.test(article), `${label}: sem caminhos relativos de imagem`);

  // Links e mídia internos do corpo precisam existir no build.
  const internalRefs = article.match(/(?:href|src)="([^"]+)"/g) || [];
  internalRefs.forEach(ref => {
    const url = ref.replace(/^(?:href|src)="/, '').replace(/"$/, '');
    assert(internalTargetExists(route, url), `${label}: referência interna existe (${url})`);
  });

  // TOC: cada link interno precisa de um id correspondente.
  const tocBlocks = html.match(/<ol class="toc__list">[\s\S]*?<\/ol>/g) || [];
  let tocLinks = 0;
  tocBlocks.forEach(block => {
    const regex = /<a href="#([^"]+)">/g;
    let match;
    while ((match = regex.exec(block)) !== null) {
      tocLinks += 1;
      assert(html.indexOf(`id="${match[1]}"`) !== -1, `${label}: TOC aponta para #${match[1]} existente`);
    }
  });
  if (/<h2\b/.test(article)) {
    assert(tocLinks > 0, `${label}: artigo com H2 tem TOC`);
    assert(/<details class="toc-mobile">/.test(html), `${label}: TOC móvel em <details>`);
  }

  // Código: cada bloco tem barra + botão de copiar + pre focável.
  const codeBlocks = countMatches(html, /class="code-block"/g);
  const copyButtons = countMatches(html, /class="code-block__copy"/g);
  assert(codeBlocks === copyButtons, `${label}: todo bloco de código tem botão copiar`);
  assert(countMatches(html, /<pre\b[^>]*tabindex="0"/g) === countMatches(html, /<pre\b/g),
    `${label}: todo <pre> é focável`);

  // Mídia.
  const images = html.match(/<img\b[^>]*>/g) || [];
  images.forEach(image => {
    assert(/\balt=/.test(image), `${label}: imagem com atributo alt`);
    const src = (image.match(/\bsrc="([^"]+)"/) || [])[1] || '';
    if (src.startsWith('/')) {
      assert(/\bwidth="/.test(image) && /\bheight="/.test(image),
        `${label}: imagem local com width e height (${src})`);
    }
  });
  assert(!/\bautoplay\b/.test(html), `${label}: nenhum vídeo com autoplay`);
  const videos = html.match(/<video\b[^>]*>/g) || [];
  videos.forEach(video => {
    assert(/\bcontrols\b/.test(video), `${label}: vídeo com controls`);
    assert(/\bplaysinline\b/.test(video), `${label}: vídeo com playsinline`);
    assert(/\bwidth="/.test(video) && /\bheight="/.test(video), `${label}: vídeo com dimensões`);
  });
  const iframes = html.match(/<iframe\b[^>]*>/g) || [];
  iframes.forEach(iframe => {
    assert(/\btitle=/.test(iframe), `${label}: iframe com title`);
    assert(/\bloading="lazy"/.test(iframe), `${label}: iframe com loading lazy`);
  });

  // SEO.
  assert(new RegExp(`<link rel="canonical" href="${SITE_URL}${route}">`).test(html),
    `${label}: canonical correto`);
  assert(/<meta name="description" content="[^"]+">/.test(html), `${label}: meta description`);
  assert(/<meta property="og:type" content="article">/.test(html), `${label}: OG article`);
  assert(/<meta property="og:title" content="[^"]+">/.test(html), `${label}: OG title`);
  assert(/<meta name="twitter:card"/.test(html), `${label}: Twitter Card`);

  const jsonLdRaw = between(html, '<script type="application/ld+json">', '</script>');
  assert(Boolean(jsonLdRaw), `${label}: JSON-LD presente`);
  if (jsonLdRaw) {
    try {
      const data = JSON.parse(jsonLdRaw);
      assert(data['@type'] === 'BlogPosting', `${label}: JSON-LD BlogPosting`);
      assert(data.url === `${SITE_URL}${route}`, `${label}: JSON-LD url correto`);
      assert(Boolean(data.headline), `${label}: JSON-LD headline`);
      assert(Boolean(data.datePublished), `${label}: JSON-LD datePublished`);
    } catch (error) {
      fail(`${label}: JSON-LD inválido (${error.message})`);
    }
  }
});

assert(seen.size === EXPECTED_POSTS, `todos os ${EXPECTED_POSTS} posts foram validados`);

// ---------------------------------------------------------------------------
// Páginas geradas pelo tema
// ---------------------------------------------------------------------------
const htmlFiles = walk(PUBLIC, '.html').filter(file => !file.includes(`${path.sep}ml${path.sep}`));
htmlFiles.forEach(file => {
  const relative = path.relative(PUBLIC, file);
  const html = read(file);

  assert(/<html lang="pt-br">/.test(html), `${relative}: lang pt-br`);
  assert(/<meta name="viewport" content="width=device-width, initial-scale=1">/.test(html),
    `${relative}: viewport sem travas de zoom`);
  assert(!/[?&]user-scalable=no/i.test(html), `${relative}: sem user-scalable=no`);
  assert(!/maximum-scale=1/i.test(html), `${relative}: sem maximum-scale=1`);
  assert(/<link rel="alternate" type="application\/rss\+xml"[^>]+href="\/rss\.xml"/.test(html),
    `${relative}: feed RSS no <head>`);
  assert(/<a href="\/rss\.xml">RSS<\/a>/.test(html), `${relative}: RSS no rodapé`);
});

// ---------------------------------------------------------------------------
// Recursos proibidos (somente páginas do tema, não artefatos de conteúdo)
// ---------------------------------------------------------------------------
const themeHtml = htmlFiles;
const forbidden = [
  ['spectre', /spectre/i],
  ['tocbot', /tocbot/i],
  ['Open Sans', /open[\s-]*sans/i],
  ['highlight.js', /highlight(?:\.js|js)/i],
  ['user-scalable=no', /user-scalable=no/i]
];
themeHtml.forEach(file => {
  const relative = path.relative(PUBLIC, file);
  const html = read(file);
  forbidden.forEach(item => {
    assert(!item[1].test(html), `${relative}: sem ${item[0]}`);
  });
});

const assets = ['css/caderno.css', 'js/caderno.js'].map(name => path.join(PUBLIC, name));
assets.forEach(file => {
  const relative = path.relative(PUBLIC, file);
  const text = read(file);
  assert(!/spectre|tocbot|open[\s-]*sans|highlight\.js/i.test(text),
    `${relative}: sem dependência de terceiros do tema antigo`);
});

// KaTeX só quando houver matemática; nenhum post atual declara `math`.
const usesKatex = themeHtml.filter(file => /katex/i.test(read(file)));
assert(usesKatex.length === 0, 'nenhuma página carrega KaTeX sem matemática');

// CSS/JS próprios, sem framework.
const css = read(path.join(PUBLIC, 'css/caderno.css'));
const js = read(path.join(PUBLIC, 'js/caderno.js'));
assert(/@font-face/.test(css), 'CSS autohospeda a fonte serifada');
assert(/prefers-color-scheme:\s*dark/.test(css), 'CSS tem tema escuro automático');
assert(/--paper:|--ink:/.test(css), 'CSS define tokens de cor');
assert(/font-size:\s*19\.5px|--text-body/.test(css), 'CSS define escala tipográfica');
assert(js.length < 10000, 'JS do tema é pequeno');

// ---------------------------------------------------------------------------
// Resultado
// ---------------------------------------------------------------------------
if (errors.length) {
  console.error(`\nFalharam ${errors.length} verificação(ões):`);
  errors.forEach(error => console.error(` - ${error}`));
  console.error(`\n${checks.length} verificações passaram.`);
  process.exit(1);
}

console.log(`\n${checks.length} verificações passaram.`);
console.log(`Home: ${HOME_POSTS} posts | Arquivo: ${seen.size} posts | Páginas verificadas: ${htmlFiles.length}`);
