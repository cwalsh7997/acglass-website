'use strict'
;(()=>{
 const copy=document.getElementById('companyCopy')
 if(copy)copy.addEventListener('click',()=>{
  const ids=Array.from(document.querySelectorAll('#identifiers div'),item=>item.firstElementChild.textContent+' '+item.lastElementChild.textContent)
  ACG.copy(copy,['American Commercial Glass, Inc.','Division 08 | Glass and glazing','Woman-owned','West Palm Beach, FL',...ids,'Connor Walsh, President',ACG.mail,'(772) 486-7711','Florida installation | Nationwide material supply and federal inquiries | Coverage confirmed per job'].join('\n'))
 })
 const search=document.getElementById('locate')
 if(!search)return
 const market=document.getElementById('marketChoice')
 search.parentElement.hidden=false
 const rows=[...document.querySelectorAll('.buyEntry')].map(row=>[row,[...row.children].map(el=>el.textContent).join(' ').concat(' ',row.dataset.terms).toLowerCase().replace(/\u2019/g,"'")])
 const filter=()=>{
  const words=search.value.toLowerCase().replace(/\u2019/g,"'").trim().split(/\s+/)
  let visible=0
  for(const [row,line] of rows){
    row.hidden=!!market.value&&row.dataset.market!==market.value||!words.every(word=>line.includes(word))
    if(!row.hidden)visible++
  }
  document.getElementById('result').textContent=visible?visible+(visible===1?' project':' projects'):'No matches. Try a city or system.'
 }
 search.oninput=market.onchange=filter
 window.addEventListener('pageshow',filter)
 filter()
})()
