// Adds one to the daily total for this page. No identity, no history. Follows the same choices as the dashboard's counters.
(page=>{
 let off=true;try{off=localStorage.getItem('loomirr:optOut')==='yes'}catch{}
 if(off||!page||location.origin!=='https://loomirr.dev'||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
 try{fetch('https://loomirr-events.loomirr.workers.dev/events',{method:'POST',body:'view/'+page,mode:'cors',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',keepalive:true}).catch(()=>{})}catch{}
})(document.currentScript?.dataset.page);
