import {catalog,address,specimen,featured,modelFile} from './assets.js';
import {icon,number,bytes,categories,showDetails,keywords,title,hash,selectedModel} from './ui.js';

const $=selector=>document.querySelector(selector);
const $$=selector=>document.querySelectorAll(selector);
const canvas=$('canvas');
// A wiki page frames the viewer with ?embed: no library, header or downloads.
const embed=document.documentElement.classList.contains('embed');
let viewer;
async function prepareGraphics() {
  // Reserve the context with stage.js's settings. Three.js reuses it on this
  // canvas. A still-only browser can skip the model request entirely.
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});
  if(!context) throw Error('WebGL 2 unavailable');
  const [{stage},{parseModel}]=await Promise.all([import('./stage.js'),import('./animal.js')]);
  viewer=stage(canvas);
  resize();
  return parseModel;
}
// Fetch the selected file as soon as the catalog arrives, in parallel with Three.js.
const graphics=prepareGraphics();
graphics.catch(()=>{canvas.hidden=true;});
let selected,level=0,rows=[],filtered=[],active,request,wire=false,alpha=false,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let time=0,rate=1,previous=performance.now(),timer;
function tell(text) {
  clearTimeout(timer);
  $('#toast').textContent=text;
  $('#toast').hidden=false;
  timer=setTimeout(()=>$('#toast').hidden=true,2500);
}
function updatePlay() {
  const label=playing?'Pause motion':'Play motion';
  $('#play').title=label;
  $('#play').setAttribute('aria-label',label);
  icon($('#play'),playing?'pause':'play');
}
function showMotion(model) {
  const group=$('#clips');
  const clips=model?.clips||[];
  $('#motion').hidden=wire || !clips.length;
  group.hidden=clips.length<2;
  group.replaceChildren();
  if(group.hidden) return;
  for(const [index,clip] of clips.entries()) {
    const button=document.createElement('button');
    button.textContent=button.title=title(clip.name);
    button.setAttribute('aria-pressed',index===model.clipIndex);
    button.onclick=()=>{
      if(index===model.clipIndex) return;
      viewer.clip(index);
      time=0;
      for(const b of group.children) b.setAttribute('aria-pressed',b===button);
      viewer.render(time);
    };
    group.append(button);
  }
}
function loop(now) {
  if(viewer?.model && canvas.style.visibility!=='hidden') {
    if(playing && !wire) time+=Math.min(.1,(now-previous)/1000)*rate;
    viewer.render(time);
  }
  previous=now;
  requestAnimationFrame(loop);
}
function toggleLibrary(open) {
  document.body.classList.toggle('open',open);
  $('#shade').hidden=!open;
}
function reveal() {
  active?.removeAttribute('aria-current');
  active=Array.from($('#list').children).find(el=>el.dataset.id===selected?.id);
  if(active) {
    active.setAttribute('aria-current','true');
    active.scrollIntoView({block:'nearest'});
  }
}
function filter() {
  const key=$('#query').value.toLowerCase().trim(),family=$('#family').value;
  filtered=rows.filter(r=>(!family||r.categories.includes(family))&&
    keywords(r).includes(key));
  if(alpha) filtered.sort((a,b)=>a.name.localeCompare(b.name));
  $('#total').textContent=number(filtered.length);
  const fragment=document.createDocumentFragment();
  for(const r of filtered) {
    const item=document.createElement('button');
    item.className='item';
    item.dataset.id=r.id;
    item.innerHTML='<img width="74" height="54" alt="" loading="lazy" fetchpriority="low"><span><strong></strong><i></i></span>';
    item.firstChild.src='cards/'+r.id+'.webp';
    item.querySelector('strong').textContent=r.name;
    item.querySelector('i').textContent=r.scientific||r.categories.join(' / ');
    item.title=r.name+' · '+(r.scientific||r.id);
    item.onclick=()=>{toggleLibrary(false);choose(r,level);};
    fragment.append(item);
  }
  $('#list').replaceChildren(fragment);
  if(!filtered.length) $('#list').innerHTML='<p class="empty">No matches. Try another name or category.</p>';
  $('#list').scrollTop=0;
  if (!key) reveal();
  else {
    active=$('.item[data-id="'+selected?.id+'"]');
    active?.setAttribute('aria-current','true');
  }
}
function download(url,name) {
  const a=document.createElement('a');
  a.href=url;
  a.download=name;
  a.click();
  if(url.startsWith('blob:')) setTimeout(()=>URL.revokeObjectURL(url),30000);
}
let downloadURL;
async function choose(base,l,variant='adult',write=true) {
  if(!base) return;
  const row=specimen(base,variant);
  const same=selected?.id===row.id && selected.variant===row.variant;
  if(same && l===level && (request || viewer?.model?.info===selected)) return;
  selected=row;level=l;
  if(!same) time=0;
  const fragment=hash(row,l);
  // A framed viewer must not add entries to the wiki page's history.
  if(fragment!==location.hash) history[write&&!embed?'pushState':'replaceState'](null,'',fragment);
  $('#open-full').href='./'+fragment;
  reveal();
  const asset=row.levels[l];
  document.title=row.name+' · PolyAnimal';
  $('#title').textContent=row.name;
  $('#latin').textContent=row.scientific;
  $('#group').textContent=[row.categories[0],row.order,row.family].filter(Boolean).join('  /  ');
  $('#triangles').textContent=number(asset.triangles)+' triangles';
  $('#size').textContent=bytes(asset.bytes);
  for(const button of $$('[data-level]')) button.setAttribute('aria-pressed',+button.dataset.level===l);
  $('#variant').replaceChildren(...Object.keys(row.variants).map(v=>new Option(title(v),v)));
  $('#variant').value=row.variant;
  $('#phases').hidden=$('#variant').options.length<2;
  const link=$('#download');
  if(downloadURL) URL.revokeObjectURL(downloadURL);
  link.href=address(asset);
  link.download=asset.path.split('/').at(-1);
  const options=fragment.split('&').slice(1).join('&');
  $('#wiki-link').href='wiki/'+row.id+'.html'+(options?'#'+options:'');
  $('#sheet').href='views/'+row.key+'.webp';
  $('#photo').disabled=true;
  if(!same) showMotion(null);
  $('#fallback').hidden=true;
  $('#loading').hidden=false;
  $('#loading span').textContent='Loading model…';
  $('#preview').hidden=true;
  $('#preview').removeAttribute('src');
  if(!same) canvas.style.visibility='hidden';
  request?.abort();
  const task=request=new AbortController();
  // Leave a live model in place for detail switches. Only request the small
  // three-view sheet when an otherwise empty canvas is taking time to fill.
  const preview=setTimeout(()=>{
    if(task.signal.aborted || canvas.style.visibility!=='hidden') return;
    $('#preview').src=$('#sheet').href;
    $('#preview').hidden=false;
  },250);
  try {
    if(canvas.hidden) throw Error('WebGL 2 unavailable');
    const [parse,file]=await Promise.all([graphics,modelFile(row,l,task.signal)]);
    if(task.signal.aborted) return;
    const model=await parse(row,l,file);
    if(task.signal.aborted){model.dispose();return;}
    const prior=viewer.model;
    if(prior?.info.id===row.id && prior.info.variant===row.variant && prior.clipIndex>0) model.selectClip(prior.clipIndex);
    model.mode(wire?'wire':'live');
    viewer.show(model);
    viewer.render(time);
    showMotion(model);
    canvas.style.visibility='visible';
    $('#loading').hidden=true;
    // A same-origin Blob lets the browser save the verified bytes directly.
    downloadURL=URL.createObjectURL(new Blob([model.file],{type:'model/gltf-binary'}));
    link.href=downloadURL;
    $('#photo').disabled=false;
  }catch(e) {
    if(task.signal.aborted) return;
    task.abort();
    $('#loading').hidden=true;
    canvas.style.visibility='hidden';
    showMotion(null);
    $('#fallback').src=$('#sheet').href;
    $('#fallback').hidden=false;
    tell('Showing still views. Use Download GLB for the source file.');
    console.warn(e);
  }finally{
    clearTimeout(preview);
    if(request===task) request=null;
  }
}
function navigate() {
  const {row,level,variant}=selectedModel(rows,location.hash);
  choose(row||rows[0],level,variant,false);
}
function update(l=level,variant=selected.variant) {
  choose(rows.find(r=>r.id===selected.id),l,variant);
}
$('#variant').onchange=e=>update(level,e.target.value);
function menu(show) {
  $('#menu').hidden=!show;
  $('#more').setAttribute('aria-expanded',show);
}
$('#more').onclick=()=>menu($('#menu').hidden);
document.addEventListener('click',e=>{if(!e.target.closest('#more')) menu(false);});
$('#browse').onclick=()=>toggleLibrary(!document.body.classList.contains('open'));
$('#shade').onclick=$('#close').onclick=()=>toggleLibrary(false);
$('#query').oninput=$('#family').onchange=filter;
$('#sort').onclick=()=>{
  alpha=!alpha;
  $('#sort').setAttribute('aria-pressed',alpha);
  $('#sort').title=alpha?'Featured first':'Sort alphabetically';
  filter();
};
for(const b of $$('[data-level]')) b.onclick=()=>selected && update(+b.dataset.level);
for(const b of $$('[data-angle]')) b.onclick=()=>viewer?.fit(b.dataset.angle);
$('#play').onclick=()=>{playing=!playing;updatePlay();};
$('#rate').onclick=()=>{rate=rate===1?1.5:rate===1.5 ? .5 : 1;$('#rate').textContent=rate+'×';};
$('#home').onclick=()=>viewer?.fit();
$('#spin').onclick=()=>{
  if(!viewer) return;
  viewer.controls.autoRotate=!viewer.controls.autoRotate;
  $('#spin').setAttribute('aria-pressed',viewer.controls.autoRotate);
};
$('#wire').onclick=()=>{
  wire=!wire;
  viewer?.model?.mode(wire?'wire':'live');
  $('#wire').setAttribute('aria-pressed',wire);
  $('#motion').hidden=wire||!$('#loading').hidden||!$('#fallback').hidden||!viewer?.model?.clips.length;
};
$('#full').onclick=()=>{
  if(!embed) return $('#full').setAttribute('aria-pressed',document.body.classList.toggle('wide'));
  if(document.fullscreenElement) document.exitFullscreen();
  else $('#stage').requestFullscreen?.().catch(()=>tell('Full screen is unavailable here.'));
};
if(embed) document.addEventListener('fullscreenchange',()=>$('#full').setAttribute('aria-pressed',!!document.fullscreenElement));
$('#share').onclick=async()=>{
  try{await navigator.clipboard.writeText(location.href);tell('Model link copied');}
  catch{window.prompt('Copy model link',location.href);}
};
$('#photo').onclick=()=>{
  viewer.render(time);
  const name=selected.key+'.png';
  canvas.toBlob(blob=>download(URL.createObjectURL(blob),name),'image/png');
};
$('#info').onclick=()=>{
  const r=selected;
  if(!r) return;
  const motion=r.clips.map(title).join(' · ');
  showDetails(r,level,motion);
  $('dialog').showModal();
};
$('dialog button').onclick=()=>$('dialog').close();
document.addEventListener('keydown',e=>{
  if($('dialog').open) return;
  if(e.key==='Escape') {
    toggleLibrary(false);menu(false);
    if(document.body.classList.contains('wide')) $('#full').click();
  }
  if(embed || e.altKey || e.ctrlKey || e.metaKey || e.target.matches('input,select')) return;
  if(e.key==='/') {
    e.preventDefault();
    if(matchMedia('(max-width:860px)').matches) toggleLibrary(true);
    $('#query').focus();
  }
  if(e.key==='ArrowUp'||e.key==='ArrowDown') {
    e.preventDefault();
    const i=filtered.findIndex(row=>row.id===selected?.id);
    choose(filtered[i<0?0:(i+(e.key==='ArrowUp'?-1:1)+filtered.length)%filtered.length],level);
  }
});
// Fit between the overlays, including wrapped titles and two-row toolbars.
// The canvas itself still covers the entire stage for orbiting and zooming.
function resize() {
  const bounds=$('#viewport').getBoundingClientRect();
  if(!bounds.width||!bounds.height||!viewer) return;
  viewer.resize(bounds.width,bounds.height,$('.top').getBoundingClientRect().bottom-bounds.top,
    bounds.bottom-$('.controls').getBoundingClientRect().top);
  if(viewer.model) viewer.render(time);
}
const layout=new ResizeObserver(resize);
for(const element of $$('#viewport,.top,.controls,footer')) layout.observe(element);
try {
  rows=(await catalog()).map(r=>({...r,categories:categories(r)}));
  const rank=id=>featured.includes(id)?featured.indexOf(id):featured.length;
  rows.sort((a,b)=>rank(a.id)-rank(b.id)||a.name.localeCompare(b.name));
  updatePlay();navigate();
  if(!embed) {
    for (const family of [...new Set(rows.flatMap(r=>r.categories))].sort()) {
      const n=rows.filter(r=>r.categories.includes(family)).length;
      $('#family').add(new Option(family+' ('+n+')',family));
    }
    filter();
  }
  addEventListener('hashchange',navigate);
  requestAnimationFrame(loop);
}catch(error) {$('#loading span').textContent='Could not load the model library.';console.error(error);}
