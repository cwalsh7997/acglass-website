'use strict'
// Follow the portfolio's Private Division selection, including its current photos and captions.
const privateProjects=Array.from(privateSelection,slug=>projectRecords.find(p=>p.slug===slug))
 .filter(Boolean)
 .map(p=>p.market==='Clubs & amenities'?{...p,market:'Clubs'}:p)
const bySlug=slug=>privateProjects.find(p=>p.slug===slug)
const jpg=(p,n=p.cover)=>'../projects/photos/'+p.slug+'-'+n+'.webp?v=acg26d'
const focus={'ocean-prime':'47% 35%','atlantic-fields':'42% 53%','klus-lighting-showroom':'50% 16%','eau-palm-beach-resort-spa':'46% 53%','gulfside-twelve':'54% 50%'}
const reel=$('.motionPicture video'),toggle=$('.play'),scene=$('.sceneTitle')
const phone=matchMedia('(max-width:760px), (max-aspect-ratio:4/5)')
const scenes=['atlantic-fields','klus-lighting-showroom','gulfside-twelve'].map(bySlug)
let auto=canAutoPlay(),current=0,seek=0
function labelFilm(){
 const which=reel.currentTime<167/24?0:reel.currentTime<329/24?1:2
 if(current===which&&scene.dataset.job)return
 current=which
 const p=scenes[current]
 scene.dataset.job=p.slug
 scene.querySelector('b').textContent=p.name
 scene.querySelector('span').textContent=p.city
 scene.setAttribute('aria-label','View '+p.name+' project')
 if(!reduced.matches)scene.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:540,easing:'ease-out'})
}
labelFilm()
scene.onclick=()=>openGallery(scenes[current])
const openingFilm=inlineFilm(reel,toggle,running=>playLabel(toggle,running,'project film'))
reel.addEventListener('timeupdate',labelFilm)
reel.addEventListener('loadedmetadata',()=>{if(seek>0){reel.currentTime=seek;seek=0}})
const cases=ACG.studies({allJobs:privateProjects,sequence:()=>filtered,materials:()=>bidOptions[1].getAttribute("aria-pressed")==="true"})
const runReel=playbackRegion($('.overture'),visible=>{
 if(!visible||!auto){openingFilm.stop();return}
 const file=phone.matches?'showreel-mobile.mp4':'showreel.mp4'
 if(openingFilm.file!==file)seek=reel.currentTime||0
 openingFilm.play(file)
})
toggle.onclick=()=>{auto=reel.paused;runReel()}
phone.addEventListener('change',runReel)
reduced.addEventListener('change',()=>{if(reduced.matches){auto=false;runReel()}})

