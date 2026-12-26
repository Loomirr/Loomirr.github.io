const printButton=document.getElementById('print');
printButton.hidden=false;
printButton.onclick=()=>window.print();
// Return to the dashboard without leaving a keyboard or controller user stranded.
function dashboard(){location.href='index.html'}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented)dashboard()});
let timer=0,active=-1,previous=null;

function stop(){cancelAnimationFrame(timer);timer=0;previous=null}
function poll(){
 if(document.hidden||!document.hasFocus())return stop();
 let pad;
 try{pad=Array.from(navigator.getGamepads()).find(p=>p?.connected&&p.mapping==='standard')}catch{return stop()}
 if(!pad)return stop();
 const now=[0,1,12,13,14,15].map(i=>!!pad.buttons[i]?.pressed);
 if(previous){
   const links=[...document.querySelectorAll('a,button')].filter(el=>el.getClientRects().length);
   if(now[1]&&!previous[1])return dashboard();
   if(now[0]&&!previous[0]&&links.includes(document.activeElement))document.activeElement.click();
   const delta=now.slice(2).findIndex((on,i)=>on&&!previous[i+2]);
   if(delta>=0){
     const hit=links.indexOf(document.activeElement),step=delta%2?1:-1;
     active=hit<0?(step===1?0:links.length-1):(hit+step+links.length)%links.length;
     links[active].focus({preventScroll:true});
     links[active].scrollIntoView({block:'center'});
   }
   const axis=Math.abs(pad.axes[3])>.3?pad.axes[3]:pad.axes[1]||0;
   if(Math.abs(axis)>.3)scrollBy(0,axis*11);
 }
 previous=now;
 timer=requestAnimationFrame(poll);
}
function begin(){if(!timer&&navigator.getGamepads)timer=requestAnimationFrame(poll)}
window.addEventListener('gamepadconnected',begin);
window.addEventListener('focus',begin);
window.addEventListener('blur',stop);
begin();
