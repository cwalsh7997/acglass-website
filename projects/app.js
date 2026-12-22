'use strict';
async function galleryPage(){
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const icon=(id,cls='')=>'<svg aria-hidden="true" class="'+cls+'"><use href="#'+id+'"/></svg>';
const html=str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const norm=str=>str.normalize('NFKD').toLowerCase().replace(/[’'.\u0300-\u036f]/g,'').replace(/[-\u2013\u2014/]/g,' ').replace(/\b(curtain|window|euro)\s*wall/g,'$1wall').replace(/\bes\s+windows/g,'eswindows').replace(/\bstore\s+front/g,'storefront').replace(/\bfire\s*rated/g,'firerated').replace(/\s+/g,' ').trim();
const img=(p,num=1)=>'photos/'+p.slug+'-'+num+'.webp?v=acg26d';

const finder=$('#finder'),gallery=$('#gallery'),header=$('header');
const params=new URLSearchParams(location.search)
const orderFirst=['klus-lighting-showroom','atlantic-fields','ifly-miami-indoor-skydiving','ocean-prime','gulfside-twelve','wave-food-hall','eau-palm-beach-resort-spa']
const rank=p=>orderFirst.includes(p.slug)?orderFirst.indexOf(p.slug):orderFirst.length
const projects=projectRecords.slice().sort((a,b)=>rank(a)-rank(b))
if(params.get('market')==='Clubs')params.set('market','Clubs & amenities')
$('#collections [data-set="all"] span').textContent=projects.length
if(params.get('collection')==='Federal Division')location.replace('../federal/#projects')
const keys=['city','systems','market','collection'];
const bySlug=s=>projects.find(p=>p.slug===(s==='atlantic-fields-golf-house'?'atlantic-fields':s));
const photoLabel=(p,i)=>p.frames?.[i-1]||p.highlight;
const headline=(p,i)=>i===1?p.highlight:(p.frames?.[i-1]?.split(' · ').at(-1)||p.highlight);
const photoAlt=(p,i)=>i===1&&p.alt?p.alt:[p.name,p.city,photoLabel(p,i),'Image '+i+' of '+p.count].join(' · ');
const fields=[
  ['city','Location',projects.map(p=>p.city)],
  ['systems','System',projects.flatMap(p=>p.systems)],
  ['market','Market',projects.map(p=>p.market)],
  ['collection','Collection',['Private Division','Featured projects']]
];
const pick=key=>$('#by-'+key);
for(const [key,label,choices] of fields){
  const list=key==='collection'?choices:[...new Set(choices)].sort((a,b)=>a.localeCompare(b));
  const box=document.createElement('label'),control=document.createElement('select');
  control.setAttribute('aria-label',label);control.id='by-'+key;
  control.add(new Option(label,''));
  list.forEach(x=>control.add(new Option(x,x)));
  if(list.includes(params.get(key)))control.value=params.get(key);
  box.append(control);box.insertAdjacentHTML('beforeend',icon('chev'));$('#fields').append(box);
  control.onchange=()=>updateCount();
}
$('#query').value=params.get('q')||'';
if([...$('#sort').options].some(opt=>opt.value===params.get('order')))$('#sort').value=params.get('order');
let mode=['list','grid'].includes(params.get('view'))?params.get('view'):'wide';
let visible=[],applied,swiped=false;
const defaults={city:'',systems:'',market:'',collection:'',q:'',order:'curated',mode:'wide'};
const readFilters=()=>({...Object.fromEntries(keys.map(k=>[k,pick(k).value])),q:$('#query').value.trim(),order:$('#sort').value,mode});
function setFilters(v){
  keys.forEach(k=>pick(k).value=v[k]);
  $('#query').value=v.q;$('#sort').value=v.order;mode=v.mode;
  updateCount();
}
function findProjects({city,systems,market,collection,q,order}){
  const words=norm(q).split(' ');
  const list=projects.filter(p=>{
    if(city&&city!==p.city||systems&&!p.systems.includes(systems)||market&&market!==p.market)return false;
    if(collection==='Private Division'&&(!privateSelection.has(p.slug)||p.flag))return false;
    if(collection==='Featured projects'&&!orderFirst.includes(p.slug))return false;
    if(q){
      const text=norm([p.name,p.city,p.market,p.contractor||'',p.scope,p.highlight,...(p.frames||[]),...p.systems].join(' '));
      if(!words.every(w=>text.includes(w)))return false;
    }
    return true;
  });
  if(order!=='curated'){
    const key=order==='az'?'name':order;
    list.sort((a,b)=>a[key].localeCompare(b[key])||a.name.localeCompare(b.name));
  }
  return list;
}
function updateCount(){
  const settings=readFilters(),n=findProjects(settings).length;
  $('#apply').textContent=n?'Show '+n+' project'+(n===1?'':'s'):'No matches';
  $('#apply').disabled=!n;
  $$('#modes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
  $$('#collections button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.set==='private'?settings.collection==='Private Division':!settings.collection));
  keys.forEach(k=>pick(k).parentNode.classList.toggle('chosen',!!pick(k).value));
}
$('#query').oninput=updateCount;
$('#query').onkeydown=e=>{if(e.key==='Enter'&&!$('#apply').disabled)$('#apply').click()};
for(const b of $$('#modes button'))b.onclick=()=>{mode=b.dataset.mode;updateCount()};
for(const b of $$('#collections button'))b.onclick=()=>{pick('collection').value=b.dataset.set==='private'?'Private Division':'';updateCount()};
function browse(){
  setFilters(applied);finder.showModal();finder.scrollTop=0;
  $('#closeFilters').focus({preventScroll:true});
}
$('#browse').onclick=browse;$('.footerBrowse').onclick=browse;
$('#closeFilters').onclick=()=>finder.close();
finder.onclick=e=>{if(e.target===finder)finder.close()};
$('#finder .clear').onclick=()=>setFilters(defaults);
$('#empty .clear').onclick=()=>{setFilters(defaults);render(true)};
$('#apply').onclick=()=>{finder.close();render(true)};
let yLast=window.scrollY;
function scrollHeader(){
  const y=Math.max(window.scrollY,0),delta=y-yLast;
  header.classList.toggle('solid',y>8);
  if(y<65||delta< -6||header.classList.contains('open'))header.classList.remove('away');
  else if(y>100&&delta>8)header.classList.add('away');
  if(Math.abs(delta)>6)yLast=y;
}
window.addEventListener('scroll',scrollHeader,{passive:true});
header.addEventListener('focusin',()=>header.classList.remove('away'));
function syncURL(){
  const u=new URL(location.href);
  ['new','q','view','order','project','frame',...keys].forEach(k=>u.searchParams.delete(k));
  for(const k of keys){
    if(applied[k])u.searchParams.set(k,applied[k]);
  }
  if(applied.mode!=='wide')u.searchParams.set('view',applied.mode);
  if(applied.q)u.searchParams.set('q',applied.q);
  if(applied.order!=='curated')u.searchParams.set('order',applied.order);
  history.replaceState(history.state,'',u.href);
}
function coverFrame(p){
  const query=norm(applied.q)
  const system=applied.systems||p.systems.find(name=>query.includes(norm(name)))||''
  if(p.slug==='atlantic-fields')return {'Window wall':6,'Curtain wall':3,'Moving glass walls':4,'Storefront':5,'Interior glass':9}[system]||p.cover||1
  if(p.slug==='ocean-prime'&&(system==='Moving glass walls'||query.includes('eurowall')))return 2
  return p.cover||1
}
function wideCard(p,i){
  const frame=coverFrame(p)
  const n=html(p.name),c=html(p.city),label=n+', '+c;
  const meta=p.flag?'<span class="flag">'+html(p.flag)+'</span>':'';
  const switcher=p.count>1?
  '<div class="switcher" role="group" aria-label="'+n+' photography">'+
  '<button data-step="-1" aria-label="Previous photo of '+n+'">'+icon('chev','flip')+'</button>'+
  '<span class="counter" aria-live="polite"><b>'+frame+'</b> <span>/</span> '+p.count+'</span>'+
  '<button data-step="1" aria-label="Next photo of '+n+'">'+icon('chev')+'</button></div>':'';
  return '<article class="spread" data-id="'+p.slug+'" data-frame="'+frame+'" style="--ratio:'+p.width+' / '+p.height+';--focus:'+(p.focus||50)+'%">'+
    '<button class="panorama" aria-label="Open '+label+'"><img class="'+(p.width<800?'insetPhoto':'')+'" src="'+img(p,frame)+'" alt="'+html(photoAlt(p,frame))+'" width="'+p.width+'" height="'+p.height+'" draggable="false" '+(i===0?'fetchpriority="high"':i>1?'loading="lazy" decoding="async"':'decoding="async"')+'></button>'+
    '<div class="legend"><div class="creditLine"><h2><button class="projectTitle">'+n+'</button></h2><div class="place"><span class="work">'+html(headline(p,frame))+'</span><span>'+c+'</span>'+meta+'</div></div>'+
    switcher+'<button class="viewProject" aria-label="View '+n+' project details"><span>View project</span>'+icon('plus')+'</button></div></article>';
}
function compactCard(p,i){
  const frame=coverFrame(p)
  const review=p.flag?'<span class="flag">'+html(p.flag)+'</span>':'';
  return '<button class="project" data-id="'+p.slug+'" data-frame="'+frame+'" aria-label="Open '+html(p.name)+', '+html(p.city)+'">'+
    '<span class="thumb"><img '+(i>3?'loading="lazy"':'')+' decoding="async" src="'+img(p,frame>1?frame:'thumb')+'" alt=""></span>'+
    '<span class="caption"><span class="title">'+html(p.name)+'</span><span class="location">'+html(p.city)+'</span><span class="narrowScope">'+html(headline(p,frame))+'</span></span>'+
    '<span class="column">'+html(p.market)+'</span><span class="column systemColumn">'+html(p.systems.join(' · '))+'</span>'+icon('plus','openIcon')+review+'</button>';
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function render(toTop=false){
  clearFeature();
  applied=readFilters();
  visible=findProjects(applied);
  document.body.dataset.view=mode;
  document.body.classList.toggle('noResults',!visible.length);
  const isPrivate=applied.collection==='Private Division';
  $('#browse span').textContent=visible.length===projects.length?'Find projects':'Projects ('+visible.length+')';
  $('#browse').setAttribute('aria-label',isPrivate?'Browse and filter private projects':'Browse and filter projects');
  for(const link of $$('#nav .plans,footer .bidRoute,#directory [data-art="contact"],#directory .directoryBottom .acgRule')){
    link.href=ACG.contactURL(isPrivate?'private':'')
  }
  document.title=(isPrivate?'Private Division':'Projects')+' | American Commercial Glass';
  gallery.className=mode;
  gallery.innerHTML=visible.map(mode==='wide'?wideCard:compactCard).join('');
  $('#empty').hidden=!!visible.length;
  $('#announce').textContent=visible.length+' project'+(visible.length===1?'':'s');
  if(toTop){$('#projects').focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});header.classList.remove('away');yLast=0}
  scrollHeader();if(toTop)syncURL();
  if(mode==='wide'&&visible.length&&!applied.systems&&coverFrame(visible[0])===1)feature(visible[0]);

}
const pendingFrame=new WeakMap()
function turnPhoto(card,direction){
  const p=bySlug(card.dataset.id);
  if(p.count<2)return;
  if(card===featuredCard)clearFeature()
  const next=((pendingFrame.get(card)?.frame||Number(card.dataset.frame))-1+direction+p.count)%p.count+1;
  const area=card.querySelector('.panorama');
  const src=img(p,next);
  const other=new Image();
  other.alt=photoAlt(p,next);
  other.draggable=false;
  pendingFrame.set(card,{frame:next,loader:other})
  other.onload=()=>{
    if(pendingFrame.get(card)?.loader!==other||!card.isConnected)return
    pendingFrame.delete(card)
    card.dataset.chosen='true'
    card.dataset.frame=next
    card.querySelector('.counter b').textContent=next
    if(next!==1)other.style.objectPosition='center'
    other.classList.toggle('insetPhoto',other.naturalWidth<800||other.naturalHeight<335||other.naturalHeight>=other.naturalWidth)
    const old=area.lastElementChild;
    card.querySelector('.work').textContent=headline(p,next);
    if(!old||reduced.matches){area.replaceChildren(other);return}
    for(const child of [...area.children])if(child!==old)child.remove();
    old.getAnimations().forEach(a=>a.cancel());
    old.setAttribute('aria-hidden','true');
    area.append(other);
    const slide=other.animate([
      {clipPath:direction>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)',transform:'scale(1.035)'},
      {clipPath:'inset(0 0 0 0)',transform:'scale(1)'}
    ],{duration:390,easing:'cubic-bezier(.22,.76,.16,1)'});
    slide.onfinish=()=>old.remove();
  };
  other.onerror=()=>{
    if(pendingFrame.get(card)?.loader!==other)return
    pendingFrame.delete(card)
    $('#announce').textContent='Could not load the next photograph of '+p.name+'. Try again.'
  }
  other.src=src;
}
function swipe(element,step){
  let start;
  element.addEventListener('touchstart',e=>{
    const t=e.touches[0];start=e.touches.length===1?[t.clientX,t.clientY,e.target]:null;swiped=false
  },{passive:true});
  element.addEventListener('touchcancel',()=>{start=null},{passive:true});
  element.addEventListener('touchend',e=>{
    if(!start||!e.changedTouches.length)return;
    const dx=e.changedTouches[0].clientX-start[0],dy=e.changedTouches[0].clientY-start[1],target=start[2];
    start=null;
    if(Math.abs(dx)>46 && Math.abs(dx)>Math.abs(dy)*1.45){
      swiped=true;step(dx<0?1:-1,target);
      setTimeout(()=>{swiped=false},350);
    }
  },{passive:true});
}
swipe(gallery,(d,t)=>{const spread=t.closest('.spread');if(spread)turnPhoto(spread,d)});
gallery.onkeydown=e=>{
  const card=e.target.closest('.spread');
  if(!card||!['ArrowRight','ArrowLeft'].includes(e.key))return;
  e.preventDefault();turnPhoto(card,e.key==='ArrowRight'?1:-1)
};
gallery.onclick=e=>{
  if(swiped)return;
  const card=e.target.closest('[data-id]');
  if(!card)return;
  const control=e.target.closest('[data-step]');
  if(control){turnPhoto(card,Number(control.dataset.step));return}
  cases.show(bySlug(card.dataset.id),visible,card.dataset.chosen||Number(card.dataset.frame)>1||applied.systems?card.dataset.frame:null)
}
let observer,featuredCard,featurePlayer
function clearFeature(){
 if(!featuredCard)return
 observer.disconnect()
 featurePlayer.destroy()
 delete featuredCard.refresh
 featuredCard.querySelector('video').remove()
 featuredCard.querySelector('.reelToggle').remove()
 featuredCard.classList.remove('hasReel')
 featuredCard=null
}
function feature(p){
 if(!ACG.cuts[p.slug]||reduced.matches||navigator.connection?.saveData||p.slug==='atlantic-fields')return
 const card=featuredCard=gallery.querySelector('.spread')
 const player=document.createElement('video'),button=document.createElement('button')
 button.className='reelToggle'
 button.setAttribute('aria-label','Play film')
 player.loop=true
 player.setAttribute('aria-hidden','true')
 card.classList.add('hasReel')
 card.querySelector('.panorama').append(player)
 card.append(button)
 const film=featurePlayer=inlineFilm(player,button,on=>{
  button.classList.toggle('onAir',on)
  button.setAttribute('aria-label',on?'Pause film':'Play film')
 })
 let visible=false,enabled=true
 const update=()=>{
  if(card!==featuredCard)return
  if(!visible||!enabled||document.hidden||document.querySelector('dialog[open]'))film.stop()
  else film.play(ACG.cutURL(p.slug,matchMedia('(max-width:720px) and (orientation:portrait)').matches))
 }
 observer=new IntersectionObserver(entries=>{visible=entries.at(-1).intersectionRatio>=.1;update()},{threshold:[0,.1]})
 observer.observe(player)
 button.onclick=e=>{e.stopPropagation();enabled=player.paused;update()}
 card.refresh=update
}
const refresh=()=>featuredCard?.refresh()
document.addEventListener('visibilitychange',refresh)
window.addEventListener('resize',refresh)
reduced.addEventListener('change',()=>{if(reduced.matches)clearFeature()})
render()
const cases=ACG.studies({allJobs:projects,sequence:()=>visible})
for(const d of document.querySelectorAll('dialog'))new MutationObserver(refresh).observe(d,{attributes:true,attributeFilter:['open']})
cases.restore()
}
galleryPage()
