// GitHub Pages serves these lossless copies alongside the viewer. The original
// GLBs remain the source of truth for both rendering and downloads.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {packedPath} from '../docs/src/assets.js';

const rows=JSON.parse(readFileSync('docs/data/models.json'));
mkdirSync('docs/packed',{recursive:true});
const files=new Set();
let original=0,compressed=0;
for(const row of rows) for(const variant of Object.values(row.variants)) {
  for(const asset of variant.levels) {
    const path=packedPath(asset);
    if(!path || files.has(path)) continue;
    const data=readFileSync(asset.path);
    const packed=gzipSync(data,{level:9});
    writeFileSync('docs/'+path,packed);
    files.add(path);
    original+=data.length;
    compressed+=packed.length;
  }
}
console.log({files:files.size,original,compressed});
