'use strict'
const footage=$('.reel video'),pause=$('.reel .play')
let wanted=canAutoPlay()
const openingFilm=inlineFilm(footage,pause,running=>playLabel(pause,running,'illustrative footage'))
const phone=matchMedia('(max-width:760px)')
const update=playbackRegion($('.reel'),show=>{
 if(show&&wanted)openingFilm.play(phone.matches?'context-mobile.mp4':'context.mp4')
 else openingFilm.stop()
})
phone.addEventListener('change',update)
pause.onclick=()=>{wanted=footage.paused;update()}
reduced.addEventListener('change',()=>{if(reduced.matches){wanted=false;update()}})
$('#federalEmail').href=ACG.draft('federal',null).href
const profile=$('#copyProfile')
profile.onclick=()=>{
 const ids=many('#registration dl>div').map(row=>row.querySelector('dt').textContent+': '+row.querySelector('dd').textContent)
 ACG.copy(profile,['American Commercial Glass, Inc.','Division 08 glazing subcontractor','Woman-owned',...ids,'Florida CGC #1531993','West Palm Beach, Florida',ACG.mail,'(772) 486-7711'].join('\n'))
}
let timer
for(const btn of many('[data-copy]')){
 const code=btn.textContent,kind=btn.closest('div').querySelector('dt').textContent
 btn.title='Copy '+kind
 btn.onclick=async()=>{
  let copied=false
  try{await navigator.clipboard.writeText(code);copied=true}catch{
   const range=document.createRange()
   range.selectNodeContents(btn)
   const selection=window.getSelection()
   selection.removeAllRanges();selection.addRange(range)
   try{copied=document.execCommand('copy')}catch{}
   if(copied)selection.removeAllRanges()
  }
  $('#confirmation').textContent=copied?kind+' copied':kind+' selected for copying'
  clearTimeout(timer)
  timer=setTimeout(()=>$('#confirmation').textContent='',2500)
 }
}
const details=many('.deliverables details')
for(const row of details)row.addEventListener('toggle',()=>{
 if(row.open)for(const other of details)if(row!==other)other.open=false
})
const flag=$('.banner video'),flagControl=$('.flagToggle')
let showFlag=canAutoPlay()
const flagFilm=inlineFilm(flag,flagControl,running=>playLabel(flagControl,running,'flag footage'))
const watchFlag=playbackRegion($('#contact'),visible=>{
 if(visible&&showFlag)flagFilm.play('../assets/flag-loop.mp4')
 else flagFilm.stop()
})
flagControl.onclick=()=>{showFlag=flag.paused;watchFlag()}
reduced.addEventListener('change',()=>{if(reduced.matches){showFlag=false;watchFlag()}})
