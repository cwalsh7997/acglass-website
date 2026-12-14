'use strict'
// Retain links saved before the divisions had their own pages.
function oldDivisionLink(){
 if(location.hash==='#private'||location.hash==='#federal'){
   location.replace(location.hash.slice(1)+'/')
 }
}
oldDivisionLink()
window.addEventListener('hashchange',oldDivisionLink)
