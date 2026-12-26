const btn=document.querySelector('#choice'),key='loomirr:optOut';
function sync(){try{btn.textContent=localStorage.getItem(key)==='yes'?'Allow custom counters':'Turn off custom counters'}catch{btn.disabled=true;btn.textContent='Custom counters disabled'}}
btn.onclick=()=>{
 try{localStorage.setItem(key,localStorage.getItem(key)==='yes'?'no':'yes');sync()}
 catch{btn.textContent='Preference could not be saved'}
};sync();
