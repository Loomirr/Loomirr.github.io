// The music player: our own pieces, files from this device, and a visualizer that fills the room.
window.LoomirrPlayer=(()=>{
 'use strict';
 const M=window.LoomirrMusic,sfx=(...a)=>{if(wantsAudio)window.LoomirrSound?.play(...a)};
 const el=(html)=>{const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstElementChild};
 const bars='<span class="bars" aria-hidden="true"><u></u><u></u><u></u><u></u></span>';
 const box=el(`<dialog id="music-player" aria-label="Music player">
  <canvas class="room" aria-hidden="true"></canvas>
  <div class="deck">
   <svg class="deck-shape" viewBox="0 0 438 562" preserveAspectRatio="none" aria-hidden="true"><defs>
     <linearGradient id="mp-steel" gradientUnits="userSpaceOnUse" x1="0" x2="68" y1="0" y2="0"><stop offset="0" style="stop-color:#f4f5f1"/><stop offset="0.12" style="stop-color:#d3d5cf"/><stop offset="0.45" style="stop-color:#b9bcb5"/><stop offset="0.75" style="stop-color:#8d918a"/><stop offset="1" style="stop-color:#4d514b"/></linearGradient>
     <linearGradient id="mp-floor" x2="0" y2="1"><stop offset="0" style="stop-color:#000;stop-opacity:0.1"/><stop offset="0.3" style="stop-color:#fff;stop-opacity:0.16"/><stop offset="0.62" style="stop-color:#000;stop-opacity:0"/><stop offset="0.72" style="stop-color:#fff;stop-opacity:0.3"/><stop offset="1" style="stop-color:#000;stop-opacity:0.26"/></linearGradient>
     <linearGradient id="mp-paint" x2="0" y2="1"><stop offset="0" style="stop-color:var(--shade)"/><stop offset="0.42" style="stop-color:var(--body)"/><stop offset="0.75" style="stop-color:var(--body)"/><stop offset="1" style="stop-color:var(--shade)"/></linearGradient>
     <radialGradient id="mp-glow" cx=".62" cy=".5" r=".5"><stop offset="0" style="stop-color:var(--light);stop-opacity:0.85"/><stop offset="1" style="stop-color:var(--light);stop-opacity:0"/></radialGradient>
     <linearGradient id="mp-sheen" x2=".8" y2="1"><stop offset="0.2" style="stop-color:#fff;stop-opacity:0"/><stop offset="0.42" style="stop-color:#fff;stop-opacity:0.15"/><stop offset="0.56" style="stop-color:#fff;stop-opacity:0"/></linearGradient>
     <linearGradient id="mp-band" x2="0" y2="1"><stop offset="0" style="stop-color:var(--light)"/><stop offset="0.35" style="stop-color:var(--body)"/><stop offset="1" style="stop-color:var(--shade)"/></linearGradient>
     <linearGradient id="mp-foot" x2="0" y2="1"><stop offset="0" style="stop-color:var(--body)"/><stop offset="0.25" style="stop-color:var(--shade)"/><stop offset="1" style="stop-color:var(--rim)"/></linearGradient>
     <linearGradient id="mp-side" gradientUnits="userSpaceOnUse" x1="46" x2="104" y1="0" y2="0"><stop offset="0" style="stop-color:var(--rim);stop-opacity:0.9"/><stop offset="1" style="stop-color:var(--rim);stop-opacity:0"/></linearGradient><clipPath id="mp-clip"><path d="M438 0H51 0C58 42 47 84 48 128C53 236 55 300 52 366C52 396 67 420 67 450C67 500 59 536 53 562H438Z"/></clipPath></defs>
    <path fill="url(#mp-steel)" d="M438 0H6 0Q15 25 19 61Q20 70 12 70H8Q0 70 1 81C12 175 14 276 11 360C10 387 31 412 31 446Q27 508 9 562H438Z"/><path fill="url(#mp-floor)" d="M438 0H6 0Q15 25 19 61Q20 70 12 70H8Q0 70 1 81C12 175 14 276 11 360C10 387 31 412 31 446Q27 508 9 562H438Z"/><path fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2.2" d="M6 0Q15 25 19 61Q20 70 12 70H8Q0 70 1 81C12 175 14 276 11 360C10 387 31 412 31 446Q27 508 9 562"/>
    <g clip-path="url(#mp-clip)"><rect width="438" height="562" fill="url(#mp-paint)"/><rect width="438" height="562" fill="url(#mp-glow)"/><rect width="438" height="562" fill="url(#mp-side)"/><rect width="438" height="562" fill="url(#mp-sheen)"/>
     <path fill="url(#mp-band)" d="M0 -20H438V56H86Q56 56 50 30Z"/><path fill="none" stroke="var(--light)" stroke-width="1.6" d="M438 56H86Q56 56 50 30"/>
     <path fill="url(#mp-foot)" d="M438 582H40L62 510Q66 488 92 488H438Z"/><path fill="none" stroke="var(--light)" stroke-width="1.6" d="M58 524Q64 488 92 488H438"/></g>
    <path fill="none" stroke="#1b1e1a" stroke-opacity=".75" stroke-width="2.4" d="M51 0C58 42 47 84 48 128C53 236 55 300 52 366C52 396 67 420 67 450C67 500 59 536 53 562"/></svg>
   <button class="deck-spine" type="button" data-do="bare" aria-label="Hide or show the controls">music</button>
   <header><b>Music</b><small id="mp-when"></small></header>
   <div class="vfd"><canvas width="960" height="372" aria-hidden="true"></canvas><p class="sr-only" role="status" id="mp-status"></p></div>
   <div class="tube-slot"></div><div class="tube-bar"><span></span><button type="button" data-do="sync">Sync visuals</button></div><div class="sync-help" hidden><ol><li>Press Continue, then share this tab.</li><li>Keep “tab audio” switched on.</li></ol><p>Nothing is recorded or sent.</p><button type="button" data-do="hear">Continue</button><button type="button" data-do="unhear">Not now</button></div>
   <input class="seek" type="range" min="0" max="1000" value="0" aria-label="Position in track">
   <div class="keys"><button type="button" data-do="prev" aria-label="Previous track"><svg viewBox="0 0 24 24"><path d="M4 5h3v14H4zM20 5v14L8 12z"/></svg></button><button type="button" data-do="play" aria-label="Play"><svg viewBox="0 0 24 24"><path/></svg></button><button type="button" data-do="next" aria-label="Next track"><svg viewBox="0 0 24 24"><path d="M17 5h3v14h-3zM4 5v14l12-7z"/></svg></button></div>
   <div class="songs" role="group" aria-label="Tracks"></div>
   <form class="taste" hidden aria-label="Customize">
    <div class="swatches" role="group" aria-label="Colors"><button type="button" data-color="song">Match song</button>${['lime','ice','violet','hot','ember','gold','snow'].map(c=>'<button type="button" data-color="'+c+'" aria-label="'+c+'"></button>').join('')}</div>
    <div class="own"><button type="button" data-color="own">My colors</button><input type="color" name="one" aria-label="Main color"><input type="color" name="two" aria-label="Second color"><button type="button" class="undo">Put it all back</button></div>
    <label>Reaction<input type="range" name="react" min="30" max="180"></label><label data-for="0">Blob reach<input type="range" name="move" min="20" max="180"></label><label data-for="0">Orb size<input type="range" name="size" min="65" max="140"></label><label data-for="0">Room light<input type="range" name="light" min="0" max="250"></label><label data-for="2">Particles<input type="range" name="count" min="15" max="100"></label><label data-for="1">Splash<input type="range" name="splash" min="0" max="200"></label><label data-for="1">Thickness<input type="range" name="thick" min="35" max="200"></label><label data-for="12">Your text<input type="text" name="words" maxlength="24" placeholder="LOOMIRR" autocomplete="off" spellcheck="false"></label><label>Glow<input type="range" name="glow" min="20" max="180"></label><label>Speed<input type="range" name="speed" min="25" max="200"></label>
    <label data-for="2">Shape<select name="shape"><option value="-1">Keep changing</option><option value="0">Galaxy</option><option value="1">Your text</option><option value="2">Burst</option><option value="3">Knot</option><option value="4">Waves</option><option value="5">Tornado</option><option value="6">Helix</option></select></label><label data-for="0" class="tick"><input type="checkbox" name="ripples"> Ripples on high beats</label></form>
   <div class="slot-row"><label class="slot-in"><i aria-hidden="true"></i>Insert your own music<input type="file" accept="audio/*" multiple></label><button type="button" class="slot-link" data-do="link">Paste a link</button></div><form class="link-form" hidden><input type="text" name="link" inputmode="url" autocomplete="off" spellcheck="false" placeholder="Paste a YouTube link" aria-label="YouTube link"><button type="submit">Add</button><button type="button" data-link="close" aria-label="Close">×</button><p role="status"></p></form>
   <footer><label>Volume <input class="level" type="range" min="0" max="100" aria-label="Volume"></label><div class="looks" role="group" aria-label="Visualizer"><button type="button" data-look="0">Core</button><button type="button" data-look="1">Syrup</button><button type="button" data-look="2">Swarm</button></div>
    <div class="out"><button type="button" data-do="close">Back<kbd>Esc</kbd></button><button type="button" data-do="taste" aria-pressed="false">Customize<kbd>C</kbd></button><button type="button" data-do="bare">Hide<kbd>V</kbd></button></div></footer>
  </div><div class="tube-dock"></div></dialog>`);
 document.body.append(box);
 // The small menu: stays beside whatever you are looking at. The full player opens from it.
 const small=el(`<section class="music-mini" aria-label="Music" hidden>
  <svg class="mini-shape" viewBox="0 0 300 330" preserveAspectRatio="none" aria-hidden="true">
   <path fill="url(#mp-steel-s)" d="M300 0H22C9 0 5 8 5 20C5 34 13 38 13 52C13 118 6 150 6 196C6 236 20 252 20 286C20 312 14 330 30 330H300Z"/><path fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="2" d="M22 0C9 0 5 8 5 20C5 34 13 38 13 52C13 118 6 150 6 196C6 236 20 252 20 286C20 312 14 330 30 330"/>
   <defs><linearGradient id="mp-steel-s" gradientUnits="userSpaceOnUse" x1="4" x2="48" y1="0" y2="0"><stop stop-color="#f6f7f3"/><stop offset=".2" stop-color="#cdd0c8"/><stop offset=".7" stop-color="#a3a79f"/><stop offset="1" stop-color="#565a53"/></linearGradient></defs></svg>
  <button class="mini-spine" type="button" data-mini="close" aria-label="Close the music menu">music</button>
  <div class="mini-panel">
   <header><b>Music</b><button type="button" data-mini="full">Visualizer<kbd>V</kbd></button><button class="mini-close" type="button" data-mini="close">Close</button></header>
   <div class="vfd"><canvas width="960" height="372" aria-hidden="true"></canvas></div><div class="tube-slot"></div>
   <div class="keys"><button type="button" data-mini="prev" aria-label="Previous track"><svg viewBox="0 0 24 24"><path d="M4 5h3v14H4zM20 5v14L8 12z"/></svg></button><button type="button" data-mini="play" aria-label="Play"><svg viewBox="0 0 24 24"><path/></svg></button><button type="button" data-mini="next" aria-label="Next track"><svg viewBox="0 0 24 24"><path d="M17 5h3v14h-3zM4 5v14l12-7z"/></svg></button></div>
   <div class="songs" role="group" aria-label="Tracks"></div><form class="link-form" hidden><input type="text" name="link" inputmode="url" autocomplete="off" spellcheck="false" placeholder="Paste a YouTube link" aria-label="YouTube link"><button type="submit">Add</button><button type="button" data-link="close" aria-label="Close">×</button><p role="status"></p></form>
   <footer><label>Volume <input class="level" type="range" min="0" max="100" aria-label="Volume"></label><button type="button" class="mini-add" data-mini="link" aria-label="Paste a link">+ Link</button><label class="mini-add">+ File<input type="file" accept="audio/*" multiple></label></footer>
  </div></section>`);
 const tab=el(`<button class="music-tab" type="button" aria-label="Open the music player" title="Music (M)">${bars}<span>music</span></button>`);
 // Beside the strip, not in it: everything inside the strip is treated as a blade.
 const dock=el('<div class="tube-dock"></div>');strip.parentElement.append(tab,small,dock);
 const $=s=>box.querySelector(s),_=s=>small.querySelector(s),songs=$('.songs'),seek=$('.seek'),level=$('.level');
 const list=Object.entries(M.SONGS).map(([id,s])=>({id,name:s.name,note:s.note,kind:'Live'}));
 let look=0,at=0;try{look=Number(localStorage.getItem('loomirr:look'))||0}catch{}
 let listening=false,touched=false;
 const PLAIN={color:'song',one:'#6bff1a',two:'#14d0c0',react:1,move:1,glow:1,speed:1,size:1,light:1,ripples:true,shape:-1,count:1,words:'',splash:1,thick:1},taste={...PLAIN};
 try{const kept=JSON.parse(localStorage.getItem('loomirr:taste')||'{}');for(const k in PLAIN)if(typeof kept[k]===typeof PLAIN[k])taste[k]=kept[k]}catch{}
 const keepTaste=()=>{try{localStorage.setItem('loomirr:taste',JSON.stringify(taste))}catch{}};
 const PAIRS={lime:[[.42,1,.10],[.05,.62,.72]],ice:[[.35,.80,1],[.35,.28,1]],violet:[[.68,.30,1],[1,.20,.55]],hot:[[1,.22,.55],[1,.55,.10]],ember:[[1,.42,.08],[.95,.08,.16]],gold:[[1,.76,.16],[1,.30,.10]],snow:[[.82,.92,1],[.35,.55,.9]]};
 const SECOND={blades:[.05,.62,.72],night:[.28,.38,1],cave:[1,.30,.10],aurora:[.40,.32,1],file:[.05,.62,.72]},rgb=h=>[1,3,5].map(i=>Math.max(.03,parseInt(h.slice(i,i+2),16)/255));
 const pair=()=>look===1&&taste.color==='song'?[[.56,.10,.90],[1,.20,.66]]:taste.color==='own'?[rgb(taste.one),rgb(taste.two)]:PAIRS[taste.color]||[M.current.tint,SECOND[M.current.id]||SECOND.file];
 const tint2=()=>pair()[1],tint=()=>pair()[0],css=c=>'rgb('+c.map(v=>Math.round(v*255)).join(' ')+')';
 const time=s=>Number.isFinite(s)?Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'):'0:00';

 function render(){
   const had=document.activeElement?.closest?.('.songs')&&document.activeElement.dataset.n;
   for(const [holder,where] of [[songs,box],[_('.songs'),small]]){
     holder.replaceChildren(...list.flatMap((s,i)=>{const b=el('<button type="button"><span></span><span><b></b><small></small></span><i></i></button>');b.dataset.n=i;b.querySelector('b').textContent=s.name;b.querySelector('small').textContent=s.note;b.querySelector('i').textContent=s.url||s.yt?'':s.kind;b.firstElementChild.innerHTML=i===at?bars:String(i+1).padStart(2,'0');if(i===at)b.setAttribute('aria-current','true');b.onclick=()=>pick(i);
       if(!s.url&&!s.yt)return [b];const x=el('<button type="button" class="drop-song">×</button>');x.setAttribute('aria-label','Remove '+s.name);x.onclick=()=>forget(i);const row=el('<div class="own-song"></div>');row.append(b,x);return [row]}));
     where.style.setProperty('--tint',css(tint()));
   }
   if(had!=null&&had!==false)(box.open?songs:_('.songs')).querySelector('[data-n="'+at+'"]')?.focus({preventScroll:true});
   for(const h of [songs,_('.songs')])h.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
   box.style.setProperty('--tint',css(tint()));tab.style.setProperty('--tint',css(tint()));
   $('#mp-status').textContent=list[at].name+(M.playing?' playing':' paused');
   const playing=wantsMusic&&M.playing;for(const b of [$('[data-do=play]'),_('[data-mini=play]')]){b.querySelector('path').setAttribute('d',playing?'M6 5h4v14H6zM14 5h4v14h-4z':'M7 4v16l13-8z');b.setAttribute('aria-label',playing?'Pause':'Play')}
   if('mediaSession' in navigator){try{navigator.mediaSession.metadata=new MediaMetadata({title:list[at].name,artist:list[at].url||list[at].yt?'':'Loomirr'});navigator.mediaSession.playbackState=playing?'playing':'paused';for(const [k,f] of [['play',()=>{if(!M.playing)toggle()}],['pause',()=>{if(M.playing)toggle()}],['previoustrack',()=>pick(at-1)],['nexttrack',()=>pick(at+1)]])navigator.mediaSession.setActionHandler(k,f)}catch{}}
   seek.disabled=!list[at].url&&!list[at].yt;seek.setAttribute('aria-valuetext',seek.disabled?'Live, no end':'');place();
 }
 function pick(i,quiet){
   at=(i+list.length)%list.length;const s=list[at];if(!quiet)sfx('row');
   if(!wantsMusic)musicButton.click();
   if(s.yt){s.note='YouTube';M.link(tube(s,s.from||0));s.from=0}
   else if(s.url)M.load(s).catch(()=>{s.note='This file could not be played';render()});else M.select(s.id);
   render();if(!M.playing)M.start().then(render);
 }
 const shelf=(mode,job)=>new Promise((ok,no)=>{const q=indexedDB.open('loomirr-music',1);q.onupgradeneeded=()=>q.result.createObjectStore('songs',{autoIncrement:true});q.onerror=no;q.onsuccess=()=>{const t=q.result.transaction('songs',mode),x=job(t.objectStore('songs'));t.oncomplete=()=>{q.result.close();ok(x?.result)};t.onerror=t.onabort=no}});
 const wrapSong=(name,blob,key)=>{const item={name,note:'Only on this device',kind:'File',url:URL.createObjectURL(blob),key};item.ended=()=>pick(at+1,true);return item};
 function forget(i){
   const s=list[i];sfx('eject');if(s.key!==undefined)shelf('readwrite',t=>t.delete(s.key)).catch(()=>{});
   const wasOn=i===at;list.splice(i,1);if(i<at)at--;if(wasOn){at=0;M.select(list[0].id)}if(s.url)URL.revokeObjectURL(s.url);if(s.yt)keepLinks();render();
 }
 function add(files){
   const first=list.length;
   for(const f of files)if(f.type.startsWith('audio/')||/\.(mp3|m4a|aac|ogg|opus|wav|flac)$/i.test(f.name)){const item=wrapSong(f.name.replace(/\.[^.]+$/,''),f);list.push(item);if(f.size<8e7)shelf('readwrite',t=>t.add({name:item.name,blob:f})).then(k=>{item.key=k;remember()}).catch(()=>{})}
   if(list.length>first){sfx('seat');pick(first,true);songs.scrollTop=songs.scrollHeight;_('.songs').scrollTop=1e5}
 }
 // ---- YouTube: their player, on screen as they ask, steered from our buttons. Nothing is loaded from YouTube until a link is played.
 const HOME='https://www.youtube-nocookie.com',linkItem=(id,name)=>{const item={name:name||'YouTube video',note:'YouTube',kind:'Link',yt:id,key:'yt:'+id};item.ended=()=>pick(at+1,true);return item};
 const keepLinks=()=>{try{localStorage.setItem('loomirr:links',JSON.stringify(list.filter(s=>s.yt).slice(-40).map(s=>({id:s.yt,name:s.name}))))}catch{}};
 function readLink(text){
   let u;try{u=new URL(/^https?:/i.test(text.trim())?text.trim():'https://'+text.trim())}catch{return null}
   const host=u.hostname.replace(/^(www|m|music)\./,''),path=u.pathname.split('/').filter(Boolean);let id;
   if(host==='youtu.be')id=path[0];else if(host==='youtube.com'||host==='youtube-nocookie.com')id=path[0]==='watch'?u.searchParams.get('v'):['shorts','embed','live','v'].includes(path[0])?path[1]:null;
   if(!/^[\w-]{11}$/.test(id||''))return null;
   const t=/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(u.searchParams.get('t')||u.searchParams.get('start')||'')||[];return {id,from:(+t[1]||0)*3600+(+t[2]||0)*60+(+t[3]||0)};
 }
 let live_=null;
 function tube(item,start){
   if(live_?.item===item){live_.seek(start);return live_}
   let frame=null,hello=0,heard=false,told=0,loud=.16,state=-1,settle=0;
   const say=(func,...args)=>frame?.contentWindow?.postMessage(JSON.stringify({event:'command',func,args}),HOME),src=(from,go)=>HOME+'/embed/'+item.yt+'?enablejsapi=1&playsinline=1&rel=0&autoplay='+(go?1:0)+(from>1?'&start='+Math.floor(from):'')+'&origin='+encodeURIComponent(location.origin);
   const greet=()=>{clearInterval(hello);heard=false;let tries=0;hello=setInterval(()=>{if(heard||tries++>60)return clearInterval(hello);frame?.contentWindow?.postMessage(JSON.stringify({event:'listening',id:1,channel:'widget'}),HOME)},250)};
   const onMessage=e=>{
     if(e.origin!==HOME||e.source!==frame?.contentWindow)return;let d;try{d=JSON.parse(e.data)}catch{return}
     if(!heard){heard=true;for(const x of ['onStateChange','onError'])say('addEventListener',x);say('setVolume',Math.round(loud*100));say('unMute')}
     if(d.event==='onError'){const code=+d.info;item.note=code===100?'This video is gone or private':[101,150].includes(code)?'Its owner only allows it on YouTube':'YouTube could not play this';me.trouble=true;render();return}
     const i=d.info;if(d.event==='onStateChange')turn(+i);if(!i||typeof i!=='object')return;
     if(Number.isFinite(i.currentTime)){me.base=i.currentTime;told=performance.now()}if(i.duration>0)me.length=i.duration;
     const title=i.videoData?.title;if(title&&title!==item.name){item.name=title.slice(0,120);me.name=item.name;keepLinks();render()}
     if(Number.isFinite(i.playerState))turn(i.playerState);
   };
   const turn=n=>{
     if(n===state)return;state=n;if(n===1){me.trouble=false}
     if(n===0){item.ended();return}
     // Someone used the buttons inside the video: keep ours in step
     if(performance.now()>settle&&((n===2&&wantsMusic)||(n===1&&!wantsMusic))){settle=performance.now()+900;musicButton.click();render()}
   };
   const me={item,name:item.name,base:start,length:0,trouble:false,
     get at(){return state===1&&told?Math.min(me.length||1e9,me.base+(performance.now()-told)/1000):me.base},get running(){return state===1},get frame(){return frame},
     play(){settle=performance.now()+1500;if(!frame){frame=el('<iframe class="tube" title="YouTube video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin"></iframe>');window.addEventListener('message',onMessage);frame.addEventListener('load',greet);frame.src=src(me.base,true);place()}else if(state!==1&&state!==3)say('playVideo')},
     pause(){settle=performance.now()+1500;if(state===1)me.base=me.at;told=0;say('pauseVideo')},
     seek(t){me.base=t;told=performance.now();say('seekTo',t,true)},volume(v){loud=v;say('setVolume',Math.round(v*100))},
     again(){frame.src=src(me.at,wantsMusic)},
     drop(){clearInterval(hello);window.removeEventListener('message',onMessage);frame?.remove();frame=null;if(live_===me)live_=null;M.deaf();queueMicrotask(place)}};
   return live_=me;
 }
 // The video follows you: in the big menu, the small one, or a corner when both are put away. Never hidden while it plays.
 function place(){
   const f=live_?.frame,open_=box.open,spot=!f?null:open_?('bare' in box.dataset?$('.tube-dock'):$('.tube-slot')):!small.hidden?_('.tube-slot'):dock;
   box.toggleAttribute('data-tube',!!f&&spot===$('.tube-slot'));small.toggleAttribute('data-tube',!!f&&spot===_('.tube-slot'));for(const d of [dock,$('.tube-dock')])d.toggleAttribute('data-on',d===spot);
   $('.tube-bar').hidden=!f||!open_;$('.tube-bar span').textContent=M.hearing?'Visuals follow this video':'Visuals can’t hear YouTube yet';$('[data-do=sync]').textContent=M.hearing?'Stop':'Sync visuals';{const can=!!navigator.mediaDevices?.getDisplayMedia&&!!navigator.userAgentData&&!navigator.userAgentData.mobile;$('[data-do=sync]').hidden=!M.hearing&&!can;if(!M.hearing&&!can)$('.tube-bar span').textContent='Syncing needs Chrome or Edge on a computer'}if(!f&&!$('.sync-help').hidden)help(false);
   if(!f||f.parentElement===spot)return;
   if(f.isConnected&&spot.moveBefore)try{spot.moveBefore(f,null);return}catch{}
   const was=f.isConnected;spot.append(f);if(was)live_.again();
 }
 const help=on=>{$('.sync-help').hidden=!on;songs.hidden=on||!form_.hidden;$('.slot-row').hidden=on||!form_.hidden;if(on)$('.link-form').hidden=true;sfx(on?'open':'back');$(on?'[data-do=hear]':'[data-do=sync]').focus({preventScroll:true})};
 const sync=()=>M.hearing?M.deaf():help($('.sync-help').hidden);
 async function hear(){
   help(false);
   let stream;try{stream=await navigator.mediaDevices.getDisplayMedia({video:{width:16,height:16,frameRate:1},audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},preferCurrentTab:true,selfBrowserSurface:'include',systemAudio:'exclude'})}catch{return}
   if(!stream.getAudioTracks().length){stream.getTracks().forEach(t=>t.stop());$('.tube-bar span').textContent='No sound was shared. Try again with tab audio on';return}
   for(const t of stream.getTracks())t.addEventListener('ended',()=>M.deaf());await M.hear(stream);
 }
 function linkBox(where,on){const f=where.querySelector('.link-form');on??=f.hidden;f.hidden=!on;f.querySelector('p').textContent='';if(where===box)$('.slot-row').hidden=on;sfx(on?'open':'back');if(on)f.elements.link.focus();else where.querySelector('[data-do=play],[data-mini=play]').focus({preventScroll:true})}
 function addLink(text){
   const l=readLink(text);if(!l)return false;let n=list.findIndex(s=>s.yt===l.id);if(n<0){list.push(linkItem(l.id));n=list.length-1;keepLinks()}list[n].from=l.from;sfx('seat');pick(n,true);return true;
 }
 for(const where of [box,small]){
   const f=where.querySelector('.link-form');f.addEventListener('submit',e=>{e.preventDefault();if(addLink(f.elements.link.value)){f.reset();linkBox(where,false)}else{f.querySelector('p').textContent='That isn’t a YouTube video link.';f.elements.link.select()}});
   f.querySelector('[data-link]').onclick=()=>linkBox(where,false);f.addEventListener('keydown',e=>{if(e.key!=='Tab')e.stopPropagation();if(e.key==='Escape'){e.preventDefault();linkBox(where,false)}});
 }
 document.addEventListener('paste',e=>{if((box.open||!small.hidden)&&!e.target.closest?.('input,textarea')&&addLink(e.clipboardData?.getData('text')||''))e.preventDefault()});
 let settled=false;
 const remember=()=>{if(settled)try{const s=list[at];sessionStorage.setItem('loomirr:now',JSON.stringify({id:s.id,key:s.key,at:M.clock.at||0,step:M.step,playing:wantsMusic&&M.playing,mini:!small.hidden}))}catch{}};
 async function recall(){
   let was={};try{was=JSON.parse(sessionStorage.getItem('loomirr:now')||'{}')}catch{}
   try{const kept=await shelf('readonly',t=>{const all=t.getAll(),keys=t.getAllKeys();return {get result(){return all.result.map((x,i)=>wrapSong(x.name,x.blob,keys.result[i]))}}});list.push(...kept)}catch{}
   try{for(const l of JSON.parse(localStorage.getItem('loomirr:links')||'[]'))if(/^[\w-]{11}$/.test(l.id))list.push(linkItem(l.id,String(l.name).slice(0,120)))}catch{}
   const n=list.findIndex(s=>was.key!==undefined?s.key===was.key:was.id&&s.id===was.id);
   if(n>=0&&at===0){at=n;const s=list[n];if(s.yt)M.link(tube(s,was.at||0));else if(s.url)M.cue(s,was.at);else{if(s.id!=='blades')M.select(s.id);M.place(was.step)}}
   settled=true;if(was.mini&&innerWidth>820)mini(true,true);else render();
   // Pages may start sound by themselves only if the browser allows it; otherwise the first click does it.
   if(was.playing&&wantsMusic)M.start().then(render).catch(()=>{});
 }
 window.addEventListener('pagehide',remember);setInterval(remember,2000);
 const toggle=()=>{sfx('toggle');musicButton.click();setTimeout(render,60)};
 function bare(on=!('bare' in box.dataset)){/* still sliding in? Finish that first, or the browser leaves the menu stuck half way */const d=$('.deck');if(d.getAnimations().some(x=>x.animationName==='mp-in')){d.style.animation='none';d.getBoundingClientRect()}box.toggleAttribute('data-bare',on);place();sfx(on?'back':'open')}
 function open(){
   if(box.open||document.querySelector('dialog[open]'))return;
   box.removeAttribute('data-bare');$('.deck').style.animation='';level.value=volumeSlider.value;level.style.setProperty('--at',level.value+'%');
   $('#mp-when').textContent=new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
   listening=true;box.showModal();place();sfx('guide');render();dress();$('[data-do=play]').focus({preventScroll:true});show();
 }
 function mini(on=small.hidden,quiet){
   if(!small.hidden===on)return;small.hidden=!on;tab.hidden=on;place();listening=listening||on;if(!quiet)sfx(on?'open':'back');
   if(on){_('.level').value=volumeSlider.value;_('.level').style.setProperty('--at',volumeSlider.value+'%');render();dress();setTimeout(()=>{prepare();warm()},quiet?2500:350);if(!quiet)_('[data-mini=play]').focus({preventScroll:true});ticking||=requestAnimationFrame(glance)}
   else if(!quiet)tab.focus({preventScroll:true});remember();
 }
 let ticking=0,lastGlance=0;
 function glance(now){
   ticking=0;if(small.hidden)return;ticking=requestAnimationFrame(glance);if(box.open||document.hidden||now-lastGlance<30)return;lastGlance=now;
   const want=tint();for(let i=0;i<3;i++)color[i]+=(want[i]-color[i])*.12;listen();face();const g=_('.vfd canvas').getContext('2d');g.drawImage($('.vfd canvas'),0,0);
   small.querySelectorAll('.bars u').forEach((b,i)=>{b.style.height=18+82*data[head*256+[10,45,95,170][i]]/255+'%'});
 }
 const MINI={prev:()=>pick(at-1),next:()=>pick(at+1),play:()=>toggle(),close:()=>mini(false),full:()=>open(),link:()=>linkBox(small)};
 small.addEventListener('click',e=>{const b=e.target.closest('[data-mini]');if(b)MINI[b.dataset.mini]()});
 _('.level').oninput=e=>{volumeSlider.value=e.target.value;volumeSlider.dispatchEvent(new Event('input'));e.target.style.setProperty('--at',e.target.value+'%')};
 _('.mini-add input').onchange=e=>{add(e.target.files);e.target.value=''};
 for(const type of ['pointerdown','pointerup','click','wheel'])small.addEventListener(type,e=>e.stopPropagation());
 small.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||e.key==='Tab')return;const k=e.key.toLowerCase(),range=e.target.matches('input');
   if(['escape','m','v','arrowup','arrowdown','arrowleft','arrowright','enter',' '].includes(k))e.stopPropagation();
   if(k==='escape'||k==='m'){e.preventDefault();mini(false)}else if(k==='v'){e.preventDefault();open()}
   else if(!range&&(k==='arrowleft'||k==='arrowright')){e.preventDefault();pick(at+(k==='arrowright'?1:-1))}
   else if(k==='arrowup'||k==='arrowdown'){e.preventDefault();step(k==='arrowdown'?1:-1,small)}
 });
 const DO={prev:()=>pick(at-1),next:()=>pick(at+1),play:toggle,close:()=>box.close(),bare:()=>bare(),taste:()=>shop(),link:()=>linkBox(box),sync,hear,unhear:()=>help(false)};
 const form_=$('.taste');
 function dress(){
   for(const el of form_.elements)if(el.name){if(el.type==='checkbox')el.checked=taste[el.name];else if(el.type==='range'){el.value=taste[el.name]*100;el.style.setProperty('--at',(el.value-el.min)/(el.max-el.min)*100+'%')}else el.value=taste[el.name]}
   form_.querySelectorAll('[data-color]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.color===taste.color));const p=PAIRS[b.dataset.color];if(p)b.style.background='linear-gradient(135deg,'+css(p[0])+' 48%,'+css(p[1])+' 52%)'});
   form_.querySelectorAll('[data-for]').forEach(l=>{l.hidden=!l.dataset.for.includes(look)});for(const x of [box,tab,small])x.style.setProperty('--tint',css(tint()));
 }
 function shop(on=form_.hidden){form_.hidden=!on;songs.hidden=on;$('.slot-row').hidden=on;$('.link-form').hidden=true;$('[data-do=taste]').setAttribute('aria-pressed',String(on));sfx(on?'open':'back');dress()}
 form_.addEventListener('submit',e=>e.preventDefault());
 form_.addEventListener('input',e=>{const el=e.target;if(el.type==='color'){taste[el.name]=el.value;taste.color='own'}else taste[el.name]=el.type==='text'?el.value:el.type==='checkbox'?el.checked:el.type==='range'?el.value/100:Number(el.value);keepTaste();if(el.type==='text')spell();else dress()});
 form_.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sfx('toggle');if(b.classList.contains('undo')){Object.assign(taste,PLAIN);spell()}else taste.color=b.dataset.color;keepTaste();dress()});
 box.addEventListener('click',e=>{
   const b=e.target.closest('[data-do],[data-look]');
   if(touched){touched=false;if(!b)return}
   if(!b){if('bare' in box.dataset&&!e.target.closest('.deck'))bare(false);return}
   if(b.dataset.look!==undefined)style(Number(b.dataset.look));else DO[b.dataset.do]();
 });
 function style(n){look=(n+3)%3;slow=8;quality=1;extra=1;cost=0;judge=performance.now()+900;sfx('move');try{localStorage.setItem('loomirr:look',look)}catch{}box.querySelectorAll('[data-look]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.look)===look)));dress()}
 box.querySelectorAll('[data-look]').forEach(b=>{b.setAttribute('aria-pressed',String(Number(b.dataset.look)===look));/* a visualizer gets ready when you reach for it, not while you are watching another */for(const t of ['pointerenter','focus'])b.addEventListener(t,()=>prepare(Number(b.dataset.look)),{once:true})});
 level.oninput=()=>{volumeSlider.value=level.value;volumeSlider.dispatchEvent(new Event('input'));level.style.setProperty('--at',level.value+'%')};
 seek.oninput=()=>M.seek(seek.value/1000);
 $('.slot-in input').onchange=e=>{add(e.target.files);e.target.value=''};
 tab.onclick=e=>{e.stopPropagation();mini(true)};
 for(const type of ['dragover','drop'])window.addEventListener(type,e=>{if(![...e.dataTransfer.types].includes('Files'))return;e.preventDefault();if(type==='dragover'){if(!box.open)mini(true);(box.open?box:small).dataset.drop='';return}delete box.dataset.drop;delete small.dataset.drop;add(e.dataTransfer.files)});
 window.addEventListener('dragleave',e=>{if(!e.relatedTarget){delete box.dataset.drop;delete small.dataset.drop}});
 box.addEventListener('keydown',e=>{
   e.stopPropagation();if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase(),range=e.target.matches('input,select');
   const typing=e.target.matches('input[type=text]');
   if(k==='m'&&!typing){e.preventDefault();box.close()}else if(k==='v'&&!typing){e.preventDefault();bare()}else if(k==='c'&&!typing){e.preventDefault();shop()}
   else if(k===' '&&!e.target.closest('button,input')){e.preventDefault();toggle()}
   else if(!range&&(k==='arrowleft'||k==='arrowright')){e.preventDefault();pick(at+(k==='arrowright'?1:-1))}
   else if(!range&&(k==='arrowup'||k==='arrowdown')){e.preventDefault();step(k==='arrowdown'?1:-1)}
 });
 function step(d,where=box){const all=[...where.querySelectorAll('button:not(.deck-spine,.mini-spine),input,select')].filter(x=>!x.disabled&&x.getClientRects().length),i=all.indexOf(document.activeElement);all[(i+d+all.length)%all.length].focus();document.activeElement.scrollIntoView({block:'nearest'});sfx('move')}
 document.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='m'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea')&&!document.querySelector('dialog[open]')){e.preventDefault();mini()}});
 // Controller: View opens it. A select, B back, X play, Y look, LB and RB change track.
 function pad(key){
   if(!box.open){
     if(document.querySelector('dialog[open]'))return false;if(key==='view'){mini();return true}
     // The controller drives the small menu only while it is selected, so the page stays usable beside it.
     if(small.hidden||!small.contains(document.activeElement))return false;
     ({b:MINI.close,x:toggle,y:MINI.full,lb:MINI.prev,rb:MINI.next,left:MINI.prev,right:MINI.next,up:()=>step(-1,small),down:()=>step(1,small),a:()=>document.activeElement.click()})[key]?.();return true;
   }
   if('bare' in box.dataset&&['b','a','view'].includes(key)){bare(false);return true}
   ({b:DO.close,view:DO.close,start:DO.close,x:toggle,y:()=>style(look+1),lb:DO.prev,rb:DO.next,up:()=>step(-1),down:()=>step(1),left:DO.prev,right:DO.next,a:()=>document.activeElement.click()})[key]?.();return true;
 }
 M.on(()=>{if(box.open||!small.hidden)render()});

 // ---- Room: one shader, three looks, fed by the last 64 frames of spectrum and waveform.
 const HEAD=`precision highp float;uniform vec2 res;uniform float shiftx,shifty,glowing,raw;uniform vec3 tint2;uniform vec4 poke[3];uniform vec3 hits;uniform float travel,roomlight,orbsize;uniform float t,mode,shift,head;uniform vec3 tint;uniform vec4 pulse;uniform sampler2D a;uniform vec4 body,lobe[7],ghost[7],spit[6],rip[4];uniform vec2 eye;uniform vec3 lean;uniform sampler2D lit3,hue3,more;
mat2 rot(float x){float c=cos(x),s=sin(x);return mat2(c,s,-s,c);}
float hash(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float freq(float x,float age){return texture2D(a,vec2(clamp(x,.004,.996),(mod(head-age,64.)+.5)/128.)).r;}
float wave(float x,float age){return texture2D(a,vec2(clamp(x,.002,.998),(mod(head-age,64.)+64.5)/128.)).r*2.-1.;}
`,TAIL=call=>`
void main(){vec2 u=(gl_FragCoord.xy*2.-res)/min(res.x,res.y);u+=vec2(shiftx,shifty);
 vec3 col=${call};if(raw>.5){gl_FragColor=vec4(col,1.);return;}col=1.-exp(-col*1.5);col=pow(col,vec3(.88));col*=1.-.22*dot(u*.42,u*.42);col+=(hash(vec3(gl_FragCoord.xy,t))-.5)*.011;gl_FragColor=vec4(col,1.);}`;
 const CORE=`float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float nub(vec3 p,vec4 l){float k=clamp(dot(p,l.xyz)/max(dot(l.xyz,l.xyz),.0001),0.,1.);return length(p-l.xyz*k)-l.w*(1.08-.16*k);}
// A plain ball with soft lobes shoving out of it
uniform vec3 sway,jelly;vec3 give(vec3 p){float k=length(jelly);if(k<.002)return p;vec3 n=jelly/k;float a=dot(p,n);return n*a*(1.-k)+(p-n*a)*(1.+k*.55);}
float orb(vec3 p){p=give(p);float d=length(p)-body.x;for(int i=0;i<7;i++)d=smin(d,nub(p,lobe[i]),.24);
 vec3 n=normalize(p);for(int i=0;i<4;i++){float a=rip[i].w;if(a<1.2){float g=acos(clamp(dot(n,rip[i].xyz),-1.,1.))-a*3.6;d-=exp(-g*g*34.)*exp(-a*3.2)*smoothstep(0.,.05,a)*.050;}}
 for(int i=0;i<3;i++){float g=acos(clamp(dot(n,poke[i].xyz),-1.,1.));d+=poke[i].w*(exp(-g*g*5.5)-.28*exp(-(g-.95)*(g-.95)*7.));}
 return d+(noise(p*3.4+t*1.3)-.5)*.045;}
// The dark glass skin around it, always a moment behind
float skin(vec3 p){p=give(p);float d=length(p)-body.x*.86;for(int i=0;i<7;i++)d=smin(d,nub(p,ghost[i]),.20);vec3 n=normalize(p);for(int i=0;i<3;i++){float g=acos(clamp(dot(n,poke[i].xyz),-1.,1.));d+=max(0.,poke[i].w)*1.25*exp(-g*g*4.);}
 return d+.005+(noise(p*2.6-t*.9)-.5)*.07;}
// The chamber is a still from an offline render, lit from three spots. Weighing them moves the light with the orb.
vec3 open3(vec3 v){v=pow(v,vec3(2.2))*.8;return .30*v/max(1.-v,.02);}
vec3 chamber(vec2 u,float power,out float depth){
 vec2 q=u/vec2(2.72,1.92)*.5+.5;depth=texture2D(more,vec2(q.x,.5+q.y*.5)).r*10.+2.;
 q+=eye*1.62*(1./depth-1./4.7)/vec2(2.72,1.92)*.5;depth=texture2D(more,vec2(q.x,.5+clamp(q.y,.002,.998)*.5)).r*10.+2.;
 vec2 px=.53/min(res.x,res.y)/vec2(2.72,1.92);vec2 py=vec2(px.x,-px.y);
 // The still is finer than most screens, so average four points per pixel
 vec3 shot=.25*(open3(texture2D(lit3,q+px).rgb)+open3(texture2D(lit3,q-px).rgb)+open3(texture2D(lit3,q+py).rgb)+open3(texture2D(lit3,q-py).rgb));
 vec3 metal=.5*(texture2D(hue3,q+px).rgb+texture2D(hue3,q-px).rgb),own=mix(vec3(1.),metal,.72);float e=dot(shot,lean)*power*roomlight;
 // A lamp cluster per machine: each lamp follows its own band
 vec2 c=vec2(u.x,abs(u.y+.03)-.79)*vec2(1.,2.7);float band=length(c)<.09?pulse.x:freq(.05+.76*floor((atan(c.y,c.x)/6.28318+.5)*8.+.5)/8.,0.),lamp=open3(vec3(texture2D(more,vec2(q.x,clamp(q.y,.002,.998)*.5)).r)).r;
 vec3 shade=mix(tint,vec3(.84,1.,.76),.24+.42*smoothstep(.03,.30,e));
 vec3 col=shade*own*pow(e*11.,.88)*1.75+mix(tint,vec3(1.),.42)*own*lamp*(.5+5.*band*band);
 // Developed like a photograph, then handed over in the units the rest of the scene uses
 col=pow(1.-exp(-col*exp(-max(0.,depth-4.5)*.10)),vec3(.62))*.93;col=-log(1.-col)/1.5;
 vec2 edge=smoothstep(vec2(0.),vec2(.05,.10),q)*smoothstep(vec2(0.),vec2(.05,.10),1.-q);return col*edge.x*edge.y;}
float fog(vec2 p){return noise(vec3(p*1.3,t*.13))*.55+noise(vec3(p*2.9+7.,t*.21))*.30+noise(vec3(p*6.1,t*.3))*.15;}
vec3 core(vec2 u){
 float heat=body.y,flare=body.z;vec3 o=vec3(eye.x,.42+eye.y,4.7),f=normalize(vec3(0.,-.42,-4.7)),x=normalize(cross(f,vec3(0.,1.,0.))),y=cross(x,f),d=normalize(f*1.62+x*u.x+y*u.y);o-=sway;
 // Neon green when calm, through lime, to nearly white when it is driven hard
 vec3 cool=tint*mix(tint,vec3(1.),.40)*1.05,warm=mix(tint,vec3(1.,1.,.42),.34)*1.15,white=vec3(1.,1.,.92),fire=heat<.55?mix(cool,warm,smoothstep(.08,.55,heat)):mix(warm,white,smoothstep(.55,1.,heat));
 float r=length(cross(o,d)),reach=dot(-o,d);
 // Chamber, bent very slightly where a shockwave passes in front of it
 float s,power=.34+1.30*heat+1.0*flare,depth,front=0.;for(int i=0;i<4;i++){float a=rip[i].w,k=r-body.x-.06-a*1.55;front+=exp(-k*k*520.)*exp(-a*5.)*step(a,1.2);}
 vec3 col=chamber(u*(1.-.020*front),power,depth);
 float mist=fog(u*.8+vec2(t*.05,-t*.03));col=mix(col,col*.80+tint*.010,smoothstep(5.,10.,depth));col+=tint*mist*mist*(.010+.20*power*exp(-r*.75)+.18*flare)*smoothstep(2.,6.5,depth);
 // Dark skin, seen where it hangs out past the light
 float near=9.,hit=0.,veil=1.;s=max(0.,reach-1.75);if(r<1.75){for(int i=0;i<40;i++){float h=skin(o+d*s);near=min(near,h);if(h<.003){hit=1.;break;}s+=h*.8;if(s>reach+1.75)break;}
  if(hit>.5){vec3 p=o+d*s;vec2 e=vec2(.006,-.006);vec3 n=normalize(e.xyy*skin(p+e.xyy)+e.yyx*skin(p+e.yyx)+e.yxy*skin(p+e.yxy)+e.xxx*skin(p+e.xxx));float g=1.-abs(dot(n,d));veil=.10+.25*g;col*=.10;col+=tint*(.02+.62*smoothstep(.55,.95,g)*smoothstep(1.,.95,g))*(.4+power*.55)+vec3(.75,1.,.7)*pow(max(dot(reflect(d,n),normalize(vec3(-.4,.8,.5))),0.),30.)*.22;}}
 // Droplets spat out by the last hits
 for(int i=0;i<6;i++){float k=length(cross(spit[i].xyz-o,d));col+=(tint*.55+.05)*smoothstep(spit[i].w,spit[i].w*.55,k)*step(.001,spit[i].w)*(.4+heat);}
 // The orb: lit from inside, so it is almost flat, a little deeper toward the ends of the lobes
 float dn=9.;hit=0.;s=max(0.,reach-1.75);if(r<1.9){for(int i=0;i<44;i++){float h=orb(o+d*s);dn=min(dn,h);if(h<.003){hit=1.;break;}s+=h*.8;if(s>reach+1.75)break;}}else dn=r-body.x;
 float edge=max(0.,dn);
 edge=mix(edge,max(0.,r-body.x),smoothstep(1.2,1.9,r));
 col+=glowing*veil*tint*(exp(-edge*6.)*.72+exp(-edge*2.3)*.40*(.45+heat)+exp(-max(0.,r-body.x)*1.7)*.15*power)+mix(tint,vec3(1.),.25)*exp(-edge*13.)*.26*heat;
 for(int i=0;i<4;i++){float a=rip[i].w,k=edge-.02-a*1.25,soft=mix(900.,170.,min(1.,a*2.4));col+=mix(tint,vec3(1.),.22)*exp(-k*k*soft)*exp(-a*6.5)*.34*step(a,1.2);}
 if(hit>.5){vec3 p=o+d*s;vec2 e=vec2(.006,-.006);vec3 n=normalize(e.xyy*orb(p+e.xyy)+e.yyx*orb(p+e.yyx)+e.yxy*orb(p+e.yxy)+e.xxx*orb(p+e.xxx));float v=max(dot(n,-d),0.),end=smoothstep(body.x*.95,body.x*.95+.75,length(p)),swirl=noise(p*4.+vec3(0.,t*1.1,0.));
  vec3 lit=fire*(1.02+1.15*heat*heat+.25*heat)*(.66+.44*smoothstep(0.,.8,v))*(1.-.34*end)*(.80+.40*swirl);lit+=mix(tint,white,heat)*pow(v,2.2)*(.16+.75*heat*heat)*(1.-end*.6);
  col=mix(col,lit,smoothstep(.0,.16,v)*.96+.04);}
 return col;}
`;
 const SYRUP=`
// A doubled foam cup of syrup: rigid cup, liquid that lags behind it, and drops that are thrown out, bounce and land.
uniform vec4 drop[18],tail[18],dip[4],spill[7],cup,slosh,pool[5];uniform float thick,spin,jig[7],drops,pools;uniform vec4 swarm;uniform sampler2D tag;
const float FLOOR=-1.0,BACK=-4.4;
float gum(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float trim(float a,float b,float k){return -gum(-a,-b,k);}
vec3 toCup(vec3 p){p.y+=.8-cup.z;p.xy=rot(cup.x)*p.xy;p.yz=rot(cup.y)*p.yz;p.y-=.8;return p;}
float wall(float y){return .70+.17*y;}
// How far the outside of the doubled cup stands off the inner wall at a height: both rolled rims included
float skinOut(float y){float up=.024+.038*exp(-pow((y-.785)/.045,2.)),low=.072+.040*exp(-pow((y-.595)/.042,2.));return mix(low,up,smoothstep(.630,.675,y));}
float level(vec3 q){float r=length(q.xz),land_=0.;for(int i=0;i<4;i++){float w=length(q.xz-dip[i].xy),a=dip[i].z;land_+=dip[i].w*(cos(clamp((w-a*.95)*17.,-3.14159,3.14159))*.5+.5)*exp(-a*2.7)*smoothstep(0.,.05,a)-dip[i].w*1.5*exp(-w*w*70.)*exp(-a*9.);}return land_+slosh.w+dot(q.xz,slosh.xy)+slosh.z*(exp(-r*r*7.)-.30)+(.006+.030*pulse.y)*sin(r*19.-t*8.)*smoothstep(.70,.25,r)+.012*sin(q.x*6.+t*2.1)*sin(q.z*5.-t*1.6);}
vec2 map(vec3 p){
 float far=max(length(p.xz)-3.5,p.y-3.1);if(far>.4)return vec2(far);
 vec3 q=toCup(p);float r=length(q.xz),R=wall(q.y),f=9.,g=9.;
 if(r<1.12&&q.y>-1.05&&q.y<1.45){
 f=trim(abs(r-R)-.022,abs(q.y)-.79,.02);f=gum(f,length(vec2(r-wall(.79)-.018,q.y-.785))-.043,.025);f=min(f,max(r-wall(-.80),abs(q.y+.77)-.03));
 float o=trim(abs(r-R-.052)-.018,abs(q.y+.13)-.73,.02);o=gum(o,length(vec2(r-wall(.60)-.072,q.y-.595))-.038,.025);
 o+=.0045*(smoothstep(.018,.0,abs(q.y+.70))+smoothstep(.018,.0,abs(q.y+.66)));f=min(f,o); // pressed rings near the base
 // the syrup: rounded where it meets the wall, and always narrower than the mouth above the rim
 float hold=R-.034-max(0.,q.y-.60)*.62;g=trim(q.y-level(q),r-hold,.10)*.72;g=max(g,-q.y-.74);
 // Wet film on the inside wall and over the lip. It is a coat on the foam, thinning to nothing at its edge, so it can never cut through.
 float a=mod(atan(q.z,q.x)+1.1,6.28318),wave=sin(a*3.+1.)*sin(a*5.)*.5+.5;
 if(r<R){float top=level(vec3(q.x,0.,q.z)*(R-.03)/max(r,.05))+.07+.10*wave,t_=.026*smoothstep(top,top-.15,q.y)-.006;g=gum(g,max(max(R-.022-t_-r,q.y-.77),-q.y-.70),.09);}
 float edge=length(vec2(r-wall(.79)-.018,q.y-.785))-.043,coat=mix(.007,.034,wave)*smoothstep(.735,.785,q.y+.030*wave)-.005*smoothstep(.77,.73,q.y);g=gum(g,edge-coat,.035);
 // drips run down the real outline of both cups, half sunk into it like anything that clings
 float cell=floor(a/.8976),id=fract(sin(cell*17.31+2.)*43.71),y=.80-q.y,len=.20+.85*id*id+.16*pulse.x*id+.03*sin(t*.6+id*20.),arc=(a-(cell+.3+.4*id)*.8976)*r,w=(.036+.032*id)*(.72+.55*smoothstep(len-.20,len,y));
 float run=length(vec2(length(vec2(arc,(r-R-skinOut(q.y)-w*.22)*.9)),max(max(-y,y-len),0.)))-w;g=gum(g,max(run,R+.004-r),.045); // drips live on the outside only

 }else{f=g=max(length(vec2(max(r-1.0,0.),max(abs(q.y)-.92,0.))),.06);}
 // Drops are their own bodies. tail.w is how squashed (+) or stretched (-) a drop is; tail.xyz is where its string or tail ends.
 float beads=length(p-swarm.xyz)-swarm.w;if(beads<.14){beads=9.;for(int i=0;i<18;i++){if(float(i)>=drops)break;vec4 D=drop[i];vec3 to=p-D.xyz;if(dot(to,to)>.64&&beads<.7)continue;float rope=step(2.,tail[i].w),sq=tail[i].w-4.*rope,flat_=1.-max(sq,0.),wide=1.+max(sq,0.)*.62;vec3 e=(p-D.xyz)/vec3(wide,flat_,wide);float ball=(length(e)-D.w)*min(1.,flat_);
  vec3 pa=p-tail[i].xyz,ba=D.xyz-tail[i].xyz;float h=clamp(dot(pa,ba)/(dot(ba,ba)+1e-4),0.,1.),line=length(pa-ba*h)-D.w*(rope>.5?mix(.74,.88,h)-.42*sin(h*3.14159)*min(1.,length(ba)*1.7):mix(.10,.52,h*h));beads=gum(beads,gum(ball,line,rope>.5?.09:.05),rope>.5?.10:.018);}}
 g=gum(g,beads,.050*thick);
 // Spilled syrup lies thick on the floor and dances: every puddle has its own slice of the song
 if(p.y<FLOOR+.80){float lie=9.;for(int i=0;i<7;i++){if(float(i)>=pools)break;vec4 P=spill[i];vec2 w=p.xz-P.xy;float o=length(w)/P.z;if(o>2.4){lie=min(lie,length(w)-P.z);continue;}
   float k=float(i),a=atan(w.y,w.x),rim_=1.+.10*sin(a*3.+k*2.1)+.06*sin(a*5.-k*1.3),in_=smoothstep(1.05,.15,o/rim_);
   vec2 z=rot(k*1.7+.25*sin(t*.7+k))*(w+.035*sin(w.yx*7.+k*3.));float bump=(cos(z.x*15.+t*1.1)+cos(z.x*-7.5+z.y*13.-t*.9)+cos(z.x*-7.5-z.y*13.+t*.7))/3.,wave_=sin(o*13.-t*17.);
   float rise=jig[i]*in_*(1.12*smoothstep(.18,1.,bump)+.10*wave_);vec3 e=vec3(w.x/(P.z*rim_),(p.y-FLOOR-rise)/P.w,w.y/(P.z*rim_)),e2=e/vec3(P.z,P.w,P.z);float k0=length(e);lie=gum(lie,k0*(k0-1.)/max(length(e2),.001),.13);}
  g=gum(g,lie*.56,.075);}else g=min(g,p.y-FLOOR-.60);
 return vec2(f,g);}
// Studio lamps: only ever seen in reflections and through the syrup
vec3 studio(vec3 d){
 vec3 c=mix(tint2*.05+vec3(.010,.008,.016),tint*.10,smoothstep(-.7,.5,d.y));
 if(d.y>.02){vec2 q=d.xz/d.y;float b=smoothstep(1.02,.80,abs(q.x+.30))*smoothstep(.62,.44,abs(q.y-.25));c+=vec3(1.,.97,.95)*3.1*b;}
 vec2 q=d.yz/max(abs(d.x),.02);float side=smoothstep(1.05,.75,abs(q.x-.55))*smoothstep(.30,.16,abs(q.y-.45));c+=(d.x<0.?mix(tint2,vec3(1.),.45):mix(tint,vec3(1.),.35))*side*(1.7+1.2*pulse.x);
 // light tubes of the back wall, softened
 float x=d.x/max(.12,-d.z);c+=step(d.z,0.)*mix(tint,tint2,min(1.,abs(x)*.8))*glowing*(.12+1.5*pow(freq(.02+.32*min(abs(x),1.5),0.),2.))*exp(-abs(d.y)*2.4)*(.6+.4*sin(x*19.));return c;}
// The wall behind: a row of out of focus tubes, each one a slice of the song
vec3 backdrop(vec3 o,vec3 d){
 if(d.z>-.02)return studio(d);vec3 w=o+d*((BACK-o.z)/d.z);float y=w.y-FLOOR,near=length(w.xy-vec2(0.,.55));
 vec3 c=mix(tint2*.035,tint*.060,smoothstep(3.5,0.,y))+mix(tint,tint2,smoothstep(.3,3.2,near))*exp(-near*near*.20)*(.10+.42*pulse.x+.40*pulse.w)*glowing;
 float X=w.x*1.30,sum=0.;vec3 hue=vec3(0.);for(int i=-1;i<2;i++){float id=floor(X)+float(i)+.5,n=abs(id)/8.,v=freq(.018+.50*min(n,1.),0.),old=freq(.018+.50*min(n,1.),6.),H=.30+3.1*v*v,f=X-id,tube=exp(-f*f*26.)*smoothstep(H,H-.45,y),halo=exp(-f*f*3.6)*smoothstep(H+.7,H-1.1,y)*.20,cap_=exp(-f*f*26.)*exp(-pow(y-.30-3.1*old*old,2.)*46.)*.7;hue+=mix(tint,tint2,min(1.,n*1.15))*(tube*(.30+1.25*v)+halo*(.4+v)+cap_)*smoothstep(1.35,.8,n);}
 float ring=0.;for(int j=0;j<3;j++){float a=j==0?hits.x:j==1?hits.y:hits.z,k=near-.6-a*3.6;ring+=exp(-k*k*7.)*exp(-a*2.6)*step(a,1.6);}
 return c+hue*glowing+mix(tint,vec3(1.),.35)*ring*.34*glowing;}
float shade(vec3 p,vec3 l){float s=.05,k=1.;for(int i=0;i<9;i++){vec2 m=map(p+l*s);float h=min(m.x,m.y);k=min(k,.5+.5*h/(.13*s));if(k<0.)break;s+=clamp(h,.07,.34);if(s>1.9)break;}k=max(k,0.);return k*k*(3.-2.*k);}
uniform sampler2D ahead;uniform float grain;
vec3 syrup(vec2 u){
 u*=1.-.030*pulse.w; // a small push in on each hit
 vec3 o=vec3(.55*sin(t*.12),1.98,4.35),f=normalize(vec3(0.,-.02,0.)-o),x=normalize(cross(f,vec3(0.,1.,0.))),v=cross(x,f),d=normalize(f*2.10+x*u.x+v*u.y),p=o,back=vec3(0.),view=vec3(1.);float s=1.3,id=0.,wet=0.;
 if(grain>0.){for(int i=0;i<56;i++){vec2 m=map(o+d*s);float h=min(m.x,m.y),wide=s*grain;if(h<wide)break;s+=(h-wide*.5)*.80;if(s>7.4)break;}s=clamp((s-1.3)/6.4,0.,1.);return vec3(floor(s*255.)/255.,fract(s*255.),0.);}
 vec2 skip=texture2D(ahead,gl_FragCoord.xy/res).rg;s=1.3+max(0.,skip.r+skip.g/255.)*6.4;
 vec3 L=normalize(vec3(-.52,.86,.50));
 for(int i=0;i<84;i++){
  p=o+d*s;vec2 m=map(p);float h=min(m.x,m.y),fl=d.y<0.?(FLOOR-o.y)/d.y:1e3;
  if(wet<.5&&(s+h>fl||s>7.2||i>62)){
   if(o.z+d.z*fl<BACK||fl>40.)return backdrop(o,d);
   // the spilled pool: rings from the kick under the cup and from every gob that lands
   p=o+d*fl;vec2 g=vec2(0.);for(int j=0;j<5;j++){vec2 e=p.xz-pool[j].xy;float l=length(e)+.001,a=pool[j].z,w=l-a*1.25-(j==4?.55:0.);g+=e/l*sin(w*21.)*exp(-w*w*17.)*exp(-a*1.5)*.26*pool[j].w;}
   float far=length(p.xz);g+=.007*vec2(sin(p.x*4.+t*1.3),cos(p.z*5.-t))*(1.+4.*pulse.y);vec3 n=normalize(vec3(-g.x,1.,-g.y));float F=.16+.84*pow(1.-max(dot(n,-d),0.),4.);
   back=mix(tint,tint2,.25)*(.018+.05*exp(-far*far*.6)*(1.+2.*pulse.x));back*=1.-.80*exp(-max(far-.50,0.)*4.5);view=vec3(F);d=reflect(d,n);d.y=abs(d.y)+.002;o=p;s=.03;wet=1.;continue;}
  if(h<.0008*(s+.5)){id=m.x<m.y?1.:2.;break;}s+=h*.82;if(s>7.5&&(wet>.5||d.y>=0.))break;}
 if(id<.5)return back+view*backdrop(o,d);
 vec3 n=vec3(0.);for(int i=0;i<4;i++){float k=float(i);vec3 e=vec3(mod(floor((k+3.)*.5),2.),mod(floor(k*.5),2.),mod(k,2.))*2.-1.;vec2 m=map(p+e*.0028);n+=e*(id<1.5?m.x:m.y);}n=normalize(n);
 vec3 q=toCup(p),c;float r=length(q.xz),nv=max(dot(n,-d),0.);vec2 open_=map(p+n*.12),deep=map(p-n*.13);
 float ao=.30+.70*smoothstep(-.01,.115,min(open_.x,open_.y+.02)),sun=wet>.5?.75:shade(p+n*.012,L);
 if(id<1.5){
  // pressed foam: fine beads, barely there, soft all the way through
  float best=9.,two=9.;vec3 b=vec3(atan(q.x,q.z)*.74,q.y,r)*vec3(37.,37.,30.),ip=floor(b-.5),fp=b-ip,tone=vec3(0.);for(int i=0;i<8;i++){float k=float(i);vec3 g=vec3(mod(k,2.),mod(floor(k*.5),2.),floor(k*.25)),h=vec3(hash(ip+g),hash(ip+g+7.1),hash(ip+g+3.7));float l=length(g+.2+h*.6-fp);if(l<best){two=best;best=l;tone=h;}else if(l<two)two=l;}
  float seam=smoothstep(.0,.22,two-best),fine=exp(-s*.10);n=normalize(n+(tone-.5)*.050*fine);
  float dif=max(dot(n,L),0.)*sun,soft=dot(n,L)*.5+.5,fill=max(dot(n,normalize(vec3(.8,.25,.5))),0.);
  vec3 base=vec3(.965,.955,.945)*(1.-.055*(1.-seam)*fine)*(1.-.030*(tone.x-.5));vec3 glow_=vec3(0.);
  // two prints share the outer cup, so there is always one facing you
  if(r>wall(q.y)+.045&&q.y<.56){float a=atan(q.x,q.z)+spin;vec2 uv=vec2(fract(a/3.14159+.5),(q.y+.47)/.74);uv.x=(uv.x-.5)*1.50+.5;if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){vec4 T=texture2D(tag,uv);float lv=freq(.03+.42*abs(uv.x-.5)*2.,0.),up=smoothstep(.03,-.03,uv.y-.16-.80*lv);
    vec3 ink=mix(tint*.10,mix(tint*.62,mix(tint2,vec3(1.),.12)*1.05,up),T.g);base=mix(base,ink,T.r*.97);glow_=mix(tint2,tint,uv.y)*T.g*up*(.22+.75*pulse.x+.5*pulse.w)*glowing;}}
  float full=smoothstep(slosh.w+.05,slosh.w-.30,q.y);
  c=base*(vec3(1.,.975,.945)*dif*1.36+soft*.25+mix(tint,vec3(1.),.62)*fill*.17+mix(tint2,vec3(1.),.35)*(.075+.30*pulse.x*glowing)*max(-n.z*.6+.35-n.y*.4,0.))*ao;
  c*=mix(vec3(1.),mix(tint,vec3(1.),.72)*1.06,.45*full);c+=base*tint*.10*max(-n.y,0.)*(1.+2.*pulse.x);
  c+=base*mix(tint,tint2,.5)*.22*smoothstep(.10,.0,open_.y)*ao; // colour bleeding off nearby syrup
  c+=vec3(1.)*pow(max(dot(reflect(d,n),L),0.),22.)*.05*sun+glow_;
  c+=mix(tint,tint2,.4)*pow(1.-nv,3.5)*(.10+.55*pulse.x)*glowing*step(.0,-n.z+.75)*.6;
 }else{
  // syrup: what is behind shows through where it is thin, colour builds up where it is deep
  float th=clamp(-deep.y/.115,0.,1.);vec3 hue=mix(tint,tint2,.45);hue/=max(hue.r,max(hue.g,hue.b));vec3 soak=mix(hue*.86+.14,mix(hue*hue,hue,.45)*.235,smoothstep(0.,1.,th)),rr=reflect(d,n),ra=refract(d,n,.71);float F=.040+.960*pow(1.-nv,5.);
  vec3 bent=normalize(ra+n*.10*sin(q.y*30.));bool inside=r<wall(q.y)&&q.y<slosh.w+.12;
  vec3 through=inside?mix(tint*.10,tint2*.35,.4)*(.5+1.2*pulse.x):studio(bent)*.75+backdrop(p,vec3(bent.xy,-abs(bent.z)-.2))*.45+.02;
  float wrap=dot(n,L)*.5+.5;c=through*soak*(1.-F)+mix(tint,tint2,.36)*soak*(.07+.50*wrap*(.30+.70*sun))*(1.-.45*th);
  float sp=max(dot(rr,L),0.);c+=studio(rr)*(F*1.1+.115)*(.45+.55*ao)+vec3(1.,.98,.96)*(pow(sp,420.)*6.+pow(sp,60.)*.30)*sun;
  c+=mix(tint2,tint,.3)*pow(1.-nv,3.)*(.05+.30*pulse.x)*glowing;
  vec3 bq=q*24.+vec3(0.,-t*.35,0.),bi=floor(bq);float bh=hash(bi),bub=smoothstep(.20,.13,length(fract(bq)-.5+(bh-.5)*.3))*step(.93,bh);c+=mix(tint2,vec3(1.),.45)*bub*.12*(1.-F);
  c*=.42+.58*ao;}
 return back+view*c;}
`;
 const POST=`precision highp float;uniform vec2 res;uniform sampler2D scene;uniform float t,glowing;uniform vec4 pulse;
vec3 at(vec2 p){return texture2D(scene,p).rgb;}float lum(vec3 c){return dot(c,vec3(.32,.52,.16));}
void main(){vec2 e=1./res,p=gl_FragCoord.xy*e;vec3 m=at(p);float M=lum(m),a=lum(at(p+e*vec2(-1.,-1.))),b=lum(at(p+e*vec2(1.,-1.))),c=lum(at(p+e*vec2(-1.,1.))),d=lum(at(p+e)),lo=min(M,min(min(a,b),min(c,d))),hi=max(M,max(max(a,b),max(c,d)));
 vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float k=max((a+b+c+d)*.03125,.0078);g=clamp(g/(min(abs(g.x),abs(g.y))+k),-8.,8.)*e;
 vec3 A=.5*(at(p+g*(1./3.-.5))+at(p+g*(2./3.-.5))),B=A*.5+.25*(at(p-g*.5)+at(p+g*.5));float lb=lum(B);vec3 col=(lb<lo||lb>hi)?A:B;
 vec3 sum=vec3(0.);float R=res.y*.055;for(int i=0;i<22;i++){float q=(float(i)+.5)/22.,w=float(i)*2.39996;vec3 s=at(p+e*R*sqrt(q)*vec2(cos(w),sin(w)));sum+=s*smoothstep(.62,1.,max(s.r,max(s.g,s.b)))*(1.-q);}
 col+=sum/22.*(.50+.55*pulse.w)*glowing*(1.-col*.75);gl_FragColor=vec4(col+(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.010,1.);}`;
 const SWARM=`precision highp float;attribute vec4 seed;attribute vec3 logo;uniform vec2 res;uniform float t,shiftx,shifty,head,spin,dpr,glowing;uniform vec3 tint,tint2,morph;uniform vec4 pulse,finger;uniform vec3 hits;uniform sampler2D a;varying vec4 ink;
mat2 rot(float x){float c=cos(x),s=sin(x);return mat2(c,s,-s,c);}
float freq(float x,float age){return texture2D(a,vec2(clamp(x,.004,.996),(mod(head-floor(age),64.)+.5)/128.)).r;}
vec3 dirOf(vec2 s){float z=s.x*2.-1.,q=s.y*6.28318;return vec3(sqrt(1.-z*z)*vec2(cos(q),sin(q)),z);}
vec3 place(float k){
 if(k<.5){float r=.10+2.15*pow(seed.x,.62),arm=floor(seed.y*3.)*2.0944,w=arm+r*2.0+(seed.z-.5)*1.5/(r*1.6+.5)-t*.55/(.45+r),v=freq(.03+.30*r,r*16.);float up=(seed.w-.5)*.30/(1.+r*2.)+v*v*.55*(fract(seed.w*9.)-.35)*smoothstep(.1,.6,r);return vec3(cos(w)*r,up,sin(w)*r);}
 if(k<1.5){float v=freq(.03+.30*abs(logo.x),abs(logo.x)*10.);return vec3(logo.xy*(1.+.05*pulse.w),logo.z*.20+v*v*.55*(seed.w-.3));}
 if(k<2.5){vec3 d=dirOf(seed.xy);float v=freq(.03+.62*abs(d.y),seed.z*5.);return d*(.92+.12*pulse.x+v*v*1.05*pow(seed.w,1.6));}
 if(k<3.5){float w=seed.x*6.28318,c=1.05+.42*cos(3.*w+t*.2);vec3 p=vec3(c*cos(2.*w),c*sin(2.*w),.55*sin(3.*w+t*.2));float v=freq(.03+.5*abs(seed.x*2.-1.),0.);return p+dirOf(seed.yz)*(.05+.11*seed.w+.34*v*v*seed.w);}
 if(k<4.5){float x=(seed.x*2.-1.)*2.5,z=(seed.y*2.-1.)*2.1,v=freq(.03+.26*abs(x),(2.1-z)*14.);return vec3(x,v*v*1.25-.55+(seed.z-.5)*.02,z);}
 if(k<5.5){float h=seed.x,r=.10+1.05*pow(h,1.7)+.10*seed.w,w=seed.y*6.28318-t*(3.2-2.*h)-h*7.,v=freq(.03+.6*h,0.);r+=v*v*.45*seed.z;return vec3(cos(w)*r,h*2.4-1.2,sin(w)*r);}
 float w=seed.x*12.566,side=seed.y<.45?0.:seed.y<.9?3.14159:-1.;float y=(seed.x*2.-1.)*1.45,v=freq(.03+.45*abs(seed.x*2.-1.),0.);vec3 c=vec3(cos(w+t*.8+max(side,0.)),0.,sin(w+t*.8+max(side,0.)))*(.55+.35*v*v);if(side<0.){float q=floor(seed.x*26.)/26.;w=q*12.566+t*.8;y=(q*2.-1.)*1.45;return vec3(cos(w)*.55*(seed.z*2.-1.),y,sin(w)*.55*(seed.z*2.-1.));}return vec3(c.x,y,c.z)+dirOf(seed.zw)*.06;}
void main(){
 float m=smoothstep(0.,1.,clamp(morph.z*1.8-seed.w*.8,0.,1.));vec3 p=mix(place(morph.x),place(morph.y),m);float mid=sin(m*3.14159);
 p+=dirOf(seed.wz)*mid*(.35+.5*seed.x);p.xz=rot(mid*1.4)*p.xz;
 float r=length(p);p*=1.+.085*pulse.x+.13*pulse.w*seed.z;for(int i=0;i<3;i++){float a=i==0?hits.x:i==1?hits.y:hits.z,k=r-a*2.4;p+=normalize(p+.001)*exp(-k*k*26.)*exp(-a*2.4)*.30;}
 p+=(dirOf(fract(seed.xy*7.3+t*.05))*(.012+.055*pulse.z));
 bool flat_=morph.y>.5&&morph.y<1.5;float turn=mix(morph.x>.5&&morph.x<1.5?0.:1.,flat_?0.:1.,m);p.xz=rot(mix(sin(t*.35)*.38,spin,turn))*p.xz;p.yz=rot(mix(.05,.46+.10*sin(t*.17),turn))*p.yz;
 float z=4.1-p.z,lens=2.05/z;vec2 q=p.xy*lens;
 // the pointer parts them; a click blows a hole that heals
 vec2 away=q-finger.xy;float d=length(away);q+=normalize(away+.0001)*(finger.z*.17*exp(-d*d*16.)+exp(-finger.w*2.6)*.75*exp(-pow(d-finger.w*1.5,2.)*20.));
 float room=clamp(shiftx/.62,0.,1.);q*=1.-.17*room;q.x-=.10*room;q-=vec2(shiftx,shifty);gl_Position=vec4(q*min(res.x,res.y)/res,0.,1.);
 float blur=abs(z-3.7),size=(1.1+2.0*pow(seed.w,5.)*2.+.7*pulse.w*seed.z)*lens*1.9;gl_PointSize=clamp((size+blur*1.3)*dpr,1.,26.*dpr);
 float hot=smoothstep(1.4,.0,r)*(flat_?.14:.55)+pulse.w*.35*seed.z,tw=.65+.35*sin(t*7.*seed.x+seed.y*60.)*(.4+pulse.z);
 vec3 c=mix(tint,tint2,smoothstep(.25,1.9,r+.5*(seed.z-.5)));ink=vec4(mix(c,vec3(1.,1.,.94),clamp(hot,0.,.85)),(.30+.45*pulse.x)*tw*glowing/(1.+blur*blur*3.2)*(1.+mid*.6));}`,SPECK=`precision mediump float;varying vec4 ink;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.15,r);gl_FragColor=vec4(ink.rgb*ink.a*a,1.);}`,VEIL=`precision highp float;uniform vec2 res;uniform float t,shiftx,shifty,keep;uniform vec3 tint,tint2;uniform vec4 pulse;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 u=(gl_FragCoord.xy*2.-res)/min(res.x,res.y)+vec2(shiftx,shifty);float r=length(u),c=n(u*1.4+t*.05)*.6+n(u*3.1-t*.08)*.4;vec3 b=mix(tint,tint2,smoothstep(.2,1.5,r))*(.055+.10*pulse.x)*exp(-r*1.1)+tint2*c*c*.035;b+=(h(gl_FragCoord.xy+t)-.5)*.012;gl_FragColor=vec4(max(b,0.),keep);}`;
 const room=$('.room');let gl,u={},data=new Uint8Array(256*128),head=0,frame=0,lx=.62,ly=0,beat=0,avg=.2;
 // Each look is its own program, compiled in the background when it is first wanted.
 const FLAT='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',kits=[],stills={};let quad,specks,held_=-1;
 const RECIPE=[()=>[[FLAT,HEAD+CORE+TAIL('core(u*1.06)')]],()=>[[FLAT,HEAD+SYRUP+TAIL('syrup(u)')],[FLAT,POST]],()=>[[FLAT,VEIL],[SWARM,SPECK]]];
 function context(){
   if(gl!==undefined)return gl;gl=room.getContext('webgl',{antialias:false,alpha:false,preserveDrawingBuffer:true});if(!gl)return gl=null;
   quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,256,128,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,data);wrap();return gl;
 }
 const wrap=()=>{for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)};
 const picture=src=>stills[src]??=Object.assign(new Image(),{src});
 function prepare(n=look){
   if(!context()||kits[n])return;const ext=gl.getExtension('KHR_parallel_shader_compile');
   kits[n]={ext,parts:RECIPE[n]().map(pair=>{const p=gl.createProgram(),shaders=pair.map((src,k)=>{const x=gl.createShader(k?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(x,src);gl.compileShader(x);gl.attachShader(p,x);return x});gl.linkProgram(p);return {p,shaders}})};
   if(!wanted&&!box.open)return;if(n===0)for(const x of ['light','hue','extra'])picture('assets/chamber-'+x+'.webp');if(n===2)picture('assets/bench-wordmark.webp');
 }
 // Returns the look's programs once the driver has finished with them, never before: asking early freezes the page.
 function engine(){
   prepare();const kit=kits[look];if(!gl||!kit)return null;if(kit.ready)return kit;
   if(kit.ext&&!kit.parts.every(x=>gl.getProgramParameter(x.p,kit.ext.COMPLETION_STATUS_KHR)))return null;
   for(const x of kit.parts){
     if(!gl.getProgramParameter(x.p,gl.LINK_STATUS)){x.shaders.forEach(y=>console.warn(gl.getShaderInfoLog(y)));kits[look]={dead:true};return null}
     x.u={};const n=gl.getProgramParameter(x.p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const name=gl.getActiveUniform(x.p,i).name.replace('[0]','');x.u[name]=gl.getUniformLocation(x.p,name)}
   }
   if(look===0){gl.useProgram(kit.parts[0].p);gl.uniform1i(kit.parts[0].u.lit3,1);gl.uniform1i(kit.parts[0].u.hue3,2);gl.uniform1i(kit.parts[0].u.more,3);
walls=['light','hue','extra'].map((name,i)=>{const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array(3));wrap();return {name,tex}});gl.activeTexture(gl.TEXTURE0)}
   if(look===2&&!specks)scatter();
   if(look===1){gl.useProgram(kit.parts[0].p);gl.uniform1i(kit.parts[0].u.tag,4);if(!tagTex){tagTex=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,tagTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));wrap();gl.activeTexture(gl.TEXTURE0);spell(false)}}
   kit.ready=true;slow=8;quality=Math.max(quality,.9);room.animate([{opacity:0},{opacity:1}],{duration:450});return kit;
 }
 // The room's pictures: fetched only for someone who opens the player, unpacked away from the page, handed over in slices.
 let walls=null,hung=false;
 async function hang(){
   hung=true;const most=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),Math.max(innerWidth,innerHeight)<1000?2048:8192),plain={premultiplyAlpha:'none',colorSpaceConversion:'none'};
   for(const [i,{name}] of walls.entries())try{
     const img=picture('assets/chamber-'+name+'.webp');await img.decode();const k=Math.min(1,most/img.naturalWidth),w=Math.round(img.naturalWidth*k),h=Math.round(img.naturalHeight*k),pic=await createImageBitmap(await(await fetch(img.src)).blob(),{imageOrientation:'flipY',resizeWidth:w,resizeHeight:h,resizeQuality:'medium',...plain}),tex=gl.createTexture();
     const bind=()=>{gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,tex)},back=()=>{gl.bindTexture(gl.TEXTURE_2D,walls[i].tex);gl.activeTexture(gl.TEXTURE0)};
     bind();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);wrap();back();
     for(let y=0;y<h;y+=256){const part=await createImageBitmap(pic,0,y,w,Math.min(256,h-y),plain);await new Promise(requestAnimationFrame);bind();gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,gl.RGBA,gl.UNSIGNED_BYTE,part);back();part.close()}
     pic.close();gl.deleteTexture(walls[i].tex);walls[i].tex=tex;bind();gl.activeTexture(gl.TEXTURE0);
   }catch{}
 }
 // First use of a shader makes the driver stop and think, so use each one on a single pixel ahead of time.
 function warm(tries=40){
   if(box.open||!context())return;const kit=kits[look];if(!kit||kit.dead)return;if(!kit.ready){if(!engine()){if(tries)setTimeout(warm,250,tries-1);return}}
   gl.viewport(0,0,1,1);kit.parts.forEach((x,n)=>{gl.useProgram(x.p);if(look===2&&n===1)return;clean();gl.bindBuffer(gl.ARRAY_BUFFER,quad);attach(x.p,'a',2,0,0);gl.drawArrays(gl.TRIANGLES,0,3)});gl.flush();held_=-1;
 }
 // 70,000 specks. A share of them know where they belong on the Loomirr wordmark.
 function scatter(){
   const n=innerWidth<700?26000:70000,d=new Float32Array(n*7),fill=spots=>{for(let i=0;i<n;i++){const o=i*7;if(!d[o+3])for(let k=0;k<4;k++)d[o+k]=Math.random();const p=spots?spots[Math.floor(Math.random()*spots.length)]:[Math.random()*3-1.5,Math.random()*.4-.2];d[o+4]=p[0]+(Math.random()-.5)*.006;d[o+5]=p[1]+(Math.random()-.5)*.006;d[o+6]=Math.random()-.5}gl.bindBuffer(gl.ARRAY_BUFFER,specks.buffer);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW)};
   specks={buffer:gl.createBuffer(),n,fill};fill();spell(false);
 }
 // Our own wide, cut-corner alphabet. Each pair of digits is a point: across, then down.
 const SHAPES=Object.fromEntries(`A 0602206066 0464|B 06005061625303 5364655606|C 601001051666|D 00406264460600|E 60000666 0353|F 600006 0353|G 6010010516666333|H 0006 6066 0363|I 3036|J 606556160504|K 0006 603366 0333|L 00051666|M 060110203136 3140506166|N 060010566660|O 105061655616050110|P 06005061635404|Q 105061655616050110 4467|R 06005061635404 3466|S 60100102135364655606|T 0060 3036|U 000516566560|V 0003366360|W 000516263531 3546566560|X 0066 6006|Y 000213536260 3336|Z 00600666|0 105061655616050110 4224|1 113036 1656|2 005061625313040666|3 005061625364655606 2353|4 000363 5056|5 6000035364655606|6 60100105165665645303|7 006026|8 105061625313020110 1304051656656453|9 63130201105061655606|! 3034 3536|? 00506162533334 3536|. 1516|, 1607|- 1353|_ 0666|' 3031|" 2021 4041|: 3132 3536|& 661120405105163663|$ 60100102135364655606 3036|+ 3135 1353|/ 6006|# 2026 4046 0262 0464|( 40212546|) 20414526|= 0262 0464|* 3135 1254 5214|@ 4543232434 456560100105 1666|% 6006 0011 5566`.split('|').map(x=>{const [k,...v]=x.split(' ');return [k,v.map(q=>q.match(/../g).map(p=>[+p[0],+p[1]]))]}));
 const glyph=ch=>SHAPES[ch]||SHAPES[ch.normalize('NFD')[0]]||SHAPES['?'],spanOf=g=>{const x=g.flat().map(p=>p[0]);return [Math.min(...x),Math.max(...x)]};
 const measure=line=>[...line].reduce((w,ch)=>{if(ch===' ')return w+3.6;const [a,b]=spanOf(glyph(ch));return w+b-a+2.1},-2.1);
 const TALL=.74,SLANT=.24,LINE=9.7*TALL;
 function write(c,line,mid,top,size){
   let x=mid/size-measure(line)/2;c.beginPath();for(const ch of line){if(ch===' '){x+=3.6;continue}const g=glyph(ch),[a,b]=spanOf(g);for(const stroke of g)stroke.forEach(([px,py],n)=>{const X=(x+px-a-(py-3)*SLANT)*size,Y=top+py*TALL*size;const z=stroke.at(-1);if(n&&n===stroke.length-1&&z[0]===stroke[0][0]&&z[1]===stroke[0][1])c.closePath();else n?c.lineTo(X,Y):c.moveTo(X,Y)});x+=b-a+2.1}
 }
 // Sets words as large as they fit, on up to three lines, and returns the canvas.
 async function letters(words,w,h,fill=.96,bold=0){
   const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true});c.canvas.width=w;c.canvas.height=h;const parts=words.trim().toUpperCase().split(/\s+/);let best={size:0,lines:[]};
   for(let n=1;n<=Math.min(3,parts.length);n++){const goal=words.length/n,lines=[''];for(const p of parts){const l=lines.at(-1);if(l&&lines.length<n&&(l+' '+p).length>goal+1)lines.push(p);else lines[lines.length-1]=l?l+' '+p:p}
     const wide=Math.max(...lines.map(measure))+2.6,size=Math.min(w*fill/wide,h*.94/(lines.length*LINE-1.4*TALL),h*.60/(6*TALL));if(size>best.size)best={size,lines}}
   c.lineJoin='miter';c.miterLimit=3;c.lineCap='butt';const z=best.size,high=(best.lines.length*LINE-2.6*TALL)*z;
   for(const [ink,wide] of bold?[['#f00',1.95],['#ff0',1.02]]:[['#fff',1.12]]){c.strokeStyle=ink;c.lineWidth=wide*z;c.lineCap=ink==='#f00'?'square':'butt';best.lines.forEach((l,i)=>{write(c,l,w/2,(h-high)/2+i*LINE*z,z);c.stroke()})}
   return c;
 }
 let side=null,near_=null;
 function aside(w,h){side=sheet(side,w,h,gl.TEXTURE5,gl.LINEAR);near_=sheet(near_,Math.ceil(w/8),Math.ceil(h/8),gl.TEXTURE6,gl.NEAREST)}
 function sheet(old,w,h,unit,how){
   if(old&&old.w===w&&old.h===h)return old;if(old){gl.deleteTexture(old.tex);gl.deleteFramebuffer(old.frame)}const side={w,h,tex:gl.createTexture(),frame:gl.createFramebuffer()};
   gl.activeTexture(unit);gl.bindTexture(gl.TEXTURE_2D,side.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);wrap();gl.bindFramebuffer(gl.FRAMEBUFFER,side.frame);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,side.tex,0);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,how);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0);return side;
 }
 let tagTex=null,spelling=0;
 async function spell(show=true){
   const mine=++spelling,words=taste.words.trim();if(!gl)return;
   if(tagTex){const c=await letters(words||'LOOMIRR',2048,512,.90,.075);if(mine!==spelling)return;gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,tagTex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c.canvas);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.activeTexture(gl.TEXTURE0)}
   if(specks){
     let spots=[],w=700,h=330,scale=3.25/w;
     if(words){const c=await letters(words,w,h);if(mine!==spelling)return;const px=c.getImageData(0,0,w,h).data;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(px[(y*w+x)*4+3]>120)spots.push([(x-w/2)*scale,(h/2-y)*scale])}
     else{const img=picture('assets/bench-wordmark.webp');try{await img.decode()}catch{return}if(mine!==spelling)return;const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true});h=Math.round(w*img.naturalHeight/img.naturalWidth);c.canvas.width=w;c.canvas.height=h;c.drawImage(img,0,0,w,h);const px=c.getImageData(0,0,w,h).data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(px[i+3]>190&&px[i+1]>95)spots.push([(x/w-.5)*3.25,(.5-y/h)*3.25*h/w])}}
     if(spots.length>60)specks.fill(spots);if(show&&look===2){form.from=form.to;form.to=1;form.at=form.from===1?.3:0;form.rest=14}
   }
 }
 const attach=(p,name,size,stride,offset)=>{const l=gl.getAttribLocation(p,name);if(l<0)return;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,size,gl.FLOAT,false,stride,offset)},clean=()=>{for(let i=0;i<4;i++)gl.disableVertexAttribArray(i)};
 let wanted=false;for(const type of ['pointerenter','focus'])tab.addEventListener(type,()=>{wanted=true;prepare();if(look===0)for(const x of ['light','hue','extra'])picture('assets/chamber-'+x+'.webp')},{once:true});
 const F=new Uint8Array(512),W=new Uint8Array(1024),color=[.42,1,.1],smooth=[0,0,0];let peaks=new Float32Array(32),gain=1,beatRow=0,rows=0;
 // The orb's body. Lobes are shoved out by hits, overshoot a little and get sucked straight back in.
 const Q=new Uint8Array(512),spring=(k,c)=>({x:0,v:0,step(dt,to=0){const n=Math.ceil(dt/.008);for(let i=0;i<n;i++){this.v+=((to-this.x)*k-this.v*c)*dt/n;this.x+=this.v*dt/n}return this.x}});
 const size=spring(330,17),heat=spring(60,13),flare=spring(38,11),lobes=[...Array(7)].map((_,i)=>({d:[Math.cos(i*2.4),Math.sin(i*2.4),0],len:spring(205-i*7,15),w:.2,tail:[0,0,0],hold:0,to:0})),spits=[...Array(6)].map(()=>({p:[0,0,0],v:[0,0,0],life:0}));
 const rips=[...Array(4)].map(()=>({d:[0,0,1],age:9})),old=new Uint8Array(512),lean=[1/3,1/3,1/3];let ripple=0,usual=6,ripRest=0,hats=0;
 const pokes=[...Array(3)].map(()=>({d:[0,0,1],s:spring(250,6.2),held:false})),hits3=[9,9,9];let hitTurn=0,pokeTurn=0,eyeNow=[0,0],orbR=.54;
 let floors=[0,0],rests=[0,0,0],nextLobe=0,nextSpit=0,avgs=[.3,.3,.3];
 const rand=(a,b)=>a+Math.random()*(b-a);
 // Mostly sideways, so they show in the outline, and away from lobes that are already out.
 function aim(){let best,far=-1;for(let k=0;k<6;k++){const a=rand(0,6.283),z=rand(-.35,.45),q=Math.sqrt(1-z*z),d=[Math.cos(a)*q,Math.sin(a)*q,z];const gap=Math.min(...lobes.map(l=>l.len.x>.12?1-(d[0]*l.d[0]+d[1]*l.d[1]+d[2]*l.d[2]):2));if(gap>far){far=gap;best=d}}return best}
 function shove(reach,width,hold){const l=lobes.slice().sort((a,b)=>Math.abs(a.len.x)+a.hold-Math.abs(b.len.x)-b.hold)[0];l.d=aim();l.w=width;l.to=reach;l.hold=hold;l.len.v+=reach*13;return l}
 // Drift: a loose spring round the middle, nudged by the beat, never more than a quarter of its own width away
 const roam=[spring(20,2.4),spring(24,2.6),spring(18,2.6)],stretch=[spring(150,7),spring(150,7)];let swayNow=[0,0,0];
 function bounce(dt){
   const q=M.quick,live=q&&wantsMusic;if(live)q.getByteFrequencyData(Q);else Q.fill(0);
   const level=(a,b)=>{let s=0;for(let i=a;i<b;i++)s+=Q[i];return s/(b-a)/255},calm=reduce.matches?.35:1;
   const heard=[level(1,7),level(10,60),level(70,230)].map((v,i)=>{avgs[i]+=(v-avgs[i])*(v>avgs[i]?.020:.008);return Math.max(0,Math.min(1.25,(v/(avgs[i]+.06)-.55)*1.05))*Math.min(1,v*6)});
   rests=rests.map(x=>x-dt);hits3.forEach((v,i)=>{hits3[i]=Math.min(9,v+dt)});heard.forEach((v,i)=>{heard[i]=Math.min(1.35,v*taste.react)});const jump=[heard[0]-floors[0],heard[1]-floors[1]];floors=floors.map((f,i)=>f+(heard[i]-f)*(heard[i]>f?.18:.10));
   if(!reduce.matches){
     if(jump[0]>.15&&rests[0]<0){rests[0]=.15;const f=Math.min(1.3,.6+jump[0]);beat=Math.min(1,.5+jump[0]);hits3[hitTurn++%3]=0;size.v+=2.4*f;{const a=rand(0,6.283),k=.46*f*taste.move;roam[0].v+=Math.cos(a)*k-roam[0].x*1.6;roam[1].v+=Math.sin(a)*k*.75-roam[1].x*1.6;roam[2].v+=rand(-.2,.2)*k}const n=2+(Math.random()<.6)+(f>1);for(let i=0;i<n;i++)shove(rand(.62,1.10)*f,rand(.21,.33),rand(.07,.16));
       for(let i=0;i<2;i++){const s=spits[nextSpit++%6],d=aim(),k=rand(2.2,3.6);s.p=d.map(v=>v*.6);s.v=d.map(v=>v*k);s.life=1}
       if(rests[2]<0&&f>.95){rests[2]=.55;flare.v+=4.2*f}}
     if(jump[1]>.13&&rests[1]<0){rests[1]=.10;shove(rand(.45,.82),rand(.15,.24),rand(.04,.11))}
   }
   let rise=0;for(let i=64;i<330;i++)rise+=Math.max(0,Q[i]-old[i]);rise/=266;old.set(Q);ripRest-=dt;
   if(taste.ripples&&rise>usual*1.6+1.3&&ripRest<0&&!reduce.matches){ripRest=.13;const k=rips[ripple++%4],a=rand(0,6.283),z=rand(.15,.9),q=Math.sqrt(1-z*z);k.d=[Math.cos(a)*q,Math.sin(a)*q,z];k.age=0;hats++}
   usual+=(rise-usual)*(1-Math.exp(-dt*2.2));rips.forEach(k=>{k.age+=dt});
   beat*=Math.pow(.0022,dt);const c=(v,a,b)=>Math.max(a,Math.min(b,v));
   size.step(dt,heard[0]*.15);heat.step(dt,c(-.02+heard[0]*.30+heard[1]*.18+beat*.86,0,1));flare.step(dt,0);
   const R=orbR=c(.54*taste.size+size.x*calm,.30,1.05),L=[],G=[];
   lobes.forEach((l,i)=>{
     l.hold-=dt;l.len.step(dt,l.hold>0?l.to:.05*Math.sin(clock*2.1+i*1.9)*(1+heard[2]));
     // A slow swing, so nothing leaves or returns along a dead straight line
     const w=.55*dt*(i%2?1:-1),[x,y,z]=l.d;l.d=[x*Math.cos(w)-y*Math.sin(w),x*Math.sin(w)+y*Math.cos(w),z];
     const reach=R*.72+Math.max(0,l.len.x)*calm*taste.move,tip=l.d.map(v=>v*reach);l.tail=l.tail.map((v,k)=>v+(tip[k]*1.06-v)*(1-Math.exp(-dt*7)));
     L.push(...tip,l.w*(.72+.28*c(l.len.x*2.2,0,1)));G.push(...l.tail,l.w*1.02);
   });
   spits.forEach(s=>{s.life=Math.max(0,s.life-dt*1.5);s.p=s.p.map((v,k)=>v+s.v[k]*dt);s.v=s.v.map(v=>v*Math.exp(-dt*3.2))});
   {const m=calm*Math.min(1.4,taste.move),t_=clock;roam[0].step(dt,(.060*Math.sin(t_*.83)+.030*Math.sin(t_*1.97+1))*m);roam[1].step(dt,(.040*Math.sin(t_*1.13+2)+.022*Math.sin(t_*2.31))*m);roam[2].step(dt,.05*Math.sin(t_*.61)*m);swayNow=[c(roam[0].x,-.17,.17),c(roam[1].x,-.12,.12),c(roam[2].x,-.12,.12)];
     stretch.forEach((q,i)=>q.step(dt,c(roam[i].v*.17*m,-.13,.13)));gl.uniform3f(u.sway,...swayNow);gl.uniform3f(u.jelly,c(stretch[0].x,-.17,.17),c(stretch[1].x,-.17,.17),0)}
   gl.uniform4f(u.body,R,c(heat.x,0,1),c(flare.x,0,1),0);gl.uniform4fv(u.lobe,L);gl.uniform4fv(u.ghost,G);gl.uniform4fv(u.spit,spits.flatMap(s=>[...s.p,.072*Math.min(1,s.life*2.2)]));
   // Light leans toward whichever side the lobes have pushed to
   let sx=0,sy=0;lobes.forEach(l=>{const k=Math.max(0,l.len.x)*l.w;sx+=l.d[0]*k;sy+=l.d[1]*k});const wx=c(sx*2.4,-.5,.5),wy=c(sy*2.4,-.5,.5),to=[c(1/3-wx*.6-wy*.33,.04,.9),c(1/3+wx*.6-wy*.33,.04,.9),c(1/3+wy*.66,.04,.9)],all=to[0]+to[1]+to[2];lean.forEach((v,i)=>{lean[i]+=(to[i]/all-v)*(1-Math.exp(-dt*14))});
   gl.uniform3f(u.lean,...lean);gl.uniform4fv(u.rip,rips.flatMap(k=>[...k.d,Math.min(9,k.age)]));
   eyeNow=[Math.sin(clock*.13)*.11,Math.sin(clock*.17+.6)*.07];gl.uniform2f(u.eye,...eyeNow);
   pokes.forEach(k=>k.s.step(dt,k.held?.27:0));gl.uniform4fv(u.poke,pokes.flatMap(k=>[...k.d,c(k.s.x,-.24,.36)]));gl.uniform3f(u.hits,...hits3);
 }
 function listen(){
   const tap=M.analyser,live=tap&&wantsMusic;if(live){tap.getByteFrequencyData(F);tap.getByteTimeDomainData(W)}else if(M.outside?.running){const s=performance.now()/1000,b=(s*1.55)%1,h=(s*3.1+.5)%1;for(let i=0;i<512;i++)F[i]=Math.max(0,(i<14?205*Math.exp(-b*4.2)+45:0)+(95+60*Math.sin(s*1.3+i*.09))*Math.exp(-i/110)+(i>110?70*Math.exp(-h*7)*Math.exp(-(i-110)/140):0)-i*.12);for(let i=0;i<W.length;i++)W[i]=128+26*Math.sin(i*.05+s*4)*(.4+Math.exp(-b*4))}
   else{for(let i=0;i<512;i++)F[i]*=.93;W.fill(128)}
   // Quiet pieces still fill the room: follow the loudest recent level.
   let hi=30;for(let i=2;i<300;i++)hi=Math.max(hi,F[i]);gain+=(Math.min(3.2,225/hi)-gain)*.03;let wmax=8;for(let i=0;i<1024;i+=4)wmax=Math.max(wmax,Math.abs(W[i]-128));const wg=Math.min(9,92/wmax);
   if(++beatRow%3===0||look===2){head=(head+1)%64;rows++}for(let i=0;i<256;i++){const x=i/255,k=Math.pow(x,1.9)*330+1,j=Math.floor(k),v=(F[j]*(1-k+j)+F[j+1]*(k-j))*gain*(.80+.5*x);data[head*256+i]=Math.min(255,Math.max(0,v-26)*1.14);data[(head+64)*256+i]=Math.max(0,Math.min(255,128+(W[i*3+60]-128)*wg))}
   const sum=(a,b)=>{let s=0;for(let i=a;i<b;i++)s+=data[head*256+i];return s/(b-a)/255},now=[sum(4,40),sum(60,130),sum(150,240)];now.forEach((v,i)=>{smooth[i]+=(v-smooth[i])*(v>smooth[i]?.62:.13)});
 }
 function face(){ // the display: title in dots, spectrum below
   const c=$('.vfd canvas'),g=c.getContext('2d'),T=css(color),w=960;g.fillStyle='#020603';g.fillRect(0,0,w,372);
   const s=list[at],k=M.clock,title=s.name.toUpperCase();g.font='700 64px Consolas,"Courier New",monospace';g.textBaseline='top';g.shadowColor=T;g.shadowBlur=18;g.fillStyle=T;
   const tw=g.measureText(title).width,slide=tw>w-60?(performance.now()/22)%(tw+140):0;g.save();g.beginPath();g.rect(24,0,w-48,100);g.clip();g.fillText(title,30-slide,28);if(slide)g.fillText(title,30-slide+tw+140,28);g.restore();
   g.font='700 36px Consolas,monospace';g.globalAlpha=.85;g.fillText(String(at+1).padStart(2,'0')+'/'+String(list.length).padStart(2,'0'),30,112);g.textAlign='right';g.fillText(k.live?'LIVE '+M.current.bpm+' BPM':time(k.at)+' / '+time(k.length),w-30,112);g.textAlign='left';g.shadowBlur=0;
   for(let i=0;i<32;i++){const v=data[head*256+Math.floor(4+i*7.6)]/255;peaks[i]=Math.max(v,peaks[i]-.012);const lit=Math.round(v*12),pk=Math.round(peaks[i]*12);for(let y=0;y<12;y++){g.globalAlpha=y<lit?.55+y*.036:y===pk&&pk?.95:.07;g.fillStyle=y===pk&&y>=lit&&pk?'#fff':T;g.fillRect(30+i*28.3,348-y*15.4,23,10)}}g.globalAlpha=1;
   // Dot mask gives it the look of a real tube
   g.fillStyle='#02060366';for(let y=0;y<160;y+=5)g.fillRect(0,y,w,1.6);
 }
 // How long the graphics card takes, sampled a few times a second where the browser allows it
 let timer=null,asked=null,sampled=0,cost=0,judge=0,extra=1,quiet=0;const kept=[];
 function weigh(){timer??=gl.getExtension('EXT_disjoint_timer_query')||false;if(!timer||asked||performance.now()-sampled<160)return;sampled=performance.now();asked=timer.createQueryEXT();timer.beginQueryEXT(timer.TIME_ELAPSED_EXT,asked);asked.open=true}
 function weighed(){if(!asked)return;if(asked.open){timer.endQueryEXT(timer.TIME_ELAPSED_EXT);asked.open=false;return}if(!timer.getQueryObjectEXT(asked,timer.QUERY_RESULT_AVAILABLE_EXT))return;const ms=timer.getQueryObjectEXT(asked,timer.QUERY_RESULT_EXT)/1e6;if(!gl.getParameter(timer.GPU_DISJOINT_EXT)&&ms>0)cost+=(ms-cost)*(cost?.35:1);timer.deleteQueryEXT(asked);asked=null}
 let clock=0,prior=0,quality=1,slow=16,color2=[.08,.62,.70];
 // The cup is a stiff spring, the syrup a lazy one that keeps going after the cup has stopped.
 const GOBS=18,cupS={x:spring(58,4.4),z:spring(58,4.4),y:spring(120,7)},lag={x:spring(30,1.3),z:spring(30,1.3),dome:spring(60,3.2)},rings=[...Array(5)].map(()=>[0,0,9,0]),dips=[...Array(4)].map(()=>[0,0,9,0]),tipTo=[0,0],LEVEL=.60,FLOOR=-1;
 const gobs=[...Array(GOBS)].map(()=>({on:false,p:[0,-9,0],v:[0,0,0],r:0,age:0,hits:0,sq:spring(420,15),rest:0,from:null,str:0}));
 // Six spots round the surface, each answering its own band
 const spots=[...Array(6)].map((_,i)=>({a:i*1.047,band:[6,22,48,84,128,186][i],mean:.2,wait:0}));
 let lastHit=0,heaveRest=0,ringTurn=0,dipTurn=0,lastBeat=0,turn_=0,turnV=.10;
 const cap=(v,m)=>Math.max(-m,Math.min(m,v)),dimple=(x,z,k)=>{const d=dips[dipTurn++%4];d[0]=x;d[1]=z;d[2]=0;d[3]=Math.min(.13,k)},spills=[...Array(7)].map((_,i)=>({x:0,z:0,vol:0,R:spring(70,6),h:spring(170,6.5),j:spring(230,8.5),band:[5,12,24,44,76,120,170][i],mean:.2})),puddle=(x,z,k)=>{const d=rings[ringTurn++%4];d[0]=x;d[1]=z;d[2]=0;d[3]=Math.min(1.5,k)};
 // Throws one drop, if one is free. Drops in the air are never taken back.
 function toss(power,a,at,size){
   const g=gobs.find(g=>!g.on);if(!g)return null;const out=(.18+Math.random()*.86)*(.65+.35*power),R=at?0:.10+Math.random()*.26,x=at?at[0]:Math.cos(a)*R,z=at?at[2]:Math.sin(a)*R;
   Object.assign(g,{on:true,link:null,heavy:false,age:0,hits:0,rest:0,r:size??(.064+Math.random()**1.5*.098)*(.8+.3*power),p:[x,at?at[1]:LEVEL+cupS.y.x+.02,z],v:[Math.cos(a)*out,(2.15+Math.random()*1.35)*(.72+.36*power),Math.sin(a)*out],from:at?null:[x,z],str:(.09+.08*Math.random())*taste.thick});g.sq.x=-.25;g.sq.v=0;if(!at)dimple(x,z,g.r*.8);return g;
 }
 /* a landing: joins the puddle it falls on, or starts one */
 function land(x,z,r_,hard=1){
   let s=null,near=1e9;for(const q of spills)if(q.vol>0){const d=Math.hypot(q.x-x,q.z-z);if(d<Math.max(.16,q.R.x*.95)+r_&&d<near){near=d;s=q}}
   const v=r_**3*4.6;if(!s){s=spills.reduce((a,b)=>a.vol<=b.vol?a:b);if(s.vol>.004&&v<s.vol)return;Object.assign(s,{x,z,vol:0});s.R.x=r_*.9;s.R.v=0;s.h.x=r_*.9;s.h.v=0;s.j.x=s.j.v=0}
   const t_=v/(s.vol+v);s.x+=(x-s.x)*t_;s.z+=(z-s.z)*t_;s.vol=Math.min(.050,s.vol+v);s.h.v-=1.6*hard;s.R.v+=1.5*hard;s.j.v+=1.1*hard;
 }
 // A thick rope of syrup heaved over the lip: joined gobs, the first one fastest
 function heave(power,a){
   let last=null;const n=4;for(let i=0;i<n;i++){const g=toss(power,a,[Math.cos(a)*(.46-.05*i),LEVEL+cupS.y.x+.06,Math.sin(a)*(.46-.05*i)],(.158-.017*i)*(.85+.25*power));if(!g)break;const o=(1.08-.12*i)*(.72+.34*power);g.v=[Math.cos(a)*o,(2.75-.13*i)*(.82+.16*power),Math.sin(a)*o];g.link=last;g.heavy=true;last=g}
   dimple(Math.cos(a)*.35,Math.sin(a)*.35,.13);
 }
 function splash(power,way,n=2+Math.round(power*2.2)){
   power*=taste.splash;if(power<.04)return;cupS.y.v+=1.25*power;lag.dome.v+=1.7*power;const a=way??(Math.random()<.82?1.571+(Math.random()-.5)*2.9:Math.random()*6.283);lag.x.v+=Math.cos(a)*1.9*power;lag.z.v+=Math.sin(a)*1.9*power;cupS.x.v+=Math.cos(a)*1.0*power;cupS.z.v-=Math.sin(a)*.7*power;turnV+=(Math.random()<.5?-1:1)*.36*power;
   if(power>.42&&heaveRest<0){heaveRest=.52;heave(Math.min(1.1,power),a);n=1}
   for(let i=0;i<n;i++)toss(power,way===undefined?a+i*6.283/n+Math.random()*.7:way+(Math.random()-.5)*1.5);const k=rings[4];k[0]=k[1]=0;k[2]=0;k[3]=Math.min(1.5,.5+power*.8);
 }
 const send=(f,a,b)=>{kept.push([f,a,b]);gl[f](a,b)};
 function pour(dt){
   kept.length=0;
   const calm=reduce.matches?.12:1;
   if(beat>lastBeat+.12&&!reduce.matches)splash(Math.min(1.35,.50+smooth[0]*.9*taste.react));
   lastBeat=beat;heaveRest-=dt;
   turnV+=((.10*Math.sin(clock*.4)-turn_)*16-turnV*3)*dt;turn_=cap(turn_+turnV*dt*calm,.17);
   cupS.x.step(dt,(.070*Math.sin(clock*.83)+tipTo[0])*calm);cupS.z.step(dt,(.050*Math.sin(clock*.61+1)+tipTo[1])*calm);cupS.y.step(dt,(.02*Math.sin(clock*1.4)+.05*smooth[0]*taste.react)*calm);
   lag.x.step(dt,.12*Math.sin(clock*1.9)*smooth[0]);lag.z.step(dt,.12*Math.cos(clock*1.6)*smooth[0]);lag.dome.step(dt,.10*smooth[0]*calm);
   // A jump in a band pops a drop off its spot, however loud the song is overall
   spots.forEach((h,i)=>{
     const v=data[head*256+h.band]/255,jump=v-h.mean;h.mean+=(v-h.mean)*(1-Math.exp(-dt*3.6));h.wait-=dt;
     if(jump*taste.react>.15&&h.wait<0&&gobs.filter(g=>!g.on).length>8&&taste.splash>.04&&!reduce.matches){h.wait=.24+Math.random()*.2;toss(Math.min(1.15,(.38+jump*1.9)*taste.splash),h.a+clock*.22+(Math.random()-.5)*.8,null,(.112-.010*i)*(.75+Math.random()*.55))}
   });
   const sx=cap(-cupS.x.x+lag.x.x*.5,.34),sz=cap(cupS.z.x+lag.z.x*.5,.34),lift_=cap(cupS.y.x,.34)+.03,liftV=cap(cupS.y.v,2.5),tx=Math.sin(cap(cupS.x.x,.45)),tz=Math.sin(cap(cupS.z.x,.3));
   send('uniform4fv',u.cup,[cap(cupS.x.x,.45),cap(cupS.z.x,.3),lift_,0]);send('uniform4fv',u.slosh,[sx,sz,cap(lag.dome.x,.26),LEVEL]);send('uniform1f',u.thick,taste.thick);send('uniform1f',u.spin,turn_);
   for(const g of gobs)if(g.on){
     const p=g.p,v=g.v;g.age+=dt;g.sq.step(dt,g.rest?.62:cap(-Math.abs(v[1])*.035,.16));
     if(g.rest){ // landed for good: spreads, then sinks into the puddle
       g.rest+=dt;p[1]=FLOOR+g.r*(1-Math.max(0,g.sq.x))*Math.max(.05,1-g.rest*.9);v[0]*=1-dt*5;v[2]*=1-dt*5;p[0]+=v[0]*dt;p[2]+=v[2]*dt;if(g.rest>1.05)g.on=false;continue}
     v[1]-=5.4*dt;for(let i=0;i<3;i++)p[i]+=v[i]*dt;
     // Bounce off a surface with this normal; harder hits squash more
     const hit=(nx,ny,nz,keep,grip=.92)=>{const w=v[0]*nx+v[1]*ny+v[2]*nz;if(w>=0)return 0;for(const [i,n] of [[0,nx],[1,ny],[2,nz]])v[i]=(v[i]-w*n)*grip-w*n*keep;g.sq.v+=Math.min(9,-w*3.4);g.hits++;return -w};
     const y=p[1]-lift_,cx=tx*(y+.8),cz=-tz*(y+.8),dx=p[0]-cx,dz=p[2]-cz,l=Math.hypot(dx,dz)||.001,ux=dx/l,uz=dz/l,R=.70+.17*y,rimR=.853,rimY=.79;
     // the lip is a rounded ring: drops glance off it to whichever side they were leaning
     const ex=l-rimR,ey=y-rimY,far=Math.hypot(ex,ey)||.001,need=g.r+.082;
     if(far<need&&y>rimY-.10){const nx=ex/far,ny=ey/far;v[1]-=liftV;hit(ux*nx,ny,uz*nx,.58);v[1]+=liftV;const k=need-far;p[0]+=ux*nx*k;p[2]+=uz*nx*k;p[1]+=ny*k;if(Math.abs(ex)<.03){v[0]+=ux*(ex<0?-.5:.5);v[2]+=uz*(ex<0?-.5:.5)}}
     else if(y<rimY&&y>-.80){
       if(l<R){ // inside: off the wall, then into the syrup
         const wall_=R-.05-g.r;if(l>wall_){hit(-ux,0,-uz,.55);p[0]+=ux*(wall_-l);p[2]+=uz*(wall_-l)}
         const top=LEVEL+dx*sx+dz*sz;if(v[1]<0&&y<top+g.r*.35&&g.age>.12){
           const fast=-v[1];if(g.r>.080&&g.hits<2&&fast>1.5&&Math.random()<.45){hit(0,1,0,.42);p[1]=top+lift_+g.r*.35;dimple(dx,dz,g.r*.9)}
           else{dimple(dx,dz,g.r*1.25);lag.dome.v+=g.r*2.2;lag.x.v+=dx*g.r*7;lag.z.v+=dz*g.r*7;g.on=false;if(g.r>.095&&fast>1.6&&!reduce.matches)for(let i=0;i<2;i++){const q=toss(.1,Math.random()*6.283,[p[0],top+lift_+.05,p[2]],.026+Math.random()*.012);if(q){q.v[1]=1.1+Math.random()*.7;q.v[0]*=.8;q.v[2]*=.8}}continue}}
       }else{const wall_=R+.082+(Math.abs(y-.595)<.07?.035:0)+g.r;if(l<wall_){hit(ux*.985,-.17,uz*.985,.62);p[0]+=ux*(wall_-l);p[2]+=uz*(wall_-l)}}
     }
     // the floor: two or three bounces, each lower, then it stays
     if(p[1]<FLOOR+g.r*.92){p[1]=FLOOR+g.r*.92;const pool_=spills.some(q=>q.vol>0&&Math.hypot(q.x-p[0],q.z-p[2])<q.R.x*.9);const w=hit(0,1,0,g.heavy||pool_?.12:g.hits>3?.30:.56,.80);puddle(p[0],p[2],w*g.r*4.4);if(v[1]<.62){land(p[0],p[2],g.r,Math.min(1.6,w*.6));if(g.heavy&&w>1.4&&!reduce.matches)for(let i=0;i<2;i++){const q=toss(.1,Math.random()*6.283,[p[0],FLOOR+.10,p[2]],.030+Math.random()*.020);if(q){q.v[1]=1.0+Math.random()*.9;q.v[0]*=1.6;q.v[2]*=1.6}}g.on=false;continue}}
     if(Math.hypot(p[0],p[2])>3.1||g.age>9)g.on=false;
   }
   // Puddles: each shakes with its own band, jumps on the beat, spreads, and slowly drains away
   const flatP=[],jigs=[];for(const q of spills){
     const v=data[head*256+q.band]/255,jump=Math.max(0,v-q.mean);q.mean+=(v-q.mean)*(1-Math.exp(-dt*4));q.vol*=Math.exp(-dt/10);if(q.vol<.0012)q.vol=0;
     const R=q.vol?Math.min(.60,1.52*Math.cbrt(q.vol)):0,H=q.vol?Math.min(.170,.052+R*.225):0;q.R.step(dt,R*(1+.05*smooth[0]));q.h.step(dt,H*(1+.35*v));if(beat>lastHit+.12)q.j.v+=3.6*beat*taste.react*calm;q.j.step(dt,(.07*v+1.05*jump)*taste.react*calm*Math.min(1,R*3));
     if(q.vol&&q.R.x>.02){flatP.push(q.x,q.z,q.R.x,Math.max(.02,q.h.x));jigs.push(q.vol?cap(Math.max(0,q.j.x),.36)*Math.min(1,q.R.x*2.6):0)}
   }
   lastHit=beat;send('uniform1f',u.pools,jigs.length);if(jigs.length){send('uniform4fv',u.spill,flatP);send('uniform1fv',u.jig,jigs)}
   // Drops knock into each other instead of melting together
   for(let i=0;i<GOBS;i++)for(let j=i+1;j<GOBS;j++){const a=gobs[i],b=gobs[j];if(!a.on||!b.on||a.rest||b.rest||a.link===b||b.link===a)continue;const d=[0,1,2].map(k=>b.p[k]-a.p[k]),l=Math.hypot(...d)||.001,need=a.r+b.r+.006;if(l>=need)continue;
     const n=d.map(k=>k/l),ma=a.r**3,mb=b.r**3,w=[0,1,2].reduce((s,k)=>s+(b.v[k]-a.v[k])*n[k],0),push=(need-l)/(ma+mb);for(let k=0;k<3;k++){a.p[k]-=n[k]*push*mb;b.p[k]+=n[k]*push*ma;if(w<0){const J=1.72*w/(ma+mb);a.v[k]+=J*mb*n[k];b.v[k]-=J*ma*n[k]}}if(w<0){a.sq.v-=w*1.3;b.sq.v-=w*1.3}}
   for(const k of [...rings,...dips])k[2]=Math.min(9,k[2]+dt);
   const up=gobs.filter(g=>g.on),D=up.flatMap(g=>[...g.p,g.on?g.r*Math.min(1,.45+g.age*7)*(g.rest?Math.max(.2,1-g.rest*.35):1)*Math.min(1,(3.15-Math.hypot(g.p[0],g.p[2]))*5):0]);
   // A fresh drop trails a short string to the surface, which lets go almost at once; in flight it keeps a small tail behind it
   const T=up.flatMap(g=>{const s=cap(g.sq.x,.68);if(!g.on)return [0,-9,0,0];if(g.link){const o=g.link,d=o.on?Math.hypot(...g.p.map((v,i)=>v-o.p[i])):9;if(d<.78&&!o.rest)return [...o.p,s+4];g.link=null}if(g.from&&g.age<g.str)return [g.from[0],LEVEL+lift_-.03,g.from[1],s];const k=g.rest||g.hits?0:.030*Math.min(1,(g.age-g.str)*0+1);return [g.p[0]-g.v[0]*k,g.p[1]-g.v[1]*k,g.p[2]-g.v[2]*k,s]});
   let mx=0,my=0,mz=0,mr=0;for(const g of up){mx+=g.p[0]/up.length;my+=g.p[1]/up.length;mz+=g.p[2]/up.length}for(let i=0;i<up.length;i++){mr=Math.max(mr,Math.hypot(D[i*4]-mx,D[i*4+1]-my,D[i*4+2]-mz)+D[i*4+3]*1.7,Math.hypot(T[i*4]-mx,T[i*4+1]-my,T[i*4+2]-mz)+.12)}
   send('uniform1f',u.drops,up.length);send('uniform4fv',u.swarm,up.length?[mx,my,mz,mr]:[0,-90,0,0]);if(up.length){send('uniform4fv',u.drop,D);send('uniform4fv',u.tail,T)}
   send('uniform4fv',u.dip,dips.flat());send('uniform4fv',u.pool,rings.flat());send('uniform3fv',u.hits,[...hits3]);
 }
 // Swarm changes shape on a strong beat once it has held one for a while.
 const form={from:0,to:0,at:1,rest:9,spin:0,seen:0},finger=[0,0,0,9];let reachFor=0;
 function pace(dt){
   form.spin+=dt*(.22+.5*smooth[0]);form.at=Math.min(1,form.at+dt/2.1);form.rest-=dt;finger[3]=Math.min(9,finger[3]+dt);finger[2]+=(reachFor-finger[2])*(1-Math.exp(-dt*8));
   const go=n=>{form.from=form.to;form.to=n;form.at=0;form.rest=9};
   if(taste.shape>=0){if(form.to!==taste.shape&&form.at>=1)go(taste.shape)}
   else if(form.rest<0&&form.at>=1&&(beat>.6||form.rest<-4)){form.seen++;go(form.seen%3===1?1:[0,2,3,4,5,6][Math.floor(Math.random()*6)]===form.to?0:[2,4,5,3,6,0][form.seen%6])}
 }
 function draw(now){
   frame=requestAnimationFrame(draw);
   // About 60 pictures a second on any screen: reactions keep the same speed and the graphics card stays cool.
   quiet=wantsMusic&&M.playing||beat>.02?0:quiet+1;if(now-prior<(quiet>200?31:13))return;
   const dt=Math.min(.05,(now-prior)/1000);prior=now;if(document.hidden)return;
   listen();
   // Drop the resolution on slower graphics instead of dropping frames.
   slow+=(Math.min(80,dt*1000)-slow)*.05;if(slow>23&&(quality>.4||extra>1)){if(extra>1)extra=1;else quality-=.09;slow=17}
   else if(now>judge){judge=now+700;if(cost>0){if(cost>7){if(extra>1)extra=1;else if(quality>.4)quality=Math.max(.4,quality*Math.max(.8,Math.sqrt(6/cost)))}else if(quality<1&&cost<4.2)quality=Math.min(1,quality+.08);else if(quality>=1&&extra<1.4&&cost*1.35<4.2)extra=Math.min(1.4,extra+.1)}}
   const want=tint();const other=tint2();for(let i=0;i<3;i++){color[i]+=(want[i]-color[i])*.07;color2[i]+=(other[i]-color2[i])*.07}clock+=dt*(reduce.matches?.15:.75+smooth[0]*.6)*taste.speed;
   const narrow=innerWidth<innerHeight,open='bare' in box.dataset?0:narrow?0:.62;lx+=(open-lx)*.09;ly+=((narrow&&!('bare' in box.dataset)?-1.42:0)-ly)*.09;
   const kit=engine();if(kit){if(look===0&&!hung)hang();
     const cap=[2560,1700,2200][look],px=Math.min(devicePixelRatio||1,1.5),long=Math.max(room.clientWidth,room.clientHeight)*px,k=quality*Math.min(px,px*cap/long),w=Math.round(room.clientWidth*k),h=Math.round(room.clientHeight*k);let fresh=held_!==look;held_=look;
     if(room.width!==w||room.height!==h){room.width=w;room.height=h;fresh=true}gl.viewport(0,0,w,h);
     gl.activeTexture(gl.TEXTURE0);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,256,128,gl.LUMINANCE,gl.UNSIGNED_BYTE,data);
     const part=beatRow%3/3,trip=(rows+part)/3.5;pace(dt);
     /* drawn larger than the screen, then scaled down, while the graphics keep up */const over=quality>=1?extra:1,W2=Math.ceil(w*over/8)*8,H2=Math.ceil(h*over/8)*8;if(look===1)aside(W2,H2);
     const passes=look===1?[[kit.parts[0],0,1],[kit.parts[0],0],[kit.parts[1],1]]:kit.parts.map((x,n)=>[x,n]);weigh();
     passes.forEach(([x,n,coarse])=>{
       if(coarse){gl.bindFramebuffer(gl.FRAMEBUFFER,near_.frame);gl.viewport(0,0,near_.w,near_.h)}else if(look===1){gl.bindFramebuffer(gl.FRAMEBUFFER,n===0?side.frame:null);gl.viewport(0,0,n===0?W2:w,n===0?H2:h)}
       gl.useProgram(x.p);u=x.u;clean();if(u.scene){gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,side.tex);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(u.scene,5)}
       gl.uniform2f(u.res,coarse?near_.w:look===1&&n===0?W2:w,coarse?near_.h:look===1&&n===0?H2:h);gl.uniform1f(u.raw,coarse?1:0);if(u.grain){gl.uniform1f(u.grain,coarse?7.6/Math.min(W2,H2):0);gl.uniform1i(u.ahead,6);gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,coarse?null:near_.tex);gl.activeTexture(gl.TEXTURE0)}gl.uniform1f(u.t,clock);gl.uniform3fv(u.tint,color);gl.uniform3fv(u.tint2,color2);gl.uniform4f(u.pulse,Math.min(1.2,smooth[0]*taste.react),Math.min(1.2,smooth[1]*taste.react),Math.min(1.2,smooth[2]*taste.react),reduce.matches?0:beat);gl.uniform1f(u.head,head);gl.uniform1f(u.shift,part);gl.uniform1f(u.travel,trip);gl.uniform1f(u.shiftx,lx);gl.uniform1f(u.shifty,ly);gl.uniform1f(u.glowing,taste.glow);gl.uniform1f(u.roomlight,taste.light);
       if(n===0&&look===1&&!coarse){for(const [f,a,b] of kept)gl[f](a,b)}else if(n===0){bounce(dt);if(look===1)pour(dt)}else gl.uniform3f(u.hits,...hits3);
       if(look===2&&n===1){
         gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.bindBuffer(gl.ARRAY_BUFFER,specks.buffer);attach(x.p,'seed',4,28,0);attach(x.p,'logo',3,28,16);
         gl.uniform3f(u.morph,form.from,form.to,form.at);gl.uniform4f(u.finger,...finger);gl.uniform1f(u.spin,form.spin);gl.uniform1f(u.dpr,k);gl.drawArrays(gl.POINTS,0,Math.floor(specks.n*taste.count*Math.max(.35,quality)));gl.disable(gl.BLEND);
       }else{
         gl.bindBuffer(gl.ARRAY_BUFFER,quad);attach(x.p,'a',2,0,0);
         if(look===2){gl.uniform1f(u.keep,fresh?1:.26);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}
         gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);
       }
     });
   }
   weighed();if(!('bare' in box.dataset)&&!live_?.frame)face();const c=M.clock,x=c.length?c.at/c.length:0;if(!seek.matches(':active'))seek.value=x*1000;seek.style.setProperty('--at',x*100+'%');
   box.querySelectorAll('.songs .bars u').forEach((b,i)=>{b.style.height=18+82*data[head*256+[10,45,95,170][i]]/255+'%'});
 }
 // Where on the orb does a point on screen land? The same lens as the picture, run backwards.
 function onOrb(x,y){
   const b=room.getBoundingClientRect(),m=Math.min(b.width,b.height),ux=(((x-b.left)*2-b.width)/m+lx)*1.06,uy=((b.height-(y-b.top)*2)/m+ly)*1.06,o=[eyeNow[0]-swayNow[0],.42+eyeNow[1]-swayNow[1],4.7-swayNow[2]],len=Math.hypot(.42,4.7),f=[0,-.42/len,-4.7/len],q=[1,0,0],v=[0,4.7/len,-.42/len];
   let d=[0,1,2].map(i=>f[i]*1.62+q[i]*ux+v[i]*uy);const n=Math.hypot(...d);d=d.map(k=>k/n);const along=-(o[0]*d[0]+o[1]*d[1]+o[2]*d[2]),near=o.map((k,i)=>k+d[i]*along),miss=Math.hypot(...near),R=orbR*1.12;if(miss>R+.16)return null;
   const back=Math.sqrt(Math.max(0,R*R-miss*miss)),p=near.map((k,i)=>k-d[i]*back),l=Math.hypot(...p);return p.map(k=>k/l);
 }
 let pressed=null,tipping=false;
 function press(x,y){
   if(look===0){const d=onOrb(x,y);if(!d)return false;const k=pressed=pokes[pokeTurn++%3];k.d=d;k.held=true;k.s.v+=3.4;const r=rips[ripple++%4];r.d=d;r.age=0;heat.v+=1.6;sfx('poke',d[1]);return true}
   if(look===2){const b=room.getBoundingClientRect(),m=Math.min(b.width,b.height);finger[0]=((x-b.left)*2-b.width)/m+lx;finger[1]=(b.height-(y-b.top)*2)/m+ly;finger[3]=0;sfx('poke',.6);return true}
   {const b=room.getBoundingClientRect(),m=Math.min(b.width,b.height),ux=((x-b.left)*2-b.width)/m+lx,uy=(b.height-(y-b.top)*2)/m+ly;tipping=true;tipTo[0]=-Math.max(-.32,Math.min(.32,ux*.3));tipTo[1]=Math.max(-.2,Math.min(.2,-uy*.2));splash(.95,ux<0?Math.PI:0,4)}sfx('poke',-.6);return true;
 }
 const lift=()=>{if(tipping){tipping=false;tipTo[0]=tipTo[1]=0;lag.x.v+=(Math.random()-.5)*2}if(pressed){pressed.held=false;pressed.s.v-=1.8;pressed=null}};
 room.addEventListener('pointerdown',e=>{if(e.button)return;if(press(e.clientX,e.clientY)){e.preventDefault();touched=true;room.setPointerCapture(e.pointerId)}});
 room.addEventListener('pointermove',e=>{
   if(look===0){const d=pressed||e.pointerType==='mouse'?onOrb(e.clientX,e.clientY):null;if(pressed&&d)pressed.d=d;room.style.cursor=d?(pressed?'grabbing':'grab'):''}
   else if(look===2){const b=room.getBoundingClientRect(),m=Math.min(b.width,b.height);finger[0]=((e.clientX-b.left)*2-b.width)/m+lx;finger[1]=(b.height-(e.clientY-b.top)*2)/m+ly;reachFor=1;room.style.cursor=''}
   else if(look===1){if(tipping){const b=room.getBoundingClientRect(),m=Math.min(b.width,b.height);tipTo[0]=-Math.max(-.42,Math.min(.42,(((e.clientX-b.left)*2-b.width)/m+lx)*.36));tipTo[1]=Math.max(-.25,Math.min(.25,((e.clientY-b.top)*2-b.height)/m*.2))}room.style.cursor=tipping?'grabbing':'grab'}
   else room.style.cursor='';
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])room.addEventListener(type,lift);
 room.addEventListener('pointerleave',()=>{reachFor=0});
 function show(){cancelAnimationFrame(frame);prior=performance.now();frame=requestAnimationFrame(draw)}
 box.addEventListener('close',()=>{cancelAnimationFrame(frame);place();(small.hidden?tab:_('[data-mini=full]')).focus({preventScroll:true})});
 // The tab's little meter moves only while music plays, a few times a second.
 setInterval(()=>{if(box.open||!small.hidden||document.hidden||!M.analyser||!M.playing)return;M.analyser.getByteFrequencyData(F);tab.querySelectorAll('u').forEach((b,i)=>{b.style.height=18+82*Math.min(1,F[[3,9,24,60][i]]/200)+'%'})},140);
 recall();
 return {open,mini,pad,add,pick,style,list,close:()=>box.close(),get look(){return look},get hats(){return hats},get listening(){return listening},taste,get sway(){return swayNow},get load(){return {cost,quality,extra}},get drops(){return gobs.map(g=>({on:g.on,rest:g.rest,age:g.age,str:g.str,r:g.r,hits:g.hits,p:[...g.p],lift:Math.max(-.34,Math.min(.34,cupS.y.x))+.03,tx:Math.sin(cupS.x.x),tz:Math.sin(cupS.z.x)}))},poke:(x,y)=>press(x,y)&&lift(),pokes};
})();
