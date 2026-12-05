/* global hexo */

'use strict';

const fs = require('fs');
const path = require('path');

const MONTHS_SHORT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MONTHS_LONG = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
];

const ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  hellip: '…', mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘',
  rdquo: '”', ldquo: '“'
};

function decodeEntities(value) {
  return String(value)
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&([a-z][a-z0-9]+);/gi, (match, name) => (
      Object.prototype.hasOwnProperty.call(ENTITIES, name.toLowerCase())
        ? ENTITIES[name.toLowerCase()]
        : match
    ));
}

function stripTags(value) {
  return String(value).replace(/<[^>]*>/g, ' ');
}

function normalizeText(value) {
  return decodeEntities(stripTags(value))
    .replace(/[\u201c\u201d\u201e\u201f]/g, '"')
    .replace(/[\u2018\u2019\u201a\u201b]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

// home.md e menu.md foram removidos de _posts; todas as entradas restantes
// são textos publicados de verdade.
function isContentPost(post) {
  return Boolean(post && post.source);
}

function realPosts(site) {
  if (!site || !site.posts) return [];
  const query = site.posts.sort('-date');
  const list = typeof query.toArray === 'function' ? query.toArray() : Array.from(query);
  return list.filter(isContentPost);
}

function dateParts(date) {
  return {
    day: date.date(),
    month: date.month(),
    year: date.year(),
    iso: date.format('YYYY-MM-DD')
  };
}

function dateShort(date) {
  const p = dateParts(date);
  return `${p.day} ${MONTHS_SHORT[p.month]} ${p.year}`;
}

function dateDayMonth(date) {
  const p = dateParts(date);
  return `${p.day} ${MONTHS_SHORT[p.month]}`;
}

function dateLong(date) {
  const p = dateParts(date);
  return `${p.day} de ${MONTHS_LONG[p.month]} de ${p.year}`;
}

function stripLeadingDuplicateTitle(content, post) {
  const heading = /<h1\b[^>]*>([\s\S]*?)<\/h1>/i;
  const match = content.match(heading);
  if (!match) return content;

  const headingText = normalizeText(match[1]);
  const titleText = normalizeText(post.title || '');
  if (!headingText || headingText !== titleText) return content;

  // Só remove quando o H1 é o primeiro bloco de conteúdo. Imagens
  // escondidas (OG image) e comentários podem vir antes.
  const before = content.slice(0, match.index);
  const onlyLeadingMedia = /^\s*(?:<img\b[^>]*>\s*|<!--[\s\S]*?-->\s*)*$/i.test(before);
  if (!onlyLeadingMedia) return content;

  return content.slice(0, match.index) + content.slice(match.index + match[0].length);
}

function isDateLine(text) {
  return /^\d{1,2}\s+de\s+[a-zçãéêíóôõú]+\s+de\s+\d{4}$/i.test(text) ||
    /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(text) ||
    /^\d{4}-\d{2}-\d{2}$/.test(text);
}

function stripLeadingDateLine(content) {
  const paragraph = /^\s*<p\b[^>]*>([\s\S]*?)<\/p>/i;
  const match = content.match(paragraph);
  if (!match) return content;

  const text = normalizeText(match[1]);
  if (!text || !isDateLine(text)) return content;

  return content.slice(match[0].length);
}

// Remove apenas a duplicação estrutural de título/data. Nenhuma frase do
// corpo é alterada; a linha de data é metadado e vem do frontmatter.
function normalizePostContent(content, post) {
  let result = String(content || '');
  result = stripLeadingDuplicateTitle(result, post);
  result = stripLeadingDateLine(result);
  return result;
}

function plainText(post) {
  let content = normalizePostContent(post.content, post);
  content = content
    .replace(/<figure class="highlight[\s\S]*?<\/figure>/gi, ' ')
    .replace(/<pre[\s\S]*?<\/pre>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ');
  return normalizeText(content);
}

function truncateAtWord(text, max) {
  const value = String(text || '').replace(/\s+/g, ' ').trim();
  if (value.length <= max) return value;

  let cut = value.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  if (lastSpace > max * 0.55) cut = cut.slice(0, lastSpace);
  return cut.replace(/[\s,;:.!?—-]+$/u, '') + '…';
}

function excerpt(post, max) {
  const limit = max || 140;
  if (post && post.description) return truncateAtWord(post.description, limit);
  return truncateAtWord(plainText(post), limit);
}

function readingTime(post) {
  const words = (plainText(post).match(/\S+/g) || []).length;
  return Math.max(1, Math.round(words / 200));
}

function transformCodeBlocks(content) {
  const withFigures = content.replace(
    /<figure class="highlight(?: ([^"]+))?">([\s\S]*?)<\/figure>/g,
    (match, language, inner) => {
      const lang = (language || 'texto').trim();
      const label = lang === 'plaintext' ? 'texto' : lang;
      let body = inner;
      if (!/<pre\b[^>]*\btabindex=/i.test(body)) {
        body = body.replace(
          /<pre\b/i,
          `<pre tabindex="0" role="region" aria-label="Código em ${escapeHtml(label)}"`
        );
      }
      const figureClass = language ? `highlight ${language}` : 'highlight';
      return [
        '<div class="code-block">',
        '<div class="code-block__bar">',
        `<span class="code-block__lang">${escapeHtml(label)}</span>`,
        '<button class="code-block__copy" type="button" aria-label="Copiar código">Copiar</button>',
        '</div>',
        `<figure class="${figureClass}">${body}</figure>`,
        '</div>'
      ].join('');
    }
  );

  // Blocos crus de Markdown (HTML passado direto) também ganham barra e cópia.
  return withFigures.replace(
    /<pre\b([^>]*)><code\b([^>]*)>([\s\S]*?)<\/code><\/pre>/g,
    (match, preAttrs, codeAttrs, code) => {
      if (/\btabindex=/i.test(preAttrs)) return match;
      const language = codeAttrs.match(/class="[^"]*\blanguage-([^\s"]+)/i);
      const label = language ? language[1] : 'texto';
      const pre = `<pre${preAttrs} tabindex="0" role="region" aria-label="Código em ${escapeHtml(label)}">`;
      return [
        '<div class="code-block">',
        '<div class="code-block__bar">',
        `<span class="code-block__lang">${escapeHtml(label)}</span>`,
        '<button class="code-block__copy" type="button" aria-label="Copiar código">Copiar</button>',
        '</div>',
        `${pre}<code${codeAttrs}>${code}</code></pre>`,
        '</div>'
      ].join('');
    }
  );
}

const imageDimensionCache = new Map();

function imageDimensions(filePath) {
  if (imageDimensionCache.has(filePath)) return imageDimensionCache.get(filePath);
  let dimensions = null;

  try {
    const buffer = fs.readFileSync(filePath);

    // PNG
    if (buffer.length >= 24 && buffer.readUInt32BE(0) === 0x89504e47) {
      dimensions = { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
    } else if (buffer.length >= 10 && buffer.toString('ascii', 0, 3) === 'GIF') {
      dimensions = { width: buffer.readUInt16LE(6), height: buffer.readUInt16LE(8) };
    } else if (buffer.length >= 4 && buffer[0] === 0xff && buffer[1] === 0xd8) {
      // JPEG: procura um marcador SOF (C0-C3, C5-C7, C9-CB, CD-CF).
      let offset = 2;
      while (offset + 9 < buffer.length) {
        if (buffer[offset] !== 0xff) { offset += 1; continue; }
        const marker = buffer[offset + 1];
        if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) {
          offset += 2;
          continue;
        }
        const length = buffer.readUInt16BE(offset + 2);
        const isSof = (marker >= 0xc0 && marker <= 0xc3) ||
          (marker >= 0xc5 && marker <= 0xc7) ||
          (marker >= 0xc9 && marker <= 0xcb) ||
          (marker >= 0xcd && marker <= 0xcf);
        if (isSof) {
          dimensions = {
            height: buffer.readUInt16BE(offset + 5),
            width: buffer.readUInt16BE(offset + 7)
          };
          break;
        }
        offset += 2 + length;
      }
    }
  } catch (error) {
    dimensions = null;
  }

  imageDimensionCache.set(filePath, dimensions);
  return dimensions;
}

function localImageFile(src) {
  if (!src || /^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(src) || src.startsWith('data:')) return null;
  let candidate = src.split(/[?#]/)[0];
  candidate = candidate.replace(/^\/+/, '');
  candidate = candidate.replace(/^(?:\.\.\/)+/, '');
  candidate = candidate.replace(/^\.\//, '');
  if (!candidate) return null;
  const file = path.join(hexo.source_dir, candidate);
  try {
    return fs.statSync(file).isFile() ? file : null;
  } catch (error) {
    return null;
  }
}

function attributeValue(attrs, name) {
  const match = attrs.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return match ? (match[1] !== undefined ? match[1] : (match[2] !== undefined ? match[2] : match[3])) : null;
}

function hasAttribute(attrs, name) {
  return new RegExp(`\\b${name}(?:\\s*=|\\s|$)`, 'i').test(attrs);
}

function transformImages(content) {
  return content.replace(/<img\b([^>]*?)\/?>/gi, (match, rawAttrs) => {
    let attrs = rawAttrs;
    const src = attributeValue(attrs, 'src');

    // Evita mixed content em páginas https.
    if (src && /^http:\/\//i.test(src)) {
      attrs = attrs.replace(/(\bsrc\s*=\s*["'])http:\/\//i, '$1https://');
    }

    // Hexo prefixa links relativos de imagem com "/./"; o caminho absoluto é equivalente.
    if (src && /^\/\.\//.test(src)) {
      attrs = attrs.replace(/(\bsrc\s*=\s*["'])\/\.\//i, '$1/');
    }

    if (!hasAttribute(attrs, 'alt')) attrs += ' alt=""';
    if (!hasAttribute(attrs, 'loading')) attrs += ' loading="lazy"';
    if (!hasAttribute(attrs, 'decoding')) attrs += ' decoding="async"';

    if (!hasAttribute(attrs, 'width') && !hasAttribute(attrs, 'height')) {
      const file = localImageFile(src);
      const dimensions = file ? imageDimensions(file) : null;
      if (dimensions) {
        attrs += ` width="${dimensions.width}" height="${dimensions.height}"`;
      }
    }

    return `<img${attrs}>`;
  });
}

function transformVideos(content) {
  return content.replace(/<video\b([^>]*)>/gi, (match, rawAttrs) => {
    let attrs = rawAttrs.replace(/\s(?:autoplay)(?=\s|\/?>|$)/gi, '');
    attrs = attrs.replace(/\bheigth\s*=/gi, 'height=');
    if (!hasAttribute(attrs, 'controls')) attrs += ' controls';
    if (!hasAttribute(attrs, 'playsinline')) attrs += ' playsinline';
    if (!hasAttribute(attrs, 'preload')) attrs += ' preload="metadata"';
    return `<video${attrs}>`;
  });
}

function transformIframes(content) {
  return content.replace(/<iframe\b([^>]*)>/gi, (match, rawAttrs) => {
    let attrs = rawAttrs;
    if (!hasAttribute(attrs, 'loading')) attrs += ' loading="lazy"';
    if (!hasAttribute(attrs, 'title')) attrs += ' title="Vídeo incorporado"';
    return `<iframe${attrs}>`;
  });
}

function transformedContent(post) {
  let content = normalizePostContent(post.content, post);
  content = transformCodeBlocks(content);
  content = transformImages(content);
  content = transformVideos(content);
  content = transformIframes(content);
  return content;
}

function tocItems(post) {
  const content = normalizePostContent(post.content, post);
  const items = [];
  const heading = /<h([23])\b([^>]*)>([\s\S]*?)<\/h\1>/gi;
  let match;

  while ((match = heading.exec(content)) !== null) {
    const idMatch = match[2].match(/\bid\s*=\s*["']([^"']+)["']/i);
    if (!idMatch) continue;
    const label = normalizeText(match[3]);
    if (!label) continue;
    items.push({ level: Number(match[1]), id: idMatch[1], text: label });
  }

  return items;
}

function absoluteImageUrl(src, post) {
  if (!src) return null;
  if (/^https?:\/\//i.test(src)) return src.replace(/^http:\/\//i, 'https://');
  if (src.startsWith('//')) return `https:${src}`;

  const base = hexo.config.url.replace(/\/+$/, '');
  let value = src.split(/[?#]/)[0];
  if (value.startsWith('/./')) value = value.slice(2);
  if (value.startsWith('/')) return `${base}${value}`;
  if (value.startsWith('../')) {
    return `${base}/${value.replace(/^(?:\.\.\/)+/, '')}`;
  }
  return `${base}/${String(post.path || '').replace(/\/+$/, '')}/${value.replace(/^\.\//, '')}`;
}

function ogImage(post) {
  if (post.cover) return absoluteImageUrl(post.cover, post);
  const content = normalizePostContent(post.content, post);
  const match = content.match(/<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i);
  return match ? absoluteImageUrl(match[1], post) : null;
}

function canonicalUrl(page) {
  const base = hexo.config.url.replace(/\/+$/, '');
  if (page && (page.canonical || page.redirect)) {
    const target = String(page.canonical || page.redirect);
    return /^https?:\/\//i.test(target) ? target : `${base}${target.startsWith('/') ? '' : '/'}${target}`;
  }
  const cleaned = String((page && page.path) || '')
    .replace(/index\.html$/i, '')
    .replace(/^\/+/, '');
  return cleaned ? `${base}/${cleaned}` : `${base}/`;
}

function sectionOf(page) {
  return String((page && page.path) || '')
    .replace(/index\.html$/i, '')
    .replace(/^\/+|\/+$/g, '');
}

function isCurrent(ctx, key) {
  const section = sectionOf(ctx.page);
  const inSection = prefix => section === prefix || section.startsWith(`${prefix}/`);

  if (key === 'sobre') return inSection('sobre') || inSection('about');
  if (key === 'arquivo') return inSection('arquivo') || inSection('archives');
  if (key === 'laboratorio') return inSection('laboratorio');
  if (key === 'escritos') {
    return Boolean(ctx.is_home && ctx.is_home()) ||
      Boolean(ctx.is_post && ctx.is_post() && !inSection('about') && !inSection('sobre'));
  }
  return false;
}

function pageTitle(ctx) {
  const data = ctx.site.data.site || {};
  if (ctx.is_home && ctx.is_home()) return data.home_title || ctx.config.title;
  if (ctx.page.tag) return `#${ctx.page.tag} — ${ctx.config.title}`;
  if (ctx.page.category) return `${ctx.page.category} — ${ctx.config.title}`;
  if (ctx.page.title) return `${ctx.page.title} — ${ctx.config.title}`;
  return ctx.config.title;
}

function pageDescription(ctx) {
  const data = ctx.site.data.site || {};
  if (ctx.page.description) return String(ctx.page.description);
  if (ctx.is_home && ctx.is_home()) return data.intro || ctx.config.description;
  if (ctx.is_post && ctx.is_post()) return excerpt(ctx.page, 160);
  return ctx.config.description || '';
}

function previousAndNext(ctx, post) {
  const posts = realPosts(ctx.site);
  const index = posts.findIndex(item => item.path === post.path);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: posts[index - 1] || null,
    next: posts[index + 1] || null
  };
}

function jsonLd(ctx) {
  if (!ctx.is_post || !ctx.is_post() || !ctx.page.title) return '';
  const description = pageDescription(ctx);
  const url = canonicalUrl(ctx.page);
  const image = ogImage(ctx.page);
  const license = (ctx.theme.license && ctx.theme.license.url) || null;

  const data = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: ctx.page.title,
    description,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    datePublished: ctx.page.date.toISOString(),
    dateModified: ctx.page.date.toISOString(),
    inLanguage: ctx.config.language || 'pt-br',
    author: { '@type': 'Person', name: ctx.config.author, url: ctx.config.url },
    publisher: { '@type': 'Person', name: ctx.config.author },
    isAccessibleForFree: true
  };
  if (image) data.image = image;
  if (license) data.license = license;

  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

hexo.extend.helper.register('caderno_site', function () {
  return this.site.data.site || {};
});

hexo.extend.helper.register('caderno_lab', function () {
  return this.site.data.lab || {};
});

// Markdown vindo de _data (laboratório) recebe o mesmo tratamento de
// imagens/vídeos aplicado ao conteúdo dos posts.
hexo.extend.helper.register('caderno_markdown', function (text) {
  const rendered = this.markdown(String(text || ''));
  return transformVideos(transformImages(rendered));
});

hexo.extend.helper.register('caderno_posts', function (limit) {
  const posts = realPosts(this.site);
  return typeof limit === 'number' ? posts.slice(0, limit) : posts;
});

hexo.extend.helper.register('caderno_excerpt', function (post, max) {
  return excerpt(post, max);
});

hexo.extend.helper.register('caderno_reading_time', function (post) {
  return readingTime(post);
});

hexo.extend.helper.register('caderno_date_short', function (date) { return dateShort(date); });
hexo.extend.helper.register('caderno_date_daymonth', function (date) { return dateDayMonth(date); });
hexo.extend.helper.register('caderno_date_long', function (date) { return dateLong(date); });
hexo.extend.helper.register('caderno_date_iso', function (date) { return date.format('YYYY-MM-DD'); });

hexo.extend.helper.register('caderno_content', function (post) {
  return transformedContent(post);
});

hexo.extend.helper.register('caderno_toc', function (post) {
  return tocItems(post);
});

hexo.extend.helper.register('caderno_is_current', function (key) {
  return isCurrent(this, key);
});

hexo.extend.helper.register('caderno_prev_next', function (post) {
  return previousAndNext(this, post);
});

hexo.extend.helper.register('caderno_page_title', function () {
  return pageTitle(this);
});

hexo.extend.helper.register('caderno_description', function () {
  return pageDescription(this);
});

hexo.extend.helper.register('caderno_canonical', function () {
  return canonicalUrl(this.page);
});

hexo.extend.helper.register('caderno_og_image', function () {
  return ogImage(this.page);
});

hexo.extend.helper.register('caderno_json_ld', function () {
  return jsonLd(this);
});

// Posts antigos sem `description` ganham um resumo em texto limpo. Isso
// alimenta o RSS (resumo + link) e evita que o feed comece com HTML.
hexo.extend.filter.register('after_post_render', function (data) {
  if (!data.description && data.source && data.source.indexOf('_posts/') === 0) {
    data.description = excerpt(data, 160);
  }
});

// 404 na raiz: o GitHub Pages serve /404.html para rotas inexistentes.
hexo.extend.generator.register('caderno_404', function () {
  return {
    path: '404.html',
    layout: '404',
    data: {
      title: 'Página não encontrada',
      description: 'Esta página não existe. Use os links para voltar ao conteúdo.',
      not_found: true,
      path: '404.html'
    }
  };
});