const detailVideo=$('.scopePhoto video'),detailPlay=$('.detailPlay')
let detailWanted=canAutoPlay(),detailSource='moving'
const detailFilm=inlineFilm(detailVideo,detailPlay,on=>playLabel(detailPlay,on,'glazing detail'))
const detailSync=playbackRegion($('.scopePhoto'),visible=>{
 if(!visible||!detailWanted){detailFilm.stop();return}
 const version=detailVideo.clientWidth>=detailVideo.clientHeight?'wide':'phone'
 detailFilm.play('../assets/systems/'+detailSource+'-'+version+'.mp4')
})
new ResizeObserver(detailSync).observe($('.scopePhoto'))
detailPlay.onclick=()=>{detailWanted=detailVideo.paused;detailSync()}
reduced.addEventListener('change',()=>{if(reduced.matches){detailWanted=false;detailSync()}})
const scopes=many('.scopes details'),example=$('.example')
let requestPhoto=0,exampleFrame=2
for(const item of scopes)item.addEventListener('toggle',async()=>{
 if(!item.open)return
 for(const d of scopes)if(d!==item)d.open=false
 const ticket=++requestPhoto,p=bySlug(item.dataset.key)
 detailSource=['moving','storefront','curtain','impact','interior'][scopes.indexOf(item)]
 exampleFrame=Number(item.dataset.img)
 example.textContent=p.name
 example.dataset.project=p.slug
 detailFilm.clear();detailSync()
 const im=new Image()
 im.alt=p.name+' · '+(p.frames?.[item.dataset.img-1]||p.highlight)
 im.src=jpg(p,item.dataset.img)
 try{await im.decode()}catch{}
 if(ticket!==requestPhoto)return
 const prior=$('.scopePhoto img')
 prior.replaceWith(im)
 if(!reduced.matches)im.animate([{opacity:.4,transform:'scale(1.035)'},{opacity:1,transform:'none'}],{duration:820,easing:'ease-out'})
})
example.onclick=()=>openGallery(bySlug(example.dataset.project),exampleFrame)
const market=$('#market'),rows=$('.projectList'),loadProjects=$('#loadProjects')
let filtered=privateProjects,expanded=false
for(const m of [...new Set(privateProjects.map(p=>p.market))].sort())market.add(new Option(m,m))
function setCover(img,p){
 const n=p.cover||1
 // Atlantic Fields opens on the Performance Center instead of the first photograph.
 const [w,h]=p.slug==='atlantic-fields'&&n===3?[1600,1067]:[p.width,p.height]
 img.width=w
 img.height=h
 const variants=[800,1200].filter(size=>size<w)
 if(variants.length){
  img.sizes='100vw'
  img.srcset=[...variants.map(size=>jpg(p,n+'-'+size)+' '+size+'w'),jpg(p,n)+' '+w+'w'].join(', ')
 }
 img.src=jpg(p,n)
}
function rowFor(p){
 const row=document.createElement('button')
 row.className='entry'
 row.setAttribute('aria-haspopup','dialog')
 row.dataset.key=p.slug
 row.style.setProperty('--point',focus[p.slug]||'center')
 row.innerHTML='<span class="image"><img loading="lazy" decoding="async" alt=""></span><span class="under"><span class="projectInfo"><b class="entryTitle"></b><span class="location"></span></span><span class="kind"></span><span class="openPhoto" aria-hidden="true"></span></span>'
 setCover(row.querySelector('img'),p)
 row.querySelector('.entryTitle').textContent=p.name
 row.querySelector('.location').textContent=p.city+' · '+p.count+(p.count===1?'\u00a0photo':'\u00a0photos')
 row.querySelector('.kind').textContent=p.highlight
 row.onclick=()=>openGallery(p,p.cover||1,filtered)

 return row
}
function displayProjects(){

 filtered=privateProjects.filter(p=>!market.value||p.market===market.value)
 rows.replaceChildren(...(expanded||market.value?filtered:filtered.slice(0,3)).map(rowFor))
 $('#result').textContent=filtered.length+' private project'+(filtered.length===1?'':'s')
 loadProjects.parentElement.hidden=!!market.value||filtered.length<=3
 loadProjects.textContent=expanded?'Show featured projects':'View all '+privateProjects.length+' projects'
 loadProjects.setAttribute('aria-expanded',String(expanded))
}
market.onchange=()=>{expanded=false;displayProjects()}
loadProjects.onclick=()=>{
 expanded=!expanded
 if(expanded){
  rows.append(...filtered.slice(3).map(rowFor))
  loadProjects.setAttribute('aria-expanded','true')
  loadProjects.textContent='Show featured projects'
  const first=rows.children[3]
  first.focus({preventScroll:true});first.scrollIntoView({block:'start'})
 }else{
  displayProjects()
  $('#projects').scrollIntoView({block:'start'})
  market.focus({preventScroll:true})
 }
}
displayProjects()
const bidOptions=many('.methods button')
function bidType(index){
 const supply=index===1
 const destination=ACG.contactURL('private',{materials:supply})
 for(const link of many('a[href*="contact/?division=private"]:not(#studyBid)'))link.href=destination
 bidOptions.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
 $('#bidDetails').textContent=supply?'Send the opening schedule, quantities, glass types and finishes. Tell us where to deliver and when your crew needs the material.':'Send the plans, specs, latest addenda and bid date. Our quote lists the openings, doors and hardware we carry. We call out work by other trades.'
 $('#privateEmail').href=ACG.draft('private',supply).href
}
bidOptions.forEach((btn,i)=>btn.onclick=()=>bidType(i))
bidType(0)

function openGallery(job,start,sequence=privateProjects){
 cases.show(job,sequence,start)
}
$('#resortStudy').onclick=()=>openGallery(bySlug('eau-palm-beach-resort-spa'))
cases.restore()
