import {categories,showDetails,title,hash,selectedModel,keywords} from '../src/ui.js';

const $=selector=>document.querySelector(selector);
const index=$('section'), article=$('article'), editor=$('.editor-link');

function buildIndex(models) {
  const cards=models.map(model=>{
    const link=document.createElement('a');
    link.className='item';
    link.href='#'+model.id;
    link.innerHTML='<img alt="" loading="lazy" width="74" height="54"><span><strong></strong><i></i></span>';
    link.firstChild.src='../cards/'+model.id+'.webp';
    link.querySelector('strong').textContent=model.name;
    link.querySelector('i').textContent=model.scientific||categories(model).join(' / ');
    link.dataset.search=keywords(model);
    return link;
  });
  $('#cards').replaceChildren(...cards);
  const filter=$('#filter');
  function update() {
    const query=filter.value.trim().toLowerCase();
    let count=0;
    for(const card of cards) {
      card.hidden=!card.dataset.search.includes(query);
      if(!card.hidden) count++;
    }
    $('#total').textContent=count;
    $('#empty').hidden=count!==0;
  }
  filter.oninput=update;
  update();
}

function show(models) {
  const {row:model,level,variant}=selectedModel(models,location.hash);
  index.hidden=!!model;
  article.hidden=!model;
  if(!model) {
    document.title='PolyAnimal Wiki';
    editor.href='../';
    if(!$('#cards').childElementCount) buildIndex(models);
    return;
  }
  const info={...model,...model.variants[variant],variant};
  editor.href='../'+hash(info,level);
  document.title=model.name+' · PolyAnimal Wiki';
  $('#group').textContent=[...categories(model),model.order,model.family].filter(Boolean).join(' / ');
  $('#latin').textContent=model.scientific;
  $('#variants').replaceChildren(...Object.entries(model.variants).map(([key,item])=>{
    const link=document.createElement('a');
    link.textContent=title(key);
    link.href=hash({...model,variant:key},level);
    link.setAttribute('aria-current',key===variant);
    link.title=item.detail||item.key;
    return link;
  }));
  showDetails(info,level,info.clips.map(title).join(' · '));
  window.scrollTo(0,0);
}

try {
  const response=await fetch('../data/models.json');
  if(!response.ok) throw Error('Catalog unavailable');
  const models=await response.json();
  models.sort((a,b)=>a.name.localeCompare(b.name,'en'));
  show(models);
  $('#status').hidden=true;
  addEventListener('hashchange',()=>{
    show(models);
    if(!article.hidden) $('#detailName').focus({preventScroll:true});
  });
} catch(error) {
  $('#status').textContent='Could not load the model catalog. Reload to try again.';
  console.error(error);
}
