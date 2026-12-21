// Builds the PolyAnimal wiki in docs/wiki: one page per entry and an index.
//
//   node tools/wiki.mjs           write docs/wiki/index.html and <id>.html
//   node tools/wiki.mjs --check   report entries without a text or photo
//
// Each page joins three sources:
// - the model catalog, docs/data/models.json (names, stages, levels, credits);
// - docs/wiki/text/<id>.md (see tools/wiki-text.mjs). The article is light
//   Markdown: a lead paragraph, "## " headings, *italic*, **bold**,
//   [text](url), and [[id]] or [[id|words]] for a link to another page;
// - docs/wiki/photos.json: a photo on Wikimedia Commons and its credit,
//   found by tools/wiki-photos.mjs.
// The page ends with the live viewer in a frame (../?embed#id). Its hash,
// #stage=larva&lod=1, picks the stage and level for the frame and links.
import {writeFileSync, readFileSync, existsSync, readdirSync, unlinkSync} from 'node:fs';
import {join} from 'node:path';
import {WIKI, catalog, texts, pageKey} from './wiki-text.mjs';
import {categories, keywords, title, svg, number, bytes} from '../docs/src/ui.js';

const check = process.argv.includes('--check');
const rows = catalog();
const byId = new Map(rows.map(r => [r.id, r]));
const byModel = texts(rows);
const photos = existsSync(join(WIKI, 'photos.json')) ? JSON.parse(readFileSync(join(WIKI, 'photos.json'), 'utf8')) : {};
const photoOf = row => photos[pageKey(row, byModel)];

// Facts shown in the infobox, in order, with their labels. Phylum and class
// follow from the catalog's kind unless the text names them.
const TAXA = [['kingdom', 'Kingdom'], ['phylum', 'Phylum'], ['class', 'Class'], ['order', 'Order'], ['family', 'Family']];
const FACTS = [['native', 'Native range'], ['habitat', 'Habitat'], ['size', 'Size'], ['diet', 'Diet'],
  ['season', 'Adults seen'], ['status', 'Conservation'], ['also', 'Also called']];
const PHYLUM = {insect: 'Arthropoda', arachnid: 'Arthropoda', myriapod: 'Arthropoda', crustacean: 'Arthropoda', mollusc: 'Mollusca', reptile: 'Chordata', amphibian: 'Chordata'};
const CLASS = {insect: 'Insecta (insects)', arachnid: 'Arachnida (arachnids)', crustacean: 'Malacostraca',
  mollusc: 'Gastropoda (snails and slugs)', reptile: 'Reptilia (reptiles)', amphibian: 'Amphibia (amphibians)'};

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const href = id => `${id}.html`;
const lower = s => s[0].toLowerCase() + s.slice(1);
const article = name => /^[aeiou]/i.test(name) ? 'an' : 'a';

// Inline Markdown on escaped text.
function inline(s) {
  return esc(s)
    .replace(/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g, (all, id, words) => {
      const r = byId.get(id);
      if (!r) throw Error(`link to unknown entry ${id}`);
      return `<a href="${href(id)}">${words ?? esc(r.name)}</a>`;
    })
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/\*([^*]+)\*/g, '<i>$1</i>');
}
function markdown(body) {
  const out = [];
  for (const block of body.split(/\n\s*\n/)) {
    let rest = block.trim();
    if (rest.startsWith('## ')) {
      const nl = rest.indexOf('\n');
      out.push(`<h2>${inline(nl < 0 ? rest.slice(3) : rest.slice(3, nl))}</h2>`);
      rest = nl < 0 ? '' : rest.slice(nl + 1).trim();
    }
    if (rest) out.push(`<p>${inline(rest.replace(/\s*\n\s*/g, ' '))}</p>`);
  }
  return out.join('\n');
}
const plain = s => s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (a, id, words) => words ?? byId.get(id)?.name ?? id)
  .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*+/g, '');

// Genus and species in italics; "sp." and ranks above genus upright.
function latin(name) {
  return esc(name).split(' ').map(w => /^(spp?\.|var\.|ssp\.|subsp\.|×)$/.test(w) || /(idae|inae|ini)$/.test(w) ? w : `<i>${w}</i>`)
    .join(' ').replace(/<\/i> <i>/g, ' ');
}
const binomial = s => /^([A-Z][a-z]+) (?:[a-z-]+|spp?\.)(?: [a-z-]+)?$/.exec(s ?? '');

