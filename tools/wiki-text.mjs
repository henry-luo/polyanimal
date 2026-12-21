// Reads the wiki sources shared by tools/wiki.mjs and tools/wiki-photos.mjs.
//
// docs/wiki/text/<id>.md is named after the entry it describes, for example
// text/monarch.md. It holds the facts as "key: value" lines, a line "---",
// then the article in light Markdown. "models: id, id" lists further entries
// that share the article.
import {readFileSync, existsSync, readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const SITE = join(ROOT, 'docs');
export const WIKI = join(SITE, 'wiki');
const TEXT = join(WIKI, 'text');

export const catalog = () => JSON.parse(readFileSync(join(SITE, 'data/models.json'), 'utf8'))
  .sort((a, b) => a.name.localeCompare(b.name, 'en') || a.id.localeCompare(b.id));

function parse(id, raw) {
  const cut = raw.indexOf('\n---\n');
  if (cut < 0) throw Error(`${id}.md: no "---" line after the facts`);
  const facts = {};
  for (const line of raw.slice(0, cut).split('\n')) {
    const m = /^([a-z]+):\s*(.*)$/.exec(line.trim());
    if (m) facts[m[1]] = m[2].trim();
    else if (line.trim()) throw Error(`${id}.md: bad fact line "${line}"`);
  }
  const models = [id, ...(facts.models ? facts.models.split(',').map(s => s.trim()).filter(Boolean) : [])];
  delete facts.models;
  return {id, facts, body: raw.slice(cut + 5).trim(), models};
}

// Each entry's text, if it has one: its own file or another file's models list.
export function texts(rows) {
  const ids = new Set(rows.map(r => r.id));
  const byModel = new Map();
  if (!existsSync(TEXT)) return byModel;
  for (const file of readdirSync(TEXT).filter(f => f.endsWith('.md')).sort()) {
    const id = file.slice(0, -3);
    const text = parse(id, readFileSync(join(TEXT, file), 'utf8'));
    for (const model of text.models) {
      if (!ids.has(model)) throw Error(`${id}.md: unknown entry ${model}`);
      if (byModel.has(model)) throw Error(`${model} has two texts: ${byModel.get(model).id} and ${id}`);
      byModel.set(model, text);
    }
  }
  return byModel;
}

// The page key for photos: the text's file, or the entry ID without a text.
export const pageKey = (row, byModel) => byModel.get(row.id)?.id ?? row.id;
