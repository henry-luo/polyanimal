import {chrome} from '../tools/chrome.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,mkdirSync} from 'node:fs';
mkdirSync('tmp',{recursive:true});
const rows=JSON.parse(readFileSync('docs/data/models.json'));

await chrome(async (page,local)=>{
  const url=process.env.SITE||local;
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400) errors.push(r.status()+' '+r.url());});
  await page.setViewport({width:1440,height:900,deviceScaleFactor:1});
  async function check(key,lod=0,frame=page) {
    const model=rows.flatMap(r=>Object.values(r.variants)).find(v=>v.key===key);
    const asset=model.levels[lod];
    await frame.waitForFunction(name=>{
      const link=document.querySelector('#download');
      return link?.download===name && link.href.startsWith('blob:') &&
        document.querySelector('#loading').hidden && document.querySelector('#fallback').hidden;
    },{timeout:30000},asset.path.split('/').at(-1));
    const digest=await frame.evaluate(async()=>{
      const file=await (await fetch(document.querySelector('#download').href)).arrayBuffer();
      const hash=await crypto.subtle.digest('SHA-256',file);
      return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
    });
    assert.equal(digest,asset.sha256);
    console.log('GLB verified',key,lod);
  }
  const visible=async s=>page.waitForSelector(s,{visible:true});
  const text=s=>page.$eval(s,el=>el.textContent);
  await page.goto(url);
  await check('monarch');
  assert.equal(await text('#total'),String(rows.length));
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:'tmp/viewer.png'});
  await page.click('#more');
  await visible('#sheet');
  assert.equal(await page.$eval('#sheet',el=>el.href),url+'views/monarch.webp');
  await page.click('#more');
  await page.click('#play');
  await page.click('#clips button:nth-child(2)');
  await page.click('[data-level="1"]');
  await check('monarch',1);
  assert.equal(await text('#clips [aria-pressed=true]'),'Walk');
  await page.click('[data-level="2"]');
  await check('monarch',2);
  await page.select('#variant','larva');
  const larva=rows.find(r=>r.id==='monarch').variants.larva.key;
  await check(larva,2);
  await page.click('#info');
  await visible('dialog #views');
  assert((await text('#metrics')).includes(larva));
  await page.click('dialog button');
  await page.click('#wiki-link');
  await visible('article #views');
  const embed=await page.$('article iframe');
  if(embed) {
    await embed.scrollIntoView();
    const frame=await embed.contentFrame();
    await check(larva,2,frame);
    assert.equal(await frame.$$eval('#list .item',items=>items.length),0);
    await page.click('.stages [data-stage="adult"]');
    await check('monarch',2,frame);
    assert.equal(await text('.stages [aria-current=true]'),'Adult');
  }else{
    // Published sites with the original single-page wiki.
    assert((await text('#metrics')).includes(larva));
    await page.click('#variants a:first-child');
    await page.waitForFunction(()=>document.querySelector('#variants [aria-current=true]')?.textContent==='Adult');
  }
  await page.click('article>a:first-child');
  await visible('#cards a');
  await page.type('#filter','Lissachatina');
  assert(Number(await text('#total'))>0 && Number(await text('#total'))<rows.length);
  await page.goto(url+'#japanese-carpenter-ant&stage=major+worker');
  await check('japanese-carpenter-ant-major');
  await page.click('#clips button:nth-child(4)');
  await page.click('[data-level="2"]');
  await check('japanese-carpenter-ant-major',2);
  assert.equal(await text('#clips [aria-pressed=true]'),'Groom');
  for(const [group,count] of [['Lizards',20],['Amphibians',30],['Toads',7],['Frogs',23]]) {
    await page.select('#family',group);
    assert.equal(await text('#total'),String(count));
  }
  await page.goto(url+'#american-bullfrog&stage=tadpole&lod=2');
  await check('tadpole-american-bullfrog',2);
  await page.select('#variant','adult');
  await check('american-bullfrog',2);
  assert((await text('#clips')).includes('Swim'));
  await page.goto(url+'#common-toad&stage=froglet&lod=1');
  await check('froglet-common-toad',1);
  await page.goto(url+'#veiled-chameleon&lod=2');
  await check('veiled-chameleon',2);
  await page.select('#family','Reptiles');
  assert.equal(await text('#total'),String(rows.filter(r=>r.kind==='reptile').length));
  await page.type('#query','Pantherophis guttatus');
  assert.equal(await text('#total'),'1');
  await page.click('.item');
  await check('corn-snake',2);
  await page.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
  await page.goto(url+'#indian-star-tortoise');
  await check('indian-star-tortoise');
  await page.screenshot({path:'tmp/mobile.png'});
  await page.click('#browse');
  await visible('aside');
  await page.click('#close');
  await page.select('#variant','egg');
  await check('egg-indian-star-tortoise');
  assert(await page.$eval('#motion',el=>el.hidden));
  await page.goBack();
  await check('indian-star-tortoise');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
  await page.goto(url+'#cross-orbweaver');
  await check('cross-orbweaver');
  await page.click('#clips button:last-child');
  assert.equal(await text('#clips [aria-pressed=true]'),'Weave');
  assert.deepEqual(errors,[]);
  console.log('Browser checks passed');
});
