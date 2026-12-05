#!/usr/bin/env node
'use strict';

/*
 * Validação de conteúdo dos 14 posts (GFM-99).
 *
 * Checa o que o build não consegue provar sozinho: description no
 * frontmatter, ausência de H1/data duplicados no corpo e mídia/links
 * internos do texto. Não altera nenhum arquivo.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const POSTS_DIR = path.join(ROOT, 'source', '_posts');
const SOURCE_DIR = path.join(ROOT, 'source');
const NON_CONTENT_SOURCES = new Set(['about.md', 'home.md', 'menu.md']);
const EXPECTED_POSTS = 14;

const DATE_LINE = /^(?:\d{1,2}\s+de\s+[a-zçãéêíóôõú]+\s+de\s+\d{4}|\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2})$/i;

const errors = [];
const checks = [];

function ok(message) { checks.push(`ok   ${message}`); }
function fail(message) { errors.push(message); }
function assert(condition, message) {
  if (condition) ok(message);
  else fail(message);
}

function parsePost(file) {
  const text = fs.readFileSync(file, 'utf8');
  const lines = text.split('\n');
  if (lines[0].trim() !== '---') return null;
  let end = -1;
  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i].trim() === '---') { end = i; break; }
  }
  if (end === -1) return null;

  const frontMatter = {};
  lines.slice(1, end).forEach(line => {
    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!match) return;
    let value = match[2].trim();
    if ((value.startsWith("'") && value.endsWith("'")) ||
        (value.startsWith('"') && value.endsWith('"'))) {
      value = value.slice(1, -1);
    }
    frontMatter[match[1]] = value;
  });

  return {
    file,
    name: path.basename(file),
    slug: path.basename(file, '.md'),
    frontMatter,
    body: lines.slice(end + 1).join('\n')
  };
}

const posts = fs.readdirSync(POSTS_DIR)
  .filter(name => name.endsWith('.md') && !NON_CONTENT_SOURCES.has(name))
  .sort()
  .map(name => parsePost(path.join(POSTS_DIR, name)))
  .filter(Boolean);

assert(posts.length === EXPECTED_POSTS, `14 posts de conteúdo encontrados (${posts.length})`);

const slugs = new Set(posts.map(post => post.slug));
const localFile = src => {
  const clean = String(src).split(/[?#]/)[0].replace(/^\/+/, '');
  return path.join(SOURCE_DIR, clean);
};

function checkImage(src, alt, label) {
  assert(alt !== null, `${label}: imagem com alt`);
  const value = String(src).trim();
  if (/^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(value) || value.startsWith('data:')) return;
  assert(!value.startsWith('../') && !value.startsWith('./'),
    `${label}: imagem sem caminho relativo ../ ou ./ (${value})`);
  assert(fs.existsSync(localFile(value)), `${label}: imagem local existe (${value})`);
}

posts.forEach(post => {
  const { name, slug, frontMatter: fm, body } = post;
  const description = fm.description || '';
  const title = fm.title || '';
  const label = name.replace(/\.md$/, '');

  assert(Boolean(description), `${label}: description no frontmatter`);
  assert(description.length <= 220, `${label}: description com até 220 caracteres`);
  assert(/[.!?]$/.test(description), `${label}: description termina em frase`);

  const trimmed = body.replace(/^\s+/, '');
  assert(!/^#\s+/.test(trimmed), `${label}: corpo não começa com H1 duplicado`);
  assert(!DATE_LINE.test(trimmed.split('\n')[0].trim()), `${label}: corpo não começa com linha de data`);

  if (slug === 'The-Lazy-World-of-Clojure') {
    assert(/^\(English\)\s/.test(title), `${label}: rótulo (English) preservado no título`);
  }

  const markdownImages = [...body.matchAll(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g)];
  markdownImages.forEach(([, alt, src]) => {
    assert(alt.trim().length > 0, `${label}: imagem markdown com alt descritivo (${src})`);
    checkImage(src, alt, label);
  });

  const htmlImages = [...body.matchAll(/<img\b([^>]*)>/gi)];
  htmlImages.forEach(([, attrs]) => {
    const src = (attrs.match(/\bsrc\s*=\s*["']([^"']+)["']/i) || [])[1] || '';
    const alt = (attrs.match(/\balt\s*=\s*["']([^"']*)["']/i) || [])[1];
    checkImage(src, alt === undefined ? null : alt, label);
  });

  const videos = [...body.matchAll(/<video\b([^>]*)>/gi)];
  videos.forEach(([, attrs]) => {
    assert(!/\bautoplay\b/i.test(attrs), `${label}: vídeo sem autoplay`);
    assert(/\bcontrols\b/i.test(attrs), `${label}: vídeo com controls`);
    assert(/\bplaysinline\b/i.test(attrs), `${label}: vídeo com playsinline`);
    assert(/\bpreload\s*=/i.test(attrs), `${label}: vídeo com preload`);
  });

  const links = [...body.matchAll(/(?<!!)\[[^\]]*\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g)];
  links.forEach(([, href]) => {
    if (/^(?:https?:)?\/\//i.test(href) || href.startsWith('#') || href.startsWith('mailto:')) return;
    assert(href.startsWith('/'), `${label}: link interno sem esquema (${href})`);
    const clean = href.split(/[?#]/)[0].replace(/^\/+|\/+$/g, '');
    if (!clean) return;
    const target = path.join(SOURCE_DIR, clean);
    const isFile = fs.existsSync(target) && fs.statSync(target).isFile();
    assert(isFile || slugs.has(clean), `${label}: link interno existe (${href})`);
  });
});

if (errors.length) {
  console.error(`\nFalharam ${errors.length} verificação(ões) de conteúdo:`);
  errors.forEach(error => console.error(` - ${error}`));
  console.error(`\n${checks.length} verificações passaram.`);
  process.exit(1);
}

console.log(`\n${checks.length} verificações de conteúdo passaram.`);
console.log(`Posts: ${posts.length} com description; H1/data duplicados: 0.`);
