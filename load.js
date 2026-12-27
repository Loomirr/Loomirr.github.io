// Loading a cartridge: zoom into its label, break it into 1s and 0s, and rebuild those digits as a scene for the project.
window.LoomirrLoad=(()=>{
 'use strict';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),TAU=Math.PI*2;
 const ramp=(t,a,b)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)};
 const OPEN=4.5;

 // ---- Scenes: surfaces that digits are scattered over. kind picks the motion in the shader.
 const quad=(o,u,v,color,extra={})=>{
   const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;
   return {area:l,at:(a,b)=>({p:o.map((c,i)=>c+u[i]*a+v[i]*b),n:n.map(c=>c/l)}),color,...extra};
 };
 function box(c,s,color,extra,taper=1){
   const [x,y,z]=c,[w,h,d]=s.map(v=>v/2),t=taper,out=[];
   const face=(a,b,e,f)=>{const u=b.map((v,i)=>v-a[i]),v2=e.map((v,i)=>v-a[i]);const q=quad(a,u,v2,color,extra);q.at=((n)=>(m,k)=>({p:a.map((v,i)=>(v*(1-m)+b[i]*m)*(1-k)+(e[i]*(1-m)+f[i]*m)*k),n}))(q.at(0,0).n);out.push(q)};
   const P=(sx,sy,sz)=>{const k=sy>0?t:1;return [x+sx*w*k,y+sy*h,z+sz*d]};
   face(P(-1,-1,1),P(1,-1,1),P(-1,1,1),P(1,1,1));face(P(1,-1,-1),P(-1,-1,-1),P(1,1,-1),P(-1,1,-1));
   face(P(1,-1,1),P(1,-1,-1),P(1,1,1),P(1,1,-1));face(P(-1,-1,-1),P(-1,-1,1),P(-1,1,-1),P(-1,1,1));
   face(P(-1,1,1),P(1,1,1),P(-1,1,-1),P(1,1,-1));return out;
 }
 const tube=(c,r,h,color,extra={},axis='y')=>({area:TAU*r*h,color,...extra,at:(a,b)=>{
   const s=Math.sin(a*TAU),k=Math.cos(a*TAU),q=(b-.5)*h;
   return axis==='y'?{p:[c[0]+s*r,c[1]+q,c[2]+k*r],n:[s,0,k]}:{p:[c[0]+s*r,c[1]+k*r,c[2]+q],n:[s,k,0]};
 }});
 const disc=(c,r0,r1,color,extra={},axis='z',sign=1)=>({area:Math.PI*(r1*r1-r0*r0),color,...extra,at:(a,b)=>{
   const r=Math.sqrt(r0*r0+(r1*r1-r0*r0)*b),s=Math.sin(a*TAU)*r,k=Math.cos(a*TAU)*r;
   return axis==='z'?{p:[c[0]+s,c[1]+k,c[2]],n:[0,0,sign]}:{p:[c[0]+s,c[1],c[2]+k],n:[0,sign,0]};
 }});

 function suit(){
   const dark=[.40,.44,.50],gold=[1,.80,.10],skin=[.98,.72,.30],cloth=[.42,.40,.16];
   const part=(delay,from)=>({delay,from});
   const legs=part(.0,[0,-3,0]),body=part(.18,[0,0,4]),armL=part(.36,[-4,0,0]),armR=part(.36,[4,0,0]),head=part(.52,[0,3.4,0]),cowl=part(.70,[0,3.4,0]),cape=part(.9,[0,.6,-5]);
   const chest=box([0,.12,0],[1.5,1.3,.78],dark,body,.72);
   // Chest plate and belt read as separate parts of the outfit.
   chest.forEach(f=>{f.color=(p,n)=>n[2]>.8&&Math.hypot(p[0]/.42,(p[1]-.32)/.2)<1?gold:dark});
   return [
     ...box([-.38,-1.35,.02],[.7,1.1,.76],dark,legs),...box([.38,-1.35,.02],[.7,1.1,.76],dark,legs),
     ...box([0,-.66,0],[1.52,.26,.8],gold,legs),...chest,
     ...box([-.86,.14,.06],[.36,1.06,.46],dark,armL),...box([.86,.14,.06],[.36,1.06,.46],dark,armR),
     tube([-.9,-.52,.16],.19,.26,gold,armL,'z'),tube([.9,-.52,.16],.19,.26,gold,armR,'z'),
     tube([0,1.18,0],.47,.68,(p)=>p[2]>.18&&p[1]<1.12?skin:dark,head),disc([0,1.54,0],0,.47,dark,head,'y'),
     tube([0,1.32,0],.52,.5,(p)=>p[2]>.36&&Math.abs(p[1]-1.3)<.07&&Math.abs(Math.abs(p[0])-.2)<.12?[1,1,.9]:dark,cowl),
     ...box([-.34,1.80,0],[.34,.52,.24],dark,cowl,.12),...box([.34,1.80,0],[.34,.52,.24],dark,cowl,.12),
     {area:7,color:(p)=>p[1]<-1.55?gold:cloth,...cape,kind:6,at:(a,b)=>{const y=.76-b*2.5,w=.62+b*.72,x=(a-.5)*2;return {p:[x*w,y-(b>.9?Math.abs(Math.sin(a*TAU*2.5))*.18:0),-.5-b*.42-Math.cos(x*1.4)*.12],n:[x*.35,0,-1]}}},
     disc([0,-1.98,0],1.9,2.02,gold,{delay:0,from:[0,0,0]},'y'),disc([0,-1.98,0],2.3,2.34,cloth,{delay:.1,from:[0,0,0]},'y')
   ];
 }
 function garage(){
   const body={kind:5,delay:.1,from:[-7,0,0]},glass=[.22,.72,.95],rubber=[.55,.40,.75],rim=[1,.92,1],white=[1,1,1];
   // Half outlines of a low coupe, back to front: [x, height of the shoulder line].
   const line=[[-2.3,.20],[-2.15,.46],[-1.5,.52],[-.4,.46],[.6,.42],[1.6,.30],[2.2,.10],[2.3,-.08]],cab=[[-1.45,.52],[-.85,.89],[.02,.91],[1.0,.38]],W=.96,wide=.70,floor=-.30,out=[];
   const lerp=(l,x)=>{for(let i=1;i<l.length;i++)if(x<=l[i][0]){const [a,b]=[l[i-1],l[i]];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}return l.at(-1)[1]};
   const wheels=[-1.4,1.42];
   for(const side of [-1,1]){
     out.push({area:4.4,color:white,...body,at:(a,b)=>{let x=-2.25+a*4.5,y=floor+(lerp(line,x)-floor)*b;for(const w of wheels){const d=Math.hypot(x-w,y+.30);if(d<.5){const k=.5/Math.max(d,.05);x=w+(x-w)*k;y=-.30+Math.abs(y+.30)*k}}return {p:[x,y,side*(W-.1*b*b)],n:[0,.25*b,side]}}});
     out.push({area:1.9,color:(p)=>Math.abs(p[0]+.38)<.04?white:glass,delay:.35,from:[0,3,0],at:(a,b)=>{const x=-1.45+a*2.45,y=lerp(line,x);return {p:[x,y+(lerp(cab,x)-y)*b,side*(W-.1-(W-.1-wide)*b)],n:[0,.4,side]}}});
     for(const w of wheels)out.push(tube([w,-.30,side*.86],.43,.24,rubber,{delay:.5,from:[0,-2,0]},'z'),disc([w,-.30,side*.98],.27,.43,rubber,{delay:.5,from:[0,-2,0]},'z',side),disc([w,-.30,side*.985],.02,.26,(p)=>Math.sin(Math.atan2(p[1]+.3,p[0]-w)*5)>0?rim:rubber,{delay:.5,from:[0,-2,0]},'z',side));
     out.push(...box([2.2,.05,side*.62],[.1,.1,.42],[1,1,.8],{delay:.7,from:[2,0,0],glow:1}),...box([-2.26,.28,side*.55],[.08,.1,.62],[1,.10,.30],{delay:.7,from:[-2,0,0],glow:1}));
   }
   out.push({area:6.2,color:white,...body,at:(a,b)=>{const x=-2.25+a*4.5;return {p:[x,lerp(line,x),(b-.5)*2*(W-.1)],n:[.15,1,0]}}});
   out.push({area:2.4,color:white,...body,at:(a,b)=>{const x=-.82+a*.94;return {p:[x,lerp(cab,x),(b-.5)*2*wide],n:[0,1,0]}}},{area:1.7,color:glass,delay:.35,from:[0,3,0],at:(a,b)=>{const x=.12+a*.88;return {p:[x,lerp(cab,x),(b-.5)*2*(wide+a*.12)],n:[.6,.8,0]}}});
   out.push(...box([-2.1,.72,0],[.36,.05,1.75],white,body),...box([-2.05,.58,.6],[.1,.26,.06],white,body),...box([-2.05,.58,-.6],[.1,.26,.06],white,body));
   // Road that streams past, and a striped sun.
   out.push({count:2600,color:[.95,.16,.62],kind:2,delay:0,from:[0,-1,0],at:(a,b)=>{const across=Math.random()<.5;return {p:across?[(Math.floor(a*19)-9)*.9,-.74,(b-.5)*13-2]:[(a-.5)*17,-.74,(Math.floor(b*15)-7)*.9-2],n:[0,1,0]}}});
   out.push({color:(p)=>[1,.24+.13*p[1],.50-.11*p[1]],delay:.2,from:[0,-4,0],glow:.35,kind:7,each:()=>{const out=[];for(let y=-1;y<1;y+=.052)for(let x=-1;x<1;x+=.040)if(x*x+y*y<1&&!(y<.3&&Math.sin((y-.3)*24)>.25-y*.4))out.push({p:[x*3.7,y*3.7+1.35,-7.5],n:[0,0,1]});return out}});
   return out;
 }
 function lights(){
   const out=[],rows=[15,14,13,12,9];
   rows.forEach((count,r)=>{let x=-3.75;const widths=Array(count).fill(1);if(r===1)widths[0]=1.5,widths[13]=1.5;if(r===2)widths[0]=1.75,widths[12]=2.25;if(r===3)widths[0]=2.25,widths[11]=2.75;if(r===4)widths.splice(0,9,1.25,1.25,1.25,6.25,1,1,1,1,1);
     for(const w of widths){const k=w*.5;out.push(...box([x+k/2,0,(r-2)*.52],[k-.13,.2,.38],[1,1,1],{kind:3,delay:.02+Math.abs(x+k/2)*.12,from:[0,3+Math.random(),0],pivot:[x+k/2,(r-2)*.52]},.86));x+=k}});
   out.push(...box([0,-.18,0],[7.9,.12,2.9],[.20,.22,.42],{delay:0,from:[0,-2,0]}));
   for(let i=0;i<28;i++)out.push(...box([(i-13.5)*.28,.5,-2.5],[.18,1,.14],[1,1,1],{kind:4,delay:.5,from:[0,-1.5,0],pivot:[(i-13.5)*.28,i]}).slice(0,5).map(f=>({...f})));
   return out;
 }
 // The wordmark, extruded: digits sit on the pixels of the real artwork.
 function mark(image){
   const w=420,h=65,ink=document.createElement('canvas').getContext('2d',{willReadFrequently:true});ink.canvas.width=w;ink.canvas.height=h;
   try{ink.drawImage(image,0,0,w,h);const d=ink.getImageData(0,0,w,h).data,spots=[];
     for(let i=0;i<d.length;i+=4)if(d[i+3]>200&&d[i+1]>90)spots.push(i/4);
     if(spots.length<500)return suit();
     const each=z=>cell=>{const out=[],k=cell/7*w;for(let y=0;y<h;y+=k*1.25)for(let x=0;x<w;x+=k){const i=(Math.floor(y)*w+Math.floor(x))*4;if(d[i+3]>200&&d[i+1]>90)out.push({p:[(x-w/2)/w*7,(h/2-y)/w*7,z],n:[0,0,1],c:[d[i]/255,d[i+1]/255,d[i+2]/255]})}return out};
     return [{each:each(.12),delay:.1,from:[0,0,5],kind:8,color:null},{each:each(-.12),delay:.25,from:[0,0,-5],color:()=>[.04,.26,.05]},{each:each(-.3),delay:.4,from:[0,0,-5],color:()=>[.03,.17,.04]}];
   }catch{return suit()}
 }
 const SHOW=[
   {tint:[.71,.96,.22],title:'',to:'work',yaw:[-.8,-.10],pitch:.04,dist:6.2,y:0,wide:7.5,cell:.05},
   {tint:[1,.82,.14],title:'assets/d78b3cfcecec2baf.webp',to:'batcomputer',yaw:[-2.7,.42],pitch:.12,dist:8.3,y:.27,wide:4.4,cell:.088},
   {tint:[1,.40,.76],title:'assets/vice-studio-wordmark.webp',to:'vice-studio',yaw:[1.5,-.62],pitch:.16,dist:7.2,y:.16,wide:5.6,cell:.092},
   {tint:[.36,.94,.86],title:'assets/5557f865eec25f0b.webp',to:'lumiere',yaw:[-.75,.24],pitch:.56,dist:8.9,y:.13,wide:8.4,cell:.098}
 ];

 const VS=`precision highp float;
attribute vec2 label;attribute vec3 ink,shape,normal,color,from;attribute vec4 misc;attribute vec2 pivot; // misc: seed, delay, kind, glow
uniform float t,aspect,height;uniform vec4 rect;uniform vec3 tint,view;uniform vec2 yaw;uniform float fit,cell;
varying vec4 tone;varying float digit;
float h(float n){return fract(sin(n*91.345)*47453.5453);}
float ease(float x){x=clamp(x,0.,1.);return 1.-pow(1.-x,3.);}
vec3 wave(float x){return .55+.45*cos(6.2832*(x+vec3(.0,.33,.67)));}
void main(){
 float s=misc.x,k=misc.z;
 // 1. on the label, growing toward the viewer
 float zoom=1.+7.*pow(clamp(t/1.15,0.,1.),3.);
 vec2 c=mix(rect.xy,vec2(0.),smoothstep(.0,.9,t));
 vec2 a=c+label*rect.zw*zoom;float as=rect.w*zoom*height*.5/26.;
 // 2. a tunnel of falling digits, in columns
 float col=floor(s*96.)/96.,ang=col*6.2832+.05*h(col),dep=fract(h(s*7.7)-t*(.30+.25*h(col*3.)));
 float z=.35+dep*13.,rad=1.1+2.2*h(col*9.);
 vec2 b=vec2(cos(ang+t*.25)/aspect,sin(ang+t*.25))*rad/z*1.6;float bs=height*.040/z*1.5;
 float head=pow(1.-fract(dep*3.+h(col*5.)),3.);
 // 3. the project
 float arrive=ease((t-1.75-misc.y)/.75);
 vec3 p=shape+from*(1.-arrive),n=normal,ccol=color;float glow=misc.w;
 if(k>1.5&&k<2.5)p.x=mod(p.x-t*7.+8.5,17.)-8.5;
 if(k>2.5&&k<3.5){float d=length(pivot-vec2(sin(t*1.7)*3.2,0.)),w=sin(pivot.x*1.3+pivot.y*1.5-t*5.);float press=pow(max(0.,w),6.);p.y-=press*.11;ccol=wave(.5+pivot.x*.055+t*.14)*(.55+.6*press)+vec3(1.)*exp(-d*d*1.6)*.9;glow=.3+.4*press;}
 if(k>3.5&&k<4.5){float v=.14+1.5*abs(sin(t*3.1+pivot.y*.7)*sin(t*1.9+pivot.y*.31+1.));p.y=p.y*v-.1;ccol=wave(.48+pivot.x*.05)*(.55+.4*p.y);glow=.6;}
 if(k>4.5&&k<5.5){float edge=smoothstep(-.12,.12,(-2.6+(t-2.75)*5.2)-shape.x-.25*shape.y);ccol=mix(vec3(.62,.66,.74),vec3(1.,.16,.58),edge);ccol+=vec3(1.,.9,.95)*exp(-pow((-2.6+(t-2.75)*5.2-shape.x)*3.,2.))*1.2;}
 if(k>5.5&&k<6.5){float f=clamp((.76-shape.y)/2.5,0.,1.);p.z+=sin(shape.x*3.+t*4.)*.13*f-.12*f*sin(t*2.);p.x+=sin(t*2.6+shape.y*2.)*.05*f;}
 if(k>7.5)glow=.45+1.6*exp(-pow(shape.x-(t-2.7)*6.+3.5+shape.y,2.)*3.);
 bool fixedInView=k>6.5&&k<7.5;
 float turn=mix(yaw.x,yaw.y,ease((t-1.6)/1.9))+.10*max(0.,t-3.);
 if(!fixedInView){float cy=cos(turn),sy=sin(turn);p=vec3(cy*p.x+sy*p.z,p.y,-sy*p.x+cy*p.z);n=vec3(cy*n.x+sy*n.z,n.y,-sy*n.x+cy*n.z);
  float cp=cos(view.x),sp=sin(view.x);p=vec3(p.x,cp*p.y-sp*p.z,sp*p.y+cp*p.z);n=vec3(n.x,cp*n.y-sp*n.z,sp*n.y+cp*n.z);}
 float dz=view.y-p.z;vec2 e=vec2(p.x/aspect,p.y)*1.72/dz*fit+vec2(0.,view.z);float es=height*.5*1.72/dz*fit*cell*1.5;
 if(k>5.5&&k<6.5)n*=sign(dot(n,vec3(-p.x,-p.y,dz))+.0001);
 bool inner=k>5.5&&k<6.5&&dot(normal,vec3(sin(turn),0.,cos(turn)))<0.&&abs(shape.x)<.74&&shape.y>-1.75;
 float lit=.16+.95*max(0.,dot(normalize(n),normalize(vec3(-.35,.45,.85))))+glow;
 lit*=smoothstep(-.12,.12,dot(normalize(n),normalize(vec3(-p.x,-p.y,dz))));
 if(inner)lit=0.;
 if(k>1.5&&k<2.5)lit=.55*smoothstep(12.,5.,dz);

 float m1=smoothstep(0.,1.,(t-.42-.45*h(s*3.))/.42),m2=smoothstep(0.,1.,(t-1.55-.35*h(s*5.)-misc.y*.5)/.55);
 bool rain=k>8.5;if(rain)m2=0.;
 vec2 q=mix(mix(a,b,m1),e,m2);float size=mix(mix(as,bs,m1),es,m2);
 vec3 tc=mix(tint*(.25+.9*head),vec3(.95,1.,.92),pow(head,9.));
 vec3 rgb=mix(mix(ink*1.25,tc,m1),ccol*lit,m2);
 float alpha=smoothstep(.04,.34,t)*mix(1.,mix(smoothstep(0.,.05,dep)*smoothstep(1.,.75,dep),1.,m2),m1);
 if(rain)alpha*=mix(1.,.16,smoothstep(1.8,2.5,t));
 gl_Position=vec4(q,0.,1.);gl_PointSize=clamp(size,1.5,120.);
 tone=vec4(rgb,alpha);digit=step(.5,h(s*13.+floor(t*(2.+9.*h(s*17.)))));
}`;
 const FS=`precision mediump float;uniform sampler2D atlas;varying vec4 tone;varying float digit;
void main(){float a=texture2D(atlas,vec2((gl_PointCoord.x*.78+.11+digit)*.5,gl_PointCoord.y)).a;gl_FragColor=vec4(tone.rgb*a*tone.a,0.);}`;

 let gpu;
 function engine(){
   if(gpu!==undefined)return gpu;
   const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});
   if(!gl)return gpu=null;
   const program=gl.createProgram();
   for(const [type,src] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);gl.attachShader(program,s)}
   gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS)){console.warn(gl.getProgramInfoLog(program));return gpu=null}
   gl.useProgram(program);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
   const pen=document.createElement('canvas').getContext('2d');pen.canvas.width=128;pen.canvas.height=64;
   pen.font='700 62px Consolas,"Courier New",monospace';pen.textAlign='center';pen.textBaseline='middle';pen.fillStyle='#fff';pen.fillText('0',32,34);pen.fillText('1',96,34);
   gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pen.canvas);gl.generateMipmap(gl.TEXTURE_2D);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
   const parts=[['label',2],['ink',3],['shape',3],['normal',3],['color',3],['from',3],['misc',4],['pivot',2]],stride=parts.reduce((n,p)=>n+p[1],0);
   let at=0;for(const [name,size] of parts){const l=gl.getAttribLocation(program,name);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,size,gl.FLOAT,false,stride*4,at*4)}at+=size}
   return gpu={canvas,gl,stride,u:Object.fromEntries(['t','aspect','height','rect','tint','view','yaw','fit','cell'].map(n=>[n,gl.getUniformLocation(program,n)]))};
 }
 function labelInk(image,tint){
   const w=96,h=62,ink=document.createElement('canvas').getContext('2d',{willReadFrequently:true});ink.canvas.width=w;ink.canvas.height=h;
   ink.fillStyle=`rgb(${tint.map(v=>v*26)})`;ink.fillRect(0,0,w,h);
   const k=Math.min(w*.94/image.naturalWidth,h/image.naturalHeight),iw=image.naturalWidth*k,ih=image.naturalHeight*k;
   try{ink.drawImage(image,(w-iw)/2,(h-ih)/2,iw,ih);const d=ink.getImageData(0,0,w,h).data;return (x,y)=>{const i=(Math.min(h-1,Math.floor(y*h))*w+Math.min(w-1,Math.floor(x*w)))*4;return [d[i]/255,d[i+1]/255,d[i+2]/255]}}
   catch{return ()=>tint}
 }
 // Digits sit in even rows on every surface so they stay readable; the rest keep raining behind the scene.
 function layout(faces,cell,rain,pick,stride){
   const rows=[],put=(s,f)=>{
     const x=Math.random(),y=Math.random(),c=s.c&&!f.color?s.c:typeof f.color==='function'?f.color(s.p,s.n):f.color;
     rows.push(x-.5,.5-y,...pick(x,y),...s.p,...s.n,...c,...(f.from||[0,0,0]),Math.random(),f.delay||0,f.kind||0,f.glow||0,...(f.pivot||[0,0]));
   };
   const span=(f,way)=>{let sum=0,last;for(let i=0;i<=12;i++){const p=(way?f.at(.5,i/12):f.at(i/12,.5)).p;if(last)sum+=Math.hypot(...p.map((v,k)=>v-last[k]));last=p}return sum};
   for(const f of faces){
     if(f.count){for(let i=0;i<f.count;i++){const s=f.at(Math.random(),Math.random());if(s)put(s,f)}continue}
     if(f.each){for(const s of f.each(cell))put(s,f);continue}
     const c=f.cell||cell,nu=Math.max(1,Math.round(span(f,0)/c)),nv=Math.max(1,Math.round(span(f,1)/c/1.25));
     for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)put(f.at((i+.5)/nu,(j+.5)/nv),f);
   }
   for(let i=0;i<rain;i++)put({p:[0,0,0],n:[0,0,1]},{color:[0,0,0],kind:9});
   return new Float32Array(rows);
 }

 let run=null;
 // Plays cartridge number i, then hands over with the page already at its project. Resolves true if it played.
 function play(i,label,image,done){
   if(run)return run.skip();
   const show=SHOW[i],finish=()=>{const el=document.getElementById(show.to);el.scrollIntoView({behavior:'instant',block:'start'});done?.(el)};
   const g=reduced.matches?null:engine();
   if(!g){finish();return}
   const {gl,u,canvas}=g,box=document.createElement('div'),title=new Image(),bench=document.querySelector('.bench');
   box.id='loading';box.setAttribute('aria-hidden','true');title.alt='';box.append(canvas);if(show.title){title.src=show.title;box.append(title)}
   const rect=label.getBoundingClientRect(),home=bench.getBoundingClientRect(),phone=innerWidth<700;
   const faces=i===0?mark(image):[null,suit,garage,lights][i](),data=layout(faces,show.cell*(phone?1.35:1),phone?4000:8000,labelInk(image,show.tint),g.stride),count=data.length/g.stride;
   gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
   document.documentElement.append(box);
   bench.style.transformOrigin=`${rect.left+rect.width/2-home.left}px ${rect.top+rect.height/2-home.top}px`;
   const sx=innerWidth/2-rect.left-rect.width/2,sy=innerHeight/2-rect.top-rect.height/2,top=document.querySelector('.top');
   const push=t=>{const k=ramp(t,0,.9);bench.style.transform=`translate(${sx*k}px,${sy*k}px) scale(${1+7*Math.min(1,t/1.15)**3})`;top.style.opacity=1-ramp(t,0,.35)};
   let start=0,open=0,frame,landed=false;
   const land=()=>{if(landed)return;landed=true;for(const p of ['transform','transformOrigin'])bench.style[p]='';top.style.opacity='';finish()};
   const clear=()=>{cancelAnimationFrame(frame);land();box.remove();run=null};
   const draw=t=>{
     const scale=Math.min(devicePixelRatio||1,1.5,1700/Math.max(innerWidth,innerHeight)),w=Math.round(innerWidth*scale),h=Math.round(innerHeight*scale),aspect=w/h;
     if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
     gl.viewport(0,0,w,h);gl.clearColor(0,0,0,ramp(t,.12,.72));gl.clear(gl.COLOR_BUFFER_BIT);
     gl.uniform1f(u.t,t);gl.uniform1f(u.aspect,aspect);gl.uniform1f(u.height,h);gl.uniform1f(u.cell,show.cell*(innerWidth<700?1.35:1));gl.uniform3fv(u.tint,show.tint);gl.uniform2fv(u.yaw,show.yaw);
     gl.uniform3f(u.view,show.pitch,show.dist,show.y);gl.uniform1f(u.fit,Math.min(1.18,aspect*2*show.dist/1.72/show.wide*.94));
     gl.uniform4f(u.rect,(rect.left+rect.width/2)/innerWidth*2-1,1-(rect.top+rect.height/2)/innerHeight*2,rect.width/innerWidth*2,rect.height/innerHeight*2);
     gl.drawArrays(gl.POINTS,0,count);
     const k=ramp(t,2.7,3.1);title.style.opacity=k;title.style.transform=`translate(-50%,0) scale(${1.35-.35*(1-(1-k)**3)+(t>3.1?(t-3.1)*.02:0)})`;title.style.filter=`brightness(${1+2.4*(1-ramp(t,2.75,3.4))}) blur(${(1-k)*8}px)`;
   };
   const tick=now=>{
     start||=now;const t=(now-start)/1000;
     if(t>1.05)land();else if(!landed)push(t);
     draw(Math.min(t,OPEN+.8));
     if(t>OPEN&&!open)open=now;
     if(open){
       const k=Math.min(1,(now-open)/620),hole=k*k*118;
       if(k>=1)return clear();
       title.style.opacity=1-ramp(k,.05,.5);
       box.style.maskImage=box.style.webkitMaskImage=`radial-gradient(circle farthest-corner,transparent ${Math.max(0,hole-14)}%,#000 ${hole+6}%)`;
     }
     frame=requestAnimationFrame(tick);
   };
   const began=performance.now();
   run={skip(){if(performance.now()-began>250)clear()}};
   window.LoomirrSound?.play('load',i);
   frame=requestAnimationFrame(tick);
 }
 for(const type of ['keydown','pointerdown'])window.addEventListener(type,e=>{if(!run)return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)run.skip()},true);
 window.addEventListener('load',()=>{if(!reduced.matches)(window.requestIdleCallback||setTimeout)(engine)},{once:true});
 return {play,get active(){return !!run},skip(){run?.skip()}};
})();
