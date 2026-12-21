"""Export a checked snapshot from Animal. Never walk source directories for assets."""
import hashlib
import json
from pathlib import Path
import re
import struct
import sys

ROOT = Path(__file__).resolve().parents[1]
GROUPS = {'insect', 'arachnid', 'myriapod', 'mollusc', 'reptile', 'amphibian', 'crustacean'}
OMIT = {'bird', 'mammal'}
ORIGINAL = 'Henry Luo · MIT for original work.'
COPY = ('length', 'form', 'detail', 'scale', 'dimensionsMM', 'basis', 'clips', 'web')
PUBLIC = 'PolyWorld'

def check(test, message):
    if not test:
        raise ValueError(message)

def sha(data):
    return hashlib.sha256(data).hexdigest()

def save(name, value):
    where = ROOT / name
    where.parent.mkdir(parents=True, exist_ok=True)
    where.write_text(json.dumps(value, ensure_ascii=False, indent=1) + '\n')

def header(data):
    magic, version, size, count, kind = struct.unpack_from('<4sIII4s', data)
    check((magic, version, size, kind) == (b'glTF', 2, len(data), b'JSON'), 'Invalid GLB')
    raw = data[20:20+count]
    check(not re.search(rb'(/Users/|/private/|/tmp/|file://|localhost:)', raw), 'Local path')
    gltf = json.loads(raw)
    check(not any('uri' in obj for key in ('images','buffers') for obj in gltf.get(key, [])), 'External URI')
    return gltf

def publish(data, upstream):
    """Credit PolyWorld in place of the authoring checkout's own name.

    Only the GLB's JSON chunk can change; the binary chunk is copied as is.
    """
    count = struct.unpack_from('<I', data, 12)[0]
    text = data[20:20+count].decode('utf-8').rstrip(' ')
    if upstream not in text:
        check(not re.search(re.escape(upstream), text, re.I), f'Unexpected spelling of {upstream}')
        return data
    text = text.replace(upstream, PUBLIC)
    check(not re.search(re.escape(upstream), text, re.I), f'Unexpected spelling of {upstream}')
    raw = text.encode('utf-8')
    raw += b' ' * (-len(raw) % 4)
    rest = data[20+count:]
    return struct.pack('<4sII', b'glTF', 2, 20 + len(raw) + len(rest)) + struct.pack('<I4s', len(raw), b'JSON') + raw + rest

def attribution(gltf):
    result = [ORIGINAL]
    links = []
    for node in gltf['nodes']:
        extra = node.get('extras', {})
        credit = extra.get('wingCredit')
        if credit:
            result.extend(credit if isinstance(credit, list) else [credit])
        if ant := extra.get('antscan'):
            result.append('Antscan · Katzke et al. (2025) · ' + ant['license'] + ' ' + ant['changes'])
            result.extend('https://doi.org/' + doi for doi in ant['specimens'].values())
        for plate in extra.get('plates', []):
            result.append(plate['attribution'])
            links.append('https://www.inaturalist.org/photos/' + str(plate['photo']))
    return ' '.join(result), links

def wing_credits(rows):
    lines = ['# Natural History Museum wing specimens', '',
             '© The Trustees of the Natural History Museum, London · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [changes and attribution](../NOTICE.md#wing-photographs).',
             '', '| Model | Specimen via GBIF |', '|---|---|']
    for row in sorted(rows, key=lambda row:row['name']):
        credit = row['variants']['adult']['credit']
        if 'www.gbif.org' in credit:
            _, _, name, url, *_ = credit.split(' · ')
            check(url.startswith('https://www.gbif.org/occurrence/'), url)
            lines.append(f"| [{row['name']}](https://henry-luo.github.io/polyanimal/wiki/#{row['id']}) | [{name}]({url}) |")
    (ROOT/'licenses/wings.md').write_text('\n'.join(lines) + '\n')

