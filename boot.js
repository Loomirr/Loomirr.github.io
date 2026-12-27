// Boot sequence between the portfolio and the dashboard. Load it in <head> on both pages:
// <script src="sounds.js"></script><script src="boot.js"></script>. Any key, click or button press skips it.
(() => {
 'use strict';
 const base=new URL('.',document.currentScript.src).href,FLAG='loomirr-boot',LENGTH=2350;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const still=()=>{try{return reduced.matches||localStorage.getItem('loomirr:calm')==='on'}catch{return reduced.matches}};
 const side=url=>url.pathname.endsWith('/portfolio.html')?'portfolio':/^\/(index\.html)?$/.test(url.pathname)?'dashboard':'';
 const here=location.pathname.endsWith('/portfolio.html')?'portfolio':'dashboard';
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ramp=(t,a,b)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)};

 const css=document.createElement('style');
 css.textContent=`#boot{position:fixed;inset:0;z-index:2147483000;overflow:hidden;background:#000;cursor:pointer;touch-action:none}
#boot[data-leaving]{background:none}
#boot canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#boot img{position:absolute;left:50%;top:50%;width:min(86vw,1080px);max-width:none;height:auto;opacity:0;translate:-50% -50%;will-change:transform,filter}
@media print{#boot{display:none}}`;
 document.head.append(css);

 const FS=`precision highp float;uniform vec2 res;uniform float t;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float hash(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float wild,size;
float map(vec3 p){vec3 q=p;q.xz=rot(t*.9)*q.xz;q.xy=rot(t*.5)*q.xy;
 float n=noise(q*1.7+vec3(0.,t*1.5,0.)),m=noise(q*4.1-vec3(t*1.9));
 float ridge=1.-abs(2.*n-1.);
 return (length(p)-size-wild*(ridge*ridge*.95-.42)-wild*.20*(m-.5))*.55;}
void main(){
 vec2 u=(gl_FragCoord.xy*2.-res)/min(res.x,res.y);
 float shut=smoothstep(0.,.34,t),burst=smoothstep(1.02,1.24,t),beat=.5+.5*sin(t*17.);
 float r=length(u);vec3 col=vec3(0.);
 if(burst<1.){
  size=mix(.12,.74,smoothstep(.1,.9,t))+.05*beat;wild=mix(.2,.92,smoothstep(.2,1.05,t));
  float z=mix(5.6,2.5,smoothstep(.12,1.2,t));vec3 o=vec3(0.,0.,z),d=normalize(vec3(rot(t*.35)*u*.62,-1.));
  float s=max(0.,z-2.),glow=0.,hit=0.;vec3 p=o;
  for(int i=0;i<46;i++){p=o+d*s;float h=map(p);glow+=.010/(.018+abs(h));if(h<.004){hit=1.;break;}s+=max(h,.016);if(s>z+2.)break;}
  if(hit>.5){vec2 e=vec2(.012,-.012);
   vec3 n=normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));
   float f=pow(1.-max(dot(n,-d),0.),2.2),sp=pow(max(dot(reflect(d,n),normalize(vec3(-.5,.8,.6))),0.),34.);
   col+=vec3(.008,.07,.004)+vec3(.30,.95,.03)*f*1.5+vec3(.9,1.,.75)*sp*.9;
   col+=vec3(.25,.7,.02)*pow(noise(p*6.+t*2.),4.)*1.8;}
  col+=vec3(.16,.62,.02)*glow*.17;
  float a=atan(u.y,u.x),ray=noise(vec3(cos(a)*3.4,sin(a)*3.4,t*2.4));
  col+=vec3(.20,.66,.03)*pow(ray,5.)*3.*smoothstep(.45,1.1,t)/(1.+r*1.6);
  col*=smoothstep(.12,.42,t)*(1.-burst);
 }
 // The burst leaves a floor of green light behind the logo.
 float after=smoothstep(1.02,1.3,t);
 col+=vec3(.30,1.,.05)*exp(-pow((t-1.17)*9.5,2.))*1.5/(.45+r*r*1.1);
 vec2 g=u*vec2(.5,1.);float halo=exp(-dot(g,g)*3.1);
 float mist=noise(vec3(u*1.5+vec2(t*.5,0.),t*.6))*.6+noise(vec3(u*3.4-vec2(t*.4,0.),t))*.4;
 col+=after*(vec3(.07,.36,.015)*halo*(.55+.9*mist)+vec3(.006,.03,.004));
 col+=after*vec3(.45,1.,.12)*.34*exp(-abs(u.y+.30)*30.)*exp(-u.x*u.x*.55);
 col=1.-exp(-col*1.55);col=pow(col,vec3(.86));
 col+=(hash(vec3(gl_FragCoord.xy,t))-.5)*.02;
 float lid=max(shut,smoothstep(1.7-shut*2.4,2.3-shut*2.4,r));
 gl_FragColor=vec4(col*lid,lid);
}`;
 let gpu;
 function engine(){
   if(gpu!==undefined)return gpu;
   const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});
   if(!gl)return gpu=null;
   const program=gl.createProgram();
   for(const [type,source] of [[gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'],[gl.FRAGMENT_SHADER,FS]]){
     const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);gl.attachShader(program,shader);
   }
   gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))return gpu=null;
   gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
   gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
   const at=gl.getUniformLocation(program,'t'),res=gl.getUniformLocation(program,'res');
   return gpu={canvas,draw(t){
     const scale=Math.min(1,900/Math.max(innerWidth,innerHeight)),w=Math.round(innerWidth*scale),h=Math.round(innerHeight*scale);
     if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
     gl.uniform2f(res,w,h);gl.uniform1f(at,t);gl.drawArrays(gl.TRIANGLES,0,3);
   }};
 }
 let logo;
 const art=()=>{if(!logo){logo=new Image();logo.alt='';logo.src=base+'assets/bench-wordmark.webp'}return logo};
 function stage(){
   const box=document.createElement('div');box.id='boot';box.setAttribute('aria-hidden','true');
   const g=engine();if(g)box.append(g.canvas);box.append(art());
   document.documentElement.append(box);return {box,g};
 }
 function pose(t,g,box){
   if(g)g.draw(t);else{box.style.background='radial-gradient(#1c5206,#000 70%)';box.style.opacity=ramp(t,0,.3)}
   const land=ramp(t,1.08,1.42);
   logo.style.opacity=ramp(t,1.08,1.2);
   logo.style.transform=`scale(${1.55-.55*(1-(1-land)**3)+(t>1.42?(t-1.42)*.035:0)})`;
   logo.style.filter=`brightness(${1.12+2.6*(1-ramp(t,1.12,1.6))}) blur(${(1-land)*9}px) drop-shadow(0 0 26px rgb(120 255 30/${.6-.3*land}))`;
 }

 const sound=window.LoomirrSound;
 let run=null;
 function leave(href){
   if(run)return run.skip();
   if(still())return location.assign(href);
   const {box,g}=stage(),start=performance.now();let frame;
   box.dataset.leaving='';
   sound?.play('boot');
   const go=()=>{
     if(run.gone)return;
     run.gone=true;cancelAnimationFrame(frame);pose(LENGTH/1000,g,box);
     try{sessionStorage.setItem(FLAG,String(Date.now()))}catch{}
     location.assign(href);
     setTimeout(clear,8000);
   };
   run={box,gone:false,skip(){if(performance.now()-start>250){sound?.fade();go()}}};
   const tick=now=>{
     const t=Math.max(0,now-start);
     if(t>=LENGTH)return go();
     pose(t/1000,g,box);frame=requestAnimationFrame(tick);
   };
   frame=requestAnimationFrame(tick);
 }
 function clear(){run?.box.remove();run=null}

 // Open onto the page. A direct visit plays the whole sequence first, starting from black.
 function arrive(intro){
   const {box,g}=stage(),end=LENGTH/1000;let start=0,clock=intro?.34:end,last=0;
   run={box,skip(){if(intro){intro=false;start=performance.now()-220}else start=-1e6}};
   if(!intro)sound?.play('reveal');
   pose(clock,g,box);
   const boot=now=>{
     if(!intro)return requestAnimationFrame(tick);
     // Hold on the energy core until the logo has loaded, but never for long.
     const step=last?Math.min(.1,(now-last)/1000):0;
     held+=clock>=1?step:0;last=now;
     if(clock<1||logo.complete||held>2)clock+=step;
     if(clock>=end)intro=false;
     pose(Math.min(clock,end),g,box);requestAnimationFrame(boot);
   };
   let held=0;
   const tick=now=>{
     start||=now;
     const t=clamp((now-start-220)/680),open=t*t;
     if(t>=1)return clear();
     if(g)g.draw(end+t*.5);
     logo.style.transform=`scale(${1.03+open*.5})`;logo.style.opacity=1-ramp(t,.1,.55);
     const hole=open*118;
     box.style.maskImage=box.style.webkitMaskImage=t?`radial-gradient(circle farthest-corner,transparent ${Math.max(0,hole-14)}%,#000 ${hole+6}%)`:'none';
     requestAnimationFrame(tick);
   };
   const ready=()=>requestAnimationFrame(boot);
   if(intro){requestAnimationFrame(boot);return}
   if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
 }

 window.LoomirrBoot={leave};
 let arrived=0;
 try{arrived=Number(sessionStorage.getItem(FLAG));sessionStorage.removeItem(FLAG)}catch{}
 if(arrived&&Date.now()-arrived<20000){if(!still())arrive()}
 else if(here==='portfolio'&&!still()&&performance.getEntriesByType('navigation')[0]?.type==='navigate')arrive(true);

 window.addEventListener('click',e=>{
   const link=e.target.closest?.('a[href]');
   if(!link||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||link.target==='_blank'||link.hasAttribute('download'))return;
   const url=new URL(link.href),to=side(url);
   if(!to||to===here||(url.origin!==location.origin&&url.origin!=='https://loomirr.dev'))return;
   e.preventDefault();leave(link.href);
 });
 for(const type of ['keydown','pointerdown'])window.addEventListener(type,e=>{
   if(!run)return;
   e.preventDefault();e.stopImmediatePropagation();
   if(!e.repeat)run.skip();
 },true);
 // A page restored by the Back button must not come back covered.
 window.addEventListener('pageshow',e=>{if(e.persisted)clear()});
 window.addEventListener('load',()=>{if(!still())(window.requestIdleCallback||setTimeout)(()=>{art();engine()})},{once:true});
})();
