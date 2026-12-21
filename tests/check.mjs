import assert from 'node:assert/strict';
import {readFileSync,readdirSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {packedPath} from '../docs/src/assets.js';
import validator from 'gltf-validator';

const hash=body=>createHash('sha256').update(body).digest('hex');
const source=readFileSync('docs/data/models.json');
const rows=JSON.parse(source);
const sync=JSON.parse(readFileSync('sync.json'));
assert.equal(hash(source),sync.catalog);
assert.equal(rows.length,sync.species);
assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
const groups=new Set(['insect','arachnid','mollusc','reptile','amphibian','myriapod','crustacean']);
const inventory=new Map(), keys=new Set();
for(const row of rows) {
  assert(groups.has(row.kind),row.id);
  assert(row.name && row.scientific && row.variants.adult.key===row.id,row.id);
  for(const variant of Object.values(row.variants)) {
    assert.match(variant.key,/^[a-z0-9-]+$/);
    keys.add(variant.key);
    assert(variant.credit && variant.levels.length===3);
    for(const [i,m] of variant.levels.entries()) {
      assert.equal(m.level,i);
      assert([row.kind,'stage'].some(group=>m.path==='models/'+group+'/'+variant.key+'.lod'+i+'.glb'),m.path);
      if(inventory.has(m.path)) assert.deepEqual(inventory.get(m.path).asset,m);
      inventory.set(m.path,{asset:m,clips:variant.clips});
    }
  }
}
assert.equal(keys.size,sync.models);
assert.equal(inventory.size,sync.files);
function files(root) {
  return readdirSync(root,{withFileTypes:true}).flatMap(d=>{
    const path=root+'/'+d.name;
    assert(!d.isSymbolicLink(),path);
    return d.isDirectory()?files(path):[path];
  });
}
assert.deepEqual(files('models').sort(),[...inventory.keys()].sort());
if(!process.argv.includes('--models-only')) {
  const packed=[];
  for(const {asset} of inventory.values()) {
    const path=packedPath(asset);
    if(!path) continue;
    packed.push('docs/'+path);
    const body=readFileSync('docs/'+path);
    assert(body.length<asset.bytes,path);
    assert.equal(hash(gunzipSync(body)),asset.sha256,path);
  }
  assert.deepEqual(files('docs/packed').sort(),packed.sort());
  console.log('Verified gzip copies',packed.length);
  for(const folder of ['cards','views']){
    const expected=[...keys].map(id=>'docs/'+folder+'/'+id+'.webp');
    assert.deepEqual(files('docs/'+folder).sort(),expected.sort());
    for(const p of expected) assert(statSync(p).size>60,p);
  }
}
let total=0,validated=0,issues={},bad=0;
const all=process.argv.includes('--all');
for(const [path,{asset,clips}] of inventory) {
  const body=readFileSync(path);
  assert.equal(body.length,asset.bytes,path);
  assert.equal(hash(body),asset.sha256,path);
  const doc=JSON.parse(body.subarray(20,20+body.readUInt32LE(12)));
  assert.deepEqual((doc.animations||[]).map(c=>c.name),clips,path);
  assert(doc.nodes.every(n=>!['bird','mammal'].includes(n.extras?.kind)),path);
  total+=body.length;
  if(all || /\/(monarch|cross-orbweaver|garden-snail|corn-snake|egg-sac|pill-woodlouse|house-centipede)\./.test(path)) {
    const {issues:report}=await validator.validateBytes(body,{maxIssues:0});
    assert(!report.truncated,path);
    if(report.numErrors) {
      bad++;
      if(bad<=10) console.error(path,report.messages.find(i=>i.severity===0));
    }
    for(const code of new Set(report.messages.filter(x=>x.severity<2).map(x=>x.code))) {
      issues[code]=(issues[code]||0)+1;
    }
    if(++validated%500===0) console.log('Validated',validated);
  }
}
console.log({models:keys.size,files:inventory.size,total,validated,bad,filesByIssue:issues});
assert.equal(bad,0);
