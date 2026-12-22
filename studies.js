'use strict'
// One project viewer for the private and main galleries. Each caller supplies
// its own project list so filters, order and division boundaries are respected.
ACG.cuts={
 'ocean-prime':'moving','atlantic-fields':'course','klus-lighting-showroom':'klus',
 'wave-food-hall':'storefront','ifly-miami-indoor-skydiving':'interior','gulfside-twelve':'impact'
}
ACG.cutURL=(id,tall)=>{
 const cut=ACG.cuts[id]
 const file=cut==='course'?(tall?'portrait':'course'):cut==='klus'?(tall?'klus-vertical':'klus'):
    'systems/'+cut+(tall?'-phone':'-wide')
 return ACG.path('assets/'+file+'.mp4')
}
ACG.studies=({allJobs,sequence,materials=()=>false})=>{
 const dlg=document.createElement('dialog')
 dlg.id='study';dlg.setAttribute('aria-labelledby','studyTitle')
 dlg.innerHTML=`<div class="studyPage">
  <div class="studyBar" tabindex="-1" autofocus>
   <a href="${ACG.path('')}" aria-label="ACG home"><img src="${ACG.path('assets/white.png')}" alt="ACG"></a>
   <span id="studyLocation"></span><button id="studyExit" class="acgDismiss">Close</button>
  </div>
  <div class="studyMedia">
   <div class="studyScreen">
    <div class="projectCompanion" hidden><img alt="" loading="lazy"><span>Project overview</span></div>
    <img id="studyPhoto" alt="" draggable="false"><video muted playsinline webkit-playsinline loop hidden></video>
    <button class="studyExpand" aria-label="Expand image"><svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.45"><path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/></svg></button>
    <button id="studyPlay" hidden aria-label="Play film"></button>
   </div>
   <div class="studyMediaBar">
    <p id="frameCaption" aria-live="polite" aria-atomic="true"></p>
    <div class="frameControls">
     <button type="button" id="framePrev" aria-label="Previous view">&#8249;</button>
     <button type="button" id="showFrames" aria-controls="frameIndex" aria-expanded="false">All views</button>
     <button type="button" id="frameNext" aria-label="Next view">&#8250;</button>
    </div>
   </div>
   <div id="frameIndex" class="studyReel" role="group" aria-label="Project film and photographs" hidden></div>
  </div>
  <article class="studyDetails">
   <div class="studyHeading">
    <h2 id="studyTitle"></h2>
    <p id="studyPlace"></p>
    <p id="studyGC" hidden></p>
   </div>
   <div class="studyScope">
   <p id="studyDescription"></p>
   <div id="studySystems"></div>
   <div class="studyDocuments">
    <a id="sheetPDF" target="_blank" rel="noopener" class="acgRule">Project sheet (PDF)</a>
    <a id="letterPDF" class="acgRule" target="_blank" rel="noopener" href="${ACG.path('assets/ACG-West-Construction-LOR.pdf')}">GC reference (PDF)</a>
    <a id="casePDF" class="acgRule">Project page</a>
    <button id="copyStudy" class="acgRule">Copy link</button>
   </div>
   <div id="studyReview"></div>
   <a class="acgPrimary" id="studyBid" href="${ACG.path('contact/?division=private')}">Invite ACG to bid</a>
   </div>
   <div class="studyNext"><button id="prevStudy">Previous project</button><button id="nextStudy"><span>Next project</span><strong></strong></button></div>
  </article></div>`
 document.body.append(dlg)
 const node=s=>dlg.querySelector(s), label=(s,t)=>{node(s).textContent=t}
 const screen=node('.studyScreen'),media=node('video'),photo=node('#studyPhoto'),reel=node('.studyReel')
 const closer=node('#studyExit'),zoom=node('.studyExpand'),play=node('#studyPlay'),panel=node('.studyDetails')
 const narrow=matchMedia('(orientation:portrait)'),reduce=matchMedia('(prefers-reduced-motion:reduce)')
 const permitted=()=>!reduce.matches&&!navigator.connection?.saveData
 const player=inlineFilm(media,play,on=>{
  play.setAttribute('aria-label',on?'Pause film':'Play film')
  play.classList.toggle('isRunning',on)
 })
 const homeTitle=document.title
 let deck,active,at=1,auto=false,entry,visible=true,openFrom
 let viewRequest=0,requestedFrame=1,renderedProject=null
 const image=(p,i)=>ACG.path('projects/photos/'+p.slug+'-'+i+'.webp?v=acg26d')
 const cut=()=>ACG.cutURL(active.slug,narrow.matches)
 const sync=()=>{
  if(!dlg.open||!active||!auto||at!==0||!visible||document.hidden||document.querySelector('dialog.acgOverlay[open]'))player.stop()
  else player.play(cut())
 }
 new IntersectionObserver(es=>{visible=es.at(-1).intersectionRatio>.05;sync()},{threshold:[0,.05,.1]}).observe(screen)
 narrow.addEventListener('change',sync)
 reduce.addEventListener('change',()=>{if(reduce.matches){auto=false;sync()}})
 document.addEventListener('visibilitychange',sync)
 for(const d of document.querySelectorAll('dialog.acgOverlay'))new MutationObserver(sync).observe(d,{attributes:true,attributeFilter:['open']})
 play.onclick=()=>{auto=media.paused;visible=true;sync()}
 function remember(){
  const url=new URL(location.href)
  url.searchParams.set('project',active.slug)
  url.searchParams.set('frame',at===0?'film':String(at))
  history.replaceState(history.state,'',url)
 }
 async function display(n,manual=false){
  const film=n===0&&!!ACG.cuts[active.slug]
  const target=film?0:Math.min(active.count,Math.max(1,Number(n)||1))
  const request=++viewRequest
  requestedFrame=target
  if(!film){
   const incoming=new Image()
   incoming.src=image(active,target)
   try{await incoming.decode()}catch{
    if(!incoming.naturalWidth){
     if(request===viewRequest&&dlg.open){
      requestedFrame=at
      label('#frameCaption','Photograph unavailable')
     }
     return
    }
   }
   if(request!==viewRequest||!dlg.open)return
   const portrait=incoming.naturalHeight>incoming.naturalWidth
   screen.classList.toggle('portraitFrame',portrait)
   const companion=node('.projectCompanion')
   const cover=active.cover||1
   const showContext=portrait&&cover!==target
   companion.hidden=!showContext
   if(showContext)companion.querySelector('img').src=image(active,cover)
   screen.style.setProperty('--photo-ratio',incoming.naturalWidth+' / '+incoming.naturalHeight)
   photo.src=incoming.src
   photo.classList.toggle('smallOriginal',incoming.naturalWidth<800||incoming.naturalHeight<335)
  }
  at=target
  auto=film&&(manual||permitted())
  media.hidden=play.hidden=!film
  photo.hidden=film
  const caption=film&&active.slug==='atlantic-fields'?'Golf House · Operable glass wall':active.frames?.[at-1]||active.highlight
  label('#frameCaption',film?'Project film':active.frames?.[at-1] || (active.count>1?'Photo '+at+' of '+active.count:active.highlight))
  const bid=node('#studyBid')
  bid.href=ACG.contactURL('private',{materials:materials(),project:active.slug,frame:film?'film':at})
  node('#copyStudy').disabled=false
  ACG.resetCopy(node('#copyStudy'))
  if(film){
   node('.projectCompanion').hidden=true
   media.setAttribute('aria-label',active.name+' project film')
   media.poster=cut().replace('.mp4','.webp')
  }else{
   photo.alt=at===1&&active.alt?active.alt:active.name+' · '+caption+' · '+at+' of '+active.count
   photo.getAnimations().forEach(animation=>animation.cancel())
   if(manual&&!reduce.matches)photo.animate([{opacity:.7},{opacity:1}],{duration:180,easing:'ease-out'})
  }
  Array.from(reel.children).forEach(b=>{
   const on=Number(b.dataset.at)===at
   b.setAttribute('aria-pressed',String(on))
   if(on)reel.scrollLeft=b.offsetLeft-(reel.clientWidth-b.offsetWidth)/2
  })
  renderedProject=active.slug
  sync();remember()
 }
 function maximize(on){
  dlg.classList.toggle('maximized',on)
  label('#studyExit',on?'Done':'Close')
  zoom.hidden=on
  dlg.scrollTop=0
  closer.focus({preventScroll:true})
  sync()
 }
 function draw(p,frame){
  if(dlg.classList.contains('maximized'))maximize(false)
  player.clear()
  active=p
  node('#studyBid').href=ACG.contactURL('private',{materials:materials(),project:p.slug,frame:frame||p.cover||1})
  node('#copyStudy').disabled=true
  if(renderedProject!==p.slug){
   node('.projectCompanion').hidden=true
   screen.classList.remove('portraitFrame')
   photo.hidden=media.hidden=play.hidden=true
   label('#frameCaption','')
  }
  visible=true
  document.title=p.name+' | American Commercial Glass'
  label('#studyTitle',p.name)
  label('#studyPlace',p.city)
  node('#studyGC').hidden=!p.contractor&&!p.owner_direct
  label('#studyGC',p.contractor?(p.slug==='gulfside-twelve'?'Developer / GC':'General contractor')+' · '+p.contractor:p.owner_direct?'Owner direct':'')
  label('#nextStudy strong',deck[(deck.indexOf(p)+1)%deck.length].name)
  label('#studyDescription',p.scope)
  label('#studySystems',p.systems.join('  ·  '))
  label('#studyLocation',p.market)
  const pdf=node('#sheetPDF'),link=node('#casePDF')
  const isPrivate=privateProjects.some(x=>x.slug===p.slug)
  pdf.hidden=!isPrivate
  if(isPrivate)pdf.href=ACG.path('private/sheets/'+p.slug+'.pdf?v=17')
  link.hidden=p.casePage===null
  if(link.hidden)link.removeAttribute('href')
  else link.href=ACG.path(p.casePage||'projects/'+p.slug+'/')
  node('#letterPDF').hidden=p.slug!=='eau-palm-beach-resort-spa'
  const notes=node('#studyReview')
  notes.replaceChildren()
  if(p.credit)notes.textContent='Photo courtesy of '+p.credit

  if(p.slug==='atlantic-fields'||p.slug==='gulfside-twelve'){
   const a=document.createElement('a')
   a.href=p.slug==='atlantic-fields'?'https://atlanticfieldsclub.com/':'https://gulfside12.com/'
   a.target='_blank';a.rel='noopener';a.textContent='Film courtesy of '+p.name;notes.append(a)
  }
  if(p.slug==='klus-lighting-showroom'){
   const a=document.createElement('a')
   a.href='https://www.cookshellcontractors.com/vero-beach-fl-commercial-shell-contractors-klus-lighting-warehouse'
   a.target='_blank';a.rel='noopener';a.textContent='Aerial photography by Cook Shell Contractors';notes.append(a)
  }
  node('.studyNext').hidden=deck.length<2
  reel.replaceChildren()
  for(let i=ACG.cuts[p.slug]?0:1;i<=p.count;i++){
   const b=document.createElement('button')
   b.dataset.at=String(i)
   if(i===0)b.textContent='Film'
   else{
    const thumb=new Image();thumb.alt='';thumb.loading='lazy';thumb.src=image(p,i);b.append(thumb)
    b.setAttribute('aria-label',[p.frames?.[i-1],'Photograph '+i+' of '+p.count].filter(Boolean).join(', '))
   }
   b.onclick=()=>display(i,true)
   reel.append(b)
  }
  node('.frameControls').hidden=reel.children.length<2
  reel.hidden=true
  node('#showFrames').setAttribute('aria-expanded','false')
  node('#showFrames').textContent='All views'
  const initial=frame==='film'?0:Number(frame)
  display(ACG.cuts[p.slug]&&permitted()&&(!frame||frame==='film')?0:initial||p.cover||1)
  dlg.scrollTop=panel.scrollTop=0
  node('.studyBar').focus({preventScroll:true})
 }
 function show(p,preferred,frame,restored=false){
  if(!p)return
  deck=preferred?.includes(p)?preferred:allJobs
  if(!dlg.open){
   openFrom=document.activeElement
   entry=document.title||homeTitle
   if(!restored)history.pushState({study:true},'',location.href)
   dlg.showModal()
  }
  draw(p,frame)
 }
 const change=d=>draw(deck[(deck.indexOf(active)+deck.length+d)%deck.length])
 node('#prevStudy').onclick=()=>change(-1)
 node('#nextStudy').onclick=()=>change(1)
 node('#copyStudy').onclick=e=>ACG.copy(e.currentTarget,location.href)
 zoom.onclick=()=>maximize(true)
 const exit=()=>{
  if(dlg.classList.contains('maximized')){maximize(false);return}
  if(history.state?.study){history.back();return}
  const u=new URL(location.href)
  u.searchParams.delete('project');u.searchParams.delete('frame')
  history.replaceState(history.state,'',u)
  dlg.close()
 }
 closer.onclick=exit
 dlg.oncancel=e=>{e.preventDefault();exit()}
 dlg.onclose=()=>{
  if(dlg.open)return
  ++viewRequest
  auto=false;player.clear();document.title=entry;active=null;renderedProject=null
  dlg.classList.remove('maximized')
  if(openFrom?.isConnected)openFrom.focus({preventScroll:true})
 }
 const step=d=>{
   const frames=[...reel.children].map(b=>Number(b.dataset.at))
   if(frames.length>1)display(frames[(frames.indexOf(requestedFrame)+frames.length+d)%frames.length],true)
 }
 node('#framePrev').onclick=()=>step(-1)
 node('#frameNext').onclick=()=>step(1)
 node('#showFrames').onclick=e=>{
  reel.hidden=!reel.hidden
  e.currentTarget.setAttribute('aria-expanded',String(!reel.hidden))
  e.currentTarget.textContent=reel.hidden?'All views':'Hide views'
  if(!reel.hidden){
   const chosen=reel.querySelector('[aria-pressed=true]')
   if(chosen)reel.scrollLeft=chosen.offsetLeft-(reel.clientWidth-chosen.offsetWidth)/2
  }
 }
 dlg.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();step(e.key==='ArrowLeft'?-1:1)
  if(reel.contains(e.target))reel.querySelector('[data-at="'+requestedFrame+'"]')?.focus({preventScroll:true})
 })
 let touch
 screen.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true})
 screen.addEventListener('touchend',e=>{
  if(!touch||e.touches.length)return
  const x=e.changedTouches[0].clientX-touch.clientX,y=e.changedTouches[0].clientY-touch.clientY
  if(Math.abs(x)>38&&Math.abs(x)>Math.abs(y)*1.4)step(x<0?1:-1)
  touch=null
 },{passive:true})
 function restore(){
  const url=new URL(location.href),slug=url.searchParams.get('project'),f=url.searchParams.get('frame')
  const golf=slug==='atlantic-fields-golf-house'
  const p=allJobs.find(p=>p.slug===(golf?'atlantic-fields':slug))
  const seq=sequence()
  if(p&&(url.searchParams.get('collection')!=='Private Division'||seq.includes(p))){
   show(p,seq,f==='film'||/^\d+$/.test(f)&&+f>=1?f:golf?'4':null,true)
  }else if(dlg.open)dlg.close()
 }
 window.addEventListener('popstate',restore)
 return {show,restore}
}
