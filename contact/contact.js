'use strict'
;(()=>{
 const el=id=>document.getElementById(id)
 const types=[...document.querySelectorAll('[data-team]')]
 const packages=[...document.querySelectorAll('.scope button')]
 const fields=[...document.querySelectorAll('#fields input')]
 const saved={private:{},federal:{}}
 const original=new URL(location.href).searchParams
 const rated=original.get('system')==='fire-rated'
 const selected=original.get('division')==='private'?projectRecords.find(p=>p.slug===original.get('project')):null
 const view=original.get('frame')
 const film=view==='film'
 const filmFrame={'atlantic-fields':4,'ocean-prime':2,'klus-lighting-showroom':1,'ifly-miami-indoor-skydiving':1,'gulfside-twelve':1,'wave-food-hall':1}
 const frame=film&&selected&&filmFrame[selected.slug]?filmFrame[selected.slug]:selected&&Number.isInteger(+view)&&+view>=1&&+view<=selected.count?+view:selected?.cover||1
 const context=selected?[selected.name,selected.frames?.[frame-1]||selected.highlight,film?'Film':'Photo '+frame].filter(Boolean).join(' · '):''
 const email=el('email'),copy=el('copyText'),mail=el('copyMail')
 let team='',materials=false,reference='',current
 const isFederal=()=>team==='federal'
 function refresh(){
  const data=Object.fromEntries(fields.map(i=>[i.id,i.value]))
  if(reference)data.reference=reference
  current=ACG.draft(team,materials,data)
  email.href=el('draft').href=current.href
  ACG.resetCopy(copy)
 }
 function updateScope(){
  el('scheduleLink').hidden=isFederal()||!materials
  packages.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(materials))))
  el('instructions').textContent=isFederal()?
    (materials?'We review federal supply requests nationwide. ':'We review federal bids nationwide and install in Florida. ')+
    'Enter public information only. Use the approved channel for drawings and files.':
    materials?'For nationwide delivery, include quantities, glass types, finishes and the date you need materials on site.':
    'For Florida installation, email a link to the plans, specs and latest addenda or invite Connor through BuildingConnected.'
  el('scopeLabel').textContent=isFederal()?'Public glazing scope':materials?'Materials and quantities':'Glazing scope'
  refresh()
 }
 function changeArt(){
  const f=isFederal(),p=team==='private'&&selected?selected:projectRecords.find(p=>p.slug==='atlantic-fields')
  const n=team==='private'&&selected?frame:1
  const source=f?'../assets/flag.webp':'../projects/photos/'+p.slug+'-'+n+'.webp'
  const still=el('detail')
  if(still.getAttribute('src')!==source){
   const next=new Image()
   next.id='detail'
   next.fetchPriority='high'
   next.src=source
   next.style.objectPosition=f||selected&&team==='private'?'center':''
   still.replaceWith(next)
  }
  el('detail').alt=f?'American flag':p.name+' · '+(p.frames?.[n-1]||p.highlight)
  el('caption').textContent=f?'Federal Division':p.name
  el('place').textContent=f?'Qualifications':p.city
  el('view').setAttribute('aria-label',f?'Federal qualifications':'View '+p.name+' project')
  el('view').href=f?'../federal/#registration':'../projects/?project='+p.slug+'&frame='+(team&&film&&selected?'film':n)
 }
 function show(next,focus=false){
  if(team){
   saved[team].materials=materials
   for(const i of fields)saved[team][i.id]=i.value
  }
  team=next==='private'||next==='federal'?next:''
  const f=isFederal()
  el('choose').hidden=!!team
  el('flagCredit').hidden=!f
  el('invite').hidden=!team
  document.body.classList.toggle('writing',!!team)
  if(team){
   const state=saved[team]
   materials=state.materials??(original.get('division')===team&&original.get('package')==='supply')
   for(const i of fields)i.value=state[i.id]??(i.id==='scope'&&rated?'Fire-rated glazing':'')
   el('kind').textContent=f?'Federal bid':'Commercial bid'
   el('projectLabel').textContent=f?'Solicitation no.':'Project name'
   el('companyLabel').textContent=f?'Prime contractor':'Company'
   reference=f?'':context
   el('reference').textContent=reference?'Portfolio reference · '+reference:''
   el('reference').hidden=!reference
   el('pdf').href=f?'../federal/ACG-Federal.pdf?v=17':'../private/ACG-Private.pdf?v=17'
   el('pdf').textContent=f?'Federal capability statement (PDF)':'Private capabilities (PDF)'
   updateScope()
  }else{
   email.href='mailto:'+ACG.mail
   for(const i of fields)i.value=''
   el('draft').removeAttribute('href')
   current=null
  }
  const title=el(team?'kind':'chooseTitle')
  document.title=(team?title.textContent+' invitation':'Contact estimating')+' | American Commercial Glass'
  changeArt()
  if(focus){
   window.scrollTo({top:0,behavior:'instant'})
   title.focus({preventScroll:true})
  }
 }
 const href=key=>ACG.contactURL(key,{materials:!!key&&!!saved[key].materials,rated,project:selected?.slug,frame:film?'film':frame})
 // Staying in Contact keeps both in-progress drafts in memory.
 const directory=el('directory')
 for(const link of directory.querySelectorAll('[data-art="contact"],.directoryBottom .acgRule')){
  link.addEventListener('click',event=>{
   if(event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
   event.preventDefault()
   if(directory.open)directory.close()
   if(team&&link.dataset.art==='contact'){history.pushState(null,'',href(''));show('',true)}
   else{window.scrollTo({top:0,behavior:'instant'});el(team?'kind':'chooseTitle').focus({preventScroll:true})}
  })
 }
 for(const a of [...types,el('switch')]){
  a.addEventListener('click',e=>{
   if(e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   const key=a.dataset.team||''
   history.pushState(null,'',href(key))
   show(key,true)
  })
 }
 packages.forEach((button,i)=>button.onclick=()=>{
  materials=i===1
  saved[team].materials=materials
  history.replaceState(null,'',href(team))
  updateScope()
 })
 fields.forEach(i=>{i.addEventListener('input',refresh);i.addEventListener('change',refresh)})
 mail.onclick=()=>ACG.copy(mail,ACG.mail)
 copy.onclick=()=>{if(current)ACG.copy(copy,current.text)}
 window.addEventListener('popstate',()=>show(new URL(location.href).searchParams.get('division'),true))
 window.addEventListener('pageshow',()=>{if(team)refresh()})
 show(original.get('division'))
})()
