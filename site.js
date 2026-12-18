'use strict';
const one=(s,r=document)=>r.querySelector(s);
const all=(s,r=document)=>Array.from(r.querySelectorAll(s));
const menu=one('#menu'),burger=one('.burger'),lang=one('.lang');
function openNav(show){
  menu.classList.toggle('expanded',show);
  burger.setAttribute('aria-expanded',String(show));
}
burger.addEventListener('click',()=>openNav(!menu.classList.contains('expanded')));
document.addEventListener('click',e=>{
  if(!burger.contains(e.target))openNav(false);
  if(!lang.contains(e.target))lang.open=false;
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(lang.open){lang.open=false;one('summary',lang).focus();}
    if(menu.classList.contains('expanded')){openNav(false);burger.focus();}
  }
});
one('#copy')?.addEventListener('click',async e=>{
  const b=e.currentTarget,feedback=one('[role=status]',b.closest('.contact'));
  try{await navigator.clipboard.writeText(b.dataset.address);feedback.textContent=b.dataset.done;}
  catch{feedback.textContent=b.dataset.help;}
});
for(const link of all('.lang a')){
  link.addEventListener('click',()=>{
    const hash=location.hash;
    if(hash && document.getElementById(hash.substring(1)))link.hash=hash;
  });
}
function swipe(el,cb){
  let x=0,y=0;
  el.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY;},{passive:true});
  el.addEventListener('touchend',e=>{
    const distance=e.changedTouches[0].clientX-x;
    if(Math.abs(distance)>45&&Math.abs(distance)>Math.abs(e.changedTouches[0].clientY-y)*1.6)cb(distance>0?-1:1);
  },{passive:true});
}
function main(){
 const cards=all('.portrait'),preview=one('.portrait-big'),portrait=one('.sprite',preview);
 let current=0;
 function choose(i,setFocus=false){
   current=(i+cards.length)%cards.length;
   const card=cards[current];
   for(const c of cards)c.setAttribute('aria-pressed',String(c===card));
   if(setFocus)card.focus({preventScroll:true});
   portrait.style.cssText=one('.sprite',card).style.cssText;
   one('.profile h3').textContent=card.getAttribute('aria-label');
   one('.profile>span').textContent=card.dataset.role;
   one('.power strong').textContent=card.dataset.move;
   one('.profile p').textContent=card.dataset.desc;
   preview.classList.remove('new');
   requestAnimationFrame(()=>preview.classList.add('new'));
 }
 cards.forEach((card,i)=>{
   card.addEventListener('click',()=>choose(i));
   card.addEventListener('keydown',e=>{
      const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5}[e.key];
      if(delta){e.preventDefault();choose(i+delta,true);}
   });
 });
 one('.hero-arrows .prev').onclick=()=>choose(current-1);
 one('.hero-arrows .next').onclick=()=>choose(current+1);
 swipe(preview,d=>choose(current+d));
 const viewer=one('#viewer'),video=one('#video'),player=one('video',video),rails=all('.rail');
 for(const modal of [viewer,video]){
  one('.close',modal).onclick=()=>modal.close();
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close();});
 }
 one('#watch').onclick=()=>{
   const source=matchMedia('(orientation:portrait)').matches?'trailer-mobile.mp4':'trailer.mp4';
   player.src=source;one('.movie-file').href=source;
   video.showModal();player.play().catch(()=>{});
 };
 video.addEventListener('close',()=>{player.pause();player.removeAttribute('src');player.load();});
 const groups=all('.group'),tabs=all('.tabs button'),prev=one('.gallery-viewport>.prev'),next=one('.gallery-viewport>.next');
 let group=0,index=0;
 const setButtons=()=>{
   const rail=rails[group],max=rail.scrollWidth-rail.clientWidth;
   prev.hidden=next.hidden=max<2;
   prev.disabled=rail.scrollLeft<2;
   next.disabled=rail.scrollLeft>max-2;
 };
 function switchGroup(i){
   group=i;
   groups.forEach((g,k)=>{g.hidden=k!==i;tabs[k].setAttribute('aria-pressed',String(k===i));});
   setButtons();
 }
 tabs.forEach((b,i)=>b.onclick=()=>switchGroup(i));
 switchGroup(location.hash==='#art'?1:0);
 window.addEventListener('resize',setButtons,{passive:true});
 const step=dir=>{
   const rail=rails[group],shots=all('.shot',rail);
   const dx=shots[1].offsetLeft-shots[0].offsetLeft;
   rail.scrollBy({left:dx*dir,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
 };
 prev.onclick=()=>step(-1);next.onclick=()=>step(1);
 function show(i){
   const links=all('.shot',rails[group]),large=one('figure img',viewer);
   index=(i+links.length)%links.length;
   large.src=links[index].href;
   large.alt=one('img',links[index]).alt;
   one('figcaption',viewer).textContent=(index+1)+' / '+links.length+'  ·  '+large.alt;
   if(!viewer.open)viewer.showModal();
 }
 rails.forEach(rail=>{
   rail.addEventListener('scroll',setButtons,{passive:true});
   all('.shot',rail).forEach((a,i)=>a.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey)return;
      e.preventDefault();show(i);
   }));
 });
 one('.prev',viewer).onclick=()=>show(index-1);
 one('.next',viewer).onclick=()=>show(index+1);
 viewer.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft')show(index-1);
  if(e.key==='ArrowRight')show(index+1);
 });
 swipe(one('figure',viewer),d=>show(index+d));
}
if(one('.intro'))main();
