import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {chrome} from '../tools/chrome.mjs';

const rows=JSON.parse(readFileSync('docs/data/models.json'));
const asset=id=>rows.find(r=>r.id===id).variants.adult.levels[0];
await chrome(async (page,url)=>{
  const requests=[],sheets=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.setViewport({width:1440,height:900});
  await page.setRequestInterception(true);
  let renderer,monarch;
  function intercept(req) {
    const {pathname,search}=new URL(req.url());
    if(pathname.startsWith('/views/')) sheets.push(pathname);
    if(pathname.endsWith('/three.core.js')) {renderer=req;return;}
    if(pathname.endsWith('.glb')||pathname.endsWith('.gz')) requests.push(pathname+search);
    if(pathname.endsWith('/monarch.lod0.glb.gz')) {monarch=req;return;}
    if(pathname.endsWith('/garden-snail.lod0.glb.gz')) {
      // Valid gzip, correct length, wrong content. Only the digest distinguishes it.
      const bad=readFileSync(asset('garden-snail').path);
      bad[bad.length-1]^=1;
      return req.respond({status:200,body:gzipSync(bad)});
    }
    return req.continue();
  }
  page.on('request',intercept);
  async function ready(id) {
    const model=asset(id);
    await page.waitForFunction(name=>{
      const link=document.querySelector('#download');
      return link?.download===name && link.href.startsWith('blob:') &&
        document.querySelector('#loading').hidden && document.querySelector('#fallback').hidden;
    },{timeout:10000},model.path.split('/').at(-1));
    const data=await page.evaluate(async()=>{
      const bytes=await (await fetch(document.querySelector('#download').href)).arrayBuffer();
      return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)));
    });
    assert.equal(Buffer.from(data).toString('hex'),model.sha256);
  }

  // Hold the renderer and the first GLB. Even a slow load should go straight to 3D.
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelector('#loading')?.textContent==='Loading model…',{timeout:5000});
  // Stay blocked beyond the former 250 ms delay, including on a cold cache.
  await new Promise(resolve=>setTimeout(resolve,500));
  assert.equal(await page.$eval('#loading',el=>!el.hidden && !el.querySelector('img')),true);
  assert.equal(await page.$eval('#fallback',el=>el.hidden),true);
  assert.deepEqual(sheets,[]);
  assert(renderer && monarch);
  assert.equal(requests.length,1);
  assert.equal(requests[0],'/packed/monarch.lod0.glb.gz?v='+asset('monarch').sha256.slice(0,16));
  await page.click('[data-id="monarch"]');
  await page.click('[data-id="garden-snail"]');
  await renderer.continue();
  await monarch.continue();
  await ready('garden-snail');
  assert.deepEqual(requests.map(path=>path.split('?')[0]),[
    '/packed/monarch.lod0.glb.gz','/packed/garden-snail.lod0.glb.gz','/'+asset('garden-snail').path
  ]);
  await page.click('[data-id="corn-snake"]');
  await ready('corn-snake');
  assert.equal(requests.length,4);
  assert.match(requests.at(-1),/^\/packed\/corn-snake\.lod0\.glb\.gz\?v=/);
  assert.deepEqual(sheets,[]);
  // The still-view fallback must not start an unusable GLB transfer.
  page.off('request',intercept);
  await page.setRequestInterception(false);
  await page.evaluateOnNewDocument(()=>{
    const getContext=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return type==='webgl2'?null:getContext.call(this,type,...args);
    };
  });
  const transfers=[];
  page.on('request',req=>{if(req.url().includes('.glb')) transfers.push(req.url());});
  await page.goto(url+'?embed#cross-orbweaver');
  await page.waitForSelector('#fallback',{visible:true,timeout:5000});
  assert.deepEqual(transfers,[]);
  assert.deepEqual(errors,[]);
  console.log('Loading checks passed');
});