const header = editor => `<header>
  <a class="brand" href="./"><img src="../mark.svg" width="38" height="38" alt=""><span>Poly<span class="animal">Animal</span></span> <small>Wiki</small></a>
  <div class="grow"></div>
  <a class="editor-link" href="${editor}" data-href="${editor}">${svg('cube')}<span>3D viewer</span></a>
  <a href="https://github.com/henry-luo/polyanimal" target="_blank" rel="noopener" aria-label="GitHub repository">${svg('github')}<span>GitHub</span></a>
</header>`;
const head = (pageTitle, description) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#12191b">
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="icon" href="../mark.svg">
<link rel="stylesheet" href="../style.css">
<link rel="stylesheet" href="wiki.css">
</head>`;

function photoFigure(row, photo) {
  if (!photo) return '';
  const license = photo.license && (photo.licenseUrl ? `<a href="${esc(photo.licenseUrl)}">${esc(photo.license)}</a>` : esc(photo.license));
  const commons = `<a href="${esc(photo.page)}">Wikimedia Commons</a>`;
  const credit = photo.artist ? `Photo: ${esc(photo.artist)}${license ? `, ${license}` : ''}, via ${commons}.`
    : `Photo from ${commons}${license ? ` (${license})` : ''}; the author is named on its file page.`;
  const subject = esc(photo.caption ?? row.name);
  return `<figure class="photo">
<a href="${esc(photo.page)}"><img src="${esc(photo.thumb)}" width="${photo.width}" height="${photo.height}" alt="${subject}"></a>
<figcaption>${subject}. ${credit}</figcaption>
</figure>`;
}

const mm = m => (m * 1000).toLocaleString('en-US', {maximumSignificantDigits: 3}) + ' mm';
function infobox(row, facts, scientific) {
  const tr = (label, value) => `<tr><th>${label}</th><td>${value}</td></tr>`;
  const section = name => `<tr><th colspan="2" class="section">${name}</th></tr>`;
  const known = {kingdom: 'Animalia', phylum: PHYLUM[row.kind], class: CLASS[row.kind], order: row.order, family: row.family};
  const taxa = TAXA.map(([k, label]) => [label, facts[k] ?? known[k]]).filter(([, v]) => v && v !== 'none').map(([label, v]) => tr(label, esc(v)));
  const b = binomial(scientific);
  const genus = facts.genus ?? b?.[1];
  if (genus && genus !== 'none') taxa.push(tr('Genus', `<i>${esc(genus)}</i>`));
  if (scientific) taxa.push(tr(b && !/spp?\.$/.test(scientific) ? 'Species' : 'Scientific name', latin(scientific)));
  const natural = FACTS.filter(([k]) => facts[k]).map(([k, label]) => tr(label, inline(facts[k])));
  const adult = row.variants.adult;
  const stages = Object.keys(row.variants);
  const levels = adult.levels.map((m, i) => tr(`L${i} · ${['full', 'game', 'mobile'][i]}`, `${number(m.triangles)} triangles · ${bytes(m.bytes)}`));
  return `<table class="infobox">
<tr><th colspan="2" class="title">${esc(row.name)}</th></tr>
${[section('Scientific classification'), ...taxa,
    ...(natural.length ? [section('Natural history'), ...natural] : []),
    section('PolyAnimal model'), tr('Entry ID', `<code>${esc(row.id)}</code>`), tr('Category', esc(categories(row).join(', '))),
    ...(stages.length > 1 ? [tr(stages.length > 2 ? 'Stages' : 'Forms', esc(stages.map(title).join(' · ')))] : []),
    tr('Motion', esc(adult.clips.map(title).join(' · ') || 'Static')),
    ...(adult.length ? [tr('Length', mm(adult.length))] : []),
    ...levels, tr('Texture memory', adult.levels.map((m, i) => `L${i} ${bytes(m.textureBytes)}`).join(' · '))].join('\n')}
