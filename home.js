'use strict'
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const reduce=matchMedia('(prefers-reduced-motion: reduce)'), narrow=matchMedia('(max-aspect-ratio: 4/5)')
const hero=$('.hero'),video=$('.cinema video')
const play=$('.toggle'),volume=$('.volume'),expand=$('.expand'),scrub=$('.position input'),time=$('output')
const label=(el,value)=>{el.setAttribute('aria-label',value);el.title=value}
const clamp=x=>Math.max(0,Math.min(1,x))
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&clean)mode(false)
 if(clean&&e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();play.click()}
})
const info=$('#info'),theatre=$('#theatre'),systemsPanel=$('#systemsPanel')
let wanted=!reduce.matches&&!navigator.connection?.saveData, clean=false,idleTimer
let visible=hero.getBoundingClientRect().bottom>=hero.offsetHeight*.08
let position=0, animation,dragging=false
// The parser starts the matching film. Reuse its request, including while it buffers.
const [portraitFilm,wideFilm]=video.querySelectorAll('source')
const asset=()=>(narrow.matches?portraitFilm:wideFilm).src
const opener=inlineFilm(video,play,controls)
const loadFilm=()=>{
 if(opener.file===asset())return
 if(video.readyState>0)position=video.currentTime
 opener.cue(asset())
}
function metadata(){
 if(position)video.currentTime=position
 scrub.max=video.duration
}
video.addEventListener('loadedmetadata',metadata)
video.addEventListener('loadeddata',updateMark)
function controls(){
 const playing=!video.paused
 hero.classList.toggle('playing',playing)
 hero.classList.toggle('sound',!video.muted)
 label(play,playing?'Pause film':'Play film')
 label(volume,video.muted?'Turn sound on':'Mute sound')
}
function syncPlayback(){
 if(!wanted||!visible||document.hidden||dragging||document.querySelector('dialog[open]')){
  opener.stop()
  return
 }
 loadFilm()
 opener.play(asset())
}
// Bring the signature into the aerial shot, then cut cleanly back to the interior.
// The shutter opens vertically at the same axis as the hand-operated panels.
let lastStamp=false
function updateMark(){
 const now=video.currentTime,p=clamp(now/(video.duration||425/24))
 const t=now-305/24
 const active=t>=0&&t<3&&!clean&&!reduce.matches
 if(active||lastStamp){
   const smooth=x=>clamp(x)**2*(3-2*clamp(x))
   const a=active?smooth(t/.5)*smooth((3-t)/.44):0
   hero.style.setProperty('--level',a.toFixed(3))
   hero.style.setProperty('--shutter',(100-100*smooth((t+.01)/.62))+'%')
   hero.style.setProperty('--scale',1.01-.015*t)
   hero.style.setProperty('--sub',smooth((t-.33)/.54))
   lastStamp=active
 }
 if(!dragging)scrub.value=now
 scrub.style.setProperty('--head',100*p+'%')
 const tc='0:'+String(Math.floor(now)).padStart(2,'0')
 if(time.value!==tc){time.value=tc;scrub.setAttribute('aria-valuetext',tc+' of 0:18')}
}
function refresh(){cancelAnimationFrame(animation);updateMark();if(!video.paused)animation=requestAnimationFrame(refresh)}
video.addEventListener('playing',()=>{controls();refresh()})
video.addEventListener('volumechange',controls)
video.addEventListener('pause',()=>{controls();refresh();wake()})
video.addEventListener('seeked',updateMark)
play.onclick=()=>{wanted=video.paused;syncPlayback();wake()}
volume.onclick=()=>{
 video.muted=!video.muted
 if(!video.muted){wanted=true;syncPlayback()}
 controls()
}
scrub.addEventListener('pointerdown',()=>{dragging=true;opener.stop();loadFilm()})
scrub.oninput=()=>{
 loadFilm()
 position=+scrub.value
 if(video.readyState)video.currentTime=position
 scrub.style.setProperty('--head',(100*position/+scrub.max)+'%')
}
function release(){if(dragging){dragging=false;syncPlayback();wake()}}
for(const event of ['pointerup','pointercancel'])window.addEventListener(event,release)
function wake(){
 hero.classList.remove('idle')
 clearTimeout(idleTimer)
 if(clean)idleTimer=setTimeout(()=>{if(clean&&!video.paused)hero.classList.add('idle')},2300)
}
function mode(enable){
 if(enable)document.documentElement.style.setProperty('--hold',hero.offsetHeight+'px')
 clean=enable
 hero.classList.toggle('clean',clean)
 document.documentElement.classList.toggle('lock',clean)
 all('#divisions,#work,#systems,#company,footer,.skip').forEach(el=>el.inert=clean)
 label(expand,clean?'Close film':'Watch film without text')
 if(clean){
   position=0
   loadFilm()
   if(video.readyState)video.currentTime=0
   wanted=visible=true
   syncPlayback()
 }
 wake()
 updateMark()
 expand.focus({preventScroll:true})
 if(!clean){window.scrollTo(0,0);requestAnimationFrame(()=>window.scrollTo(0,0))}
 syncAll();requestAnimationFrame(paint)
}
expand.onclick=()=>mode(!clean)
hero.addEventListener('pointermove',wake)
hero.addEventListener('pointerdown',wake)
hero.addEventListener('keydown',wake)
document.addEventListener('visibilitychange',syncPlayback)
window.addEventListener('pageshow',syncPlayback)
narrow.addEventListener('change',()=>{if(opener.file){loadFilm();syncPlayback()}})
new IntersectionObserver(entries=>{
 const onScreen=clean||entries[entries.length-1].intersectionRatio>=.08
 if(visible!==onScreen){visible=onScreen;syncPlayback()}
},{threshold:[0,.08]}).observe(hero)
$('.transport').hidden=false
// A warm cache may have delivered the first frame before this deferred script ran.
if(video.readyState>=1)metadata()
if(video.readyState>=2)updateMark()
if(!wanted)video.preload='none'
if(!video.paused){controls();refresh()}
syncPlayback()

