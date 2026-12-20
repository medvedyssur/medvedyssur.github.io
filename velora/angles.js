const lounge = document.querySelector('.lounge')
const full = lounge.querySelector('img')
let activeGallery
function swipe(node, step){
 let start
 node.addEventListener('touchstart', e=>{
   start=e.touches.length===1 ? e.touches[0] : null
 },{passive:true})
 node.addEventListener('touchend', e=>{
   if(!start)return
   const x=e.changedTouches[0].clientX-start.clientX
   const y=e.changedTouches[0].clientY-start.clientY
   if(Math.abs(x)>Math.max(45,Math.abs(y)*1.5)){
     if(e.cancelable)e.preventDefault()
     step(x<0?1:-1)
   }
   start=null
 },{passive:false})
}
document.querySelectorAll('.angles').forEach(panel=>{
 const choices=[...panel.querySelectorAll('.angles-row button')]
 const preview=panel.querySelector('.enlarge img')
 let current=0
 function paint(index){
   current=(index+choices.length)%choices.length
   choices.forEach((item,i)=>item.setAttribute('aria-pressed',String(i===current)))
   const chosen=choices[current].querySelector('img')
   for(const image of [preview,full]){
     image.src=chosen.src
     image.alt=chosen.alt
     if(!matchMedia('(prefers-reduced-motion:reduce)').matches)image.animate([{opacity:.55},{opacity:1}],{duration:280})
   }
   panel.querySelector('output').textContent='0'+(current+1)+' / 03'
   lounge.querySelector('output').textContent=chosen.alt+' · '+(current+1)+'/3'
 }
 choices.forEach((choice,i)=>choice.onclick=()=>paint(i))
 const move=step=>paint(current+step)
 panel.querySelector('.enlarge').onclick=()=>{
  activeGallery=move
  paint(current)
  lounge.showModal()
 }
 swipe(preview,move)
 panel.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    move(e.key==='ArrowRight'?1:-1)
    choices[current].focus({preventScroll:true})
  }
 }
})
swipe(full,delta=>activeGallery(delta))
lounge.querySelector('.exit').onclick=()=>lounge.close()
lounge.querySelector('.prev').onclick=()=>activeGallery(-1)
lounge.querySelector('.next').onclick=()=>activeGallery(1)
lounge.onkeydown=e=>{
 if(e.key==='ArrowRight')activeGallery(1)
 if(e.key==='ArrowLeft')activeGallery(-1)
}
const overall=document.querySelector('.overview')
const zones=[...document.querySelectorAll('#zones button')]
const tables=[...document.querySelectorAll('.space')]
function viewZone(seat){
 overall.hidden=seat!==-1
 zones.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===seat+1)))
 tables.forEach((panel,i)=>panel.hidden=i!==seat)
}
zones.forEach((tab,i)=>tab.onclick=()=>viewZone(i-1))
overall.querySelectorAll('[data-pick]').forEach(button=>button.onclick=()=>{
 const seat=Number(button.dataset.pick)
 viewZone(seat)
 zones[seat+1].focus({preventScroll:true})
})
overall.querySelector('.expand-room').onclick=()=>{
 const allViews=[...document.querySelectorAll('.angles-row img')]
 let n=allViews.findIndex(img=>img.src===overall.querySelector('img').src)
 activeGallery=offset=>{
   n=(n+offset+allViews.length)%allViews.length
   full.src=allViews[n].src
   full.alt=allViews[n].alt
   lounge.querySelector('output').textContent=full.alt+' · '+(n+1)+'/'+allViews.length
 }
 activeGallery(0)
 lounge.showModal()
}
