(() => {
 'use strict';
 const $=id=>document.getElementById(id),root=document.documentElement;root.classList.add('js');
 const still=matchMedia('(prefers-reduced-motion: reduce)'),FX=window.LoomirrSound,sfx=(...a)=>FX?.play(...a),wait=ms=>new Promise(r=>setTimeout(r,ms));
 const TAPES=[
  {name:'Overview',c:'#ff6fa6',art:'overview',at:[0.5,0.5,1.6],screens:[
   ['overview','Save overview','Review Lucia and Jason side by side, check story progress and see which slot is open before making changes.'],
   ['menu','Side menu','Move between the overview, appearance, wardrobe, character and pockets pages.'],
   ['changes','Change list','Every edit goes into a draft. Step back to an earlier change or return to the original before exporting a copy.'],
   ['home','VIce Studio home','Open a save, scan a folder, get saves from a PS5 or try a practice save from the Cortez home screen.']]},
  {name:'Garage',c:'#ffb347',art:'garage',at:[0.47,0.62,1.3],screens:[
   ['garage','Garage respray','Preview paint colors and finishes on a parked car. Aristocrat in Chrome is selected here.'],
   ['performance','Vehicle performance','Check the Chavos XS handling ratings, engine torque and gearing before choosing upgrades.']]},
  {name:'Wardrobe',c:'#6fe6d0',art:'wardrobe',at:[0.29,0.4,1.12],screens:[
   ['outfits','Outfit builder','Build an outfit piece by piece from the clothing catalogue and review every change before applying it.'],
   ['catalogue','Clothing catalogue','Filter the item catalogue by category and inspect the clothing and accessory thumbnails.']]},
  {name:'Characters',c:'#ff7ba0',art:'characters',at:[0.485,0.48,1.6],screens:[
   ['looks','NPC looks','Browse character presets and compare an NPC look in the context of the current save.'],
   ['appearance','Appearance','Search hairstyles and colors for Lucia. The Platinum-Pink Ombré Straight Lob is selected here.'],
   ['character','Character','Adjust body shape, cardio and focus, and set the maximum bars for Lucia or Jason.']]},
  {name:'Weapons',c:'#c884ff',art:'weapons',at:[0.25,0.5,1.12],screens:[['weaponsmith','Weaponsmith','Pick a weapon from Lucia’s loadout and browse metal finishes for the Kozlov KZ-59.']]},
  {name:'World',c:'#ffa257',art:'world',at:[0.36,0.62,1.3],screens:[['world','World clock','Turn the dial to change the in-game time of day, then set health and saved armour.']]},
  {name:'Trailer',c:'#7f9bff',art:'trailer',at:[0.45,0.36,1.6],screens:[]}];
 const FILM=6,ALL=TAPES.flatMap((t,i)=>t.screens.map((s,n)=>({tape:i,n,src:`assets/screen-${s[0]}.webp`,title:s[1],cap:s[2]})));
 let tape=0,at=0,run=0,flying=null,want=0,loading=false;

 // Display, dot by dot.
 const FONT={A:'7e1111117e',B:'7f49494936',C:'3e41414122',D:'7f4141221c',E:'7f49494941',F:'7f09090901',G:'3e4149497a',H:'7f0808087f',I:'00417f4100',J:'2040413f01',K:'7f08142241',L:'7f40404040',M:'7f020c027f',N:'7f0408107f',O:'3e4141413e',P:'7f09090906',Q:'3e4151215e',R:'7f09192946',S:'4649494931',T:'01017f0101',U:'3f4040403f',V:'1f2040201f',W:'3f4038403f',X:'6314081463',Y:'0708700807',Z:'6151494543','0':'3e5149453e','1':'00427f4000','2':'4261514946','3':'2141454b31','4':'1814127f10','5':'2745454539','6':'3c4a494930','7':'0171090503','8':'3649494936','9':'064949291e','/':'2010080402'};
 const ink=$('vfd').getContext('2d');
 function vfd(a,b=''){ink.clearRect(0,0,396,132);[a,b].forEach((line,row)=>[...line.toUpperCase().padEnd(11).slice(0,11)].forEach((ch,col)=>{const g=FONT[ch]||'0000000000';for(let x=0;x<5;x++){const bits=parseInt(g.slice(x*2,x*2+2),16);for(let y=0;y<7;y++){ink.fillStyle=bits>>y&1?'#5effe0':'#0d2b30';ink.fillRect((col*6+x)*6+1,(row*9+y)*7+7,5,6)}}}))}

 // Painted worlds: a pencil sketch goes down first, then a wide brush uncovers the painting.
 const plateOf=w=>w.querySelector('.plate'),load=src=>{const i=new Image();i.src=src;return i.decode().then(()=>i,()=>null)};let strokes=new WeakMap();
 async function draw(world,art,swap){
  const mine={};strokes.set(world,mine);const cv=world.querySelector('canvas'),host=world.parentElement,f=`assets/art-${art}-`,all=[load(f+'scene.webp'),load(f+'cut.webp')];
  if(still.matches){await Promise.all(all);if(strokes.get(world)===mine)swap?.();delete host.dataset.wait;return}
  const line=await load(f+'line.webp');if(strokes.get(world)!==mine)return;
  const box=plateOf(world).getBoundingClientRect(),k=Math.min(1600/box.width,1.5),W=cv.width=Math.round(box.width*k),H=cv.height=Math.round(box.height*k),x=cv.getContext('2d');
  x.fillStyle='#f4eddf';x.fillRect(0,0,W,H);if(line)x.drawImage(line,0,0,W,H);host.dataset.draw='';cv.style.opacity=1;delete host.dataset.wait;
  await Promise.all([wait(swap?260:480),...all]);if(strokes.get(world)!==mine)return;swap?.();
  // Diagonal lanes, brushed one way and then the other.
  x.globalCompositeOperation='destination-out';x.lineCap='round';const lanes=5,tilt=H*.32,lh=(H+tilt)/lanes,hairs=[...Array(26)].map(()=>[(Math.random()-.5)*1.35,2+Math.random()*7,Math.random()*.09]);
  const at=(l,t)=>[(l%2?1-t:t)*W*1.16-W*.08,lh*(l+.5)-(l%2?1-t:t)*tilt];let from=performance.now(),last=0;
  await new Promise(done=>requestAnimationFrame(function go(now){
   if(strokes.get(world)!==mine)return done();const t=Math.max(0,Math.min(1,(now-from)/1050)),e=(t<.5?2*t*t:1-(2-2*t)**2/2)*lanes;
   for(let l=Math.floor(last);l<Math.min(lanes,e);l++){const a=Math.max(0,last-l),b=Math.min(1,e-l),[x1,y1]=at(l,a),[x2,y2]=at(l,b);
    x.lineWidth=lh*1.04;x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke();
    for(const [o,w,g] of hairs){const [p,q]=at(l,Math.max(0,a-.02)),[r,s]=at(l,Math.min(1,b+g*(b<1)));x.lineWidth=w*k*2;x.beginPath();x.moveTo(p,q+o*lh);x.lineTo(r,s+o*lh);x.stroke()}}
   last=e;if(t>.55)delete host.dataset.draw;t<1?requestAnimationFrame(go):done()}));
  if(strokes.get(world)!==mine)return;x.globalCompositeOperation='source-over';cv.style.opacity=0;cv.width=cv.height=1;
 }
 const stage=$('stage');let shown='',near=false;
 function paint(i){
  const t=TAPES[i];if(!near||shown===t.art)return;shown=t.art;
  draw(stage,t.art,()=>{$('scene').src=`assets/art-${t.art}-scene.webp`;$('cut').src=`assets/art-${t.art}-cut.webp`;place(t)});if(!still.matches)place(t);
 }
 const place=t=>{const p=$('tapes');p.style.setProperty('--c',t.c);['--fx','--fy','--s'].forEach((n,k)=>stage.style.setProperty(n,t.at[k]))};
 place(TAPES[0]);
 if(!still.matches){$('top').dataset.wait='';draw($('cover'),'cover')}
 new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){near=true;o.disconnect();paint(Math.max(0,want))}},{threshold:.18}).observe($('tapes'));
 // The figures sit a little in front of their scenes.
 // Only the section in the middle of the window follows the pointer; the rest settle.
 const moving=['top','tapes','soon'].map($);let lead=null,mx=0,my=0;
 const settle=()=>{const mid=innerHeight/2,now=moving.find(s=>{const r=s.getBoundingClientRect();return r.top<=mid&&r.bottom>mid})||null;if(now!==lead){for(const n of ['--px','--py'])lead?.style.setProperty(n,0);lead=now}};
 const lean=()=>{lead?.style.setProperty('--px',mx);lead?.style.setProperty('--py',my)};
 if(matchMedia('(hover:hover)').matches){addEventListener('pointermove',e=>{if(still.matches)return;mx=(e.clientX/innerWidth-.5).toFixed(3);my=(e.clientY/innerHeight-.5).toFixed(3);settle();lean()},{passive:true});addEventListener('scroll',()=>{if(!still.matches)settle()},{passive:true})}

 // Tape shelf
 const shelf=$('shelf'),btns=TAPES.map((t,i)=>{const b=document.createElement('button');b.type='button';b.className='tape';b.style.setProperty('--c',t.c);b.innerHTML=`<i></i><span><img src="assets/sleeve-${t.art}.webp" width="360" height="504" alt="" loading="lazy" draggable="false"><b>${t.name}</b></span>`;b.setAttribute('aria-label',`Play tape ${i+1}, ${t.name}`);b.addEventListener('click',()=>tape===i?eject():insert(i));shelf.append(b);return b});
 const slot=$('slot'),edge=$('edge'),glass=$('glass'),pic=$('pic');
 function marks(){btns.forEach((b,i)=>b.setAttribute('aria-pressed',i===tape));slot.toggleAttribute('data-empty',tape<0);if(tape>=0){edge.style.setProperty('--c',TAPES[tape].c);edge.firstChild.textContent=TAPES[tape].name}
  const none=tape<0||tape===FILM;$('grow').hidden=none;$('blank').hidden=tape>=0;$('poster').hidden=tape!==FILM;pic.hidden=none;$('film').hidden=true;$('film').replaceChildren();if(film){film=false;music()}}
 function say(title,cap){const [b,s]=$('now').querySelectorAll('b,span');b.textContent=title+'.';s.textContent=cap}
 const ready=load;
 function show(){
  marks();
  if(tape<0){vfd('No tape','Pick one');say('No tape','Pick one from the shelf to put it on screen.');return}
  if(tape===FILM){vfd('Trailer','Press play');say('Trailer','See VIce Studio in action.');return}
  const s=ALL[at],t=TAPES[tape];pic.src=s.src;pic.alt='VIce Studio, '+s.title.toLowerCase();say(s.title,s.cap);vfd(t.name,`${s.n+1}/${t.screens.length}`);
  const n=ALL[(at+1)%ALL.length];ready(n.src);
 }
 // A short burst of soft static between pictures.
 const snow=$('snow'),sn=snow.getContext('2d');
 async function noise(ms,mine){
  if(still.matches)return;const img=sn.createImageData(160,92);
  for(let t=0;t<ms&&mine===run;t+=80){for(let i=0;i<img.data.length;i+=4){const v=34+Math.random()*82;img.data[i]=v*1.05;img.data[i+1]=v*.95;img.data[i+2]=v*1.2;img.data[i+3]=255}sn.putImageData(img,0,0);snow.style.opacity=1;await wait(80)}
  if(mine===run)snow.style.opacity=0;
 }
 // Lift the tape off the shelf, line it up with the slot and turn it edge on as it goes in.
 async function fly(i,out){
  if(still.matches)return;const from=btns[i],a=from.getBoundingClientRect(),z=slot.getBoundingClientRect(),el=document.createElement('div'),w=190,h=119;
  el.className='fly';el.style.setProperty('--c',TAPES[i].c);el.innerHTML=`<b>${TAPES[i].name}</b>`;document.body.append(el);
  const s0=a.width/h*.86,cx=a.left+a.width/2,cy=a.top+a.height*.2,s=z.width/w*1.1,x=z.left+z.width/2,y=z.top+z.height/2,T=(X,Y,r,sx,sy=sx)=>`translate(${X-w/2}px,${Y-h/2}px) rotate(${r}deg) scale(${sx},${sy})`;
  const k=[{transform:T(cx,cy,-90,s0),opacity:0,easing:'cubic-bezier(.3,.1,.2,1)'},{transform:T(cx,cy-a.height*.35,-90,s0),opacity:1,offset:.22,easing:'cubic-bezier(.4,0,.2,1)'},{transform:T(x,y-h*s*.2,0,s),offset:.68,easing:'ease-in'},{transform:T(x,y,0,s,z.height*1.05/h),opacity:1,offset:.93},{transform:T(x,y,0,s*.95,z.height*.8/h),opacity:0}];
  const an=el.animate(k,{duration:out?460:640,direction:out?'reverse':'normal',fill:'both'});flying=an;await an.finished.catch(()=>{});el.remove();if(flying===an)flying=null;
 }
 async function insert(i,first){
  const mine=++run;want=i;loading=true;paint(i);flying?.cancel();sfx('pull');const old=tape;tape=-1;
  btns.forEach((b,n)=>b.setAttribute('aria-pressed',n===i));slot.setAttribute('data-empty','');vfd('Loading',TAPES[i].name);
  const s=first??ALL.findIndex(x=>x.tape===i),img=i===FILM?null:ready(ALL[s].src);
  if(old>=0&&old!==i&&!still.matches){const o=btns[old];o.classList.add('away');fly(old,true).catch(()=>{}).then(()=>o.classList.remove('away'))}await fly(i);if(mine!==run)return;
  tape=i;if(i!==FILM)at=s;slot.removeAttribute('data-empty');edge.style.setProperty('--c',TAPES[i].c);edge.firstChild.textContent=TAPES[i].name;sfx('seat');loading=false;
  await Promise.all([noise(400,mine),img]);if(mine!==run)return;show();
 }
 async function eject(){if(tape<0&&!flying)return;const mine=++run,i=tape;loading=false;flying?.cancel();snow.style.opacity=0;sfx('eject');tape=-1;show();if(i>=0){btns[i].setAttribute('aria-pressed',true);await fly(i,true);if(mine===run)marks()}}
 // The channel buttons run through every screen and change the tape when one ends.
 function step(d){
  if(loading)return;if(tape<0)return insert(want);const seq=ALL.length+1,here=tape===FILM?ALL.length:at,to=(here+d+seq)%seq,next=to===ALL.length?FILM:ALL[to].tape;
  if(next!==tape)return insert(next,next===FILM?undefined:to);at=to;const mine=++run;snow.style.opacity=0;sfx('move');ready(ALL[at].src).then(()=>{if(mine===run){show();noise(160,mine)}});
 }
 $('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);$('eject').onclick=()=>tape<0?insert(0):eject();
 $('play').onclick=()=>{const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/1ANmg1GoeOk?autoplay=1&rel=0';f.title='VIce Studio trailer';f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';$('film').replaceChildren(f);$('film').hidden=false;$('poster').hidden=true;vfd('Trailer','Playing');film=true;music();f.focus()};
 // Night Drive, played live by the dashboard's music engine. This site keeps its own on/off and volume.
 const M=window.LoomirrMusic,tune=$('tune'),mvol=$('mvol'),keep=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{return null}};let wants=keep('loomirr:vice-music')!=='off',film=false;
 const loud=()=>{M?.volume(mvol.value/100);mvol.style.setProperty('--v',mvol.value/mvol.max*100+'%')};
 if(M){M.select('night');mvol.value=keep('loomirr:vice-volume')??15;loud();M.on(()=>{const on=M.playing;tune.toggleAttribute('data-on',on);$('mplay').setAttribute('aria-label',on?'Pause music':'Play music')})}else tune.hidden=true;
 const music=()=>{if(!M)return;if(wants&&!film&&!document.hidden)M.start().then(()=>{if(!wants||film||document.hidden)M.stop()},()=>{});else M.stop()};
 function setMusic(on){wants=on;keep('loomirr:vice-music',on?'on':'off');music()}
 // Pause keeps its place. Stop goes back to the start of the song.
 $('mplay').onclick=()=>setMusic(!M.playing);$('mstop').onclick=()=>{setMusic(false);M.select('night')};mvol.oninput=()=>{loud();keep('loomirr:vice-volume',mvol.value)};
 // Try right away. Browsers that hold sound back until a click, tap or key start on the first one.
 music();
 for(const type of ['pointerdown','pointerup','click','keydown'])addEventListener(type,e=>{if(wants&&!film&&M&&!M.playing&&!e.target.closest?.('#tune,#sound,#play'))music()},true);
 document.addEventListener('visibilitychange',()=>{if(wants)music()});
 const knob=$('sound');function volume(){knob.setAttribute('aria-pressed',!FX||FX.on())}knob.onclick=()=>{const on=!FX?.on();FX?.set(on);volume();setMusic(on);sfx('toggle')};volume();

 // Full size view
 const viewer=$('viewer');let big=0;
 function enlarge(i){big=(i+ALL.length)%ALL.length;const s=ALL[big];$('large').src=s.src;$('large').alt='VIce Studio, '+s.title.toLowerCase();$('vcap').textContent=s.title+'. '+s.cap}
 const open=()=>{if(tape<0||tape===FILM)return;enlarge(at);viewer.showModal();sfx('open')};
 $('grow').onclick=open;$('vprev').onclick=()=>{enlarge(big-1);sfx('move')};$('vnext').onclick=()=>{enlarge(big+1);sfx('move')};$('vclose').onclick=()=>viewer.close();
 viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
 viewer.addEventListener('close',()=>{if(big!==at){run++;at=big;tape=want=ALL[at].tape;paint(tape);show()}$('grow').focus({preventScroll:true})});

 $('hash').onclick=async e=>{const b=e.currentTarget,v=b.dataset.hash;try{await navigator.clipboard.writeText(v);b.firstChild.textContent='Copied'}catch{b.firstChild.textContent=v;b.style.wordBreak='break-all'}sfx('press');setTimeout(()=>{if(b.firstChild.textContent==='Copied')b.firstChild.textContent='Copy SHA-256 for 0.16.37'},2000)};
 for(const r of document.querySelectorAll('.console input'))r.onchange=()=>sfx('toggle');
 const slides=[$('slide'),$('slide2')];for(const i of slides){i.oninput=()=>i.parentElement.style.setProperty('--x',i.value+'%');i.onchange=()=>sfx('detent');
  // Only the line and its handle can be dragged; the picture itself does nothing.
  const box=i.parentElement,bar=box.querySelector('.bar2');let grab=null;
  bar.onpointerdown=e=>{if(e.button)return;e.preventDefault();const r=box.getBoundingClientRect();grab=e.clientX-r.left-r.width*i.value/100;bar.setPointerCapture(e.pointerId);i.focus({preventScroll:true,focusVisible:false});bar.dataset.on=''};
  bar.onpointermove=e=>{if(grab===null)return;const r=box.getBoundingClientRect();i.value=(e.clientX-r.left-grab)/r.width*100;i.oninput()};
  bar.onpointerup=bar.onpointercancel=()=>{if(grab!==null){grab=null;delete bar.dataset.on;sfx('detent')}}}
 const PAIRS=[['mascot','The mascot suit, recolored in the running game. Experimental. Before is the same photo in black and white.','the same photo with the mascot suit in black and white','Jason in the mascot suit, recolored pink and blue'],['plate','Your own plate, plus a new wing and paint.','a car with the plate HR6 35D','the same car with the plate LOO MIR'],['jason','A different NPC look.','Jason by the water','Jason by the water with an NPC look']],picks=[...$('picks').children].slice(0,3);let pair=0;
 picks.forEach((b,i)=>b.onclick=async()=>{const p=PAIRS[pair=i];picks.forEach((x,n)=>x.setAttribute('aria-pressed',n===i));sfx('move');await Promise.all(['before','after'].map(n=>ready(`assets/ba-${p[0]}-${n}.webp`)));if(pair!==i)return;$('before').src=`assets/ba-${p[0]}-before.webp`;$('before').alt='Before: '+p[2];$('after').src=`assets/ba-${p[0]}-after.webp`;$('after').alt='After: '+p[3];$('picked').textContent=p[1]});

 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase(),side=k==='arrowright'?1:k==='arrowleft'?-1:0;
  if(viewer.open){if(side){enlarge(big+side);sfx('move')}return}
  if((slides.includes(e.target)||e.target===mvol||e.target.type==='radio')&&side)return;const on=btns.indexOf(document.activeElement);
  if(side&&on>=0){e.preventDefault();btns[(on+side+7)%7].focus();sfx('move')}
  else if(side)step(side);
  else if(/^[1-7]$/.test(k)&&tape!==k-1)insert(k-1);
  else if(k==='e')eject();else if(k==='m')knob.click();
 });

 // Controller
 let last=null,held='',again=0,pf=0;const DIR={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
 function move(d){
  const scope=viewer.open?viewer:document,list=[...scope.querySelectorAll('a[href],button,summary,input')].filter(x=>x.offsetWidth&&!x.matches('.skip')&&getComputedStyle(x).visibility!=='hidden'),el=document.activeElement;
  if(!list.includes(el)){(viewer.open?$('vclose'):btns[Math.max(0,tape)]).focus();return}
  const [dx,dy]=DIR[d],r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;let best=null,score=1e9;
  for(const n of list){if(n===el)continue;const q=n.getBoundingClientRect(),ax=q.left+q.width/2-x,ay=q.top+q.height/2-y,f=ax*dx+ay*dy,s=Math.abs(ax*dy)+Math.abs(ay*dx);if(f<8)continue;const v=f+s*2.2;if(v<score){score=v;best=n}}
  if(best){best.focus();best.scrollIntoView({block:'nearest',behavior:still.matches?'auto':'smooth'});sfx('move')}
 }
 function press(k){
  const el=document.activeElement;if((slides.includes(el)||el===mvol)&&(k==='left'||k==='right')){el.value=+el.value+(k==='left'?-5:5);el.oninput();return}
  if(DIR[k])return move(k);
  if(viewer.open)return void({a:()=>document.activeElement.click(),b:()=>viewer.close(),y:()=>viewer.close(),lb:()=>$('vprev').click(),rb:()=>$('vnext').click(),lt:()=>$('vprev').click(),rt:()=>$('vnext').click()})[k]?.();
  ({a:()=>document.activeElement!==document.body&&document.activeElement.click(),b:eject,x:()=>M&&setMusic(!M.playing),y:open,lb:()=>insert((want+6)%7),rb:()=>insert((want+1)%7),lt:()=>step(-1),rt:()=>step(1)})[k]?.();
 }
 const bare=()=>{delete document.body.dataset.pad;$('pad').hidden=true};
 function poll(now){
  pf=0;const p=[...navigator.getGamepads()].find(p=>p?.connected&&p.mapping==='standard');if(!p||document.hidden){last=null;bare();return}
  const b=i=>p.buttons[i]?.pressed||p.buttons[i]?.value>.5,[x=0,y=0,,ry=0]=p.axes,st=Math.hypot(x,y)>.6?(Math.abs(x)>Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down')):'';
  const s={a:b(0),b:b(1),x:b(2),y:b(3),lb:b(4),rb:b(5),lt:b(6),rt:b(7),up:b(12)||st==='up',down:b(13)||st==='down',left:b(14)||st==='left',right:b(15)||st==='right'};
  if(last){const k=Object.keys(s).find(k=>s[k]&&!last[k]);if(k||Math.abs(ry)>.2){document.body.dataset.pad='';$('pad').hidden=false}
   if(k){press(k);held=DIR[k]?k:'';again=now+380}else if(held&&s[held]&&now>again){press(held);again=now+130}else if(!s[held])held='';
   if(Math.abs(ry)>.2)scrollBy({top:ry*18,behavior:'instant'})}
  last=s;pf=requestAnimationFrame(poll);
 }
 const begin=()=>{if(!pf&&navigator.getGamepads)pf=requestAnimationFrame(poll)};
 addEventListener('gamepadconnected',begin);document.addEventListener('visibilitychange',begin);addEventListener('pointerdown',bare);begin();

 show();if(!still.matches)glass.dataset.on='';
})();
