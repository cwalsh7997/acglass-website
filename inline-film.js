'use strict'
// Each film owns its play request. The page decides if it should run, independent
// of whether the browser has granted that request or is still buffering it.
function inlineFilm(video,button,status){
 let requested=false, file='', revision=0, pending=false, retries=0, timer, watchdog, pauseTimer
 let localURL='', download=null, triedDownload=false, gestureRequired=false
 video.defaultMuted=true
 video.muted=true
 video.playsInline=true
 video.setAttribute('webkit-playsinline','')
 const ready=()=>requested&&!document.hidden&&!video.ended&&Array.from(document.querySelectorAll('dialog[open]')).every(d=>d.contains(video))
 const report=()=>status(requested&&!video.paused&&!video.ended&&!video.error)
 const cancel=()=>{
  clearTimeout(pauseTimer)
  ++revision
  pending=false
  clearTimeout(timer)
  clearTimeout(watchdog)
  if(download){download.abort();download=null;triedDownload=false}
 }
 function stop(immediate=false){
  cancel()
  requested=false
  video.autoplay=false
  // Pausing before WebKit reports any buffered media can block the first
  // menu paint. Only muted background footage may finish buffering here.
  const deadline=performance.now()+5000
  function pause(){
   if(video.paused||requested)return
   if(!immediate&&video.muted&&!video.buffered.length&&!document.hidden&&
      performance.now()<deadline&&document.querySelector('#directory[open]')){
    pauseTimer=setTimeout(pause,200)
    return
   }
   video.pause()
  }
  pause()
  report()
 }
 function release(){
  if(localURL)URL.revokeObjectURL(localURL)
  localURL=''
  triedDownload=false
 }
 function clear(){
  stop(true)
  release()
  file=''
  if(video.hasAttribute('src')){
   video.removeAttribute('src')
   video.load()
  }
  video.removeAttribute('poster')
 }
 function cue(url,preload='auto'){
  if(url===file)return
  cancel()
  release()
  retries=0
  file=url
  video.preload=preload
  video.poster=url.replace(/\.mp4(\?.*)?$/,'.webp').replace(/flag-loop\.webp$/,'flag.webp')
  // Reuse the responsive source already selected by the HTML parser.
  const sources=Array.from(video.querySelectorAll('source'))
  const selected=video.hasAttribute('src')?video.src:
   sources.length&&(video.currentSrc||sources.find(s=>matchMedia(s.media||'all').matches)?.src)
  if(selected!==new URL(url,document.baseURI).href||video.error||video.networkState===3)video.src=url
 }
 // Some in-app browsers fail the media range request. Only after a failed
 // start, fetch the same local MP4 once as a complete file for that element.
 async function recover(){
  if(!ready()||download||!file)return
  if(triedDownload||navigator.connection?.saveData){report();return}
  // Validate the returned media before replacing the native request.
  triedDownload=true
  const task=download=new AbortController()
  const position=video.currentTime
  try{
   const response=await fetch(file,{mode:'same-origin',signal:task.signal})
   if(!response.ok)throw Error('Video unavailable')
   const bytes=await response.blob()
   if(download!==task||!ready())return
   if(await bytes.slice(4,8).text()!=='ftyp')throw Error('Invalid MP4')
   if(download!==task||!ready())return
   localURL=URL.createObjectURL(bytes.slice(0,bytes.size,'video/mp4'))
   download=null
   cancel()
   video.src=localURL
   if(position>0)video.currentTime=position
   start()
  }catch{
   if(task===download){download=null;report()}
  }
 }
 function retry(){
  if(!ready()||!video.paused||pending||download||video.error)return
  report()
  if(retries>=2)return
  clearTimeout(timer)
  timer=setTimeout(()=>{if(ready()&&video.paused)start()},++retries===1?180:800)
 }
 function start(){
  if(!ready()||download||!file)return
  if(video.error){recover();return}
  if(!video.paused&&video.readyState>=2){report();return}
  const ticket=++revision
  pending=true
  clearTimeout(timer)
  clearTimeout(watchdog)
  // Restore inline autoplay after a scroll, tab switch or dialog.
  video.playsInline=true
  video.preload='auto'
  video.autoplay=true
  if(video.readyState===0){
   watchdog=setTimeout(()=>{if(ready()&&!video.readyState)recover()},9000)
  }
  const rejected=err=>{
   if(ticket!==revision)return
   pending=false
   if(!ready()||!video.paused)return
   report()
   if(err.name==='NotAllowedError'){
    gestureRequired=true
    clearTimeout(watchdog)
   }else if(video.error||err.name==='NotSupportedError')recover()
   else retry()
  }
  try{video.play()?.catch(rejected)}catch(err){rejected(err)}
 }
 function play(url){
  clearTimeout(pauseTimer)
  if(video.error&&triedDownload&&!download)clear()
  if(!requested)retries=0
  requested=true
  cue(url)
  if(video.ended)video.currentTime=0
  start()
 }
 video.addEventListener('playing',()=>{
  if(!ready()){stop();return}
  cancel()
  retries=0
  report()
 })
 video.addEventListener('canplay',()=>{
  clearTimeout(watchdog)
  if(ready()&&video.paused&&!pending)start()
 })
 video.addEventListener('pause',()=>{report();retry()})
 video.addEventListener('error',()=>{report();recover()})
 // An explicit pause is sticky. A browser refusal isn't. A permitted tap
 // should work immediately, including the very first touch inside a webview.
 function gesture(event){
  if(!ready()||!video.paused||!event.isTrusted||button.contains(event.target))return
  if(event.type==='keydown'&&!['Enter',' '].includes(event.key))return
  if(!video.muted||event.target.closest?.('input,textarea,select'))return
  start()
 }
 const events=new AbortController()
 const signal=events.signal
 for(const type of ['touchend','click','keydown'])document.addEventListener(type,gesture,{capture:true,passive:true,signal})
 window.addEventListener('pageshow',()=>{if(ready()&&video.paused)start()},{signal})
 function destroy(){events.abort();clear()}
 return {play,stop,cue,clear,destroy,get file(){return file},get gestureRequired(){return gestureRequired}}
}
