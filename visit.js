'use strict'
const ACG=(()=>{
 const base=new URL('./',document.currentScript.src)
 const path=name=>new URL(name,base).href
 const site=document.body.dataset.section
 const get=id=>document.getElementById(id)
 const mail='connor@acglass.com'
 const phone='(772) 486-7711'
 const picture={privacy:'assets/course.webp',qualifications:'projects/photos/eau-palm-beach-resort-spa-1.webp',materials:'projects/photos/ocean-prime-2.webp',resources:'projects/photos/atlantic-fields-3.webp',contact:'projects/photos/atlantic-fields-1.webp',private:'projects/photos/ocean-prime-2.webp',federal:'federal/florida-night.webp',projects:'projects/photos/klus-lighting-showroom-1.webp',home:'assets/course.webp',systems:'assets/systems/curtain-wide.webp',company:'projects/photos/eau-palm-beach-resort-spa-1.webp'}
 const captions={privacy:'Atlantic Fields  ·  Hobe Sound',qualifications:'Eau Palm Beach Resort & Spa  ·  Manalapan',materials:'Ocean Prime  ·  Fort Lauderdale',resources:'Atlantic Fields  ·  Performance Center',contact:'Atlantic Fields  ·  Hobe Sound',private:'Ocean Prime  ·  Fort Lauderdale',federal:'Florida at night  ·  NASA Earth Observatory',projects:'KLUS Lighting  ·  Vero Beach',home:'Atlantic Fields  ·  Hobe Sound',systems:'Atlantic Fields  ·  Performance Center',company:'Eau Palm Beach Resort & Spa  ·  Manalapan'}
 const localLinks=site==='private'?[['#projects','Private projects'],['#systems','Systems'],['#plans','Pricing']]:
  site==='federal'?[['#registration','Qualifications'],['#projects','Bidding'],['#scope','Scope']]:[]
 const contactPath='contact/'+(['federal','private'].includes(site)?'?division='+site:'')
 const items=[['home','Home',''],['private','Private Division','private/'],['federal','Federal Division','federal/'],['projects','Portfolio','projects/'],['systems','Glazing systems','systems/'],['materials','Materials only','materials/'],['qualifications','Qualifications','qualifications/'],['resources','Estimator resources','resources/'],['company','About ACG','about/'],['contact','Contact',contactPath]]
 function dlg(id,label,html){
  const el=document.createElement('dialog')
  el.id=id;el.className='acgOverlay';el.setAttribute('aria-label',label)
  el.innerHTML=html
  document.body.append(el)
  el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-dismiss]'))el.close()})
  return el
 }
 const directory=dlg('directory','Main menu',`<div class="directoryBody">
  <div class="directoryArt"><img alt="" id="directoryImage"><span id="directoryCaption"></span></div>
  <div class="directoryContent">
   <div class="directoryTop"><a href="${path('')}" aria-label="ACG home"><img src="${path('assets/white.png')}" alt="ACG" width="112"></a>
    <button type="button" class="acgDismiss" data-dismiss autofocus>Close</button></div>
   ${localLinks.length?'<div class="directoryLocal">'+localLinks.map(([href,name])=>'<a href="'+href+'">'+name+'</a>').join('')+'</div>':''}
   <div class="directoryEntries" role="navigation" aria-label="Explore ACG">
    ${items.map(([key,text,href])=>'<a href="'+path(href)+'" data-art="'+key+'" '+(key===site?'aria-current="page"':'')+'>'+text+'</a>').join('')}
   </div>
   <div class="directoryBottom"><a class="acgRule" href="${path(contactPath)}">Invite ACG to bid</a><a href="tel:+17724867711">${phone}</a></div>
  </div></div>`)
 let previous=''
 function showArt(key){
  if(key===previous)return
  previous=key
  const img=new Image()
  img.alt='';img.id='directoryImage';img.src=path(picture[key]||picture.home)
  const reveal=()=>{
    if(key!==previous||!img.naturalWidth)return
    get('directoryImage').replaceWith(img)
    get('directoryCaption').textContent=captions[key]
  }
  img.decode().then(reveal,()=>{if(img.complete)reveal();else img.onload=reveal})
 }
 for(const a of directory.querySelectorAll('[data-art]')){
  a.onclick=()=>directory.close()
  a.onfocus=()=>showArt(a.dataset.art)
  a.onpointerenter=e=>{if(e.pointerType==='mouse')showArt(a.dataset.art)}
 }
 for(const link of directory.querySelectorAll('.directoryLocal a'))link.onclick=()=>directory.close()
 const openers=document.querySelectorAll('[data-directory]')
 for(const trigger of openers){
  trigger.setAttribute('aria-haspopup','dialog')
  trigger.setAttribute('aria-controls','directory')
  trigger.onclick=()=>{
   showArt(site==='home'?'private':site)
   trigger.setAttribute('aria-expanded','true')
   directory.showModal()
   directory.scrollTop=0
  }
 }
 directory.addEventListener('close',()=>openers.forEach(t=>t.setAttribute('aria-expanded','false')))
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
