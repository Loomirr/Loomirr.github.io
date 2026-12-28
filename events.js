window.loomirrUsage=(()=>{
 const url='https://loomirr-events.loomirr.workers.dev/events';
 const disabled=()=>location.origin!=='https://loomirr.dev'||navigator.globalPrivacyControl||navigator.doNotTrack==='1'||optedOut();
 function optedOut(){try{return localStorage.getItem('loomirr:optOut')==='yes'}catch{return true}}
 const seen=new Map();
 function count(event,subject='site',cap=1){
   const k=event+'/'+subject,n=seen.get(k)||0;
   if(n>=cap||disabled())return;
   seen.set(k,n+1);
   try{fetch(url,{method:'POST',body:k,mode:'cors',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',keepalive:true}).catch(()=>{})}catch{}
 }
 const id=p=>({'Batcomputer':'batcomputer','VIce Studio':'vice','Lumiere':'lumiere'})[p?.name];
 const featureIds=['etF6NBNVbNA','m1hajRCck9g','nza5kOyaXtg','4TkzAEDIBAg','PVLoTeammKs'];
 let timer;
 document.addEventListener('click',e=>{
   const a=e.target.closest('a[href]');
   if(!a)return;
   if(a.origin===location.origin&&a.pathname==='/portfolio.html'){count('portfolio','site',10);return}
   if(a.matches('[data-download],[data-docs]')||a.href==='https://loomirr.dev/Batcomputer/docs/'){
     const project=a.href.includes('/Batcomputer/')?'batcomputer':a.href.toLowerCase().includes('/vicestudio/')?'vice':null;
     if(project)count(a.hasAttribute('data-download')?'download':'docs',project,10);
   }else if(a.hostname==='github.com')count('github','site',10);
   else if(a.hostname==='discord.gg')count('discord','site',10);
   else if(a.hostname==='www.nexusmods.com')count('feature','nexus',10);
   else if(['www.youtube.com','youtu.be'].includes(a.hostname)){
     const key=featureIds.find(x=>a.href.includes(x));
     if(key)count('feature',key,10);
   }
 },true);
 for(const [name,type] of [['pointerdown','pointer'],['keydown','keyboard']]){
   window.addEventListener(name,e=>{if(e.isTrusted)count(type)},{capture:true,once:true});
 }
 window.addEventListener('error',e=>{
   if(e.target===window)count('script_error');
   else if(e.target instanceof HTMLImageElement||e.target instanceof HTMLMediaElement)count('media_error');
 },true);
 window.addEventListener('unhandledrejection',()=>count('script_error'));
 count('load');
 return {count,details(p){if(id(p))count('details',id(p),10)},preview(p){
  clearTimeout(timer);
  if(id(p))timer=setTimeout(()=>{if(!document.hidden&&selected===workIndex&&projects[project]===p&&!document.querySelector('dialog[open]'))count('preview',id(p),10)},1000);
 }};
})();