</table>`;
}

// One credit line, naming the stages when they differ.
function credits(row) {
  const by = new Map();
  for (const [stage, v] of Object.entries(row.variants)) by.set(v.credit, [...(by.get(v.credit) ?? []), title(stage)]);
  if (by.size === 1) return `Model credit: ${esc([...by.keys()][0])}`;
  return 'Model credits: ' + [...by].map(([credit, stages]) => `${esc(stages.join(', '))}: ${esc(credit)}`).join(' ');
}

function page(row, i) {
  const text = byModel.get(row.id);
  const facts = text?.facts ?? {};
  const scientific = facts.scientific ?? row.scientific ?? '';
  const family = facts.family ?? row.family;
  const prev = rows[(i + rows.length - 1) % rows.length], next = rows[(i + 1) % rows.length];
  const lead = text ? plain(text.body.split(/\n\s*\n/)[0]) : `${row.name}${scientific ? ` (${scientific})` : ''}, a PolyAnimal model.`;
  const sentence = lead.match(/^.*?[.!?](\s|$)/)?.[0].trim() ?? lead;
  const stages = Object.entries(row.variants);
  const tabs = stages.map(([stage, v]) => `<a href="#${stage === 'adult' ? '' : esc(new URLSearchParams({stage}).toString())}" data-stage="${esc(stage)}" data-views="../views/${esc(v.key)}.webp"${v.detail ? ` title="${esc(v.detail)}"` : ''} aria-current="${stage === 'adult'}">${esc(title(stage))}</a>`);
  const refs = [...new Set([...stages.flatMap(([, v]) => v.references ?? []), ...(row.photos ?? [])])]
    .map((url, n) => `<a href="${esc(url)}" rel="noreferrer">photo ${n + 1} ↗</a>`);
  const shared = text && text.models.length > 1 ? text.models.filter(id => id !== row.id).map(id => `<a href="${href(id)}">${esc(byId.get(id).name)}</a>`) : [];
  const editor = `../#${esc(row.id)}`;
  return `${head(`${row.name}${scientific ? ` (${scientific})` : ''} · PolyAnimal Wiki`, sentence)}
<body class="wiki">
${header(editor)}
<main>
<article class="species">
<a class="back" href="./">← All animals</a>
<div class="eyebrow">${esc(categories(row).join(' / '))}</div>
<h1>${esc(row.name)}</h1>
${scientific ? `<p class="latin">${latin(scientific)}${family ? ` · ${esc(family.split(' (')[0])}` : ''}</p>` : ''}
${infobox(row, facts, scientific)}
${photoFigure(row, photoOf(row))}
<div class="text">
${text ? markdown(text.body) : '<p class="missing">No description yet.</p>'}
${shared.length ? `<p class="shared">The same notes describe ${shared.join(', ')}.</p>` : ''}
</div>
<section class="views">
<h2>Front, side and three-quarter views</h2>
${stages.length > 1 ? `<nav class="stages" aria-label="Life stages and forms">${tabs.join('')}</nav>` : ''}
<img id="views" src="../views/${esc(row.variants.adult.key)}.webp" width="960" height="200" alt="Front, side and three-quarter views of the ${esc(lower(row.name))} model" loading="lazy">
</section>
<section class="model">
<h2>3D model</h2>
<iframe data-src="../?embed#${esc(row.id)}" title="PolyAnimal 3D model of ${article(row.name)} ${esc(lower(row.name))}" loading="lazy" allow="fullscreen"></iframe>
<p class="hint">Drag to orbit and scroll to zoom. Switch between L0, L1 and L2, ${stages.length > 1 ? 'choose a stage, ' : ''}or play the motion with the controls. <a class="editor-link" href="${editor}" data-href="${editor}">Open the model in the 3D viewer</a> to download a GLB.</p>
<p class="hint">${credits(row)}.${refs.length ? ` Reference photos: ${refs.join(', ')}.` : ''} <a href="https://github.com/henry-luo/polyanimal/blob/main/NOTICE.md">Sources and licenses ↗</a></p>
</section>
</article>
</main>
<footer class="pager">
<a href="${href(prev.id)}">← ${esc(prev.name)}</a>
<a href="./">All ${number(rows.length)} animals</a>
<a href="${href(next.id)}">${esc(next.name)} →</a>
<p>Text written for PolyAnimal (MIT license). Photo credits are given under each photo.</p>
</footer>
<script>
// #stage=larva and #lod=1 or #lod=2 carry the viewer's stage and level into
// the views, the frame and the viewer links.
const frame=document.querySelector('iframe'), views=document.getElementById('views');
const tabs=[...document.querySelectorAll('.stages a')], links=[...document.querySelectorAll('a.editor-link')];
// Once the frame has loaded, replace its address so stage changes add no history entries.
let loaded=false;
frame.addEventListener('load',()=>{loaded=true;},{once:true});
function show() {
  const params=new URLSearchParams(location.hash.slice(1)), options=new URLSearchParams();
  const tab=tabs.find(a=>a.dataset.stage===params.get('stage'));
  if(tab && tab.dataset.stage!=='adult') options.set('stage',tab.dataset.stage);
  if(/^[12]$/.test(params.get('lod')||'')) options.set('lod',params.get('lod'));
  const extra=options.size?'&'+options:'';
  for(const a of tabs) a.setAttribute('aria-current',a===(tab||tabs[0]));
  if(tabs.length) views.src=(tab||tabs[0]).dataset.views;
  if(loaded) frame.contentWindow.location.replace(new URL(frame.dataset.src+extra,location.href));
  else frame.src=frame.dataset.src+extra;
  for(const a of links) a.href=a.dataset.href+extra;
  return options;
}
let options=show();
addEventListener('hashchange',()=>{options=show();});
for(const tab of tabs) tab.onclick=event=>{
  event.preventDefault();
  const next=new URLSearchParams(options);
  if(tab.dataset.stage==='adult') next.delete('stage'); else next.set('stage',tab.dataset.stage);
  history.replaceState(null,'',next.size?'#'+next:location.pathname);
  options=show();
};
</script>
</body>
</html>
`;
}

