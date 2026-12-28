// Local preferences and unread stories. No account, push token or browser prompt.
const dashboardPrefs = (() => {
 const prefix='loomirr:';
 const stories=window.homeStories;
 const get=key=>{try{return localStorage.getItem(prefix+key)}catch{return null}};
 const save=(key,value)=>{try{localStorage.setItem(prefix+key,value)}catch{}};
 const system=matchMedia('(prefers-reduced-motion: reduce)');
 const state={notify:get('notify')!=='off',calm:get('calm')==='on',
   preview:get('preview')===null?!navigator.connection?.saveData:get('preview')!=='off'};
 const seen=new Set();
 const key=s=>'read:'+s.id;
 const $=id=>document.getElementById(id);
 function readLocal(){
   for(const story of stories)if(get(key(story))==='yes')seen.add(story.id);
 }
 readLocal();
 const quiet=()=>system.matches||state.calm;
 const auto=()=>!quiet()&&state.preview;
 function refresh(){
   document.body.classList.toggle('calm',quiet());
   let count=0;
   for(const row of document.querySelectorAll('.bulletin [data-news]')){
     const story=stories[+row.dataset.news],fresh=!seen.has(story.id);
     if(fresh)count++;
     row.classList.toggle('fresh',state.notify&&fresh);
     row.setAttribute('aria-label',[story.source||story.project,story.title,row.hasAttribute('data-watch')?'Watch video':'',state.notify&&fresh?'New':''].filter(Boolean).join(', '));
   }
   if($('unread')){
     $('unread').textContent=count+' new';
     $('unread').hidden=!count||!state.notify;
   }
   $('news-state').textContent=count?count+' unread '+(count===1?'story':'stories'):'You’re all caught up.';
   $('read-all').disabled=!count;
   for(const [id,k,name] of [['notify','notify','Badges'],['auto-preview','preview','Autoplay'],['calm','calm','Reduce motion']]){
      const btn=$(id);
      btn.textContent=name+(state[k]?' on':' off');
      btn.setAttribute('aria-pressed',String(state[k]));
   }
   $('playback-state').textContent=quiet()?'Reduced motion is active. Title previews only play on request.':auto()?'Title previews play once on selection.':'Use Play preview to start a title animation.';
 }
 function mark(i){
   const story=stories[i];
   if(!story||seen.has(story.id))return;
   seen.add(story.id);save(key(story),'yes');refresh();
 }
 function updatePlayback(){
   refresh();
   if(quiet()){stopMotion();previewMotion?.cancel()}
   clearPreview();
   if(selected===workIndex)startPreview(preview.querySelector('.media'),projects[project]);
   else{
     const row=currentBlade().querySelector('.chosen[data-entry]');
     if(row)startPreview(currentBlade().querySelector('.note-art'),projects[row.dataset.entry]);
   }
 }
 function init(){
   $('leaf-news').querySelector('.topbar').insertAdjacentHTML('beforeend','<div class="news-tools"><span id="unread" hidden></span><a class="go-portfolio" href="portfolio.html"><i aria-hidden="true"></i>Portfolio <span aria-hidden="true">›</span></a></div>');
   // A cartridge plugged into the edge of every blade. Clicking it runs the same boot sequence as any portfolio link.
   $('strip').insertAdjacentHTML('afterend','<a class="cart-tab" href="portfolio.html" title="Portfolio (P)"><span class="cart-pins" aria-hidden="true"></span><span class="cart-label"><b>Portfolio</b></span><span class="cart-ribs" aria-hidden="true"></span></a>');
   document.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='p'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea,select')&&!document.querySelector('dialog[open]')){e.preventDefault();document.querySelector('.cart-tab').click()}});
   $('settings').onclick=()=>$('help').showModal();
   $('read-all').onclick=()=>{stories.forEach((s,i)=>mark(i));$('notify').focus()};
   for(const [id,k] of [['notify','notify'],['auto-preview','preview'],['calm','calm']]){
     $(id).onclick=()=>{
       state[k]=!state[k];save(k,state[k]?'on':'off');
       if(k==='notify')refresh();else updatePlayback();
     };
   }
   system.addEventListener('change',updatePlayback);
   window.addEventListener('storage',e=>{if(e.key?.startsWith(prefix+'read:')){readLocal();refresh()}});
   refresh();
 }
 document.addEventListener('DOMContentLoaded',init,{once:true});
 return {mark,auto,quiet};
})();