def main(source, upstream):
    animal = source / 'animal'
    def read(path):
        return json.loads(path.read_bytes())
    inputs = {p:sha((source/p).read_bytes()) for p in ['animal/catalog.json','animal/life.json']}
    catalog = read(animal/'catalog.json')
    life = read(animal/'life.json')
    registry = {key.removeprefix('animal:'): entry['kind']
                for key, entry in read(source/'world/catalog/models.json')['models'].items()
                if key.startswith('animal:') and entry['kind'] not in OMIT}
    snail = read(animal/'tools/mollusca/sources.json')
    reptile = read(animal/'tools/reptiles/sources.json')
    herps = read(animal/'tools/herps/sources.json')
    development = read(animal/'tools/herps/development.json')
    excluded = {m['sha256'] for row in catalog if row['kind'] in OMIT for m in row['levels']}
    assets, inventory, rows = {}, {}, []
    def export(item, key, kind):
        check(re.fullmatch('[a-z0-9-]+', key) and registry.get(key) == kind, key)
        check([m['level'] for m in item['levels']] == [0, 1, 2], key)
        if key in assets:
            old = assets[key]
            check(old['source'] == item['levels'] and old['clips'] == item['clips'], key)
            return old['model']
        model = dict(key=key, levels=[])
        assets[key] = dict(model=model, source=item['levels'], clips=item['clips'])
        for m in item['levels']:
            level = m['level']
            path = (source / m['path']).resolve()
            check(any(path.is_relative_to(source / base) for base in
                      ('animal/assets', f'asset/models/{upstream.lower()}-animal')), path)
            check(path.stem.split('.')[0] == key and path.suffix == '.glb', path)
            data = path.read_bytes()
            check(len(data) == m['bytes'] and sha(data) == m['sha256'] and m['sha256'] not in excluded, path)
            data = publish(data, upstream)
            gltf = header(data)
            check([clip['name'] for clip in gltf.get('animations', [])] == item['clips'], path)
            check(all(node.get('extras', {}).get('kind') not in OMIT for node in gltf['nodes']), path)
            credit, links = attribution(gltf)
            if not level:
                model.update(credit=credit, references=links)
            check(credit == model['credit'], f'Inconsistent credits for {path}')
            name = f'models/{kind}/{key}.lod{level}.glb'
            dest = ROOT / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            published = {**m, 'path':name, 'bytes':len(data), 'sha256':sha(data)}
            if not dest.exists() or sha(dest.read_bytes()) != published['sha256']:
                dest.write_bytes(data)
            model['levels'].append(published)
            inventory[name] = published['sha256']
        return model

    for entry in catalog:
        kind, ident = entry['kind'], entry['id']
        if kind in OMIT:
            continue
        check(kind in GROUPS, kind)
        row = dict(id=ident, kind=kind, name=entry['label'], scientific=entry['scientific'],
                   family=entry.get('family'), order=entry.get('orderName'), variants={})
        def add(label, item, stage=False):
            key = item['asset'].removeprefix('stages/') if stage else item['id']
            if not stage:
                check(item['kind'] == kind, key)
            model = export(item, key, 'stage' if stage else kind)
            check(label not in row['variants'], label)
            if stage and ident in herps:
                model['references'] = [p['page'] for p in development[ident].get(label, [])]
            row['variants'][label] = {**model, **{k:item[k] for k in COPY if k in item}}
        add('adult', entry)
        for worker in entry.get('workers', []):
            add(worker['id'].removeprefix(ident+'-')+' worker', worker)
        phases = life.get(ident, {})
        for stage in phases.get('order', []):
            if stage == 'adult':
                continue
            item = phases[stage]
            add(stage, item, True)
            if 'clutch' in item:
                add('clutch', item['clutch'], True)
        refs = animal / 'previews/review/species' / ident / 'references.json'
        links = [photo['page'] for photo in (snail.get(entry['scientific']) or reptile.get(ident) or herps.get(ident, {})).get('photos', [])]
        if refs.is_file():
            links.extend(ref.get('src','') for ref in read(refs) if ref.get('stage') == 'adult')
        photos = list(dict.fromkeys(url for url in links if url.startswith('https://')))
        row['photos'] = photos if ident in herps else photos[:5]
        rows.append(row)
    check(registry.keys() == assets.keys(), registry.keys() ^ assets.keys())
    check({str(p.relative_to(ROOT)) for p in (ROOT/'models').rglob('*.glb')} == inventory.keys(),
          'Unlisted GLBs in release tree. Review stale files or use a clean export directory.')
    check(all(sha((source/p).read_bytes()) == digest for p, digest in inputs.items()), 'Catalog changed during sync')
    wing_credits(rows)
    save('docs/data/models.json', rows)
    save('sync.json', dict(species=len(rows), models=len(assets), files=len(inventory),
         inputs=inputs,
         catalog=sha((ROOT/'docs/data/models.json').read_bytes())))
    print(len(rows), 'entries,', len(assets), 'unique models,', len(inventory), 'checked files')

if __name__ == '__main__':
    # The checkout's folder name is the name its exports credit, unless given.
    checkout = Path(sys.argv[1]).resolve()
    main(checkout, sys.argv[2] if len(sys.argv) > 2 else checkout.name)