function index() {
  const cards = rows.map(r => {
    const facts = byModel.get(r.id)?.facts ?? {};
    const scientific = facts.scientific ?? r.scientific;
    const keys = [keywords(r), scientific, facts.family, facts.order, facts.also].filter(Boolean).join(' ').toLowerCase();
    const groups = '|' + categories(r).join('|').toLowerCase() + '|';
    return `<a class="item" href="${href(r.id)}" data-k="${esc(keys)}" data-c="${esc(groups)}"><img src="../cards/${esc(r.id)}.webp" alt="" loading="lazy" width="74" height="54"><span><strong>${esc(r.name)}</strong><i>${esc(scientific || categories(r).join(' / '))}</i></span></a>`;
  });
  const families = [...new Set(rows.flatMap(categories))].sort()
    .map(f => `<option value="${esc(f.toLowerCase())}">${esc(f)} (${rows.filter(r => categories(r).includes(f)).length})</option>`);
  const written = rows.filter(r => byModel.has(r.id)).length, pictured = rows.filter(photoOf).length;
  return `${head(`PolyAnimal Wiki · ${rows.length} animals`, 'Notes, reference photos, life stages and live 3D models for every insect, spider, snail, slug, reptile, frog and other animal in PolyAnimal.')}
<body class="wiki">
${header('../')}
<main class="index">
<div class="row"><h1>Animals</h1><span id="total">${number(rows.length)}</span></div>
<p class="intro">One page for each animal in <a href="../">PolyAnimal</a>: notes on the species and its life cycle, ${pictured === rows.length ? 'a reference photo' : `a reference photo on ${number(pictured)} pages`}, the model’s facts and stages, and the live 3D model.${written < rows.length ? ` ${number(written)} pages have notes so far.` : ''}</p>
<div class="filters">
<label class="search">${svg('search')}<input id="filter" type="search" placeholder="Search names, families or stages" aria-label="Search animals"></label>
<label class="select"><select id="family" aria-label="Category"><option value="">All categories</option>${families.join('')}</select></label>
</div>
<div id="cards">
${cards.join('\n')}
</div>
<p id="empty" hidden>No matching animals.</p>
</main>
<script>
// Older links named the entry in the hash: wiki/#monarch&stage=larva&lod=2.
function redirect() {
  const [id,...rest]=location.hash.slice(1).split('&');
  if(id && document.querySelector('#cards a[href="'+CSS.escape(id)+'.html"]'))
    location.replace(id+'.html'+(rest.length?'#'+rest.join('&'):''));
}
redirect();
addEventListener('hashchange',redirect);
const filter=document.getElementById('filter'), family=document.getElementById('family');
const cards=[...document.querySelectorAll('#cards .item')];
function update() {
  const query=filter.value.trim().toLowerCase(), group=family.value;
  let count=0;
  for(const card of cards) {
    card.hidden=!card.dataset.k.includes(query) || (group && !card.dataset.c.includes('|'+group+'|'));
    if(!card.hidden) count++;
  }
  document.getElementById('total').textContent=count.toLocaleString('en-US');
  document.getElementById('empty').hidden=count!==0;
}
filter.oninput=family.onchange=update;
update();
</script>
</body>
</html>
`;
}

const missing = [];
rows.forEach((row, i) => {
  if (!byModel.has(row.id)) missing.push(`${row.id}: no text`);
  if (!photoOf(row) && byModel.get(row.id)?.facts.photo !== 'none') missing.push(`${row.id}: no photo`);
  if (!check) writeFileSync(join(WIKI, row.id + '.html'), page(row, i));
});
if (!check) {
  // Pages of entries no longer in the catalog go.
  for (const f of readdirSync(WIKI)) if (f.endsWith('.html') && f !== 'index.html' && !byId.has(f.slice(0, -5))) unlinkSync(join(WIKI, f));
  writeFileSync(join(WIKI, 'index.html'), index());
}
if (check && missing.length) console.log(missing.join('\n'));
const written = rows.filter(r => byModel.has(r.id)).length;
console.log(`${rows.length} animals: ${written} with text, ${rows.filter(photoOf).length} with a photo${check ? '' : '; pages written to docs/wiki'}.`);
