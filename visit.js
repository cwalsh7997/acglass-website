'use strict'
const ACG=(()=>{
 const base=new URL('./',document.currentScript.src)
 const path=name=>new URL(name,base).href
 const site=document.body.dataset.section
 const mail='connor@acglass.com'
 const directory=document.createElement('dialog')
 directory.id='directory'
 directory.className='acgOverlay'
 directory.setAttribute('aria-label','Main menu')
 const current=key=>key===site?' aria-current="page"':''
 const arrow='<svg aria-hidden="true" viewBox="0 0 32 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M1 12H30M19 1L30 12 19 23"/></svg>'
 directory.innerHTML=`<div class="menuFrame">
  <div class="menuBar">
   <img src="${path('assets/white.png')}" alt="American Commercial Glass" width="338" height="72">
   <button type="button" data-dismiss autofocus aria-label="Close menu">
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"><path d="M2 2L22 22M22 2L2 22"/></svg>
   </button>
  </div>
  <div role="navigation" aria-label="Main" class="menuRoutes">
   <a class="menuDivision menuPrivate" href="${path('private/')}"${current('private')}>
    <span>Private Division</span>${arrow}
   </a>
   <a class="menuDivision menuFederal" href="${path('federal/')}"${current('federal')}>
    <span>Federal Division</span>${arrow}
   </a>
   <div class="menuLinks">
    <a href="${path('')}"${current('home')}>Home</a>
    <a href="${path('projects/')}"${current('projects')}>Portfolio</a>
    <a href="${path('about/')}"${current('about')}>About</a>
    <a href="https://shop.acglass.com/">Shop glass</a>
   </div>
  </div>
 </div>`
 document.body.append(directory)
 let opener
 directory.querySelector('[data-dismiss]').onclick=()=>directory.close()
 for(const link of directory.querySelectorAll('a')){
  link.addEventListener('click',e=>{
   if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)directory.close()
  })
 }
 for(const trigger of document.querySelectorAll('[data-directory]')){
  trigger.setAttribute('aria-haspopup','dialog')
  trigger.setAttribute('aria-controls','directory')
  trigger.onclick=event=>{
   opener=trigger
   directory.classList.toggle('pointerOpen',event.detail>0)
   trigger.setAttribute('aria-expanded','true')
   directory.showModal()
   directory.scrollTop=0
  }
 }
 directory.addEventListener('keydown',()=>directory.classList.remove('pointerOpen'))
 directory.addEventListener('close',()=>{
  if(!opener||directory.open)return
  opener.setAttribute('aria-expanded','false')
  opener.focus({preventScroll:true})
  opener=null
 })
 // Only a public project key, a frame number and the scope selection travel
 // between pages. Anything a visitor types is kept in the current document.
 function contactURL(division='',options={}){
  const url=new URL(path('contact/'))
  if(['private','federal'].includes(division))url.searchParams.set('division',division)
  if(options.materials)url.searchParams.set('package','supply')
  if(options.rated)url.searchParams.set('system','fire-rated')
  if(division==='private'&&options.project){
   url.searchParams.set('project',options.project)
   url.searchParams.set('frame',String(options.frame||'film'))
  }
  return url.href
 }
 function draft(division,materials=false,data={}){
  const federal=division==='federal'
  const scope=materials==null?'':materials?'Materials only':'Supply and installation'
  const subject=[(federal?'Federal':'Commercial')+' glazing bid invitation',scope,data.project?.trim().replace(/[\r\n]/g,' ')].filter(Boolean).join(' | ')
  const line=(label,value)=>label+': '+(value?.trim()||'')
  const body=[
   line(federal?'Prime contractor':'Company',data.company),
   line(federal?'Public solicitation number':'Project',data.project),
   line('Location',data.location),
   line('Bid due, including time zone',data.deadline),
   line(materials===null?'Package (supply and installation or materials only)':'Package',scope),
   line(federal?'Public glazing scope':materials?'Materials and quantities':'Glazing scope',data.scope),
   ...(!federal&&data.reference?[line('ACG project reference',data.reference)]:[]),
   ...(federal?[]:materials?['Opening schedule, glass types and finishes: ','Delivery location and need date: ']:['Target installation date: ']),
   ...(federal?['Contact for approved document access: ','','Please keep controlled details and attachments out of email.']:['Link to plans, specs and latest addenda: '])
  ].join('\r\n')
  return {href:'mailto:'+mail+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body),text:subject+'\r\n\r\n'+body}
 }
 const timers=new WeakMap()
 function resetCopy(button){
  clearTimeout(timers.get(button))
  if(button.dataset.resting)button.textContent=button.dataset.resting
 }
 async function copy(button,value){
  if(!button.dataset.resting)button.dataset.resting=button.textContent
  resetCopy(button)
  try{
   await navigator.clipboard.writeText(value)
   button.textContent='Copied'
   timers.set(button,setTimeout(()=>resetCopy(button),2400))
  }catch{
   const host=button.closest('dialog')||document.body
   const pane=document.createElement('dialog')
   pane.className='copyManual';pane.setAttribute('aria-label','Copy to clipboard')
   pane.innerHTML='<label>Select and copy<textarea readonly rows="9"></textarea></label><button>Close</button>'
   host.append(pane)
   const field=pane.querySelector('textarea')
   field.value=value;pane.querySelector('button').onclick=()=>pane.close()
   pane.onclose=()=>pane.remove()
   pane.showModal();field.focus();field.select()
  }
 }
 return {mail,contactURL,draft,copy,resetCopy,path}
})()
