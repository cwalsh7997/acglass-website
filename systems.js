'use strict'
;(()=>{
 const stage=$('.systemStage'),frames=all('.exposure'),keys=all('.takes button')
 const head=$('#scopeTitle'),details=$('#systemDetails'),control=$('#systemToggle')
 const panel=$('#systemsPanel'),back=$('.goIndex'),progress=$('.elapsed')
 const chapters=[
  ['Ocean Prime','Fort Lauderdale, FL','ocean-prime','We furnished and installed one Euro-Wall opening here. It connects the dining room to the waterfront terrace.'],
  ['Atlantic Fields','Hobe Sound, FL','atlantic-fields','At the Performance Center the curtain wall runs the full height of the fitness floor, then turns the corner.'],
  ['Gulfside Twelve','Fort Myers Beach, FL','gulfside-twelve','PGT impact windows and glazed doors line the balconies of this beachfront condominium.'],
  ['Wave Food Hall','Cocoa Beach, FL','wave-food-hall','Two stories of glass wrap the corner on Atlantic Avenue. Inside, ESWindows storefronts divide the food hall.'],
  ['iFLY Miami','Miami, FL','ifly-miami-indoor-skydiving','We glazed the building exterior and the flight chamber. The panels around the tunnel curve so spectators can see the flyer from every side.'],
  ['Atlantic Fields','Hobe Sound, FL','atlantic-fields','At the Golf House, the window wall looks out over the course. In the dining room, handwheels raise the lower panels to open the room to the terrace.']
 ].map(([job,city,slug,copy],i)=>({job,city,slug,copy,name:keys[i].textContent,id:keys[i].dataset.system}))
 const base=i=>'assets/systems/'+chapters[i].id
 const filmFile=i=>base(i)+(narrow.matches?'-phone':'-wide')+'.mp4'
 const reducedData=!!navigator.connection?.saveData
 const item=frame=>frame.querySelector('video')
 const count=keys.length
 let current=0,layer=0,inside=false,want=!reduce.matches&&!reducedData
 let ticker,changed=0,primed=false,gesture=null,cancelClick=false
 const active=()=>item(frames[layer])
 const running=()=>want&&inside&&!document.hidden&&!document.querySelector('dialog[open]')&&!clean
 const toggleUI=playing=>{
   control.classList.toggle('running',playing)
   label(control,(playing?'Pause':'Play')+' glazing films')
   $('.systemTitle').setAttribute('aria-live',playing?'off':'polite')
 }
 const films=frames.map(frame=>inlineFilm(item(frame),control,playing=>{
   if(frame===frames[layer])toggleUI(playing)
 }))
 // The hidden layer can buffer, but must never start automatically.
 films.forEach(film=>film.stop())
 function prepare(frame,i,preload){
  films[frames.indexOf(frame)].cue(filmFile(i),preload)
 }
 function poster(frame,i){
  const img=frame.querySelector('img')
  frame.querySelector('source').srcset=base(i)+'-phone.webp'
  img.loading='eager'
  img.src=base(i)+'-wide.webp'
 }
 function mark(){
  cancelAnimationFrame(ticker)
  const v=active()
  const part=clamp(v.currentTime/(v.duration||8))||0
  progress.style.strokeDashoffset=String(1-part)
  if(!v.paused&&running()){
   if(part>=.66&&!primed&&!reducedData&&!films[layer].gestureRequired){
    primed=true
    prepare(frames[1-layer],(current+1)%count,'auto')
   }
   ticker=requestAnimationFrame(mark)
  }
 }
 function sync(){
  if(!running()){
   films[layer].stop()
   cancelAnimationFrame(ticker)
   return
  }
  films[layer].play(filmFile(current))
 }
 function paintLabels(){
  const c=chapters[current]
  const name=document.createElement('span')
  name.textContent=c.name
  head.replaceChildren(name)
  head.setAttribute('aria-label',c.name+' details')
  details.querySelector('.job').textContent=c.job
  const town=details.querySelector('.town')
  const state=document.createElement('span')
  state.textContent=', FL'
  town.replaceChildren(c.city.replace(/, FL$/,''),state)
  details.setAttribute('aria-label',c.job+', '+c.city+' project details')
  keys.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)))
  if(!reduce.matches&&changed){
   details.getAnimations().forEach(a=>a.cancel())
   const ease={duration:680,easing:'cubic-bezier(.18,.77,.22,1)'}
   name.animate([{opacity:0,transform:'translateY(.22em)',clipPath:'inset(0 0 85%)'},{opacity:1,transform:'none',clipPath:'inset(-.18em)'}],ease)
   details.animate([{opacity:0},{opacity:1}],{...ease,delay:88,fill:'backwards'})
  }
 }
 let chosen=false
 function select(index,direction=1,auto=false){
  chosen=!auto
  const target=(index+count)%count
  if(target===current){
    if(active().readyState)active().currentTime=0
    if(active().paused)sync()
    mark()
    return
  }
  const from=frames[layer]
  const id=++changed
  // On players requiring interaction, continue with the element the visitor
  // activated. Changing to a second element could require another tap.
  const reuse=films[layer].gestureRequired
  films[layer].stop()
  cancelAnimationFrame(ticker)
  current=target
  if(!reuse)layer=1-layer
  const next=frames[layer]
  primed=false
  progress.style.strokeDashoffset='1'
  if(films[layer].file!==filmFile(current)){
    if(!running())films[layer].clear()
  }else if(active().readyState)active().currentTime=0
  frames.forEach(el=>el.getAnimations().forEach(a=>a.cancel()))
  poster(next,current)
  if(reuse){
   from.style.opacity=''
   from.style.zIndex=''
   paintLabels()
   sync()
   return
  }
  next.classList.add('current')
  from.classList.remove('current')
  // Keep the previous composition in place while the incoming frame decodes.
  const img=next.querySelector('img')
  from.style.opacity='1'
  from.style.zIndex='2'
  next.style.opacity=''
  next.style.zIndex=''
  const reveal=()=>{
   if(id!==changed||!from.style.zIndex)return
   from.style.opacity=''
   from.style.zIndex=''
   if(!reduce.matches){
    const ease={duration:auto?720:620,easing:'cubic-bezier(.19,.68,.2,1)'}
    from.animate([{opacity:1,zIndex:2},{opacity:0,zIndex:2}],ease)
    next.animate([{transform:auto?'scale(1.03)':'translateX('+direction*4+'%) scale(1.05)'},{transform:'none'}],ease)
   }
  }
  img.decode().then(reveal,reveal)
  setTimeout(reveal,450)
  paintLabels()
  sync()
 }
 for(const frame of frames){
  const v=item(frame)
  v.addEventListener('playing',()=>{
    if(v!==active()||!running()){films[frames.indexOf(frame)].stop();return}
    toggleUI(true)
    mark()
  })
  v.addEventListener('ended',()=>{if(v===active()&&running()){if(chosen){v.currentTime=0;sync()}else select(current+1,1,true)}})
 }
 control.onclick=()=>{want=active().paused;inside=true;sync()}
 keys.forEach((b,i)=>b.onclick=()=>{inside=true;select(i,i<current?-1:1)})
 stage.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  const destination={ArrowRight:current+1,ArrowLeft:current-1,Home:0,End:count-1}[e.key]
  if(destination===undefined)return
  e.preventDefault()
  select(destination,destination<current?-1:1)
  if(keys.includes(e.target))keys[current].focus({preventScroll:true})
 })
 stage.addEventListener('focusin',e=>{
  if(e.target.matches(':focus-visible')&&e.target!==control&&want){
   want=false;sync()
  }
 })
 // Let vertical movement scroll the page and the two-finger gesture zoom normally.
 function endSwipe(e){
  if(!gesture||e.pointerId!==gesture.id)return
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y
  gesture=null
  if(e.type==='pointercancel'||Math.abs(dx)<38||Math.abs(dx)<1.25*Math.abs(dy))return
  cancelClick=true
  setTimeout(()=>{cancelClick=false},350)
  const direction=dx<0?1:-1
  inside=true
  select(current+direction,direction)
 }
 stage.addEventListener('pointerdown',e=>{
   cancelClick=false
   gesture=e.isPrimary&&e.button===0?{id:e.pointerId,x:e.clientX,y:e.clientY}:null
 })
 stage.addEventListener('pointerup',endSwipe)
 stage.addEventListener('pointercancel',endSwipe)
 stage.addEventListener('click',e=>{if(cancelClick&&e.detail){e.stopPropagation();e.preventDefault()}},true)
 const list=$('.chapters')
 chapters.forEach((c,i)=>{
   const b=document.createElement('button'),im=new Image()
   im.alt='';im.loading='lazy';im.src=base(i)+'-index.webp'
   b.append(im,c.name)
   b.onclick=()=>{
    panel.close()
    select(i,i<current?-1:1)
    if(stage.getBoundingClientRect().top>40||stage.getBoundingClientRect().bottom<innerHeight*.6){
     stage.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'})
    }
   }
   list.append(b)
 })
 function showPanel(index){
  const c=chapters[current]
  $('.systemList').hidden=!index
  $('.systemScope').hidden=index
  back.hidden=index
  $('#panelTitle').textContent=index?'Glazing systems':c.name
  $('.panelArt img').src=base(current)+'-phone.webp'
  $('.creditLine').textContent=c.job+' · '+c.city
  $('.scopeCopy').textContent=c.copy
  const frame=[2,3,1,1,1,6][current]
  $('#systemProject').href='projects/?project='+c.slug+'&frame='+frame
  $('#systemBid').href=ACG.contactURL('private',{project:c.slug,frame})
  $('#related').href='projects/?systems='+encodeURIComponent(c.name)
  Array.from(list.children).forEach((el,i)=>el.setAttribute('aria-pressed',String(i===current)))
  if(!panel.open)panel.showModal()
  else panel.querySelector('.dismiss').focus({preventScroll:true})
  panel.scrollTop=0
  sync();syncPlayback();syncAll()
 }
 $('#showIndex').onclick=back.onclick=()=>showPanel(true)
 head.onclick=details.onclick=()=>showPanel(false)
 panel.querySelector('.dismiss').onclick=()=>panel.close()
 panel.addEventListener('click',e=>{if(e.target===panel)panel.close()})
 for(const dlg of [panel,info,theatre,...all(".acgOverlay")])new MutationObserver(sync).observe(dlg,{attributes:true,attributeFilter:['open']})
 document.addEventListener('visibilitychange',sync)
 window.addEventListener('pageshow',sync)
 narrow.addEventListener('change',()=>{
   primed=false
   if(!running())films[layer].clear()
   progress.style.strokeDashoffset='1'
   sync()
 })
 reduce.addEventListener('change',()=>{if(reduce.matches){want=false;sync()}})
 paintLabels()
 toggleUI(false)
 new IntersectionObserver((entries,observer)=>{
   if(!entries.some(e=>e.isIntersecting))return
   if(want)prepare(frames[layer],current,'metadata')
   observer.disconnect()
 },{rootMargin:'240px 0px'}).observe(stage)
 new IntersectionObserver(entries=>{
   const last=entries[entries.length-1]
   const shown=last.isIntersecting&&last.intersectionRatio>=.15
   if(!shown)chosen=false
   if(shown!==inside){inside=shown;sync()}
 },{threshold:[0,.15]}).observe(stage)
})()