// Keep the opening film clear as the divisions come into view.
const returning=$('#returnNav')
let lastTop=window.scrollY,ascent=0
returning.addEventListener('click',event=>{if(event.target.closest('a')){returning.inert=true;ascent=0}})
const cinema=$('.cinema'),work=$('#work')
let pending=false
function paint(){
 pending=false
 if(clean){cinema.style.transform='none';return}
 const a=hero.getBoundingClientRect()
 const delta=window.scrollY-lastTop
 lastTop=window.scrollY
 ascent=delta<0?ascent-delta:delta>0?0:ascent
 if(a.bottom>-60||delta>3){if(!returning.inert)returning.inert=true}
 else if(ascent>75&&returning.inert) returning.inert=false
 if(reduce.matches)cinema.style.transform='none'
 else if(a.bottom>0)cinema.style.transform='translateY('+(clamp(-a.top/a.height)*24)+'%)'

}
function schedule(){if(!pending){pending=true;requestAnimationFrame(paint)}}
window.addEventListener('scroll',schedule,{passive:true})
window.addEventListener('resize',schedule)
window.addEventListener('pageshow',schedule)
paint()
// The clips only start buffering once the viewer reaches their scene.
const smallMotion=new Map(),playback=theatre.querySelector('video'),entrance=work.querySelector('video')
const sourceFor=v=>'assets/'+(narrow.matches&&v.dataset.portrait?v.dataset.portrait:v.dataset.file)+'.mp4'
function setIcon(button,running){
 button.innerHTML='<svg viewBox="0 0 22 22" aria-hidden="true"><path d="'+(running?'M6 4h3v14H6ZM13 4h3v14h-3Z':'M6 3 19 11 6 19Z')+'"/></svg>'
 label(button,(running?'Pause ':'Play ')+button.dataset.shot)
}
function syncClip(v,state){
 if((v===entrance&&work.dataset.view==='entrance')||!state.visible||!state.wanted||document.hidden||document.querySelector('dialog[open]')||clean){
   state.film.stop();return
 }
 const file=sourceFor(v)
 const at=v.currentTime
 const changing=state.film.file!==file
 state.film.play(file)
 if(changing&&at>0)v.currentTime=at
}
const syncAll=()=>smallMotion.forEach((s,v)=>syncClip(v,s))
const filmObserver=new IntersectionObserver(entries=>{
 for(const e of entries){
   const state=smallMotion.get(e.target)
   state.visible=e.isIntersecting&&e.intersectionRatio>=.12
   syncClip(e.target,state)
 }
},{threshold:[0,.12]})
all('video[data-file]').forEach(v=>{
 const button=v.closest('.motion').querySelector('.filmBtn')
 const state={button,visible:false,wanted:!reduce.matches&&!navigator.connection?.saveData}
 button.dataset.shot=button.getAttribute('aria-label').slice(6)
 smallMotion.set(v,state)
 state.film=inlineFilm(v,button,playing=>setIcon(button,playing))
 state.film.stop()
 button.onclick=()=>{state.visible=true;state.wanted=v.paused;syncClip(v,state)}
 filmObserver.observe(v)
})
narrow.addEventListener('change',syncAll)
const entranceStudy=work.querySelector('.entranceStudy')
const featureButtons=all('[data-klus-view]')
for(const button of featureButtons){
 button.addEventListener('click',()=>{
  const detail=button.dataset.klusView==='entrance'
  work.dataset.view=button.dataset.klusView
  entranceStudy.hidden=!detail
  for(const choice of featureButtons)choice.setAttribute('aria-pressed',String(choice===button))
  work.querySelector('.featureTools').hidden=detail
  syncClip(entrance,smallMotion.get(entrance))
 })
}
$('#showKlus').onclick=()=>{
 theatre.showModal()
 syncPlayback()
 syncAll()
 playback.poster=sourceFor(entrance).replace('.mp4','.webp')
 playback.src=sourceFor(entrance)
 playback.currentTime=0
 playback.play().catch(()=>{})
}
theatre.querySelector('button').onclick=()=>theatre.close()
theatre.addEventListener('close',()=>{
 const at=playback.currentTime
 playback.pause()
 playback.removeAttribute('src')
 playback.load()
 if(entrance.readyState>0&&smallMotion.get(entrance).wanted)entrance.currentTime=at>=entrance.duration-.02?0:at
 syncPlayback()
 syncAll()
})
document.addEventListener('visibilitychange',syncAll)
window.addEventListener('pageshow',syncAll)
reduce.addEventListener('change',()=>{
 if(reduce.matches){wanted=false;syncPlayback();updateMark();smallMotion.forEach(s=>s.wanted=false);syncAll()}
 paint()
})
systemsPanel.addEventListener('close',()=>{syncPlayback();syncAll()})
function showCredits(){
 $('#dialogContent').replaceChildren($('#credits').content.cloneNode(true))
 info.showModal()
 info.scrollTop=0
 syncPlayback()
 syncAll()
}
$('[data-credit]').onclick=showCredits
info.querySelector('.dismiss').onclick=()=>info.close()
info.addEventListener('click',e=>{if(e.target===info)info.close()})
info.addEventListener('close',()=>{syncPlayback();syncAll()})
for(const d of all('.acgOverlay'))new MutationObserver(()=>{syncPlayback();syncAll()}).observe(d,{attributes:true,attributeFilter:['open']})
if(location.hash==='#bid'||location.hash==='#federal-inquiry'){
 location.replace(ACG.contactURL(location.hash==='#bid'?'':'federal'))
}
