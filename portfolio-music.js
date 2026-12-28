// The portfolio's side of the music player: the switches it expects, sharing the dashboard's saved settings.
const strip=document.createElement('div'),musicButton=document.createElement('button'),volumeSlider=document.createElement('input');
let wantsMusic=false;const wantsAudio=true,reduce=matchMedia('(prefers-reduced-motion: reduce)');
{
 const M=window.LoomirrMusic,host=document.createElement('div');host.className='music-host';host.append(strip);document.body.append(host);
 volumeSlider.type='range';volumeSlider.value=16;
 try{const kept=localStorage.getItem('loomirr:music-volume');if(kept!==null)volumeSlider.value=kept;
   // Silent on a direct visit. Arriving from the dashboard with music on, it carries on.
   wantsMusic=localStorage.getItem('loomirr:music')!=='off'&&JSON.parse(sessionStorage.getItem('loomirr:now')||'{}').playing===true}catch{}
 const loud=()=>M.volume(volumeSlider.value/100);loud();
 volumeSlider.addEventListener('input',()=>{loud();try{localStorage.setItem('loomirr:music-volume',volumeSlider.value)}catch{}});
 const apply=()=>{if(wantsMusic&&!(document.hidden&&!window.LoomirrPlayer?.listening))M.start().catch(()=>{});else M.stop()};
 musicButton.addEventListener('click',()=>{wantsMusic=!wantsMusic;try{localStorage.setItem('loomirr:music',wantsMusic?'on':'off')}catch{}apply()});
 for(const type of ['pointerdown','keydown'])window.addEventListener(type,()=>{if(wantsMusic&&!M.playing)apply()},true);
 document.addEventListener('visibilitychange',()=>{if(wantsMusic)apply()});
}
