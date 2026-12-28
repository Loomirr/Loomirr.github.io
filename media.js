const mediaLibrary=(()=>{
 let group=null,groups=[],items=[];
 function libraryIcon(type){
   const icons={
     V:'M16 1a15 15 0 1 0 0 30 15 15 0 1 0 0-30 M12 8l12 8-12 8z',
     N:'M5 1h14l8 8v22H5z M18 3v8h7z M9 14h14v2H9z M9 19h14v2H9z M9 24h10v2H9z',
     A:'M1 3h30v26H1z M4 6v20h24V6z M4 24l8-10 5 6 4-4 7 8z M22 8a3 3 0 1 0 0 6 3 3 0 1 0 0-6'
   };
   return icons[type]?'<svg class="split-icon" viewBox="0 0 32 32" aria-hidden="true"><path fill-rule="evenodd" d="'+icons[type]+'"/></svg>':symbol(type);
 }
 function build(){
   const feed=window.mediaFeed;
   const albums=[],clips=[];
   projects.forEach((p,i)=>{
     const shots=slides(p);
     if(shots.length)albums.push({title:p.name,source:shots.length+' screenshots',image:shots[0].src,description:shots.map(x=>x.title).join(' · '),album:i,icon:'A'});
     if(p.video)clips.push({title:p.name,source:p.video.endsWith('.gif')?'Animation':'Video',description:'Select to play the full preview.',image:p.img,clip:p.video,icon:'V'});
   });
   const news=window.homeStories.map((s,story)=>{
     const album=projects.findIndex(p=>p.name===s.project);
     const gallery=album<0?[]:slides(projects[album]);
     const slide=gallery.findIndex(g=>g.title===s.slide);
     return {...s,story,source:s.source||s.project,image:s.image||gallery[slide]?.src,
       ...(slide>=0?{album,slide}:{})};
   });
   groups=[
    ['Announcements','N',news,'Site news and project updates.'],
    ['Project galleries','A',albums,'Select a project to browse its screenshots and captions.'],
    ['Video previews','V',clips,'Watch project intros and animations.'],
    ['Community features','U',feed.coverage,'Videos, articles and mod showcases featuring Loomirr.']
   ].map(([title,icon,children,description],i)=>({title,icon,children,folder:i,description,source:children.length?children.length+(children.length===1?' item':' items'):'No features yet',image:children[0]?.image}));
 }
 function list(){
   items=group===null?groups:[{title:'All media',icon:'P',back:true,description:'Return to the media library.'},...groups[group].children];
   return items.map((m,i)=>{
    const url=resourceURL(m.url);
    const tag=url?'a':'button';
    return '<'+tag+' class="split-row" data-library="'+i+'" '+(url?'href="'+h(url)+'" target="_blank" rel="noopener noreferrer"':'')+'>'+libraryIcon(m.icon||(m.type==='Video'?'V':'N'))+'<span>'+h(m.title)+'</span><small>'+h(m.back?'':m.children?String(m.children.length):url?'↗':'›')+'</small></'+tag+'>';
   }).join('');
 }
 function render(){
   build();
   return '<div class="split-menu directory library"><h2>All media</h2><div class="split-list">'+list()+'</div></div><article class="split-note library-note" aria-live="polite"><div class="note-art"></div><strong></strong><h2></h2><p></p></article>';
 }
 function preview(row,note){
   const m=items[+row.dataset.library],box=note.querySelector('.note-art');
   const data=m.back?groups[group]:m;
   if(imageURL(data.image)){
     const img=new Image();
     img.alt='';img.className='library-cover';img.referrerPolicy='no-referrer';
     img.onerror=()=>{if(box.contains(img))box.innerHTML=libraryIcon(data.icon||'U')};
     box.replaceChildren(img);img.src=data.image;
   }else box.innerHTML=libraryIcon(data.icon||'U');
   note.querySelector('strong').textContent=[data.type,data.source].filter(Boolean).join(' · ');
   note.querySelector('h2').textContent=data.title;
   if(m.story!==undefined)storyPreview(note,m,()=>row.click());
   else note.querySelector('p').textContent=m.back?m.description:data.description||'';
   note.scrollTop=0;
   const scroller=row.parentElement;
   if(row.offsetTop<scroller.scrollTop)scroller.scrollTop=row.offsetTop;
   if(row.offsetTop+row.offsetHeight>scroller.scrollTop+scroller.clientHeight)scroller.scrollTop=row.offsetTop+row.offsetHeight-scroller.clientHeight;
 }
 function navigate(id,focus){
   group=id;
   const host=currentBlade().querySelector('.library');
   host.querySelector('h2').textContent=id===null?'All media':groups[id].title;
   host.querySelector('.split-list').innerHTML=list();
   const row=host.querySelectorAll('.split-row')[focus];
   row.focus({preventScroll:true});choose(row);
   playSound('row');
 }
 function back(){
   if(group===null||!currentBlade().querySelector('.library'))return false;
   navigate(null,group);return true;
 }
 function storyPreview(note,story,open){
   note.querySelector('p').replaceChildren(LoomirrNews.render(story.description));
   if(!LoomirrNews.parseVideo(story.video))return;
   const button=document.createElement('button');
   button.className='watch-cover';
   button.setAttribute('aria-haspopup','dialog');
   button.setAttribute('aria-label','Watch video · '+story.title);
   button.onclick=open;
   note.querySelector('.note-art').append(button);
 }
 function storyVideo(dialog,video,title){
   dialog.classList.add('story-player');
   if(video.type==='youtube'){
     // Route only an explicit playback request to the embedded player.
     const frame=document.createElement('iframe');
     frame.title=title;
     frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
     frame.referrerPolicy='strict-origin-when-cross-origin';
     frame.allowFullscreen=true;
     frame.src=video.embed+'&autoplay=1';
     const link=document.createElement('a');
     link.href=video.url;
     link.target='_blank';link.rel='noopener noreferrer';
     link.textContent='Watch on YouTube ↗';
     dialog.append(frame,link);
   }else{
     const file=document.createElement('video');
     file.controls=true;file.playsInline=true;file.autoplay=true;
     file.src=video.url;
     dialog.append(file);
   }
 }
 function viewer(m){
   const dialog=document.createElement('dialog');
   dialog.className='library-player';dialog.setAttribute('aria-label',m.title);
   const video=LoomirrNews.parseVideo(m.video);
   const src=imageURL(m.clip||m.image);
   dialog.innerHTML='<header><h2>'+h(m.title)+'</h2><button>Back</button></header>';
   if(video)storyVideo(dialog,video,m.title);
   else if(src){
     const clip=m.clip&&!isGif(m.clip);
     const media=document.createElement(clip?'video':'img');
     if(clip){media.controls=true;media.playsInline=true;media.muted=true;media.autoplay=true}
     else media.alt='';
     media.src=src;dialog.append(media);
   }
   if(!m.clip){
     const text=document.createElement('p');
     text.append(LoomirrNews.render(m.description));
     dialog.append(text);
   }
   document.body.append(dialog);
   dialog.querySelector('button').onclick=()=>dialog.close();
   dialog.onclose=()=>{
     dialog.querySelector('video')?.pause();
     dialog.remove();
     syncPlayback();
     if(video)ambience();
   };
   dialog.showModal();syncPlayback();
   if(video)ambience();
 }
 document.addEventListener('click',e=>{
   const row=e.target.closest('button[data-library]');
   if(!row)return;
   const m=items[+row.dataset.library];
   if(m.back)return back();
   if(m.children)return m.children.length?navigate(m.folder,1):viewer({...m,description:'No features have been posted yet.'});
   if(m.story!==undefined)dashboardPrefs.mark(m.story);
   if(m.link)return location.assign(m.link);
   if(m.player)return window.LoomirrPlayer?.mini(true);
   if(m.album!==undefined&&!LoomirrNews.parseVideo(m.video))return showTour(m.album,m.slide||0);
   viewer(m);
 });
 return {render,preview,back,storyPreview,viewer};
})();
