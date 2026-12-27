// Original ambient score for the blades, played live. One piece of music, six layers: every blade brings its own mix forward.
window.LoomirrMusic=(()=>{
 'use strict';
 const BPM=76,STEP=60/BPM/4,BAR=16;
 const hz=n=>440*2**((n-69)/12);
 // Two eight-bar halves, two bars a chord: [bass, pad voicing, arpeggio notes].
 const CHORDS=[
   [38,[54,57,61,64],[62,66,69,73,76]],  // Dmaj9
   [35,[54,57,62,64],[62,66,69,74,76]],  // Bm11
   [31,[54,57,59,62],[62,66,67,71,74]],  // Gmaj9
   [33,[55,59,62,64],[64,67,71,74,76]],  // A13sus
   [40,[55,59,62,66],[62,67,71,74,78]],  // Em9
   [42,[52,57,61,64],[64,69,73,76,81]],  // F#m7
   [31,[54,59,62,66],[62,66,71,74,78]],  // Gmaj9
   [33,[52,57,59,62],[64,69,71,74,76]]   // Asus2/4
 ];
 // Short phrases with room around them: [sixteenth, note, length].
 const PHRASES=[
   [[0,81,6],[6,78,4],[10,76,8]],[[4,74,4],[8,76,4],[12,78,10]],[[2,86,8],[12,81,8],[20,78,8]],
   [[0,78,4],[4,81,4],[8,83,10],[22,81,8]],[[6,76,6],[14,74,10]],[[0,83,8],[10,81,6],[18,76,10]]
 ];
 const MIX={
   profile:{pad:.85,keys:.95,arp:.0,bells:.35,bass:.75,beat:.0},
   work:{pad:.65,keys:.45,arp:.85,bells:.3,bass:.95,beat:.75},
   news:{pad:.75,keys:.55,arp:.35,bells:.95,bass:.8,beat:.3},
   links:{pad:1,keys:.25,arp:.3,bells:.6,bass:.45,beat:0},
   lab:{pad:.6,keys:.8,arp:.6,bells:.45,bass:1,beat:.95}
 };
 function band(ctx,out){
   const room=ctx.createConvolver(),n=Math.floor(ctx.sampleRate*3.4),ir=ctx.createBuffer(2,n,ctx.sampleRate);
   let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
   for(let c=0;c<2;c++){const d=ir.getChannelData(c);let low=0;for(let i=0;i<n;i++){const t=i/ctx.sampleRate;low+=((rnd()*2-1)-low)*(.62*Math.exp(-t*.9)+.06);d[i]=low*Math.exp(-t*1.75)*Math.min(1,t*60)}}
   room.buffer=ir;
   const f=(type,freq,gain)=>{const b=ctx.createBiquadFilter();b.type=type;b.frequency.value=freq;if(gain!==undefined)b.gain.value=gain;return b},g=v=>{const x=ctx.createGain();x.gain.value=v;return x};
   // Keep the low mids open: that is where the mud collects.
   const sum=g(1),clean=f('highpass',32),scoop=f('peaking',300,-3),sheen=f('highshelf',3800,6),glue=ctx.createDynamicsCompressor();
   scoop.Q.value=.8;glue.threshold.value=-20;glue.ratio.value=2;glue.attack.value=.03;glue.release.value=.35;glue.knee.value=20;
   sum.connect(clean).connect(scoop).connect(sheen).connect(glue).connect(out);
   const wet=g(.9),cut=f('highpass',240);cut.connect(room).connect(wet).connect(sum);
   const echo=ctx.createDelay(2),feed=g(.36),soft=f('lowpass',2600),echoed=g(.5);echo.delayTime.value=STEP*6;
   echo.connect(soft).connect(feed).connect(echo);soft.connect(echoed);echoed.connect(sum);echoed.connect(cut);
   const bus={};for(const [k,dry,hall,delay] of [['pad',.75,.55,0],['keys',.8,.4,.22],['arp',.55,.35,.5],['bells',.5,.75,.45],['bass',.74,0,0],['beat',1,.12,0]]){const b=bus[k]=g(0);b.connect(g(dry)).connect(sum);const s=g(hall);b.connect(s);s.connect(cut);if(delay){const e=g(delay);b.connect(e);e.connect(echo)}}
   const pan=(node,v)=>{const p=ctx.createStereoPanner();p.pan.value=v;node.connect(p);return p};
   const tone=(type,freq,t,stop,detune=0)=>{const o=ctx.createOscillator();o.type=type;o.frequency.value=freq;o.detune.value=detune;o.start(t);o.stop(stop);return o};
   const noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);{const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=rnd()*2-1}
   return {bus,
     pad(t,notes,len){
       const end=t+len+2.2,env=g(0),lp=f('lowpass',700);lp.Q.value=.3;
       env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(.062,t+1.5);env.gain.setValueAtTime(.062,t+len-.5);env.gain.linearRampToValueAtTime(0,end);
       lp.frequency.setValueAtTime(800,t);lp.frequency.linearRampToValueAtTime(2700,t+len*.55);lp.frequency.linearRampToValueAtTime(950,end);
       notes.forEach((n,i)=>{for(const [d,side] of [[-7,-.85],[6,.85]]){const s=ctx.createStereoPanner();s.pan.value=side*(i%2?1:.7);s.connect(lp);tone('sawtooth',hz(n),t,end,d+i).connect(s)}const a=g(.5);tone('sine',hz(n),t,end).connect(a);a.connect(lp)});
       lp.connect(env).connect(bus.pad);
     },
     // Electric piano: a sine struck by a second sine that dies away quickly.
     keys(t,n,vel,side){
       const end=t+2.8,env=g(0),car=tone('sine',hz(n),t,end),mod=tone('sine',hz(n),t,end),depth=g(0),tine=tone('sine',hz(n)*14,t,t+.22),ting=g(0);
       depth.gain.setValueAtTime(hz(n)*1.5*vel,t);depth.gain.exponentialRampToValueAtTime(hz(n)*.06,t+.9);mod.connect(depth).connect(car.frequency);
       ting.gain.setValueAtTime(.05*vel,t);ting.gain.exponentialRampToValueAtTime(.0001,t+.2);tine.connect(ting).connect(env);
       env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(.15*vel,t+.006);env.gain.exponentialRampToValueAtTime(.045*vel,t+.8);env.gain.exponentialRampToValueAtTime(.0001,end);
       car.connect(env);pan(env,side).connect(bus.keys);
     },
     arp(t,n,vel,side){
       const end=t+.7,env=g(0),lp=f('lowpass',900);lp.frequency.setValueAtTime(5200*vel+900,t);lp.frequency.exponentialRampToValueAtTime(900,t+.35);
       env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(.2*vel,t+.004);env.gain.exponentialRampToValueAtTime(.0001,end);
       tone('triangle',hz(n),t,end).connect(lp);const o=g(.35);tone('sine',hz(n+12),t,end).connect(o);o.connect(lp);lp.connect(env);pan(env,side).connect(bus.arp);
     },
     bell(t,n,len,vel){
       const end=t+3.2,env=g(0);env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(.12*vel,t+.008);env.gain.exponentialRampToValueAtTime(.0001,end);
       for(const [r,a] of [[1,1],[2.005,.42],[3.01,.16],[5.02,.05]]){const e=g(a);e.gain.setValueAtTime(a,t);e.gain.exponentialRampToValueAtTime(.0001,t+3/r);tone('sine',hz(n)*r,t,end).connect(e);e.connect(env)}
       pan(env,(n%5-2)*.18).connect(bus.bells);
     },
     bass(t,n,len){
       const end=t+len+.25,env=g(0);env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(.074,t+.03);env.gain.linearRampToValueAtTime(.052,t+.4);env.gain.setValueAtTime(.052,t+len-.1);env.gain.linearRampToValueAtTime(0,end);
       tone('sine',hz(n),t,end).connect(env);const h=g(.4);tone('triangle',hz(n+12),t,end).connect(h);h.connect(env);env.connect(bus.bass);
     },
     kick(t){const o=ctx.createOscillator(),e=g(0);o.frequency.setValueAtTime(105,t);o.frequency.exponentialRampToValueAtTime(43,t+.09);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.13,t+.004);e.gain.exponentialRampToValueAtTime(.0001,t+.3);o.connect(e).connect(bus.beat);o.start(t);o.stop(t+.32)},
     hiss(t,freq,len,vel,side,q=.7){const s=ctx.createBufferSource(),b=f('bandpass',freq),e=g(0);s.buffer=noise;b.Q.value=q;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(vel,t+.003);e.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(e);pan(e,side).connect(bus.beat);s.start(t,rnd()*.6);s.stop(t+len+.02)}
   };
 }
 // What happens on each sixteenth. The seed changes every pass, so it never loops exactly.
 function writer(b){
   let seed=20261227;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;let phrase=null,origin=0;
   return (step,t)=>{
     const at=step%(BAR*2),chord=CHORDS[Math.floor(step/(BAR*2))%8],pass=Math.floor(step/(BAR*16)),swing=step%2?STEP*.12:0,human=()=>rnd()*.012;t+=swing;
     const [low,voices,notes]=chord;
     if(at===0){b.pad(t,voices,STEP*BAR*2);b.bass(t,low+(low<33?12:0),STEP*14);if(rnd()<.8){phrase=PHRASES[Math.floor(rnd()*PHRASES.length)];origin=step}else phrase=null}
     if(at===16)b.bass(t,low+(low<33?12:0),STEP*(rnd()<.4?6:13));if(at===26&&rnd()<.5)b.bass(t,low+(low<33?12:0)+7,STEP*5);
     // Chords rolled gently by hand.
     if(at===0||at===10||(at===22&&rnd()<.6))voices.forEach((n,i)=>b.keys(t+i*.022+human(),n+(i===0&&at?12:0),(at?.55:.8)*(.85+rnd()*.25),(i-1.5)*.22));
     if(at%2===0||rnd()<.12){const i=[0,2,4,1,3,2,4,3][(at/2|0)%8];b.arp(t+human(),notes[i]+(pass%2&&at>15?12:0),.45+.4*(at%8===0)+rnd()*.15,Math.sin(step*.7)*.55)}
     for(const [when,n,len] of phrase||[])if(step-origin===when)b.bell(t+human(),n,len,.7+rnd()*.3);
     if(at%16===0||(at%16===10&&rnd()<.55))b.kick(t);
     if(at%16===8)b.hiss(t+.004,2100,.12,.05,.08,1);
     if(at%2===0)b.hiss(t+human(),8800,.045+.03*(at%4===2),at%4===2?.05:.026,.3);
   };
 }
 let ctx,out,b,play,step=0,next=0,timer=0,scene='news',level=.16,want=false,muted=false;
 function mix(now=false){if(!b)return;for(const [k,v] of Object.entries(MIX[scene]||MIX.news)){const p=b.bus[k].gain;p.cancelScheduledValues(ctx.currentTime);p.setTargetAtTime(v,ctx.currentTime,now?.01:.9)}}
 const target=()=>want&&!muted?Math.pow(level,.75)*1.9:0;
 function fade(s=.4){if(out)out.gain.setTargetAtTime(target(),ctx.currentTime,s)}
 function tick(){
   if(ctx.state!=='running')return;
   if(next<ctx.currentTime)next=ctx.currentTime+.08;
   while(next<ctx.currentTime+.6){play(step++,next);next+=STEP}
 }
 return {
   bpm:BPM,MIX,
   async start(){
     want=true;clearTimeout(timer.rest);
     if(!ctx){ctx=new AudioContext({latencyHint:'playback'});out=ctx.createGain();out.gain.value=0;out.connect(ctx.destination);b=band(ctx,out);play=writer(b);mix(true);timer={id:setInterval(tick,150)}}
     if(ctx.state!=='running')await ctx.resume();
     tick();fade(.8);
   },
   stop(){want=false;if(!ctx)return;fade(.12);clearTimeout(timer.rest);timer.rest=setTimeout(()=>{if(!want)ctx.suspend()},700)},
   get playing(){return !!ctx&&want&&ctx.state==='running'},
   volume(v){level=v;fade(.05)},scene(id){if(id===scene)return;scene=id;mix()},duck(on){muted=on;fade(.25)},
   // For checking the mix without playing it.
   async render(seconds,id,rate=44100){const o=new OfflineAudioContext(2,rate*seconds,rate),g=o.createGain();g.gain.value=1;g.connect(o.destination);const x=band(o,g),w=writer(x);for(const [k,v] of Object.entries(MIX[id]))x.bus[k].gain.value=v;for(let s=0;s*STEP<seconds;s++)w(s,s*STEP+.05);return o.startRendering()}
 };
})();
