#!/usr/bin/env node
// Zero-dependency SEO audit for the built Mindmaper static site.
// Usage: node seo-audit.mjs <distDir>   (default: ./dist)
import fs from 'node:fs';
import path from 'node:path';

const ORIGIN = 'https://mindmaper.com';
const dist = path.resolve(process.argv[2] || 'dist');
if (!fs.existsSync(dist)) {
  console.error(`dist not found: ${dist}`);
  process.exit(1);
}

const errors = [];
const warnings = [];
const cats = { technical: 0, indexHygiene: 0, schema: 0, links: 0, performance: 0 };
const fail = (cat, msg) => { errors.push(`[${cat}] ${msg}`); cats[cat]++; };
const warn = (msg) => warnings.push(msg);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
}
const htmlFiles = walk(dist).filter((f) => f.endsWith('.html'));
const routeOf = (file) => {
  const rel = path.relative(dist, file).split(path.sep).join('/');
  if (rel === '404.html') return '/404';
  if (rel === 'index.html') return '/';
  return '/' + rel.replace(/index\.html$/, '');
};
const routes = new Set(htmlFiles.map(routeOf));
const get = (re, s) => { const m = s.match(re); return m ? m[1] : null; };
const placeholderRe = /Your answer goes here|\[Your |\[date\]|\[author|\[Placeholder/i;

const pages = [];
const titles = new Map();
const descs = new Map();

for (const file of htmlFiles) {
  const route = routeOf(file);
  const html = fs.readFileSync(file, 'utf8');
  const is404 = route === '/404';
  const robots = get(/<meta\s+name="robots"\s+content="([^"]*)"/i, html) || '';
  const noindex = /noindex/i.test(robots);
  pages.push({ route, noindex, html, is404 });

  const h1s = (html.match(/<h1[\s>]/gi) || []).length;
  if (h1s !== 1) fail('technical', `${route}: expected 1 <h1>, found ${h1s}`);

  const title = get(/<title>([^<]*)<\/title>/i, html);
  const desc = get(/<meta\s+name="description"\s+content="([^"]*)"/i, html);
  if (!title) fail('technical', `${route}: missing <title>`);
  else {
    if (title.length > 65) warn(`${route}: title is ${title.length} chars (aim <= 60)`);
    if (titles.has(title)) fail('technical', `${route}: duplicate title with ${titles.get(title)}`);
    titles.set(title, route);
  }
  if (!is404) {
    if (!desc) fail('technical', `${route}: missing meta description`);
    else {
      if (desc.length > 160) warn(`${route}: description is ${desc.length} chars (aim <= 155)`);
      if (descs.has(desc)) fail('technical', `${route}: duplicate description with ${descs.get(desc)}`);
      descs.set(desc, route);
    }
    const canon = get(/<link\s+rel="canonical"\s+href="([^"]*)"/i, html);
    const expected = ORIGIN + route;
    if (canon !== expected) fail('indexHygiene', `${route}: canonical "${canon}" should be "${expected}"`);
    for (const p of ['og:title', 'og:description', 'og:url', 'og:image', 'og:type']) {
      if (!new RegExp(`<meta\\s+property="${p}"`, 'i').test(html)) fail('technical', `${route}: missing ${p}`);
    }
    if (!/<meta\s+name="twitter:card"/i.test(html)) fail('technical', `${route}: missing twitter:card`);
  }
  if (is404 && !noindex) fail('indexHygiene', '/404 must be noindex');

  // JSON-LD
  const blocks = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  const types = [];
  for (const b of blocks) {
    try {
      const data = JSON.parse(b);
      const items = Array.isArray(data) ? data : data['@graph'] || [data];
      for (const it of items) {
        types.push(it['@type']);
        if (it.aggregateRating || it.review) fail('schema', `${route}: fabricated aggregateRating/review in JSON-LD`);
      }
    } catch { fail('schema', `${route}: invalid JSON-LD`); }
  }
  if (route === '/') {
    for (const t of ['Organization', 'WebSite', 'SoftwareApplication'])
      if (!types.includes(t)) fail('schema', `/: missing ${t} JSON-LD`);
  } else if (!is404) {
    const needsArticle = route.startsWith('/guides/');
    if (!types.includes('BreadcrumbList')) fail('schema', `${route}: missing BreadcrumbList`);
    if (needsArticle && !types.includes('Article')) fail('schema', `${route}: missing Article`);
  }

  // Leftovers & performance
  if (/(href|action)="APP_URL/.test(html)) fail('technical', `${route}: unreplaced APP_URL`);
  if (/fonts\.(googleapis|gstatic)\.com/.test(html)) fail('performance', `${route}: external Google Fonts (self-host Figtree)`);
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    if (!/\bwidth=/.test(m[0]) || !/\bheight=/.test(m[0])) fail('performance', `${route}: <img> without width/height`);
    if (!/\balt=/.test(m[0])) fail('technical', `${route}: <img> without alt`);
  }

  // Internal links
  for (const m of html.matchAll(/href="(\/[^"#?]*)[^"]*"/g)) {
    let target = m[1];
    if (/\.[a-z0-9]+$/i.test(target)) { if (!fs.existsSync(path.join(dist, target))) fail('links', `${route}: broken asset link ${target}`); continue; }
    if (!target.endsWith('/')) target += '/';
    if (!routes.has(target)) fail('links', `${route}: broken internal link ${m[1]}`);
  }

  if (!noindex && !is404 && placeholderRe.test(html)) warn(`${route}: INDEXABLE page contains placeholder text; fill it or set noindex`);
}

// robots.txt & sitemap
const robotsPath = path.join(dist, 'robots.txt');
if (!fs.existsSync(robotsPath)) fail('indexHygiene', 'robots.txt missing');
else if (!fs.readFileSync(robotsPath, 'utf8').includes(`Sitemap: ${ORIGIN}/sitemap.xml`)) fail('indexHygiene', 'robots.txt must reference sitemap.xml');

const smPath = path.join(dist, 'sitemap.xml');
let smUrls = [];
if (!fs.existsSync(smPath)) fail('indexHygiene', 'sitemap.xml missing');
else {
  smUrls = [...fs.readFileSync(smPath, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  for (const u of smUrls) {
    if (!u.startsWith(ORIGIN + '/') || !u.endsWith('/')) fail('indexHygiene', `sitemap URL malformed: ${u}`);
    const r = u.replace(ORIGIN, '');
    const page = pages.find((p) => p.route === r);
    if (!page) fail('indexHygiene', `sitemap URL has no built page: ${u}`);
    else if (page.noindex) fail('indexHygiene', `sitemap lists a noindex page: ${u}`);
  }
  for (const p of pages) {
    if (!p.noindex && !p.is404 && !smUrls.includes(ORIGIN + p.route)) fail('indexHygiene', `indexable page missing from sitemap: ${p.route}`);
  }
}

// Report
const pct = (n) => Math.max(0, 100 - n * 20);
console.log(`\nSEO audit: ${htmlFiles.length} pages in ${dist}`);
console.log(`Indexable: ${pages.filter((p) => !p.noindex && !p.is404).map((p) => p.route).join(', ') || '(none)'}`);
console.log(`Noindex:   ${pages.filter((p) => p.noindex).map((p) => p.route).join(', ') || '(none)'}\n`);
console.log('Ranking Ability Scorecard');
console.log(`  Technical SEO          ${pct(cats.technical)}/100`);
console.log(`  Crawl / Index hygiene  ${pct(cats.indexHygiene)}/100`);
console.log(`  Schema / AEO readiness ${pct(cats.schema)}/100`);
console.log(`  Internal link health   ${pct(cats.links)}/100`);
console.log(`  Performance hygiene    ${pct(cats.performance)}/100\n`);
if (warnings.length) { console.log('Warnings:'); warnings.forEach((w) => console.log('  - ' + w)); console.log(''); }
if (errors.length) { console.log('FAILURES:'); errors.forEach((e) => console.log('  x ' + e)); console.log(`\nSEO audit FAILED (${errors.length})`); process.exit(1); }
console.log('SEO audit PASSED');
