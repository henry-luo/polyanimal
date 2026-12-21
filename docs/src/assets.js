export const featured=['monarch','garden-snail','japanese-jewel-beetle','corn-snake','cross-orbweaver',
  'chinese-mantis','indian-star-tortoise','honeybee','european-stag-beetle','japanese-carpenter-ant',
  'bark-scorpion','leopard-slug','house-centipede','pill-woodlouse','peacock','bumblebee'];

const root=new URL('../',import.meta.url);
const assets=root.hostname==='henry-luo.github.io'
  ? 'https://raw.githubusercontent.com/henry-luo/polyanimal/main/' : root;
// Keep the static site small. Cover the first library choices and the
// biggest transfers at any level without mirroring the entire 4 GB library.
export function packedPath(asset) {
  const name=asset.path.split('/').at(-1);
  if(asset.bytes>=4_000_000 || (asset.level===0 && featured.includes(name.split('.')[0]))) {
    return 'packed/'+name+'.gz';
  }
}

export function address(asset) {
  const url=new URL(asset.path,assets);
  // Keep browser caches separate when a model is republished under its stable ID.
  if(url.origin!==root.origin) url.searchParams.set('v',asset.sha256.slice(0,16));
  return url.href;
}

export async function catalog() {
  const response=await fetch(new URL('data/models.json',root));
  if(!response.ok) throw Error('Catalog unavailable');
  return response.json();
}

// Keep the shared asset and its species-specific scale separate.
export function specimen(row,variant='adult') {
  if(!Object.hasOwn(row.variants,variant)) variant='adult';
  return {...row,...row.variants[variant],variant};
}

async function readFile(asset,url,signal,packed=false) {
  const response=await fetch(url,{signal,priority:'high'});
  if(!response.ok) throw Error('Model returned HTTP '+response.status);
  // Some hosts already decode .gz files with Content-Encoding: gzip.
  const file=packed && response.headers.get('Content-Encoding')!=='gzip'
    ? await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
    : await response.arrayBuffer();
  if(file.byteLength!==asset.bytes) throw Error('Incomplete model');
  if(globalThis.crypto?.subtle) {
    const hash=await crypto.subtle.digest('SHA-256',file);
    const hex=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
    if(hex!==asset.sha256) throw Error('Model version mismatch');
  }
  return file;
}

export async function modelFile(info,level,signal) {
  const asset=info.levels[level];
  const path=packedPath(asset);
  if(path && typeof DecompressionStream==='function') {
    const url=new URL(path,root);
    url.searchParams.set('v',asset.sha256.slice(0,16));
    try {
      return await readFile(asset,url,signal,true);
    } catch {
      // A missing or stale packed file must not prevent viewing the original.
      signal?.throwIfAborted();
    }
  }
  return readFile(asset,address(asset),signal);
}
