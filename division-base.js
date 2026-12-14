'use strict'
const $=s=>document.querySelector(s), many=s=>[...document.querySelectorAll(s)]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const canAutoPlay=()=>!reduced.matches && !navigator.connection?.saveData
const credits=$('.credits')
for(const button of many('[data-credits]'))button.onclick=()=>{credits.showModal();credits.scrollTop=0}
credits.querySelector('.close').onclick=()=>credits.close()
credits.addEventListener('click',e=>{
 const b=credits.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)credits.close()
})
function swipe(el,change){
 let start
 el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
 el.addEventListener('touchend',e=>{
  if(!start||e.touches.length)return
  const x=e.changedTouches[0].clientX-start.clientX,y=e.changedTouches[0].clientY-start.clientY
  if(Math.abs(x)>38&&Math.abs(x)>1.35*Math.abs(y))change(x<0?1:-1)
  start=null
 },{passive:true})
}
function playLabel(button,playing,film){
 button.classList.toggle('hold',!playing)
 button.title=(playing?'Pause ':'Play ')+film
 button.setAttribute('aria-label',button.title)
}
function playbackRegion(element,sync) {
 const rect=element.getBoundingClientRect()
 let inFrame=Math.min(innerHeight,rect.bottom)-Math.max(0,rect.top)>=rect.height*.1
 const refresh=()=>sync(inFrame&&!document.hidden&&!$('dialog[open]'))
 new IntersectionObserver(entries=>{
  inFrame=entries[entries.length-1].intersectionRatio>=.1
  refresh()
 },{threshold:[0,.1]}).observe(element)
 document.addEventListener('visibilitychange',refresh)
 document.addEventListener('fullscreenchange',refresh)
 window.addEventListener('pageshow',refresh)
 for(const dlg of many('dialog'))new MutationObserver(refresh).observe(dlg,{attributes:true,attributeFilter:['open']})
 refresh()
 return refresh
}
// The navigation returns on an upward scroll, leaving the films unobstructed.
const headBar=$('.head')
const measureHead=()=>document.documentElement.style.setProperty('--division-head',headBar.offsetHeight+'px')
measureHead()
new ResizeObserver(measureHead).observe(headBar)
let prior=window.scrollY
window.addEventListener('scroll',()=>{
 const y=Math.max(0,window.scrollY)
 const section=document.querySelector('main section:target')
 const atAnchor=section&&Math.abs(section.getBoundingClientRect().top-headBar.offsetHeight)<4
 if(atAnchor||y<120||y<prior-8)headBar.classList.remove('depart')
 else if(y>prior+12)headBar.classList.add('depart')
 if(Math.abs(y-prior)>12)prior=y
},{passive:true})
headBar.addEventListener('focusin',()=>headBar.classList.remove('depart'))
