#!/usr/bin/env node
'use strict';

/*
 * Normalização estrutural dos posts (GFM-99).
 *
 * Remove apenas duas duplicações que já existem entre o frontmatter e o
 * corpo: o H1 com o mesmo título do frontmatter e a linha de data logo
 * abaixo dele. Nenhuma frase autoral é alterada.
 *
 * Uso:
 *   node tools/normalize-posts.js --check   # só relata o que mudaria
 *   node tools/normalize-posts.js           # aplica as mudanças
 */

const fs = require('fs');
const path = require('path');

const POSTS_DIR = path.join(__dirname, '..', 'source', '_posts');
const NON_CONTENT_SOURCES = new Set(['about.md', 'home.md', 'menu.md']);

const DATE_LINE = /^(?:\d{1,2}\s+de\s+[a-zçãéêíóôõú]+\s+de\s+\d{4}|\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2})$/i;
const LEADING_MEDIA = /^(?:\s*<!--[\s\S]*?-->\s*|\s*<img\b[^>]*>\s*)$/i;

function normalizeText(value) {
  return String(value)
    .replace(/[\u201c\u201d\u201e\u201f]/g, '"')
    .replace(/[\u2018\u2019\u201a\u201b]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function frontMatterEnd(lines) {
  if (lines[0].trim() !== '---') return -1;
  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i].trim() === '---') return i;
  }
  return -1;
}

function frontMatterTitle(lines, end) {
  for (let i = 1; i < end; i += 1) {
    const match = lines[i].match(/^title:\s*(.*)$/);
    if (!match) continue;
    let value = match[1].trim();
    if ((value.startsWith("'") && value.endsWith("'")) ||
        (value.startsWith('"') && value.endsWith('"'))) {
      value = value.slice(1, -1);
    }
    return value.trim();
  }
  return '';
}

function leadingMediaOnly(lines, start, end) {
  for (let i = start; i < end; i += 1) {
    const line = lines[i];
    if (!line.trim()) continue;
    if (line.trim().startsWith('<!--') && line.trim().endsWith('-->')) continue;
    if (/^<img\b[^>]*>\s*$/i.test(line.trim())) continue;
    if (!LEADING_MEDIA.test(line)) return false;
  }
  return true;
}

function normalizePost(text) {
  const lines = text.split('\n');
  const end = frontMatterEnd(lines);
  if (end === -1) return { text, changed: false, reason: 'sem frontmatter' };

  const title = normalizeText(frontMatterTitle(lines, end));
  if (!title) return { text, changed: false, reason: 'sem título no frontmatter' };

  let h1 = -1;
  for (let i = end + 1; i < lines.length; i += 1) {
    if (/^#\s+/.test(lines[i])) {
      const heading = normalizeText(lines[i].replace(/^#\s+/, ''));
      if (heading === title && leadingMediaOnly(lines, end + 1, i)) {
        h1 = i;
      }
      break;
    }
  }

  if (h1 === -1) return { text, changed: false, reason: 'H1 duplicado não encontrado' };

  const removed = [`H1 linha ${h1 + 1}`];
  lines.splice(h1, 1);

  let date = h1;
  while (date < lines.length && !lines[date].trim()) date += 1;
  if (date < lines.length && DATE_LINE.test(lines[date].trim())) {
    removed.push(`data linha ${date + 1}`);
    lines.splice(date, 1);
  }

  return {
    text: lines.join('\n'),
    changed: true,
    reason: removed.join(', ')
  };
}

function main() {
  const checkOnly = process.argv.includes('--check');
  const files = fs.readdirSync(POSTS_DIR)
    .filter(name => name.endsWith('.md') && !NON_CONTENT_SOURCES.has(name))
    .sort();

  let changed = 0;
  files.forEach(name => {
    const file = path.join(POSTS_DIR, name);
    const original = fs.readFileSync(file, 'utf8');
    const result = normalizePost(original);
    if (result.changed) {
      changed += 1;
      console.log(`${name}: remove ${result.reason}`);
      if (!checkOnly) fs.writeFileSync(file, result.text);
    } else {
      console.log(`${name}: sem mudança (${result.reason})`);
    }
  });

  console.log(`\n${changed} de ${files.length} posts ${checkOnly ? 'mudariam' : 'foram normalizados'}.`);
  if (checkOnly && changed > 0) process.exitCode = 1;
}

main();
