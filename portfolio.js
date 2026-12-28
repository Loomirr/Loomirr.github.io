(() => {
 'use strict';
 const byId=id=>document.getElementById(id);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const data=window.LOOMIRR_PORTFOLIO?.projects||[];
 const articles=[...document.querySelectorAll('article')];
 const viewer=byId('viewer'), screen=byId('screen'), rail=byId('rail');
 const artworks=[byId('cart-logo').getAttribute('src'),...data.map(p=>p.img)];
 const sound=window.LoomirrSound,sfx=(...a)=>sound?.play(...a);
 const motion=(node,frames,ms=260)=>{
   if(reduced.matches||!node.animate)return;
   return node.animate(frames,{duration:ms,easing:'cubic-bezier(.18,.77,.2,1)'});
 };

 // Separate slices give the rim real depth as the cartridge tilts.
 const cart=byId('cartridge'), model=cart.parentElement;
 const back=cart.querySelector('.backplate');
 for(let i=1;i<=24;i++){
   const slice=back.cloneNode();
   slice.style.transform='translateZ('+i*1.39/24+'em)';
   const tone=i===12?9:28+Math.round(Math.sin(i/24*Math.PI)*15);
   slice.style.background='linear-gradient(150deg,#57595b,rgb('+tone+' '+(tone+1)+' '+(tone+3)+') 75%)';
   slice.style.boxShadow='none';
   back.before(slice);
 }
 let art=0,down=null,moved=false;
 const hero=document.querySelector('.hero'),rig=document.querySelector('.rig'),tapes=[...document.querySelectorAll('.carts [data-cart]')];
 const inks=['#b4f539','#ffda20','#ff86cd','#72eddb'];

 // The board's 14 x 2 character display, drawn dot by dot.
 const FONT={F:'7f09090901',G:'3e4149497a',H:'7f0808087f',K:'7f08142241',X:'6314081463',Y:'0708700807',A:'7e1111117e',B:'7f49494936',C:'3e41414122',D:'7f4141221c',E:'7f49494941',I:'00417f4100',L:'7f40404040',M:'7f020c027f',N:'7f0408107f',O:'3e4141413e',P:'7f09090906',R:'7f09192946',S:'4649494931',T:'01017f0101',U:'3f4040403f',V:'1f2040201f',W:'3f4038403f','0':'3e5149453e','1':'00427f4000','2':'4261514946','3':'2141454b31','4':'1814127f10','5':'2745454539','6':'3c4a494930','7':'0171090503','8':'3649494936','9':'064949291e','/':'2010080402','#':'147f147f14','+':'08083e0808','.':'0060600000'};
 const screens=[['00 LOOMIRR','C# + RUST'],['01 BATCOMPUTER','C# .NET UE5'],['02 VICE STUDIO','RUST'],['03 LUMIERE','RUST WIN 11']];
 function dots(canvas,lines,columns,on,off){
   const ink=canvas.getContext('2d');
   ink.clearRect(0,0,canvas.width,canvas.height);
   lines.forEach((line,row)=>[...line.padEnd(columns)].forEach((ch,col)=>{
     const glyph=FONT[ch]||'0000000000';
     for(let x=0;x<5;x++){
       const bits=parseInt(glyph.slice(x*2,x*2+2),16);
       for(let y=0;y<7;y++){
         ink.fillStyle=bits>>y&1?on:off;
         ink.fillRect((col*6+x)*6+3,(row*9+y)*6+1,5,5);
       }
     }
   }));
 }
 const EMPTY=['NO CARTRIDGE','INSERT ONE'];
 let writing=0,blinking=0,verb='CLICK';
 // Between facts, the display says how to start the cartridge.
 function idle(){
   clearInterval(blinking);
   if(reduced.matches||art<0)return;
   let on=false;blinking=setInterval(()=>{if(document.hidden||art<0)return;on=!on;display([screens[art][0],on?verb+' TO LOAD':screens[art][1]],true)},3200);
 }
 function display(lines,keep){
   clearInterval(writing);if(!keep)idle();
   let shown=reduced.matches?14:0;
   const write=()=>{dots(byId('lcd'),lines.map((l,i)=>keep&&!i?l:l.slice(0,shown)),14,'#d6ff6b','#22401a55');if(shown++>=14)clearInterval(writing)};
   write();
   if(!reduced.matches)writing=setInterval(write,22);
 }
 display(screens[0]);
 tapes.find(t=>t.dataset.cart==='0').dataset.on='';

 // Carry a mini cartridge between its spot on the mat and the board.
 let flights=[],timers=[];
 function fly(home,inbound,from){
   const spot=from||home.getBoundingClientRect(),dock=model.getBoundingClientRect();
   if(dock.top>innerHeight||dock.bottom<0||!spot.width)return;
   const ghost=home.cloneNode(true);
   ghost.className+=' ghost';ghost.removeAttribute('data-on');ghost.removeAttribute('data-lifted');ghost.removeAttribute('href');ghost.setAttribute('aria-hidden','true');
   Object.assign(ghost.style,{left:spot.left+'px',top:spot.top+'px',width:spot.width+'px',rotate:'none'});
   const dx=dock.left+dock.width/2-spot.left-spot.width/2,dy=dock.top+dock.height/2-spot.top-spot.height/2,grow=dock.width/spot.width;
   const rest={transform:'none'},mid={transform:`translate(${dx*.5}px,${dy*.5-70}px) scale(${(1+grow)/2*1.12}) rotate(${inbound?9:-9}deg)`,offset:.5},there={transform:`translate(${dx}px,${dy-34}px) scale(${grow}) rotate(3deg)`};
   home.parentElement.append(ghost);
   const flight=ghost.animate(inbound?[rest,mid,there]:[there,mid,rest],{duration:380,easing:'cubic-bezier(.45,.05,.35,1)',fill:'both'});
   flight.onfinish=()=>ghost.remove();
   flights.push(ghost);
 }
 let spare=0;
 function load(i,hand){
   if(i===art)return;
   const from=art;
   art=i;delete rig.dataset.empty;rig.dataset.busy='';
   sfx(reduced.matches?'seat':'pull');
   timers.forEach(clearTimeout);timers=[];
   flights.forEach(g=>g.remove());flights=[];
   model.getAnimations().forEach(a=>a.cancel());delete rig.dataset.seat;
   const homes=n=>tapes.find(t=>Number(t.dataset.cart)===n);
   if(!reduced.matches){if(homes(from))fly(homes(from),false);if(homes(i))fly(homes(i),true,hand)}
   const label=byId('cart-logo');
   label.src=artworks[art];
   byId('cart-no').textContent=String(art).padStart(2,'0');
   cart.dataset.id=art;
   hero.style.setProperty('--hot',inks[art]);
   cart.style.setProperty('--tape',inks[art]);
   for(const t of tapes)t.toggleAttribute('data-on',Number(t.dataset.cart)===art);
   const name=art?data[art-1].name:'Loomirr';
   byId('cart-status').textContent=name+' cartridge';
   cart.setAttribute('aria-label','Load the '+name+' cartridge');
   if(reduced.matches){delete rig.dataset.busy;return display(screens[art])}
   const wait=flights.length&&homes(i)?370:120;
   display(['','']);
   model.animate([{opacity:0},{opacity:0}],{duration:wait});
   timers.push(setTimeout(()=>{
     // Drop into the socket, then let the display catch up.
     model.animate([{translate:'0 -10%',opacity:homes(i)?1:0,easing:'cubic-bezier(.6,0,.9,.5)'},{translate:'0 5.5%',opacity:1,offset:.42},{translate:'0 5.5%',offset:.72},{translate:'0 0'}],{duration:460});
     rig.dataset.seat='';
     motion(rig,[{translate:'0 0',offset:.38},{translate:'0 5px',offset:.46},{translate:'0 0',offset:.62},{translate:'0 0'}],460);
     timers.push(setTimeout(()=>{sfx('seat');rumble(.7,70)},185),setTimeout(()=>display(screens[art]),200),setTimeout(()=>{delete rig.dataset.seat;delete rig.dataset.busy},400));
   },wait));
 }
 const cycle=()=>load(((art<0?spare:art)+1)%artworks.length);
 // Pop the cartridge out. Project cartridges fly back to their place on the mat.
 function eject(){
   if(art<0)return;
   timers.forEach(clearTimeout);timers=[];flights.forEach(g=>g.remove());flights=[];
   model.getAnimations().forEach(a=>a.cancel());delete rig.dataset.seat;delete rig.dataset.busy;
   const home=tapes.find(t=>Number(t.dataset.cart)===art),out=()=>{if(art<0)rig.dataset.empty=''};
   spare=art;art=-1;reset();sfx('eject');rumble(.4,60);
   for(const t of tapes)t.removeAttribute('data-on');
   hero.style.setProperty('--hot',inks[0]);
   cart.setAttribute('aria-label','Put the '+(spare?data[spare-1].name:'Loomirr')+' cartridge back');
   byId('cart-status').textContent='Cartridge ejected';display(EMPTY);
   if(reduced.matches)return out();
   const pop=[{translate:'0 0',easing:'cubic-bezier(.2,.8,.3,1)'},{translate:'0 -9%',offset:.35}];
   model.animate([...pop,{translate:'0 -9%'}],{duration:190});
   timers.push(setTimeout(()=>{out();home.dataset.lifted='';fly(home,false);setTimeout(()=>delete home.dataset.lifted,380)},180));
 }
 cart.disabled=false;
 byId('hint').hidden=false;byId('how').hidden=false;
 byId('hint').onclick=cycle;
 // Name the control the visitor is actually using.
 let way='';
 function speak(next){
   if(way===next)return;way=next;verb={mouse:'CLICK',touch:'TAP',pad:'PRESS A'}[next];
   byId('cue').textContent={mouse:'Click to load',touch:'Tap to load',pad:'Press A to load'}[next];
   byId('slot-tip').textContent={mouse:'Drop one here, or click to put it back',touch:'Tap to put it back',pad:'Press A to put it back'}[next];
   byId('how').textContent={mouse:'Click the cartridge to load it. Right-click to eject.',touch:'Tap the cartridge to load it. Hold to eject.',pad:'A loads the cartridge, Y ejects it, X swaps.'}[next]+(reduced.matches||next==='pad'?'':' Drag to tilt.');
 }
 speak(matchMedia('(pointer:coarse)').matches?'touch':'mouse');document.querySelector('.load-cue').hidden=false;
 document.addEventListener('pointerdown',e=>speak(e.pointerType==='touch'?'touch':'mouse'));
 // Small cartridges: click to plug in, or carry one over to the board. Its empty place ejects it again.
 for(const t of tapes){
   const n=Number(t.dataset.cart);let grab=null,held=null,carried=false;
   t.draggable=false;t.setAttribute('role','button');t.ondragstart=e=>e.preventDefault();
   const over=e=>{const b=rig.getBoundingClientRect();return e.clientX>b.left&&e.clientX<b.right&&e.clientY>b.top&&e.clientY<b.bottom};
   const drop=(e,cancelled)=>{
     if(!held){grab=null;return}
     const spot=held.getBoundingClientRect(),hit=!cancelled&&over(e);
     held.remove();held=grab=null;delete rig.dataset.drop;delete document.body.dataset.carrying;delete t.dataset.lifted;
     if(hit)return load(n,spot);
     sfx('back');if(reduced.matches)return;
     const place=t.getBoundingClientRect();
     t.animate([{transform:`translate(${spot.left-place.left}px,${spot.top-place.top}px) scale(${spot.width/place.width})`},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.3,1)'});
   };
   t.addEventListener('pointerdown',e=>{carried=false;if(e.pointerType==='touch'||e.button||n===art)return;grab={x:e.clientX,y:e.clientY,box:t.getBoundingClientRect(),id:e.pointerId}});
   t.addEventListener('pointermove',e=>{
     if(!grab)return;
     const dx=e.clientX-grab.x,dy=e.clientY-grab.y;
     if(!held){
       if(Math.hypot(dx,dy)<7)return;
       carried=true;t.setPointerCapture(grab.id);held=t.cloneNode(true);held.classList.add('held');held.removeAttribute('href');held.setAttribute('aria-hidden','true');
       Object.assign(held.style,{left:grab.box.left+'px',top:grab.box.top+'px',width:grab.box.width+'px'});t.parentElement.append(held);t.dataset.lifted='';document.body.dataset.carrying='';sfx('pull');
     }
     const on=over(e);if(on!=='drop' in rig.dataset)rig.toggleAttribute('data-drop',on);
     held.style.transform=`translate(${dx}px,${dy}px) scale(${on?1.35:1.12}) rotate(${Math.max(-9,Math.min(9,e.movementX*.8))}deg)`;
   });
   t.addEventListener('pointerup',e=>drop(e));t.addEventListener('pointercancel',e=>drop(e,true));
   t.addEventListener('click',e=>{
     if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
     e.preventDefault();if(carried){carried=false;return}
     if(n===art)eject();else load(n);
     const b=rig.getBoundingClientRect();if(b.top+b.height*.6>innerHeight)rig.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
   });
 } // Clicking the loaded cartridge runs it: the label turns to binary and becomes the project.
 function start(){
   if(art<0)return load(spare);
   window.LoomirrLoad.play(art,cart.querySelector('.label-art'),byId('cart-logo'),place=>{
     (place.querySelector('.open-work')||place.querySelector('a,button'))?.focus({preventScroll:true});
   });
 }
 cart.addEventListener('click',e=>{if(!moved||!e.detail){rumble(.5,130);start()}moved=false});
 // Eject: right-click, press and hold, Delete, or Y on a controller. Arrow keys swap.
 let hold=0;
 cart.addEventListener('contextmenu',e=>{e.preventDefault();if(!hold)eject()});
 cart.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
   if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();eject()}
   else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();if(!e.repeat)load(((art<0?spare:art)+(e.key==='ArrowRight'?1:artworks.length-1))%artworks.length)}
 });
 const release=()=>{clearTimeout(hold);hold=0};
 cart.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   if(e.pointerType==='touch'){release();hold=setTimeout(()=>{if(!moved){moved=true;eject()}},520)}
   down={x:e.clientX,y:e.clientY};moved=false;
   cart.setPointerCapture(e.pointerId);cart.dataset.drag='';
 };
 function reset(){
   down=null;delete cart.dataset.drag;
   for(const k of ['--rx','--ry','--shine'])cart.style.removeProperty(k);
 }
 cart.onpointermove=e=>{
   if(!e.isPrimary||(!down&&e.pointerType!=='mouse'))return;
   const box=model.getBoundingClientRect();
   const x=(e.clientX-(down?.x??box.left+box.width/2))/box.width;
   const y=(e.clientY-(down?.y??box.top+box.height/2))/box.height;
   if(down&&Math.hypot(x,y)*box.width>6){moved=true;clearTimeout(hold)}
   if(reduced.matches)return;
   const range=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
   cart.style.setProperty('--ry',range(-13+x*(down?130:24),-61,54)+'deg');
   cart.style.setProperty('--rx',range(7-y*(down?95:18),-48,46)+'deg');
   cart.style.setProperty('--shine',range(24+x*95,0,100)+'%');
 };
 cart.onpointerleave=()=>{if(!down)reset()};
 cart.onpointerup=cart.onpointercancel=()=>{reset();setTimeout(release,60)};

 byId('print').hidden=false;
 byId('print').onclick=()=>{sfx('press');window.print()};
 if(sound){
   const button=byId('sound'),label=()=>{button.setAttribute('aria-pressed',String(sound.on()));button.querySelector('span').textContent='Sound '+(sound.on()?'on':'off')};
   button.hidden=false;label();
   button.onclick=()=>{sound.set(!sound.on());label();sfx('toggle')};
   window.addEventListener('storage',label);window.addEventListener('pageshow',label);
 }
 const works=document.querySelector('.works');
 function layout(list){
   if(list===works.classList.contains('rows'))return;
   works.classList.toggle('rows',list);
   sfx('toggle');
   byId('grid').setAttribute('aria-pressed',String(!list));
   byId('list').setAttribute('aria-pressed',String(list));
   articles.forEach((card,i)=>motion(card,[{opacity:.4,transform:'translateY(12px)'},{opacity:1,transform:'none'}],215+i*45));
 }
 document.querySelector('.layout').hidden=false;
 byId('grid').onclick=()=>layout(false);
 byId('list').onclick=()=>layout(true);

 let gallery=[],index=0;
 function show(i,direction=1){
   if(screen.hasAttribute('src'))sfx('move');
   index=(i+gallery.length)%gallery.length;
   const item=gallery[index];
   byId('full').href=item.src;
   screen.src=item.src;screen.alt=item.title;
   byId('scene').querySelector('h3').textContent=item.title;
   byId('scene').querySelector('p').textContent=item.caption;
   byId('position').textContent=String(index+1).padStart(2,'0')+' / '+String(gallery.length).padStart(2,'0');
   [...rail.children].forEach((button,j)=>button.setAttribute('aria-pressed',String(j===index)));
   const target=rail.children[index];
   rail.scrollTo({left:target.offsetLeft-rail.offsetLeft-(rail.clientWidth-target.clientWidth)/2,behavior:reduced.matches?'instant':'smooth'});
   motion(screen,[{transform:'translateX('+direction*18+'px)',opacity:.45},{transform:'none',opacity:1}],200);
 }
 function open(card,project,trigger){
   gallery=project.gallery;
   // Let the dialog restore focus synchronously, even after a pointer selection.
   trigger.focus({preventScroll:true});
   screen.removeAttribute('src');
   viewer.style.setProperty('--acid',getComputedStyle(card).getPropertyValue('--c'));
   byId('project-title').textContent=project.name;
   byId('viewer-label').textContent=card.querySelector('.stack').textContent;
   byId('summary').replaceChildren(...[...card.querySelectorAll('.what,.details p')].map(p=>p.cloneNode(true)));
   byId('destinations').replaceChildren(...[...card.querySelectorAll('.actions a:not([href*="#project/"])')].map(a=>a.cloneNode(true)));
   rail.replaceChildren(...gallery.map((item,i)=>{
     const thumb=document.createElement('button'),img=new Image();
     thumb.type='button';thumb.title=item.title;
     thumb.setAttribute('aria-label',item.title);
     img.alt='';img.src=item.src;thumb.append(img);
     thumb.onclick=()=>show(i,Math.sign(i-index));return thumb;
   }));
   viewer.showModal();sfx('open');viewer.scrollTop=0;
   show(Number(card.dataset.feature)||0);
   motion(viewer,[{opacity:0,transform:'translateY(18px) scale(.975)'},{opacity:1,transform:'none'}]);
 }
 // Each machine flips through its own screenshots in place.
 function machine(card,project){
   const live=card.querySelector('.live'),now=card.querySelector('.now'),count=card.querySelector('.count');
   const tint=getComputedStyle(card).getPropertyValue('--c').trim();
   const paint=()=>{
     const at=Number(card.dataset.feature);
     dots(count,[String(at+1).padStart(2,'0')+'/'+String(project.gallery.length).padStart(2,'0')],6,tint,tint+'14');
   };
   const glass=card.querySelector('.glass'),faders=[...card.querySelectorAll('.faders i')];
   // Every machine changes picture its own way: blinds, a torn signal, equalizer bars.
   const wipe=(old,by)=>{
     glass.querySelector('.slices')?.remove();
     if(reduced.matches)return;
     const kind=card.id,count=kind==='vice-studio'?18:kind==='lumiere'?20:10,layer=document.createElement('span');
     layer.className='slices';
     let last;
     for(let i=0;i<count;i++){
       const slice=document.createElement('i'),a=i/count*100,b=100-(i+1)/count*100-.15,at=by>0?i:count-1-i;
       slice.style.backgroundImage='url("'+old+'")';
       let frames,time={duration:200,delay:at*17,fill:'both',easing:'cubic-bezier(.23,1,.32,1)'};
       if(kind==='lumiere'){
         slice.style.clipPath=`inset(0 ${b}% 0 ${a}%)`;
         const drop=30+45*Math.abs(Math.sin(i*1.9));
         frames=[{clipPath:`inset(0 ${b}% 0 ${a}%)`},{clipPath:`inset(${drop}% ${b}% 0 ${a}%)`,offset:.55},{clipPath:`inset(100% ${b}% 0 ${a}%)`}];
       }else if(kind==='vice-studio'){
         slice.style.clipPath=`inset(${a}% 0 ${b}% 0)`;
         const tear=Math.sin(i*2.3)*16;
         frames=[{transform:'none'},{transform:`translateX(${tear}%)`,filter:'saturate(2.6) hue-rotate(35deg)',offset:.35},{transform:`translateX(${-tear*.5}%)`,filter:'brightness(1.8)',offset:.7},{transform:`translateX(${tear>0?105:-105}%)`}];
         time={duration:330,delay:Math.abs(i-count/2)*7,fill:'both'};
       }else{
         slice.style.clipPath=`inset(${a}% 0 ${b}% 0)`;
         frames=[{opacity:1},{opacity:1,filter:'brightness(3) sepia(1) saturate(4)',offset:.6},{opacity:0}];
       }
       layer.append(slice);last=slice.animate(frames,time);
     }
     live.after(layer);
     Promise.all([...layer.children].map(s=>s.getAnimations()[0].finished)).then(()=>layer.remove(),()=>{});
   };
   const set=(f,v)=>f.style.setProperty('--v',Math.max(.04,Math.min(1,v)).toFixed(3));
   const bank=card.querySelector('.faders');
   if(bank){
     const pull=e=>{
       const box=bank.getBoundingClientRect(),x=(e.clientX-box.left)/box.width*faders.length-.5,y=1-(e.clientY-box.top)/box.height;
       const held=Math.max(0,Math.min(faders.length-1,Math.round(x))),notch=Math.round(Math.max(0,Math.min(1,y))*15);
       if(bank.dataset.held!==held+'/'+notch){bank.dataset.held=held+'/'+notch;sfx('detent',notch/15)}
       faders.forEach((f,i)=>{const near=Math.exp(-((i-x)**2)/1.7),was=Number(f.style.getPropertyValue('--v'));set(f,was+(y-was)*near)});
     };
     // Touch stays free for scrolling; the faders still move themselves there.
     bank.onpointerdown=e=>{if(e.pointerType==='touch')return;e.preventDefault();bank.setPointerCapture(e.pointerId);bank.dataset.held='';pull(e)};
     bank.onpointermove=e=>{if('held' in bank.dataset)pull(e)};
     bank.onpointerup=bank.onpointercancel=()=>delete bank.dataset.held;
   }
   const step=by=>{
     const at=(Number(card.dataset.feature)+by+project.gallery.length)%project.gallery.length,item=project.gallery[at];
     card.dataset.feature=at;
     wipe(live.src,by);sfx(card.id);
     faders.forEach((f,i)=>set(f,.52+.42*Math.sin((i+1)*1.7+at*2.1)));
     live.src=item.src;live.alt=project.name+': '+item.title;
     now.querySelector('b').textContent=item.title;now.querySelector('span').textContent=item.caption;
     paint();
     new Image().src=project.gallery[(at+by+project.gallery.length)%project.gallery.length].src;
   };
   card.querySelectorAll('.step').forEach((button,i)=>{button.hidden=false;button.onclick=()=>step(i?1:-1)});
   paint();
 }
 for(const card of articles){
   const project=data.find(p=>p.name===card.querySelector('h3').dataset.name);
   if(!project?.gallery?.length||!viewer.showModal)continue;
   const trigger=card.querySelector('.open-work');
   machine(card,project);
   trigger.hidden=false;trigger.onclick=()=>open(card,project,trigger);
 }
 byId('next').onclick=()=>show(index+1);
 byId('prev').onclick=()=>show(index-1,-1);
 byId('close').onclick=()=>viewer.close();
 viewer.onclick=e=>{
   if(e.target!==viewer)return;
   const r=viewer.getBoundingClientRect();
   if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)viewer.close();
 };
 let touchX;
 byId('full').ontouchstart=e=>{touchX=e.touches.length===1?e.touches[0].clientX:null};
 byId('full').ontouchend=e=>{
   const diff=touchX-e.changedTouches[0].clientX;
   if(touchX!=null&&Math.abs(diff)>42){
     if(e.cancelable)e.preventDefault();
     show(index+Math.sign(diff),Math.sign(diff));
   }
   touchX=null;
 };
 function backToDashboard(){window.LoomirrBoot.leave(document.querySelector('.home').href)}
 document.addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey||e.defaultPrevented||e.isComposing)return;
   if(viewer.open){
     if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
       e.preventDefault();
       const step=e.key==='ArrowLeft'?-1:1;
       show(index+step,step);
       if(rail.contains(document.activeElement))rail.children[index].focus({preventScroll:true});
     }
   }else if(e.key==='Escape'&&!e.repeat)backToDashboard();
 });

 // ---- Controller. D-pad and left stick move focus by direction, the right stick scrolls or tilts the cartridge.
 const hints=byId('pad-hints'),lit=name=>{for(const el of document.querySelectorAll('.pad [data-pad]'))el.toggleAttribute('data-lit',el.dataset.pad===name)};
 const clearPad=()=>{delete document.body.dataset.gamepad;hints.hidden=true};
 for(const type of ['pointerdown','keydown'])document.addEventListener(type,clearPad);
 let frame=0,last=null,then=0,held=null,repeat=0,active;
 function rumble(strength,duration){
   if('gamepad' in document.body.dataset&&!reduced.matches)active?.vibrationActuator?.playEffect?.('dual-rumble',{duration,strongMagnitude:strength,weakMagnitude:strength*.6}).catch?.(()=>{});
 }
 const reach=()=>[...(viewer.open?viewer:document).querySelectorAll('a[href],button:enabled')].filter(el=>el.getClientRects().length&&el.tabIndex>=0&&!el.classList.contains('skip'));
 const inView=el=>{const b=el.getBoundingClientRect();return b.bottom>8&&b.top<innerHeight-8};
 function focus(el){
   el.focus({preventScroll:true});sfx('move');
   const b=el.getBoundingClientRect(),room=Math.min(110,innerHeight*.15);
   if(b.top<room||b.bottom>innerHeight-room)el.scrollIntoView({block:b.height>innerHeight*.6?'nearest':'center',behavior:reduced.matches?'instant':'smooth'});
 }
 function move(dx,dy){
   const all=reach(),from=document.activeElement;
   // After scrolling away with the stick, start again from what is on screen.
   if(!all.includes(from)||!inView(from)){const near=all.find(inView);if(near)focus(near);return}
   const a=from.getBoundingClientRect();let best,score=1/0;
   for(const el of all){
     if(el===from)continue;
     const b=el.getBoundingClientRect(),cx=b.left+b.width/2-a.left-a.width/2,cy=b.top+b.height/2-a.top-a.height/2,ahead=cx*dx+cy*dy;
     if(ahead<4)continue;
     const gap=dx?Math.max(0,dx>0?b.left-a.right:a.left-b.right):Math.max(0,dy>0?b.top-a.bottom:a.top-b.bottom);
     const aside=dx?Math.max(0,Math.max(a.top,b.top)-Math.min(a.bottom,b.bottom)):Math.max(0,Math.max(a.left,b.left)-Math.min(a.right,b.right));
     // Left and right stay on their own row.
     if(dx&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)<Math.min(a.height,b.height)*.35)continue;
     const value=gap+ahead*.35+aside*2.2+Math.abs(dx?cy:cx)*.3;
     if(value<score){score=value;best=el}
   }
   if(best)focus(best);
 }
 const stops=()=>[document.body,...articles,byId('about'),byId('connect')];
 function section(by){
   const list=stops(),here=list.filter(s=>s.getBoundingClientRect().top<innerHeight*.4).length-1,to=list[Math.max(0,Math.min(list.length-1,here+by))];
   if(to===list[here]&&by>0)return;
   if(to===document.body)window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});
   else to.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
   (to===document.body?cart:to.querySelector('.open-work')?.getClientRects().length?to.querySelector('.open-work'):to.querySelector('a,button:enabled')).focus({preventScroll:true});sfx('press');
 }
 // The project taking up most of the screen, for Y and the triggers.
 function current(){
   const seen=el=>{const b=el.getBoundingClientRect();return Math.min(b.bottom,innerHeight)-Math.max(b.top,0)};
   return articles.filter(a=>seen(a)>innerHeight*.3).sort((a,b)=>seen(b)-seen(a))[0];
 }
 let viewing=false;
 const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
 function press(name){
   if(viewer.open){
     if(name==='b')return viewer.close();
     const by={left:-1,right:1,lb:-1,rb:1,lt:-1,rt:1}[name];
     if(by){show(index+by,by);if(rail.contains(document.activeElement))rail.children[index].focus({preventScroll:true});return}
   }else{
     if(name==='b')return backToDashboard();
     if(name==='x')return cycle();
     if(name==='y'&&document.activeElement===cart)return art<0?load(spare):eject();
     if(name==='y')return current()?.querySelector('.open-work:not([hidden])')?.click();
     if(name==='lb'||name==='rb')return section(name==='lb'?-1:1);
     if(name==='lt'||name==='rt')return current()?.querySelector(name==='lt'?'.back-step':'.next-step')?.click();
   }
   if(DIRS[name])return move(...DIRS[name]);
   if(name==='a'){
     const el=document.activeElement;
     if(!reach().includes(el))return move(0,1);
     if(el.target==='_blank')location.assign(el.href);else el.click();
   }
 }
 const LAMP={a:'select',b:'back',x:'swap',y:'gallery',lb:'section',rb:'section',lt:'gallery',rt:'gallery',up:'move',down:'move',left:'move',right:'move'};
 const curve=v=>Math.abs(v)<.18?0:Math.sign(v)*((Math.abs(v)-.18)/.82)**1.7;
 function stop(){cancelAnimationFrame(frame);frame=0;last=null;held=null}
 function poll(now){
   if(document.hidden||!document.hasFocus())return stop();
   let pads;
   try{pads=Array.from(navigator.getGamepads()).filter(p=>p?.connected&&p.mapping==='standard')}catch{return stop()}
   if(!pads.length){clearPad();return stop()}
   const dt=Math.min(50,now-(then||now));then=now;
   // With several controllers connected, follow whichever is being used.
   const busy=p=>p.buttons.some(b=>b?.pressed)||p.axes.some(v=>Math.abs(v)>.5);
   active=pads.find(busy)||pads.find(p=>p.index===active?.index)||pads[0];
   const on=i=>Boolean(active.buttons[i]?.pressed),trigger=i=>on(i)||active.buttons[i]?.value>.5,[lx=0,ly=0,rx=0,ry=0]=active.axes;
   const stick=Math.hypot(lx,ly)>.6?(Math.abs(lx)>Math.abs(ly)*1.2?(lx<0?'left':'right'):(ly<0?'up':'down')):'';
   const state={a:on(0),b:on(1),x:on(2),y:on(3),lb:on(4),rb:on(5),lt:trigger(6),rt:trigger(7),up:on(12)||stick==='up',down:on(13)||stick==='down',left:on(14)||stick==='left',right:on(15)||stick==='right'};
   const down=Object.keys(state).filter(k=>state[k]),scroll=curve(ry),tilt=curve(rx);
   lit(down.length?LAMP[down[0]]:scroll||tilt?'scroll':'');
   if(last){
     const fresh=down.find(k=>!last[k]),view=on(8);
     if(view&&!viewing&&!viewer.open)window.LoomirrPlayer?.pad('view');viewing=view;
     if(fresh||scroll||tilt){document.body.dataset.gamepad='';hints.hidden=false;speak('pad')}
     if(window.LoomirrLoad.active){if(fresh)window.LoomirrLoad.skip();held=null}
     else if(fresh&&window.LoomirrPlayer?.pad(fresh))held=null;
     else if(fresh){press(fresh);held=DIRS[fresh]?fresh:null;repeat=now+380}
     else if(held&&!state[held])held=null;
     else if(held&&now>repeat){press(held);repeat=now+115}
     // Tilt the cartridge while it is selected; otherwise scroll at the same speed on any display.
     const holding=!viewer.open&&document.activeElement===cart&&!reduced.matches;
     if(holding&&(scroll||tilt)){cart.style.setProperty('--ry',-13+tilt*48+'deg');cart.style.setProperty('--rx',7-scroll*42+'deg');cart.style.setProperty('--shine',30+tilt*60+'%');cart.dataset.stick=''}
     else{
       if('stick' in cart.dataset){delete cart.dataset.stick;reset()}
       if(scroll&&!window.LoomirrLoad.active)(viewer.open?viewer:window).scrollBy({top:scroll*dt*1.9,behavior:'instant'});
     }
     const el=document.activeElement;
     hints.toggleAttribute('data-view',viewer.open);
     hints.toggleAttribute('data-end',!viewer.open&&byId('connect').getBoundingClientRect().top<innerHeight-70);
     if(hints.parentElement!==(viewer.open?viewer:document.body))(viewer.open?viewer:document.body).append(hints);
     byId('hint-a').textContent=el===cart?(art<0?'Insert':'Load'):'Select';byId('hint-y').textContent=el===cart?(art<0?'Insert':'Eject'):'Gallery';byId('hint-b').textContent=viewer.open?'Close':'Dashboard';
   }
   last=state;frame=requestAnimationFrame(poll);
 }
 function begin(){if(!frame&&navigator.getGamepads){then=0;frame=requestAnimationFrame(poll)}}
 window.addEventListener('gamepadconnected',begin);
 window.addEventListener('focus',begin);
 window.addEventListener('blur',stop);
 document.addEventListener('visibilitychange',()=>document.hidden?stop():begin());
 begin();
})();
