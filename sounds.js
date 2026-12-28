// Small synthesised sound set shared by the portfolio and the dashboard. Uses the dashboard's Sound setting.
window.LoomirrSound=(()=>{
 'use strict';
 const KEY='loomirr:sfx';
 const on=()=>{try{return localStorage.getItem(KEY)!=='off'}catch{return true}};
 function voice(ctx,out,t,{type='sine',from,to=from,glide=.1,peak,attack=.004,length,cut}){
   const osc=ctx.createOscillator(),gain=ctx.createGain();let end=gain;
   osc.type=type;osc.frequency.setValueAtTime(from,t);osc.frequency.exponentialRampToValueAtTime(to,t+glide);
   gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(peak,t+attack);gain.gain.exponentialRampToValueAtTime(.0001,t+length);
   if(cut){end=ctx.createBiquadFilter();end.type='lowpass';end.frequency.setValueAtTime(cut[0],t);end.frequency.exponentialRampToValueAtTime(cut[1],t+cut[2]);gain.connect(end)}
   osc.connect(gain);end.connect(out);osc.start(t);osc.stop(t+length+.05);
 }
 function air(ctx,out,t,{from,to=from,glide=.1,peak,attack=.003,length,q=1,type='bandpass'}){
   const size=Math.ceil(ctx.sampleRate*(length+.05)),buffer=ctx.createBuffer(1,size,ctx.sampleRate),data=buffer.getChannelData(0);
   for(let i=0;i<size;i++)data[i]=Math.random()*2-1;
   const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
   source.buffer=buffer;filter.type=type;filter.Q.value=q;filter.frequency.setValueAtTime(from,t);filter.frequency.exponentialRampToValueAtTime(to,t+glide);
   gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(peak,t+attack);gain.gain.exponentialRampToValueAtTime(.0001,t+length);
   source.connect(filter).connect(gain).connect(out);source.start(t);
 }
 // A soft room, so the boot chord rings out instead of stopping.
 function hall(ctx,out){
   const size=Math.floor(ctx.sampleRate*1.8),buffer=ctx.createBuffer(2,size,ctx.sampleRate),room=ctx.createConvolver(),wet=ctx.createGain(),bus=ctx.createGain();
   for(let c=0;c<2;c++){const data=buffer.getChannelData(c);let low=0;for(let i=0;i<size;i++){low+=((Math.random()*2-1)-low)*.35;data[i]=low*Math.exp(-i/ctx.sampleRate*3.4)}}
   room.buffer=buffer;wet.gain.value=.55;bus.connect(out);bus.connect(room).connect(wet).connect(out);return bus;
 }
 const CHORD=[110,164.81,246.94,329.63,493.88];
 const kit={
   move:(c,o,t)=>voice(c,o,t,{from:560,to:500,glide:.04,peak:.045,length:.055}),
   press:(c,o,t)=>{voice(c,o,t,{from:780,to:560,glide:.05,peak:.09,length:.085});air(c,o,t,{from:3200,peak:.03,length:.018})},
   back:(c,o,t)=>voice(c,o,t,{from:520,to:290,glide:.09,peak:.09,length:.12}),
   open:(c,o,t)=>{voice(c,o,t,{from:440,peak:.075,length:.13});voice(c,o,t+.055,{from:659.25,peak:.075,length:.2})},
   toggle:(c,o,t)=>{air(c,o,t,{from:2600,peak:.09,length:.016,q:2});air(c,o,t+.04,{from:1500,peak:.11,length:.022,q:2})},
   pull:(c,o,t)=>air(c,o,t,{from:500,to:2300,glide:.14,peak:.08,attack:.07,length:.18,q:1.3}),
   seat:(c,o,t)=>{voice(c,o,t,{from:170,to:62,glide:.07,peak:.3,length:.13});air(c,o,t,{from:2400,to:900,glide:.03,peak:.13,length:.035,q:.8});voice(c,o,t+.2,{from:987.77,peak:.035,length:.06});voice(c,o,t+.27,{from:1318.5,peak:.035,length:.11})},
   eject:(c,o,t)=>{air(c,o,t,{from:1700,peak:.16,length:.025,q:1.5});voice(c,o,t,{from:92,to:210,glide:.08,peak:.16,length:.12});air(c,o,t+.05,{from:700,to:2500,glide:.14,peak:.09,attack:.05,length:.19,q:1.2});voice(c,o,t+.12,{from:783.99,peak:.03,length:.06});voice(c,o,t+.19,{from:523.25,peak:.03,length:.12})},
   poke:(c,o,t,high=0)=>{const f=170+70*high;voice(c,o,t,{from:f,to:f*2.6,glide:.07,peak:.13,length:.13});voice(c,o,t+.075,{from:f*2.3,to:f*1.5,glide:.10,peak:.05,length:.16});air(c,o,t,{from:900,to:420,glide:.05,peak:.05,length:.05,q:.8})},
   row:(c,o,t,up=0)=>{voice(c,o,t,{from:up<0?700:620,to:up<0?760:560,glide:.03,peak:.05,length:.05});air(c,o,t,{from:4200,peak:.03,length:.012,q:1.5})},
   blade:(c,o,t,dir=1,index=2)=>{
     const pan=c.createStereoPanner();pan.pan.setValueAtTime(dir*.75,t);pan.pan.linearRampToValueAtTime(-dir*.6,t+.34);pan.connect(o);
     air(c,pan,t,{from:380,to:2700,glide:.17,peak:.12,attack:.13,length:.36,q:1.1});air(c,pan,t+.05,{from:5200,to:7600,glide:.2,peak:.022,attack:.12,length:.26,q:.6});
     // The blade meets the stack: a soft thud and a glint of metal.
     voice(c,pan,t+.27,{from:150,to:64,glide:.06,peak:.2,length:.13});air(c,pan,t+.27,{from:2300,peak:.09,length:.022,q:1.2});
     [2217.46,3322.44].forEach((f,i)=>voice(c,pan,t+.275,{from:f,peak:.011-.004*i,length:.24}));
     const h=[293.66,369.99,440,493.88,587.33][index]||440;voice(c,o,t+.27,{type:'triangle',from:h,peak:.032,attack:.01,length:.5});voice(c,o,t+.29,{from:h*1.5,peak:.017,attack:.01,length:.42});
   },
   guide:(c,o,t)=>{air(c,o,t,{from:300,to:1900,glide:.16,peak:.09,attack:.1,length:.24});[293.66,440,587.33,739.99].forEach((f,i)=>voice(c,o,t+.05+i*.045,{type:'triangle',from:f,peak:.038,attack:.008,length:.5}))},
   intro:(c,o,t)=>{for(let i=0;i<5;i++){air(c,o,t+i*.075,{from:420+i*90,to:2200+i*260,glide:.16,peak:.06,attack:.1,length:.26});voice(c,o,t+.2+i*.075,{from:140,to:66,glide:.05,peak:.09,length:.1})}[293.66,369.99,440,554.37,659.25].forEach((f,i)=>voice(c,o,t+.6+i*.05,{type:'triangle',from:f,peak:.03,attack:.02,length:1.3}))},
   batcomputer:(c,o,t)=>{air(c,o,t,{from:1900,peak:.12,length:.02,q:3});voice(c,o,t+.03,{type:'triangle',from:1046.5,peak:.04,length:.05})},
   'vice-studio':(c,o,t)=>{air(c,o,t,{from:4200,to:1300,glide:.13,peak:.06,attack:.01,length:.15,q:.6});voice(c,o,t+.02,{from:392,to:523.25,glide:.09,peak:.05,length:.14})},
   lumiere:(c,o,t)=>[659.25,783.99,987.77].forEach((f,i)=>voice(c,o,t+i*.038,{from:f,peak:.045,length:.09})),
   detent:(c,o,t,level=.5)=>voice(c,o,t,{type:'triangle',from:330+level*560,peak:.04,length:.035}),
   boot:(c,o,t)=>{
     const h=hall(c,o);
     air(c,o,t,{from:1600,to:140,glide:.3,peak:.09,attack:.03,length:.36,q:.8});
     voice(c,o,t+.12,{from:38,to:74,glide:.95,peak:.2,attack:.7,length:1.1});
     for(const detune of [1,1.011])voice(c,o,t+.18,{type:'sawtooth',from:55*detune,to:110*detune,glide:.95,peak:.045,attack:.8,length:1.02,cut:[130,1900,.95]});
     air(c,o,t+.4,{from:260,to:5200,glide:.75,peak:.09,attack:.7,length:.8,q:1.4});
     // Plasma: short blips that crowd together as the core grows.
     for(let i=0,at=.2;at<1.06;i++,at+=.105-.0055*i){const f=230+430*Math.abs(Math.sin(i*2.7));voice(c,h,t+at,{type:'triangle',from:f*2.1,to:f*.7,glide:.07,peak:.018+.003*i,attack:.006,length:.1})}
     const hit=t+1.12;
     voice(c,o,hit,{from:150,to:34,glide:.32,peak:.3,attack:.006,length:.85});
     air(c,h,hit,{from:6500,to:300,glide:.5,peak:.09,attack:.005,length:.5,type:'lowpass',q:.5});
     CHORD.forEach((f,i)=>{voice(c,h,hit+.03+i*.03,{type:'triangle',from:f,peak:.05,attack:.02,length:2.2-i*.1});voice(c,h,hit+.03+i*.03,{from:f*2.003,peak:.017,attack:.01,length:1.5})});
     voice(c,h,hit+.06,{from:1975.5,peak:.011,attack:.01,length:1.1});
   },
   // Loading a cartridge: a stream of data, a rush through it, then the scene snapping together.
   load:(c,o,t,i=0)=>{
     const h=hall(c,o),root=[220,196,233.08,261.63][i];
     voice(c,o,t,{from:170,to:58,glide:.09,peak:.16,length:.16});
     for(let n=0,at=.1;at<1.9;n++,at+=.034+.03*Math.abs(Math.sin(n*1.7)))voice(c,h,t+at,{type:'square',from:[1318.5,1760,2093,2637][Math.floor(Math.abs(Math.sin(n*5.3))*3.99)],peak:.006+.005*Math.sin(at/1.9*Math.PI),length:.03,cut:[4200,2600,.03]});
     air(c,o,t+.25,{from:180,to:3600,glide:1.1,peak:.075,attack:.95,length:1.35,q:1.1});
     voice(c,o,t+.2,{from:44,to:88,glide:1.2,peak:.11,attack:1,length:1.4});
     [0,.18,.36,.52,.7].forEach((d,n)=>{voice(c,h,t+1.95+d,{from:root*[1,1.25,1.5,2,2.5][n],peak:.05,length:.16});air(c,o,t+1.95+d,{from:2600,to:1100,glide:.03,peak:.05,length:.03})});
     const hit=t+2.85;voice(c,o,hit,{from:140,to:44,glide:.2,peak:.17,length:.5});[1,1.5,2,2.5,3].forEach((m,n)=>voice(c,h,hit+n*.02,{type:'triangle',from:root*m,peak:.032,attack:.015,length:1.7}));
     air(c,o,t+4.45,{from:300,to:3800,glide:.5,peak:.055,attack:.32,length:.65,q:.9});
   },
   reveal:(c,o,t)=>{const h=hall(c,o);CHORD.forEach(f=>voice(c,h,t,{type:'triangle',from:f,peak:.022,attack:.04,length:1}));air(c,o,t+.15,{from:300,to:3800,glide:.6,peak:.07,attack:.4,length:.8,q:.9})}
 };
 // Balance between sounds, so nothing jumps out.
 const LEVEL={boot:.72,load:.95,reveal:1,seat:1.1,eject:1.2,open:1.2,pull:3,toggle:4,detent:2.6,batcomputer:2.4,'vice-studio':2,lumiere:1.3,press:1.8,poke:1.5,row:1.7,blade:1.05,guide:1.3,intro:1,back:1.8,move:2.4};
 function render(name,c,o,t,...rest){const level=c.createGain();level.gain.value=LEVEL[name];level.connect(o);kit[name](c,level,t,...rest)}
 let ctx,out;
 function ready(){
   if(!ctx){
     try{ctx=new AudioContext()}catch{return null}
     const limit=ctx.createDynamicsCompressor();out=ctx.createGain();out.connect(limit).connect(ctx.destination);
   }
   return ctx.state==='running'?Promise.resolve():ctx.resume();
 }
 // Browsers only allow sound after a click, tap or key. Late sounds are dropped, not queued.
 function play(name,...rest){
   if(!on()||document.hidden||!window.AudioContext)return;
   if(!ctx&&name!=='reveal'&&navigator.userActivation&&!navigator.userActivation.hasBeenActive)return;
   const asked=performance.now(),start=()=>{if(performance.now()-asked<(['boot','reveal','load'].includes(name)?400:120))render(name,ctx,out,ctx.currentTime+.005,...rest)};
   if(ctx?.state==='running')start();else ready()?.then(start,()=>{});
 }
 for(const type of ['pointerdown','keydown'])window.addEventListener(type,()=>{if(on())ready()?.catch(()=>{})},{capture:true,passive:true});

 // Plain links and closing windows sound the same on both pages.
 const leaving=a=>/\/portfolio\.html$|^\/(index\.html)?$/.test(new URL(a.href).pathname)&&new URL(a.href).pathname!==location.pathname;
 document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(a&&!leaving(a)&&!a.id.startsWith('full'))play('press')},true);
 document.addEventListener('close',e=>{if(e.target.matches?.('dialog'))play('back')},true);
 // The dashboard already sounds its blades and rows; this fills in the controls that were silent.
 document.addEventListener('click',e=>{
   if(!document.getElementById('strip'))return;
   const b=e.target.closest('button');if(!b)return;
   if(b.matches('#finish,#music,#calm,#auto-preview,#notify'))play('toggle');
   else if(b.matches('#settings'))play('open');
   else if(b.matches('#read-all,[data-legend=select]'))play('press');
 },true);
 // Flipping dashboard screenshots, by arrow, swipe, thumbnail or controller. The first one opens with its own sound.
 let slide='';
 document.addEventListener('load',e=>{
   if(!e.target.matches?.('.tour-stage img'))return;
   if(slide&&slide!==e.target.src)play('move');
   slide=e.target.src;
 },true);
 document.addEventListener('close',()=>{slide=''},true);
 return {play,render,on,set(value){try{localStorage.setItem(KEY,value?'on':'off')}catch{}},fade(){if(out){out.gain.setTargetAtTime(0,ctx.currentTime,.03);setTimeout(()=>{out.gain.cancelScheduledValues(0);out.gain.value=1},900)}}};
})();
