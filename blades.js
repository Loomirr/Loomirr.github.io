const usage=window.loomirrUsage||{count(){},details(){},preview(){}};
const strip=document.getElementById('strip'),finish=document.getElementById('finish'),reduce=matchMedia('(prefers-reduced-motion: reduce)');let selected, project=0, lastFocus=null;
const siteData=window.LOOMIRR_PORTFOLIO;
const sections=[...(siteData.theme?.showSpotlight&&siteData.optionalSpotlight?[siteData.optionalSpotlight]:[]),...siteData.blades];
const projects=window.LOOMIRR_PORTFOLIO.projects;
const theme=window.LOOMIRR_PORTFOLIO.theme||{};
const bounded=(v,f,min,max)=>Number.isFinite(v)?Math.min(max,Math.max(min,v)):f;
const cssNumber=(value,fallback,min,max,unit='')=>bounded(value,fallback,min,max)+unit;
const design=document.body.style;
const aw=bounded(theme.aspectWidth,16,1,30),ah=bounded(theme.aspectHeight,9,1,30);
design.setProperty('--design-aspect',aw/ah);
design.setProperty('--rail-width',cssNumber(Math.min(theme.railWidth||3.84,19/sections.length),3.7,1.65,6.2,'cqw'));
design.setProperty('--outside-width',cssNumber(theme.outerRunnerWidth,7.1,3.8,12,'cqw'));
design.setProperty('--blade-label-size',cssNumber(Math.min(theme.bladeLabelSize||2.4,11.6/sections.length),2.17,1,2.6,'cqw'));
design.setProperty('--blade-label-weight',cssNumber(theme.bladeLabelWeight,400,300,900));
design.setProperty('--seam-depth',cssNumber(theme.seamStrength,.72,.1,1));
design.setProperty('--header-height',cssNumber(theme.headerHeight,12.5,8,21,'%'));
design.setProperty('--footer-height',cssNumber(theme.footerHeight,15.5,9,23,'%'));
const safeColor=s=>/^#[0-9a-f]{6}$/i.test(s||'')?s:null;
const h=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const imageURL=value=>/^(assets\/|https:\/\/|data:image\/(png|jpeg|webp|gif|avif);base64,)/i.test(value||'')?String(value):'';
const art=(src,cls)=>imageURL(src)?'<img alt="" class="'+cls+'" src="'+h(imageURL(src))+'">':'';
function signature(placement){
 const brand=theme.signature||{};
 if(placement==='brand-inline'&&imageURL(theme.logo))return art(theme.logo,'custom-logo '+placement);
 return '<div class="signature '+placement+'" aria-label="'+h((brand.first||'LOOM')+(brand.second||'IRR'))+'"><i class="signature-orb" aria-hidden="true"><b>'+h(brand.monogram||'L')+'</b></i><span aria-hidden="true" class="signature-text"><span>'+h(brand.first||'LOOM')+'</span><span>'+h(brand.second||'IRR')+'</span></span></div>';
}
const safeURL=value=>{const v=String(value??'');if(v==='portfolio.html')return v;return /^(https:\/\/|assets\/|data:image\/png;base64,)/.test(v)?h(v):'#';};
const compact=matchMedia('(max-width: 820px) and (orientation: portrait), (orientation: landscape) and (max-width: 1000px) and (max-height: 500px) and (pointer: coarse)');
const workIndex=sections.findIndex(blade=>blade.type==='projects');
selected=workIndex;strip.style.setProperty("--blade-count",sections.length);
function buttonLegend(isWork){
 const commands=isWork?(theme.projectCommands||{}):(theme.commands||{});
 return '<div class="legend-left"><button class="legend-button" type="button" data-legend="guide"><i class="key yellow" aria-hidden="true">Y</i><kbd class="kb-hint">G</kbd> '+h(commands.guide||"Guide")+'</button><button class="legend-button" type="button" data-legend="finish"><i class="key blue" aria-hidden="true">X</i><kbd class="kb-hint">X</kbd> '+h(commands.finish||"Finish")+'</button></div>'
 +'<div class="legend-right"><button class="legend-button" type="button" data-legend="back" title="'+h(commands.back||'Back')+'" aria-label="'+h(commands.back||'Back')+'"><span>'+h(commands.back||'Back')+'</span> <i class="key red" aria-hidden="true">B</i><kbd class="kb-hint">Esc</kbd></button><button class="legend-button" type="button" data-legend="select">'+h(commands.select||'Select')+' <i class="key" aria-hidden="true">A</i><kbd class="kb-hint">Enter</kbd></button></div>';
}
// Small moulded symbols on the action rows use the blade's tint.
const symbols={
 C:'M4 4h24q3 0 3 3v14q0 3-3 3H14L6 30v-6H4q-3 0-3-3V7q0-3 3-3z M7 12v4h4v-4zm7 0v4h4v-4zm7 0v4h4v-4z',
 V:'M6 5h20q5 0 5 5v12q0 5-5 5H6q-5 0-5-5V10q0-5 5-5z M13 10v12l10-6z',
 P:'M2 7h9l3 3h16l-4 16H3z M4 5h10l3 3H5z',
 N:'M5 4h20v24H5z M9 9v2h12V9zm0 6v2h12v-2zm0 6v2h8v-2z',
 G:'M16 2a14 14 0 1 0 0 28 14 14 0 1 0 0-28 M9 6l5 3-1 4-6 2-1 5-2-5z M15 16l10 1-3 6-5 5v-5l-5-4z M20 5l6 6-7 1-2-4z',
 R:'M2 5h28v18H2z M5 8v12h22V8z M13 24h6v2h7v2H6v-2h7z',
 A:'M3 4h26v23H3z M6 7v14l7-8 4 4 3-3 6 7V7z M19 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 U:'M16 2a7 7 0 1 0 0 14 7 7 0 1 0 0-14M3 28q0-10 13-10t13 10Z',
 D:'M16 1a15 15 0 1 0 0 30 15 15 0 1 0 0-30 M16 12a4 4 0 1 0 0 8 4 4 0 1 0 0-8'
};
const symbol=code=>`<svg class="split-icon" viewBox="0 0 32 32" aria-hidden="true"><path fill-rule="evenodd" d="${symbols[code]||symbols.D}"/></svg>`;
// Only a public GitHub project can provide an automatic download action.
// A bare repository name belongs to Loomirr. An explicit GitHub URL wins.
function githubRepo(p){
 if(!p||p.localOnly)return '';
 const fromURL=String(p.url||'').trim().match(/^https:\/\/github\.com\/([\w-]+\/[\w.-]+)\/?(?:[?#].*)?$/i);
 let name=fromURL?.[1]||String(p.repo||'').trim();
 if(!name)return '';
 if(!name.includes('/'))name='Loomirr/'+name;
 name=name.replace(/\.git$/i,'');
 return /^[\w-]+\/(?!\.{1,2}$)[\w.-]+$/.test(name)?name:'';
}
const projectLink=p=>p.localOnly?'':p.url||(githubRepo(p)?'https://github.com/'+githubRepo(p):theme.homeURL||'https://github.com/Loomirr');
const releaseState=new Map();
const releaseRequests=new Map();
function releaseRecord(repo){
 const key=repo.toLowerCase();
 if(!releaseState.has(key)){
  // Verified at export time. An API failure is not proof that files disappeared.
  let state={available:siteData.releaseFiles?.[key]===true,checked:0};
  try{
   const saved=JSON.parse(localStorage.getItem('loomirr:releases:v1:'+key));
   if(typeof saved?.available==='boolean'&&Number.isFinite(saved.checked)&&saved.checked<=Date.now())state=saved;
  }catch{}
  releaseState.set(key,state);
 }
 return releaseState.get(key);
}
function releaseLink(p){
 const repo=githubRepo(p);
 return repo&&releaseRecord(repo).available?'https://github.com/'+repo+'/releases':'';
}
function usableFile(a){
 // GitHub's generated source archives aren't in assets. Ignore accompanying
 // checksums, signatures and incomplete uploads as well.
 return a?.state==='uploaded'&&a.size>0&&typeof a.name==='string'&&a.name.length>0&&
  !/(?:\.(?:sha(?:1|224|256|384|512)|md5|asc|sig|minisig|sigstore|sha256sum|sha512sum)(?:\.txt)?$|^(?:sha\d+|md5)?sums?(?:\.txt)?$|^checksums?(?:\.txt)?$)/i.test(a.name);
}
async function hasReleaseFiles(repo,signal){
 for(let page=1;;page++){
  const url='https://api.github.com/repos/'+repo+'/releases?per_page=100&page='+page;
  const response=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
  if(response.status===404)return false;
  if(!response.ok)throw Error('GitHub unavailable');
  const releases=await response.json();
  if(!Array.isArray(releases))throw Error('Unexpected release metadata');
  const release=releases.find(r=>r&&!r.draft&&Array.isArray(r.assets)&&r.assets.some(usableFile));
  if(release)return {tag:typeof release.tag_name==='string'?release.tag_name.slice(0,50):'',beta:!!release.prerelease};
  if(!releases.length||(!/rel="next"/.test(response.headers.get('Link')||'')&&releases.length<100))return false;
 }
}
function checkReleases(p){
 const repo=githubRepo(p);
 if(!repo||!navigator.onLine)return;
 const key=repo.toLowerCase(),state=releaseRecord(repo);
 if(releaseRequests.has(key)||Date.now()-state.checked<15*60*1000||Date.now()<(state.retry||0))return;
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),9000);
 releaseRequests.set(key,controller);
 hasReleaseFiles(repo,controller.signal).then(result=>{
  const available=!!result;
  state.tag=result?.tag||'';
  state.beta=result?.beta||false;
  const changed=available!==state.available;
  state.available=available;state.checked=Date.now();
  try{localStorage.setItem('loomirr:releases:v1:'+key,JSON.stringify(state))}catch{}
  if(githubRepo(projects[project]).toLowerCase()===key)updateReleaseCaption(projects[project]);
  if(!changed)return;
  // Update actions only. Never restart a clip or reset the gallery.
  if(githubRepo(projects[project]).toLowerCase()===key)renderProjectActions(project);
  if(tour.open&&githubRepo(projects[tourIndex]).toLowerCase()===key)renderTourActions(projects[tourIndex]);
 }).catch(()=>{usage.count('release_error');state.retry=Date.now()+60000}).finally(()=>{
  clearTimeout(timer);releaseRequests.delete(key);
 });
}
function refreshVisibleReleases(){
 if(document.hidden)return;
 if(tour.open)checkReleases(projects[tourIndex]);
 else if(selected===workIndex)checkReleases(projects[project]);
}
window.addEventListener('online',refreshVisibleReleases);
document.addEventListener('visibilitychange',refreshVisibleReleases);
function splitContent(blade){
 if(blade.layout==='media')return mediaLibrary.render();
 const directory=blade.layout==='directory',media=blade.layout==='media';
 const social=directory?[
   ['github','Loomirr on GitHub','G','Explore the source code, release history and documentation for Loomirr projects.'],
   ['discord','Join the Discord','C','Join the Loomirr community to talk about projects, ask questions and share feedback.'],
   ['youtube','Loomirr on YouTube','V','Watch project videos on the Loomirr channel.']
 ].filter(([key])=>resourceURL(blade.social?.[key])).map(([key,label,icon,details])=>({label,icon,details,href:blade.social[key],social:key})):[];
 const actions=[...social,...(blade.actions||[])];
 if(directory||media)projects.forEach((p,index)=>actions.push({
   label:p.name,icon:media?'A':'D',href:projectLink(p),index,details:p.copy
 }));
 if(blade.id==='profile'){
   const guides=projects.filter(p=>resourceURL(p.documentation)).map(p=>({
     label:p.name+' Docs',icon:'N',href:p.documentation,details:'Open the '+p.name+' documentation in a new tab.',docs:true
   }));
   actions.splice(1,0,...guides);
 }
 const rows=actions.map((a,n)=>{
   const body=(art(a.image,'split-icon')||symbol(a.icon))+h(a.label);
   const attrs=`class="split-row" data-social="${h(a.social||'')}" data-choice="${n}" data-description="${h(a.details||'')}" ${Number.isInteger(a.index)?'data-entry="'+a.index+'"':''}`;
   if(a.blade)return `<button ${attrs} data-jump="${sections.findIndex(x=>x.id===a.blade)}">${body}</button>`;
   if((media||!a.href)&&Number.isInteger(a.index))return `<button ${attrs} data-tour="${a.index}">${body}</button>`;
   return `<a ${attrs} ${a.docs?'target="_blank" rel="noopener noreferrer"':''} href="${safeURL(a.href)}">${body}</a>`;
 }).join('');
 const identity=`<div class="profile-card"><h2>${h(blade.heading)}</h2>
    <div class="profile-face"><span class="avatar">${art(theme.avatar,'avatar-image')||signature('avatar-mark')}</span>
    <div><span>${h(blade.eyebrow)}</span><span>Projects <b>${projects.length}</b></span><span>Screenshots <b>${projects.reduce((n,p)=>n+(p.gallery?.length||0),0)}</b></span></div></div></div>`;
 const tray=`<button class="library-tray" data-jump="${workIndex}"><i aria-hidden="true"></i>${h(theme.trayLabel||'Open project library')}</button>`;
 return `<div class="split-menu ${directory||media?'directory':'home'}">
   ${directory||media?'':identity}
   <div class="split-list">${rows}</div>
   ${directory||media?'':`<button class="promo" aria-label="${h(theme.trayLabel||'Open project library')}" data-jump="${workIndex}">${art(blade.banner,'promo-art')||'<img class="custom-logo brand-promo" src="assets/bench-wordmark.webp" alt="">'}</button>`}
   </div>
   <article class="split-note" aria-live="polite">
     <div class="note-art">${art(blade.image,"feature-art")||(directory?'':signature('brand-large'))}</div>
     <h2>${h(blade.noteTitle)}</h2><p>${h(blade.text)}</p>
   </article>${directory?'':tray}`;
}

function newsMenu(){
 const solo=window.homeStories.length===1;
 const rows=window.homeStories.map((story,i)=>{
   const index=projects.findIndex(p=>p.name===story.project);
   const gallery=projects[index]?.gallery||[];
   const n=gallery.findIndex(s=>s.title===story.slide);
   const img=story.image||gallery[n]?.src;
   const target=n>=0?'data-gallery="'+index+'" data-slide="'+n+'"':'data-jump="'+workIndex+'"';
   const video=LoomirrNews.parseVideo(story.video);
   const label=h(story.source||story.project);
   return '<button class="split-row" data-news="'+i+'" '+target+(video?' data-watch aria-haspopup="dialog"':story.player?' data-player':story.link?' data-link':'')+'><img alt="" src="'+h(img)+'"><span><small>'+label+'</small>'+(solo?'':h(story.title))+'</span></button>';
 }).join('');
 return '<div class="split-menu'+(solo?' single-post':'')+'"><div class="split-list bulletin">'+rows+'</div></div>'+
 '<article class="split-note newsart" aria-live="polite"><div class="note-art"></div><h2></h2><p></p></article>'+
 '<button class="library-tray"><i aria-hidden="true"></i><span></span></button>';
}
// Every site in the family. To add one, add it to the Sites blade in portfolio-data.js.
function sitesMenu(blade){
 const rows=blade.sites.map((s,i)=>'<a class="split-row" data-site="'+i+'" href="'+safeURL(s.href)+'"><img alt="" src="'+h(s.image)+'"><span><small>'+h(s.kind)+'</small>'+h(s.name)+'</span></a>').join('');
 return '<div class="split-menu"><div class="split-list bulletin">'+rows+'</div></div><article class="split-note newsart" aria-live="polite"><div class="note-art"></div><h2></h2><strong class="site-address"></strong><p></p></article><button class="library-tray"><i aria-hidden="true"></i><span></span></button>';
}
function content(blade){
 if(blade.type==='sites')return sitesMenu(blade);
 if(blade.type==='news')return newsMenu();
 if(blade.type==='split')return splitContent(blade);
 if(blade.type==='projects')return '<div class="project-selector"><div class="menu" id="project-list" role="group" aria-label="Project selection"></div><div class="project-shots"></div><button class="project-next" type="button" aria-label="Next project"><span aria-hidden="true"></span></button></div><article class="preview" id="project-preview" aria-live="polite"></article>';
 const items=(blade.items||[]).map(item=>'<li>'+h(item)+'</li>').join('');
 const actions=(blade.actions||[]).map(action=>action.blade?
   '<button class="go" type="button" data-jump="'+sections.findIndex(b=>b.id===action.blade)+'">'+h(action.label)+'</button>':
   '<a class="go" href="'+safeURL(action.href)+'">'+h(action.label)+'</a>').join(' ');
 return '<article class="story">'+art(blade.image,'story-art')+'<div class="top-tag">'+h(blade.eyebrow)+'</div><h2>'+h(blade.heading)+'</h2><p>'+h(blade.text)+'</p>'+(items?'<ul>'+items+'</ul>':'')+actions+'</article>';
}
// The shell is one tab wide at the ends. Both edges follow the same
// curve, so adjacent tabs meet along the entire height of the screen.
function railMetal(id) {
 const key=h(id);
 return `<svg class="rail-metal" viewBox="0 0 100 1000" preserveAspectRatio="none" aria-hidden="true">
  <defs>
   <clipPath id="shell-${key}"><path class="rail-clip"/></clipPath>
   <linearGradient id="silver-${key}" x2=".18" y2="1">
    <stop stop-color="#bfc0bf"/><stop offset=".15" stop-color="currentColor"/>
    <stop offset=".44" stop-color="#bebfbd"/><stop offset=".62" stop-color="#acb2ac"/>
    <stop offset=".8" stop-color="#d2e2cd"/><stop offset="1" stop-color="#bfdbbd"/>
   </linearGradient>
   <linearGradient id="well-${key}" x1="0" y1="0" x2=".32" y2=".97">
    <stop stop-color="var(--tab-top)"/><stop offset=".35" stop-color="var(--tab-mid)"/>
    <stop offset=".74" stop-color="var(--tab-base)"/><stop offset="1" stop-color="var(--tab-top)"/>
   </linearGradient>
   <radialGradient id="shoulder-${key}" cx=".34" cy=".25" r=".66" gradientTransform="translate(0 .193) scale(1 .24)">
    <stop stop-color="#fff" stop-opacity=".77"/>
    <stop offset=".57" stop-color="#fff" stop-opacity=".22"/>
    <stop offset="1" stop-color="#fff" stop-opacity="0"/>
   </radialGradient>
   <linearGradient id="satin-${key}" x1="0" x2="1" y1=".47" y2=".43">
    <stop stop-color="#fff" stop-opacity=".31"/><stop offset=".5" stop-color="#fff" stop-opacity=".06"/>
    <stop offset=".78" stop-color="#2d312a" stop-opacity=".14"/><stop offset="1" stop-color="#191f17" stop-opacity=".48"/>
   </linearGradient>
   <linearGradient id="rim-light-${key}" gradientUnits="userSpaceOnUse" x1="0" y1="620" x2="0" y2="1000">
    <stop stop-color="var(--blade-paint)" stop-opacity="0"/>
    <stop offset=".37" stop-color="var(--tab-base)" stop-opacity=".88"/>
    <stop offset=".64" stop-color="var(--rim)" stop-opacity=".26"/>
    <stop offset="1" stop-color="var(--rim)" stop-opacity=".34"/>
   </linearGradient>
   <linearGradient id="return-${key}" x1=".18" y1=".42" x2=".88" y2=".22">
    <stop stop-color="white" stop-opacity=".72"/><stop offset="1" stop-color="white" stop-opacity="0"/>
   </linearGradient>
   <filter id="blur-${key}" x="-60%" y="-4%" width="220%" height="108%"><feGaussianBlur stdDeviation="7 3"/></filter>
   <filter id="fine-${key}" x="-50%" y="-4%" width="200%" height="108%"><feGaussianBlur stdDeviation="2.4 1.6"/></filter>
  </defs>
  <path class="rail-face" fill="url(#silver-${key})"/>
  <g clip-path="url(#shell-${key})">
  <path class="rail-well" fill="url(#well-${key})"/>
  <path class="rail-flare" fill="url(#shoulder-${key})"/>
  <path class="rail-sheen" fill="url(#satin-${key})"/>
  <path class="rail-gloss" fill="url(#return-${key})"/>
  </g>
  <g fill="none">
    <path class="rail-foldshade" filter="url(#fine-${key})"/>
    <path class="rail-seam"/>
    <path class="rail-lip"/>
    <path class="rail-shadow-left" filter="url(#blur-${key})"/>
    <path class="rail-shadow-right" filter="url(#blur-${key})"/>
    <path class="rail-reflection" stroke="url(#rim-light-${key})"/>
    <path class="rail-rim" filter="url(#fine-${key})"/>
    <path class="rail-edge"/>
  </g>
 </svg>`;
}
function tuneRails(blades,active){
 blades.forEach((b,i)=>{
  const data=sections[i], distance=Math.abs(i-active);
  const activeStart=bounded(theme.activeTabStart,171,90,320);
  const rearStart=bounded(theme.rearTabStart,200,100,350);
  const outerStep=bounded(theme.outerTabStep,14,0,40);
  const y=bounded(data.tabStart,i===active?activeStart:rearStart+(i>active?10:0)+Math.max(0,distance-1)*outerStep,90,400);
  const raise=bounded(data.tabLength,bounded(theme.folderRaise,25,16,100),14,120);
  const tail=bounded(theme.folderTail,791,700,885)+(i===active?9:0);
  const bow=bounded(theme.bladeBow,15,7,36)*4.1;
  const fold=bounded(theme.folderFold,638,610,740);
  const neck=bounded(data.tabDepth,i===active?theme.activeFolderDepth??20:theme.folderShoulder??30,10,60);
  const arc=(x,reverse=false)=>{
    const a=x+bow*.69, c=x+bow, end=reverse?0:1000;
    return `C${a} ${reverse?827:173} ${c} ${reverse?683:317} ${c} 500 C${c} ${reverse?317:683} ${a} ${reverse?173:827} ${x} ${end}`;
  };
  const left='M0 0 '+arc(0),right='M100 0 '+arc(100);
  const face=left+' H100 '+arc(100,true)+'Z';
  // On the selected blade the silver cap sits inside the coloured rim.
  // Carry that thin rim around the shoulder instead of ending at a seam.
  const inset=i===active?15:0;
  const shelf=bow*.5+neck-3+(y-171)*.026;
  // The top cap and lower return meet the same bowed edge.
  const edgeAt=t=>100+bow*4*(t/1000)*(1-t/1000);
  const root=edgeAt(y-raise)-inset;
  const side=bow+neck*.17;
  // The fold continues down the rail. Join both curves on a common
  // tangent and let the shell clip the colour at the outer contour.
  const point=edgeAt(tail)-inset;
  const bend=(1000-tail)*.073;
  const start=inset?`M${100-inset} 0 Q${root-15} ${(y-raise)*.5} ${root} ${y-raise}`:`M${root} ${y-raise}`;
  const seam=`${start} Q${root+5} ${y} ${root-21} ${y}
   H${shelf+16} Q${shelf} ${y} ${shelf+1} ${y+13}
   C${side+2} ${y+142} ${side+3} ${fold-111} ${side} ${fold}
   C${side-4} ${fold+55} ${point+6} ${tail-63} ${point} ${tail}`+
   (inset?` C${point-6} ${tail+63} ${100-inset+bend} 937 ${100-inset} 1000`:'');
  const well=seam+` H${bow+110} V${inset?0:y-raise}Z`;
  const gloss=`M${side+1} ${fold-17} Q${point+14} ${fold-5} ${point} ${tail}
   C${point+6} ${tail-63} ${side-4} ${fold+55} ${side} ${fold}Z`;
  const paths={face,clip:face,reflection:seam,well,flare:well,sheen:well,gloss,seam,foldshade:seam,lip:seam,rim:right,edge:right,
    'shadow-left':left,'shadow-right':right};
  for(const [key,d] of Object.entries(paths))b.querySelector('.rail-'+key).setAttribute('d',d);
  b.style.setProperty('--tab-y',(y+34)/10+'%');
  b.style.setProperty('--tab-center',(side+100+bow*.69)/2+'%');
  b.style.setProperty('--layer',10+distance);
  const color=safeColor(data.color);
  if(safeColor(data.ink))b.style.setProperty('--ink',data.ink);
  if(safeColor(data.textColor))b.style.setProperty('--caption',data.textColor);
  if(color)b.style.setProperty('--blade-paint',color);
  const surface=data.surface||{};
  if(data.customPalette)b.classList.add('custom-palette');
  if(imageURL(data.background)){
    b.style.setProperty('--wallpaper','url('+JSON.stringify(imageURL(data.background))+')');
    b.style.setProperty('--wallpaper-opacity',bounded(data.backgroundOpacity,.5,0,1));
  }
  for(const part of ["highlight","body","shade","rim","headerLight","headerDark","footerLight","footerDark"]){
    const value=safeColor(surface[part]);
    if(value)b.style.setProperty('--surface-'+part,value);
  }
 });
}
strip.innerHTML=sections.map(({id,label,icon,title,tone,header},i)=>'<div class="blade" style="--h:'+Number(tone)+'" data-view="'+h(id)+'" data-header="'+h(header||"full")+'"><button class="rail" id="tab-'+id+'" role="tab" aria-controls="leaf-'+id+'" type="button" data-tab="'+i+'">'+railMetal(id)+'<i class="runner" aria-hidden="true"></i><span>'+h(label)+'</span></button><section class="leaf" id="leaf-'+id+'" role="tabpanel" aria-labelledby="tab-'+id+'" hidden><div class="leaf-inner"><header class="topbar glass"><div class="title-tab"><h1>'+h(title)+'</h1></div>'+(header==='inset'?signature('brand-inline'):'')+'</header><div class="main">'+content(sections[i])+'</div><footer class="actions glass">'+buttonLegend(i===workIndex)+'</footer></div></section></div>').join('');
if(theme.startBlade&&sections.some(b=>b.id===theme.startBlade))selected=sections.findIndex(b=>b.id===theme.startBlade);
if(theme.font)design.setProperty('--dashboard-font',theme.font);
try{const saved=localStorage.getItem('loomirr:finish');if(saved==='smoke'||saved==='silver')theme.smoke=saved==='smoke'}catch{}
if(theme.smoke)document.body.classList.add('smoke');
if(theme.keyColors)for(const [key,color] of Object.entries(theme.keyColors)){
 if(['a','b','x','y'].includes(key)&&safeColor(color))design.setProperty('--button-'+key,color);
}
if(theme.railColor&&safeColor(theme.railColor))design.setProperty('--rail-tint',theme.railColor);
const list=document.getElementById('project-list'),preview=document.getElementById('project-preview');
const nextProject=list.parentElement.querySelector('.project-next');
let previewMotion, audioCtx=null, wantsAudio=true;
function focusProject(i) {
 pick(i);
 list.children[i].focus({preventScroll:true});
}
// The library, Media and Links all refer to the same set of projects.
const tour=document.createElement('dialog');
tour.id='tour';
tour.setAttribute('aria-labelledby','tour-title');
document.body.append(tour);
let tourIndex=0,slideIndex=0;
// Hash links work both at the root and in a Pages project subdirectory.
const liveSite=window.top===window&&/^https?:$/.test(location.protocol);
const routeKeys=[];
projects.forEach((p,i)=>{
 const base=encodeURIComponent(p.name.trim().toLowerCase().replace(/\s+/g,'-')||String(i+1));
 let key=base,n=1;
 while(routeKeys.includes(key))key=base+'-'+(++n);
 routeKeys.push(key);
});
function updateRoute(){
 if(!liveSite||!tour.open)return;
 const fragment='#project/'+routeKeys[tourIndex]+'/'+(slideIndex+1);
 if(location.hash!==fragment)history.replaceState(history.state,'',fragment);
 const share=tour.querySelector('[data-share]');
 if(share)share.textContent='Copy link';
}
function readRoute(){
 const [,slug,n]=location.hash.match(/^#project\/([^/]+)(?:\/(\d+))?$/)||[];
 const i=routeKeys.indexOf(slug);
 if(i<0){
   if(tour.open)tour.close();
   const route=location.hash.match(/^#(news|blade)\/([a-z0-9-]+)$/);
   if(!route)return;
   const id=route[1]==='news'?'news':route[2];
   const tab=sections.findIndex(b=>b.id===id);
   if(tab<0)return;
   if(document.querySelector('#help[open]'))document.getElementById('help').close();
   if(guide.open)closeGuide();
   switchBlade(tab);
   if(route[1]==='news'){
    const idx=window.homeStories.findIndex(s=>s.id===route[2]);
    const row=strip.querySelector('[data-news="'+idx+'"]');
    if(row){choose(row);dashboardPrefs.mark(idx)}
   }
   return;
 }
 if(document.querySelector('#help[open]'))document.getElementById('help').close();
   if(guide.open)closeGuide();
 switchBlade(workIndex);pick(i);
 showTour(i,Math.max(0,Math.min(Number(n||1)-1,slides(projects[i]).length-1)));
}
if(liveSite){
 window.addEventListener('hashchange',readRoute);
 tour.addEventListener('close',()=>{
  if(tour.open||!location.hash.startsWith('#project/'))return;
  history.replaceState(null,'',location.pathname+location.search);
 });
}

function slides(p){return (p.gallery||[]).filter(s=>imageURL(s.src))}
function showSlide(index){
 const items=slides(projects[tourIndex]);
 if(!items.length)return;
 slideIndex=(index+items.length)%items.length;
 updateRoute();
 tour.querySelector('.tour-copy').scrollTop=0;
 const item=items[slideIndex];
 const image=tour.querySelector('.tour-stage img');
 image.src=item.src;image.alt=item.title||'Project screenshot';
 tour.querySelector('#slide-title').textContent=item.title||'Screenshot';
 tour.querySelector('#slide-caption').textContent=item.caption||'';
 tour.querySelector('.counter').textContent=(slideIndex+1)+' / '+items.length;
 tour.querySelectorAll('[data-slide]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===slideIndex)));
 tour.querySelector('[data-slide][aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
}
function zoomSlide(){
 const on=tour.classList.toggle('enlarged');
 const stage=tour.querySelector('.tour-stage');
 stage.setAttribute('aria-label',on?'Return to details':'Enlarge screenshot');
 stage.setAttribute('aria-pressed',String(on));
 stage.focus({preventScroll:true});
}
function renderTourActions(p){
 const link=projectLink(p);
 const outside=(url,label,which='')=>url&&safeURL(url)!=='#'?`<a ${which} href="${safeURL(url)}" target="_blank" rel="noopener noreferrer">${h(label)} ↗</a>`:'';
 const target=tour.querySelector('.tour-actions');
 const focused=target.contains(document.activeElement);
 target.innerHTML=` ${outside(resourceURL(p.documentation),p.docLabel||'Documentation','data-docs')}${outside(releaseLink(p),'Download','data-download')}${outside(link,p.linkLabel||'Project files')}`;
 for(const [selector,key,color] of [['[data-docs]','X','blue'],['[data-download]','Y','yellow']]){
  const link=tour.querySelector(selector);
  if(link){
   const cap=document.createElement('i');cap.className='key '+color;
   cap.textContent=key;cap.setAttribute('aria-hidden','true');const hint=document.createElement('kbd');
   hint.className='kb-hint';hint.textContent=key;
   link.prepend(cap,hint);
  }
 }
 if(focused)(target.querySelector('a')||tour.querySelector('[data-dismiss]')).focus({preventScroll:true});
}
function showTour(i,n=0){
 const p=projects[i];
 if(!p)return;
 const items=slides(p);

 tourIndex=i;
 tour.classList.remove('enlarged');
 tour.innerHTML=`<header><h2 id="tour-title">${h(p.name)}</h2><button data-dismiss><i class="key red">B</i><kbd class="kb-hint">Esc</kbd> Back</button></header>
 <div class="tour-body">
  <section class="tour-gallery" ${items.length?'':'hidden'}>
   <button class="tour-stage" aria-label="Enlarge screenshot" aria-pressed="false"><img alt=""></button>
   <div class="tour-nav"><button data-step="-1" aria-label="Previous screenshot">‹</button>
    <div class="filmstrip">${items.map((s,j)=>`<button data-slide="${j}" aria-label="${h(s.title||'Screenshot '+(j+1))}">${art(s.src,'still')}</button>`).join('')}</div>
    <span class="counter"></span><button data-step="1" aria-label="Next screenshot">›</button></div>
  </section>
  <article class="tour-copy">
   ${p.img&&!isGif(p.img)?`<div class="tour-brand">${art(p.img,'tour-logo')}</div>`:''}
   <div aria-live="polite"><h3 id="slide-title"></h3><p id="slide-caption"></p></div>
   <h3>About ${h(p.name)}</h3><p>${h(p.copy)}</p><p>${h(p.notes)}</p>
  </article>
 </div>
 <footer><span>${items.length?'← → Browse · Select image to enlarge':h(p.tag)}</span>
 ${liveSite?'<button type="button" data-share>Copy link</button>':''}
 <div class="tour-actions"></div></footer>`;
 renderTourActions(p);
 checkReleases(p);
 if(!tour.open){
  if(liveSite&&!location.hash.startsWith('#project/'))history.pushState({gallery:true},'',location.href);
  tour.showModal();usage.details(p);syncPlayback();
 }
 tour.scrollTop=0;slideIndex=0;
 if(items.length)showSlide(n);else updateRoute();
 tour.querySelector(items.length&&document.body.classList.contains('pad-nav')?'.tour-stage':'[data-dismiss]').focus({preventScroll:true});
 playSound('row');
}
function tourBack(){
 if(tour.classList.contains('enlarged'))zoomSlide();
 else if(liveSite&&history.state?.gallery)history.back();
 else tour.close();
}
tour.addEventListener('cancel',e=>{e.preventDefault();tourBack()});
tour.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 if(b.hasAttribute('data-dismiss'))tourBack();
 if(b.hasAttribute('data-share')){
   const address=location.href;
   if(navigator.clipboard)navigator.clipboard.writeText(address).then(()=>{if(address===location.href)b.textContent='Copied'},()=>prompt('Project link',address));
   else prompt('Project link',address);
 }
 if(b.hasAttribute('data-slide'))showSlide(+b.dataset.slide);
 if(b.dataset.step)showSlide(slideIndex+Number(b.dataset.step));
 if(b.classList.contains('tour-stage'))zoomSlide();
});
tour.addEventListener('keydown',e=>{
 if(!tour.classList.contains('enlarged')&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&['x','y'].includes(e.key.toLowerCase())){
   tour.querySelector(e.key.toLowerCase()==='x'?'[data-docs]':'[data-download]')?.click();return;
 }
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();showSlide(slideIndex+(e.key==='ArrowRight'?1:-1));
 }else if(e.key.toLowerCase()==='b'){e.preventDefault();tourBack()}
});
let swipeStart;
tour.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&e.target.closest('.tour-stage'))swipeStart=e.clientX});
tour.addEventListener('pointerup',e=>{
 if(swipeStart===undefined)return;
 const dx=e.clientX-swipeStart;swipeStart=undefined;
 if(Math.abs(dx)>45){
  showSlide(slideIndex+(dx<0?1:-1));
  const block=ev=>{ev.preventDefault();ev.stopImmediatePropagation()};
  tour.addEventListener('click',block,{capture:true,once:true});
  setTimeout(()=>tour.removeEventListener('click',block,true),320);
 }
});
function galleryStrip(p){
 const items=slides(p);
 const strip=list.parentElement.querySelector('.project-shots');
 strip.replaceChildren();
 let caption=list.parentElement.querySelector('.shots-label');
 if(!caption){
   caption=document.createElement('button');
   caption.className='shots-label';
   caption.onclick=()=>showTour(project);
   strip.before(caption);
 }
 caption.hidden=!items.length;
 caption.textContent='Screenshots ('+items.length+')';
 list.parentElement.classList.toggle('has-shots',items.length>0);
 for(const [j,item] of items.entries()){
   const button=document.createElement('button');
   button.type='button';button.setAttribute('aria-label','View '+(item.title||'screenshot '+(j+1)));
   button.innerHTML=art(item.src,'still');
   button.onclick=()=>showTour(project,j);
   strip.append(button);
 }
}

// The title image stays underneath the preview. Each selection owns one
// playback session. A changed selection cancels all pending work.
let session=null;
const isGif=src=>/^data:image\/gif;base64,|\.gif(?:[?#]|$)/i.test(src||'');
function previewURL(p){
 const value=p.video||(isGif(p.img)?p.img:'');
 return typeof value==='string'&&/^(assets\/|https:\/\/|data:(?:video\/(?:mp4|webm)|image\/gif);base64,)/i.test(value)?value:'';
}

function clearPreview(){
 const old=session;
 if(!old)return;
 session=null;
 old.abort.abort();
 clearTimeout(old.timer);
 cancelAnimationFrame(old.raf);
 old.tools?.remove();
 old.layer?.remove();
 if(old.video){
  old.video.pause();
  old.video.removeAttribute('src');
  old.video.load();
 }
 if(old.url)URL.revokeObjectURL(old.url);
 delete old.cover.dataset.playback;
}
function previewButton(s,label,fn){
 if(!s.tools){
  s.tools=document.createElement('div');s.tools.className='motion-tools';
  s.host.append(s.tools);
 }
 const button=document.createElement('button');
 button.type='button';button.textContent=label;button.onclick=fn;
 s.tools.append(button);
 return button;
}
function startPreview(host,p,wait=0){
 const cover=host?.querySelector('.project-cover'),src=p&&previewURL(p);
 if(session&&session.cover===cover)return;
 clearPreview();
 if(!src||!cover)return;
 const s=session={cover,host,abort:new AbortController()};
 cover.style.setProperty('--media-bed',safeColor(p.previewColor)||'#0b0d12');
 const hold=Math.max(0,Number(p.holdAt)||0);
 const fail=()=>{
  if(s!==session)return;
  clearPreview();
  cover.dataset.playback='unavailable';
 };
 const finish=()=>{
  if(s!==session||s.done)return;
  s.done=true;
  cancelAnimationFrame(s.raf);
  cover.dataset.playback='held';
  s.tools?.remove();
 };
 const reveal=()=>{
  if(s!==session||s.done)return;
  s.layer.classList.add('playing');
  cover.dataset.playback='playing';
 };
 const start=async()=>{
  if(s!==session)return;
  s.tools?.remove();s.tools=null;
  cover.dataset.playback='loading';
  try{
   if(isGif(src)){
    let bytes;
    const packed=src;
    if(packed.startsWith('data:')){
     const raw=atob(packed.slice(packed.indexOf(',')+1));
     bytes=new Uint8Array(raw.length);
     for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
    }else{
     const res=await fetch(packed,{signal:s.abort.signal});
     if(!res.ok)throw Error('Preview unavailable');
     bytes=new Uint8Array(await res.arrayBuffer());
    }
    if(s!==session)return;
    const {blob,duration}=onceGif(bytes,hold);
    const img=s.layer=new Image();
    img.className='motion-layer';img.alt='';
    img.onload=()=>{
     if(s!==session)return;
     reveal();
     s.timer=setTimeout(finish,duration*1000);
    };
    img.onerror=fail;
    s.url=URL.createObjectURL(blob);
    cover.append(img);
    img.src=s.url;
    return;
   }
   const v=s.layer=s.video=document.createElement('video');
   v.className='motion-layer';v.setAttribute('aria-hidden','true');
   v.playsInline=true;v.muted=true;v.loop=false;
   v.onerror=fail;
   v.onplaying=()=>{
    if(s!==session||s.done)return;
    reveal();
    if(!hold||hold>=v.duration)return;
    const watch=()=>{
     if(s!==session||s.done||v.paused)return;
     if(v.currentTime>=hold){
      v.pause();v.currentTime=hold;finish();
     }else s.raf=requestAnimationFrame(watch);
    };
    cancelAnimationFrame(s.raf);watch();
   };
   v.onended=()=>{
    if(s!==session)return;
    if(hold&&hold<v.duration)v.currentTime=hold;
    finish();
   };
   const play=()=>{
    if(s!==session||s.done)return;
    s.pausedByUser=false;
    v.play().catch(err=>{
     if(s!==session||s.done||err.name==='AbortError')return;
     if(err.name==='NotAllowedError'){s.pausedByUser=true;transport.textContent='Play';s.tools.classList.add('pending')}
     else fail();
    });
   };
   const transport=previewButton(s,'Pause',()=>{
    if(v.paused){s.tools.classList.remove('pending');play()}
    else{s.pausedByUser=true;v.pause()}
   });
   if(!p.silent){
    const sound=previewButton(s,'Unmute',()=>{
     v.muted=!v.muted;sound.textContent=v.muted?'Unmute':'Mute';
    });
   }
   v.onplay=()=>transport.textContent='Pause';
   v.onpause=()=>transport.textContent='Play';
   s.resume=play;
   cover.append(v);
   v.src=src;
   if(document.hidden||document.querySelector('dialog[open]'))s.suspended=true;
   else play();
  }catch{fail()}
 };
 if(!dashboardPrefs.auto()||theme.motion===false){
  cover.dataset.playback='ready';
  previewButton(s,'Play preview',start);s.tools.classList.add('pending');
 }else if(wait)s.timer=setTimeout(start,wait);
 else start();
}
function syncPlayback(){
 const s=session;
 if(!s?.video||s.done)return;
 if(document.hidden||document.querySelector('dialog[open]')){
  s.suspended=true;s.video.pause();
 }else if(s.suspended&&!s.pausedByUser){s.suspended=false;s.resume()}
}
document.addEventListener('visibilitychange',syncPlayback);
function projectArt(p){
 // Title artwork stays independent of the gallery order.

 const title=(p.cover?.length?p.cover:[p.name]).map(h).join('<br>');
 return '<div class="project-cover" data-style="'+h(p.icon)+'" data-fit="'+h(p.fit||'contain')+'" style="'+(safeColor(p.coverColor)?'background:'+p.coverColor:'')+'">'+(imageURL(p.img)&&!isGif(p.img)?'<img src="'+h(imageURL(p.img))+'" alt="'+h(p.name)+' project artwork">':'<b>'+title+'</b>')+'</div>';
}
function resourceURL(url){
 if(typeof url!=='string'||!url.startsWith('https://'))return '';
 try{return new URL(url).href}catch{return ''}
}
function resourceLegend(p,docs,hasTour){
 const x=docs?'<button class="legend-button" data-legend="docs"><i class="key blue">X</i><kbd class="kb-hint">X</kbd> '+h(p.docLabel||'Documentation')+'</button>':
 '<button class="legend-button" data-legend="finish"><i class="key blue">X</i><kbd class="kb-hint">X</kbd> '+h(theme.projectCommands?.finish||'Finish')+'</button>';
 return '<div class="legend-left">'+(releaseLink(p)?'<button class="legend-button" data-legend="downloads"><i class="key yellow">Y</i><kbd class="kb-hint">Y</kbd> Download</button>':'<button class="legend-button" data-legend="guide"><i class="key yellow">Y</i><kbd class="kb-hint">Y</kbd> Guide</button>')+''+x+'</div>'+
 '<button class="legend-button pad-guide" data-legend="guide" title="Controller help and settings (G)"><i>START</i><kbd class="kb-hint">G</kbd> Guide</button>'+
 '<div class="legend-right"><button class="legend-button" data-legend="back" aria-label="Back"><span>Back</span> <i class="key red">B</i><kbd class="kb-hint">Esc</kbd></button><button class="legend-button" data-legend="select">'+(hasTour?'Details':'Source')+' <i class="key">A</i><kbd class="kb-hint">Enter</kbd></button></div>';
}
const hasDetails=p=>slides(p).length||p.localOnly||p.notes||p.documentation||p.copy;
function updateReleaseCaption(p){
 const repo=githubRepo(p);
 const current=repo&&releaseRecord(repo);
 const caption=preview.querySelector('.content-caption');
 if(!caption)return;
 const fallback=sections[workIndex].contentCaption||'Available content';
 caption.textContent=current?.available&&current.tag?
    (current.beta?'Pre-release · ':'Release · ')+current.tag:fallback;
 caption.title=caption.textContent;
}
function renderProjectActions(i){
 const p=projects[i],download=releaseLink(p),link=projectLink(p);
 const docs=resourceURL(p.documentation);
 const hasTour=hasDetails(p);
 const commands=list.closest('.leaf').querySelector('.actions');
 const panel=preview.querySelector('.content-options');
 const active=document.activeElement;
 const restore=panel.contains(active)||commands.contains(active);
 commands.innerHTML=download||docs?resourceLegend(p,docs,hasTour):buttonLegend(true);
 const quick=(url,id,label)=>'<a class="go" data-'+id+' href="'+h(url)+'" target="_blank" rel="noopener noreferrer"><i aria-hidden="true" class="content-icon '+id+'"></i><span>'+h(label)+'</span></a>';
 const detail=hasTour?`<button class="go visit" data-tour="${i}"><i class="content-icon film"></i>Details</button>`:'';
 const external=link?`<a class="go" href="${safeURL(link)}"><i class="content-icon disc"></i><span>${h(p.linkLabel||theme.filesLabel||'Project files')}</span></a>`:'';
 panel.innerHTML=detail+(docs&&hasTour?quick(docs,'docs',p.docLabel||'Docs'):external)+(download?quick(download,'download','Download'):'');
 if(restore)(panel.querySelector('button,a')||list.children[i]).focus({preventScroll:true});
}
function pick(i){
 if(project===i&&preview.hasChildNodes())return;
 const changing=project!==i&&preview.hasChildNodes();
 if(changing){playSound('row');usage.preview(projects[i])}
 project=i;
 const p=projects[i];
 [...list.children].forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
 const active=list.children[i];
 if(active.offsetTop<list.scrollTop)list.scrollTop=active.offsetTop;
 if(active.offsetTop+active.offsetHeight>list.scrollTop+list.clientHeight) list.scrollTop=active.offsetTop+active.offsetHeight-list.clientHeight;
 nextProject.hidden=projects.length<2;
 const advance=projects[(i+1)%projects.length];
 nextProject.setAttribute('aria-label','Next project: '+advance.name);
 galleryStrip(p);
 const cover=projectArt(p);
 const hasTour=hasDetails(p);
 preview.innerHTML=`<div class="media" data-project="${i}">${hasTour?'<button class="open-shot" data-tour="'+i+'" aria-label="View '+h(p.name)+' details">'+cover+'</button>':cover}</div>
 <div class="preview-copy"><h2 class="sr-only">${h(p.name)}</h2><p>${h(p.summary||p.copy)}</p></div>
 <div class="preview-tail"><span class="project-stamp" aria-hidden="true">${h(p.icon)}</span>
 <div class="content-menu"><span class="content-caption">${h(sections[workIndex].contentCaption||'Available Content')}</span>
 <div class="content-options"></div></div></div>`;
 renderProjectActions(i);
 updateReleaseCaption(p);
 if(selected===workIndex)checkReleases(p);
 if(selected===workIndex)startPreview(preview.querySelector('.media'),p);
 previewMotion?.cancel();
 if(changing&&!dashboardPrefs.quiet()&&theme.motion!==false&&preview.offsetWidth&&!moving.some(a=>a.playState==="running"))previewMotion=preview.querySelector('.project-cover').animate(
   [{opacity:.38,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:165,easing:'ease-out'}
 );
}
list.innerHTML=projects.map((p,i)=>'<button class="row" data-project="'+i+'" type="button"><span class="row-icon" style="'+(safeColor(p.coverColor)?'background:'+p.coverColor:'')+'" data-style="'+h(p.icon)+'" data-crop="'+(p.logoCrop?'logo':'square')+'">'+(imageURL(p.thumbnail)?'<img src="'+h(imageURL(p.thumbnail))+'" alt="">':h(p.icon))+'</span><span><strong>'+h(p.name)+'</strong><small>'+h(p.tag)+'</small></span><span class="row-platform">'+h(p.badge||'PROJECT')+'</span></button>').join('');
// The blade sweeps across in one move and the page arrives behind it.
const travel=bounded(theme.sweepMs,340,60,1000);
const settle=bounded(theme.settleMs,33,0,500);
const reveal=bounded(theme.revealMs,134,0,1000);
let moving=[];
reduce.addEventListener('change',()=>{if(reduce.matches){stopMotion();previewMotion?.cancel();}});
function stopMotion(){
 for(const a of moving)a.cancel();
 moving=[];
 strip.querySelectorAll('.outgoing,.travel-light').forEach(e=>e.remove());
}
function animateBlade(el,frames,options){
 const anim=el.animate(frames,options);
 moving.push(anim);
 return anim;
}
function switchBlade(i,focus=false){
 const blades=[...strip.children],previous=selected,dir=Math.sign(i-previous);
 if(!blades[i])return;
 const tabs=blades.map(b=>b.querySelector('.rail'));
 const focusTab=()=>{if(focus)tabs[i].focus({preventScroll:true})};
 if(!dir&&blades[i].classList.contains('selected')){focusTab();return}
 strip.dataset.active=sections[i].id;window.LoomirrMusic?.scene(sections[i].id);
 const animate=dir!==0&&!dashboardPrefs.quiet()&&theme.motion!==false;
 const scale=strip.getBoundingClientRect().width/strip.offsetWidth||1;
 const first=animate?tabs.map(t=>t.getBoundingClientRect().left):[];
 const old=blades[previous].querySelector('.leaf');
 clearPreview();
 const box=old.getBoundingClientRect();
 stopMotion();
 selected=i;
 if(dir){
   usage.count('blade',sections[i].id,20);
   if(liveSite&&/^#(blade|news)\//.test(location.hash)&&!(sections[i].id==='news'&&location.hash.startsWith('#news/'))&&location.hash!=='#blade/'+sections[i].id)
    history.replaceState(null,'',location.pathname+location.search);
 }
 blades.forEach((b,k)=>{
   b.classList.toggle('selected',k===i);
   b.classList.toggle('far-side',k>i);
   b.classList.toggle('near-side',k<i);
   tabs[k].setAttribute('aria-selected',String(k===i));
   tabs[k].tabIndex=k===i?0:-1;
   b.querySelector('.leaf').hidden=k!==i;
 });
 tuneRails(blades,i);
 const dest=blades[i].querySelector('.leaf');
 if(i===workIndex&&list.children[project]){
   if(preview.hasChildNodes())checkReleases(projects[project]);
   const row=list.children[project];
   if(row.offsetTop<list.scrollTop||row.offsetTop+row.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=row.offsetTop;
 }
 const initial=dest.querySelector('.split-row');
 const chosen=dest.querySelector('.chosen');
 const wait=animate&&!compact.matches?travel+settle:0;
 if(initial&&!chosen)choose(initial);
 if(i===workIndex&&preview.hasChildNodes()){
   startPreview(preview.querySelector('.media'),projects[project],wait);
   if(dir)usage.preview(projects[project]);
 }
 else if(chosen?.dataset.entry)startPreview(dest.querySelector('.note-art'),projects[chosen.dataset.entry],wait);
 if(animate&&compact.matches){
   animateBlade(dest,[{opacity:.58,transform:'translateX('+dir*36+'px)'},{opacity:1,transform:'none'}],{duration:travel,easing:'cubic-bezier(.16,.8,.24,1)'});
   playSound('blade',dir,i);
 }else if(animate&&box.width){
   const last=tabs.map(t=>t.getBoundingClientRect());
   const carrier=dir>0?i:previous;
   const owner=blades[previous];
   // Only the illuminated backing survives the first frame. No cloned
   // links, duplicated IDs or decoding a second copy of project videos.
   const bed=document.createElement('div');
   bed.className='leaf outgoing';
   bed.inert=true;
   Object.assign(bed.style,{left:(box.left-owner.getBoundingClientRect().left)/scale+'px',
     width:box.width/scale+'px',height:box.height/scale+'px'});
   owner.append(bed);
   const light=document.createElement('div');
   light.className='travel-light';
   dest.append(light);
   // The old page stays readable until the blade passes over it.
   bed.append(...[...old.children].filter(c=>!c.matches('.travel-light')).map(c=>c.cloneNode(true)));
   // It keeps its ids for styling. The real page comes first in the document, so lookups still find that one.
   bed.id=old.id;bed.querySelectorAll('video,iframe').forEach(e=>e.remove());bed.setAttribute('aria-hidden','true');
   const travelOpts={duration:travel,easing:'cubic-bezier(.32,.02,.14,1)',fill:'forwards'};
   // Cut along the bow of the blade itself, so colour never shows past its edge.
   // The edge itself never changes shape: the frame slides with the blade while its contents slide back, all on the compositor.
   const w=last[carrier].width,from=first[carrier],to=last[carrier].left,pct=v=>(100*(v-box.left)/box.width).toFixed(2)+'%';
   const edge=[...Array(17)].map((_,n)=>{const y=n/16,bend=.615*4*y*(1-y);return pct(from+w*(dir>0?-.08+bend:1.08-bend))+' '+(y*100).toFixed(1)+'%'});
   bed.style.clipPath=dir>0?'polygon(-200% 0%,'+edge.join(',')+',-200% 100%)':'polygon(300% 0%,'+edge.join(',')+',300% 100%)';
   const inner=bed.querySelector('.leaf-inner'),shift=(to-from)/scale,slip=dir*-.03*box.width/scale;
   const paint=document.createElement('div');paint.className='leaf bed-paint';bed.prepend(paint);
   const wipe=animateBlade(bed,[{transform:'none'},{transform:'translateX('+shift+'px)'}],travelOpts);
   wipe.onfinish=()=>bed.remove();
   for(const [el,extra] of [[paint,0],[inner,slip]])animateBlade(el,[{transform:'none'},{transform:'translateX('+(extra-shift)+'px)'}],travelOpts);
   const glow=animateBlade(light,[{opacity:.9},{opacity:0}],{...travelOpts,duration:travel*1.5});
   glow.onfinish=()=>light.remove();
   tabs.forEach((tab,k)=>{
     const dx=(first[k]-last[k].left)/scale;
     if(Math.abs(dx)<.25)return;
     // Blades that only shuffle along follow the one that travels.
     const lag=k===carrier?0:Math.min(60,Math.abs(k-carrier)*18);
     animateBlade(tab,[{transform:'translateX('+dx+'px)'},{transform:'none'}],{...travelOpts,delay:lag,duration:travel-lag,fill:'both'});
   });
   const enter=(el,delay,far=1)=>animateBlade(el,[{opacity:0,transform:'translateX('+dir*far*1.9+'cqw)'},{opacity:1,transform:'none'}],{delay,duration:reveal,fill:'backwards',easing:'cubic-bezier(.16,.8,.24,1)'});
   const arrive=travel*.24;
   dest.querySelectorAll('.topbar>*').forEach(el=>enter(el,arrive*.9,.6));
   dest.querySelectorAll('.main>*').forEach((el,n)=>enter(el,arrive+n*45));
   dest.querySelectorAll('.actions>*').forEach(el=>enter(el,arrive+90,.35));
   dest.querySelectorAll('.split-row,.menu .row').forEach((el,n)=>{if(n<9)animateBlade(el,[{opacity:0},{opacity:1}],{delay:arrive+n*22,duration:reveal,fill:'backwards',easing:'ease-out'})});
   playSound('blade',dir,i);
 }
 focusTab();
}
const currentBlade=()=>strip.children[selected];
// A trackpad gesture should move the selection, not just scroll the list.
let wheelUntil=0;
list.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY)||projects.length<2)return;
 e.preventDefault();
 const now=performance.now();
 if(now<wheelUntil)return;
 const next=Math.min(projects.length-1,Math.max(0,project+Math.sign(e.deltaY)));
 if(next!==project){focusProject(next);wheelUntil=now+170}
},{passive:false});
// A glint runs over the new choice while its picture and text settle in.
function greet(row,blade){
 if(dashboardPrefs.quiet()||!blade.classList.contains('selected')||moving.some(a=>a.playState==='running'))return;
 row.classList.remove('glint');void row.offsetWidth;row.classList.add('glint');
 const note=blade.querySelector('.split-note');
 if(note)[...note.children].forEach((el,n)=>el.animate([{opacity:.15,transform:'translateY('+(n?6:0)+'px) scale('+(n?1:.975)+')'},{opacity:1,transform:'none'}],{duration:240,delay:n*28,fill:'backwards',easing:'cubic-bezier(.16,.8,.24,1)'}));
}
function choose(row){
 const menu=row.closest('.split-menu'), blade=row.closest('.blade');
 if(row.classList.contains('chosen'))return;
 if(row.dataset.news!==undefined&&liveSite&&location.hash.startsWith('#news/')&&blade.classList.contains('selected')&&row.closest('.leaf').querySelector('.chosen')){
   history.replaceState(null,'','#news/'+window.homeStories[row.dataset.news].id);
 }
 if(menu.querySelector('.chosen'))playSound('row');
 menu.querySelector('.chosen')?.classList.remove('chosen');
 row.classList.add('chosen');
 greet(row,blade);
 const section=sections[Number(blade.querySelector('.rail').dataset.tab)];
 const note=blade.querySelector('.split-note'),art=note.querySelector('.note-art');
 if(row.hasAttribute('data-news')){
   const story=window.homeStories[row.dataset.news];
   note.scrollTop=0;art.replaceChildren(row.querySelector('img').cloneNode());
   art.classList.toggle('banner',!story.project);
   note.querySelector('h2').textContent=story.title;
   const action=story.link?story.action:story.player?'Open the music player':story.project?'View '+story.project+' gallery':'Open project library';
   const video=row.hasAttribute('data-watch');
   mediaLibrary.storyPreview(note,story,()=>row.click());
   note.querySelector('.story-related')?.remove();
   if(video){
     const related=document.createElement('button');
     related.className='story-related';
     related.textContent=action;
     related.onclick=()=>{
       dashboardPrefs.mark(+row.dataset.news);
       if(row.dataset.gallery!==undefined)showTour(+row.dataset.gallery,+row.dataset.slide);
       else switchBlade(workIndex,true);
     };
     note.append(related);
   }
   blade.querySelector('.library-tray span').textContent=video?'Watch video':action;
   const list=row.parentElement;
   if(row.offsetTop<list.scrollTop)list.scrollTop=row.offsetTop;
   else if(row.offsetTop+row.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=row.offsetTop+row.offsetHeight-list.clientHeight;
   return;
 }
 if(row.hasAttribute('data-site')){
   const site=section.sites[row.dataset.site];
   note.scrollTop=0;art.replaceChildren(row.querySelector('img').cloneNode());
   note.querySelector('h2').textContent=site.name;note.querySelector('.site-address').textContent=site.address;note.querySelector('p').textContent=site.text;
   blade.querySelector('.library-tray span').textContent='Visit '+(site.name==='Portfolio'?'the portfolio':site.name);
   return;
 }
 if(row.hasAttribute('data-library')){
   mediaLibrary.preview(row,note);
   return;
 }
 const entry=projects[row.dataset.entry];
 const first=row.dataset.choice==='0';
 note.querySelector('h2').textContent=first&&!row.dataset.social?section.noteTitle:row.textContent;
 note.querySelector('p').textContent=(entry&&(entry.notes||section.items?.[row.dataset.entry]))||row.dataset.description||section.text;
 if(section.layout==='media'||section.layout==='directory')art.innerHTML=entry?'<button class="note-shot" data-tour="'+row.dataset.entry+'" aria-label="Open details">'+projectArt(entry)+'</button>':imageURL(section.image)?'<img class="feature-art" alt="" src="'+h(section.image)+'">':section.layout==='directory'?'':signature('brand-large');
 if(row.dataset.social){
  const icon=row.querySelector('.split-icon').cloneNode(true);
  const tile=document.createElement('span');tile.className='social-badge';tile.append(icon);art.replaceChildren(tile);
 }
 if(blade.classList.contains('selected'))startPreview(art,entry);
 const scroller=row.parentElement;
 if(row.offsetTop<scroller.scrollTop)scroller.scrollTop=row.offsetTop;
 if(row.offsetTop+row.offsetHeight>scroller.scrollTop+scroller.clientHeight)scroller.scrollTop=row.offsetTop+row.offsetHeight-scroller.clientHeight;
}
function navigateMenu(delta){
 if(selected===workIndex)return focusProject((project+delta+projects.length)%projects.length);
 const rows=[...currentBlade().querySelectorAll('.split-row,.story .go')];
 if(!rows.length)return;
 const index=rows.findIndex(r=>r.matches('.chosen,:focus'));
 const row=rows[index<0?(delta>0?0:rows.length-1):(index+delta+rows.length)%rows.length];
 row.focus({preventScroll:true});
}
function activate(){
 const action=selected===workIndex?preview.querySelector('.visit,a'):currentBlade().querySelector('.chosen,.story .go');
 action?.click();
}
let touchStory=null;
strip.addEventListener('pointerdown',e=>{
 touchStory=e.pointerType==='touch'?e.target.closest('[data-news]:not(.chosen)'):null;
});
strip.addEventListener('focusin',e=>{
 const row=e.target.closest('.split-row');
 if(row)choose(row);
});
strip.addEventListener('pointermove',e=>{
 const row=e.target.closest('.split-row');
 if(row&&e.pointerType==='mouse'&&!strip.querySelector('.outgoing')&&(e.movementX||e.movementY)){
   document.body.classList.remove('pad-nav');
   choose(row);
 }
});
strip.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||strip.dataset.swiped)return;
 if(b===touchStory && e.detail){touchStory=null;choose(b);return}
 if(b.matches(':is(#leaf-news,#leaf-sites) .library-tray')){b.closest('.leaf').querySelector('.chosen')?.click();return}
 if(b.hasAttribute('data-news')){
   dashboardPrefs.mark(+b.dataset.news);
   if(b.hasAttribute('data-link')){location.assign(window.homeStories[b.dataset.news].link);return}
   if(b.hasAttribute('data-player')){window.LoomirrPlayer?.mini(true);return}
   if(b.hasAttribute('data-watch'))return mediaLibrary.viewer(window.homeStories[b.dataset.news]);
 }
 if(b.dataset.gallery!==undefined){showTour(+b.dataset.gallery,+b.dataset.slide);return}
 if(b.dataset.tour!==undefined){showTour(+b.dataset.tour);return}
 if(b.dataset.tab!==undefined)switchBlade(+b.dataset.tab,true);
 if(b.dataset.jump!==undefined&&+b.dataset.jump>=0){
   switchBlade(+b.dataset.jump,true);
   if(b.dataset.entry!==undefined)focusProject(+b.dataset.entry);
 }
 if(b.dataset.project!==undefined)pick(+b.dataset.project);
 if(b===nextProject)focusProject((project+1)%projects.length);
 if(b.dataset.legend==='guide')openGuide();
 if(b.dataset.legend==='finish')finish.click();
 if(b.dataset.legend==='downloads')preview.querySelector('[data-download]')?.click();
 if(b.dataset.legend==='docs')preview.querySelector('[data-docs]')?.click();
 if(b.dataset.legend==='back'&&mediaLibrary.back())return;
 if(b.dataset.legend==='back'){
   const home=sections.findIndex(x=>x.id===theme.startBlade);
   if(selected!==home)switchBlade(home<0?workIndex:home,true);
   else currentBlade().querySelector('.split-row')?.focus();
 }
 if(b.dataset.legend==='select')activate();
});
finish.addEventListener('click',()=>{
 const smoked=document.body.classList.toggle('smoke');
 finish.setAttribute('aria-pressed',String(smoked));
 try{localStorage.setItem('loomirr:finish',smoked?'smoke':'silver')}catch{}
 finish.textContent=smoked?'Silver finish':'Smoke finish';
});
switchBlade(selected);
pick(bounded(theme.startProject,0,0,projects.length-1));
if(theme.smoke){finish.textContent='Silver finish';finish.setAttribute('aria-pressed','true');}

const guide=document.getElementById('guide');
tour.addEventListener('close',syncPlayback);
guide.addEventListener('close',syncPlayback);
if(theme.guideTitle)guide.querySelector('#guide-title').textContent=theme.guideTitle;
if(theme.homeURL&&/^https:\/\//.test(theme.homeURL))guide.querySelector('.guide-link').href=theme.homeURL;
guide.querySelector('nav').innerHTML=sections.map(b=>`<button data-guide-tab="${h(b.id)}">${h(b.label)}</button>`).join('');
guide.querySelector('.avatar').innerHTML=art(theme.avatar,'avatar-image')||signature('avatar-mark');
guide.querySelector('strong').textContent=projects.length;
guide.querySelector('.guide-link').innerHTML=signature('brand-inline');
const controlsHelp=document.getElementById('help');
function dialogControls(dialog,selector='button,a[href],input,select,textarea'){
 return [...dialog.querySelectorAll(selector)].filter(control=>
   !control.matches(':disabled,[tabindex="-1"]')&&
   !control.closest('[hidden],[inert]')&&control.getClientRects().length&&
   getComputedStyle(control).visibility==='visible'
 );
}
function moveDialogFocus(dialog,delta,selector){
 const controls=dialogControls(dialog,selector);
 if(!controls.length)return;
 const index=controls.indexOf(document.activeElement);
 const next=index<0?(delta>0?0:controls.length-1):(index+controls.length+delta)%controls.length;
 controls[next].focus();
}
function dialogKeyboard(e,dialog,onBack){
 if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
 if(e.target.closest('textarea,input:not([type="range"],[type="checkbox"],[type="radio"],[type="button"]),[contenteditable]'))return;
 if(['g','y','b'].includes(e.key.toLowerCase())){
   e.preventDefault();
   if(!e.repeat)onBack();
   return;
 }
 if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return;
 if(e.target.matches('select')||e.target.getAttribute('role')==='slider')return;
 e.preventDefault();
 moveDialogFocus(dialog,e.key==='ArrowDown'?1:-1);
}
controlsHelp?.addEventListener('keydown',e=>dialogKeyboard(e,controlsHelp,()=>controlsHelp.close()));
controlsHelp?.addEventListener('close',syncPlayback);
function openGuide(){
 if(guide.open||tour.open||controlsHelp?.open)return;
 lastFocus=document.activeElement;
 guide.querySelector('time').textContent=new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
 guide.showModal();usage.count('guide','site',10);syncPlayback();
 guide.querySelectorAll('nav button')[selected].focus({preventScroll:true});
 playSound('guide');
}
function closeGuide(){if(guide.open)guide.close();}
guide.addEventListener('keydown',e=>dialogKeyboard(e,guide,closeGuide));
guide.addEventListener('close',()=>{lastFocus?.focus({preventScroll:true});lastFocus=null;});
guide.addEventListener('click',e=>{
 if(e.target===guide){closeGuide();return;}
 const b=e.target.closest('[data-guide-tab]');
 if(b){lastFocus=null;closeGuide();switchBlade(sections.findIndex(x=>x.id===b.dataset.guideTab),true);}
});
document.addEventListener('keydown',e=>{
 if(document.querySelector('.library-player[open]')||tour.open||guide.open||e.defaultPrevented||e.target.closest('video')||e.metaKey||e.ctrlKey||e.altKey)return;
 if(controlsHelp?.open||e.isComposing||e.target.closest('input,textarea,select,[contenteditable]'))return;
 const key=e.key;
 if(['ArrowLeft','ArrowRight','Home','End'].includes(key)){
   e.preventDefault();
   const n=sections.length;
   switchBlade(key==='Home'?0:key==='End'?n-1:Math.max(0,Math.min(n-1,selected+(key==='ArrowRight'?1:-1))),true);
 }else if(['ArrowUp','ArrowDown'].includes(key)){
   e.preventDefault();navigateMenu(key==='ArrowDown'?1:-1);
 }else if(key==='Enter'&&(e.target===document.body||e.target.closest('.rail,.row'))){
   e.preventDefault();activate();
 }else if(!e.repeat){
   const quick=selected===workIndex&&preview.querySelector('[data-download]');
   const action={g:'guide',y:quick?'downloads':'guide',x:selected===workIndex&&preview.querySelector('[data-docs]')?'docs':'finish',b:'back',Escape:'back'}[key==='Escape'?key:key.toLowerCase()];
   if(action){e.preventDefault();currentBlade().querySelector('[data-legend="'+action+'"]')?.click();}
 }
});


const soundButton=document.getElementById('audio'),musicButton=document.getElementById('music');
let wantsMusic=true;
const score=window.LoomirrMusic;
const volumeSlider=document.getElementById('music-volume');
const volumePercent=document.getElementById('music-percent');
function syncVolume(){
 score?.volume(volumeSlider.valueAsNumber/100);
 volumePercent.value=volumeSlider.value+'%';
 volumeSlider.setAttribute('aria-valuetext',volumePercent.value);
}
try{
 const saved=localStorage.getItem('loomirr:music-volume');
 if(saved!==null&&Number.isFinite(Number(saved)))volumeSlider.value=saved;
}catch{}
syncVolume();
volumeSlider.addEventListener('input',()=>{
 syncVolume();
 try{localStorage.setItem('loomirr:music-volume',volumeSlider.value)}catch{}
});
try{
 wantsAudio=localStorage.getItem('loomirr:sfx')!=='off';
 wantsMusic=localStorage.getItem('loomirr:music')!=='off';
}catch{}
function audioLabels(){
 for(const [button,name,on] of [[soundButton,'Sound',wantsAudio],[musicButton,'Music',wantsMusic]]){
   button.textContent=name+(on?' on':' off');
   button.setAttribute('aria-pressed',String(on));
 }
}
audioLabels();
function ambience(){
 // Once you have opened the music player, music keeps going in the background.
 if(!wantsMusic||(document.hidden&&!window.LoomirrPlayer?.listening)||document.querySelector('.story-player[open]')){score?.stop();return}
 musicButton.textContent='Music on';
 score?.scene(sections[selected].id);
 score?.start().catch(()=>{musicButton.textContent='Play music'});
}
async function unlockAudio(){
 if(!wantsAudio&&!wantsMusic)return;
 try{
   audioCtx??=new AudioContext();
   if(audioCtx.state!=='running')await audioCtx.resume();
   ambience();
 }catch{soundButton.textContent='Unavailable';musicButton.disabled=true}
}
for(const event of ['pointerdown','keydown','click'])window.addEventListener(event,()=>{
 if(audioCtx?.state!=='running'||(wantsMusic&&!score?.playing))unlockAudio();
},true);
document.addEventListener('visibilitychange',ambience);
soundButton.addEventListener('click',async()=>{
 wantsAudio=!wantsAudio;audioLabels();
 try{localStorage.setItem('loomirr:sfx',wantsAudio?'on':'off')}catch{}
 if(wantsAudio){await unlockAudio();playSound('row')}
});
musicButton.addEventListener('click',()=>{
 wantsMusic=!wantsMusic;audioLabels();
 try{localStorage.setItem('loomirr:music',wantsMusic?'on':'off')}catch{}
 if(wantsMusic)unlockAudio();else ambience();
});
function playSound(kind,...detail){if(wantsAudio)window.LoomirrSound?.play(kind,...detail)}
let touch=null;
strip.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!e.target.closest('.project-shots,video'))touch=[e.clientX,e.clientY];});
strip.addEventListener('pointercancel',()=>touch=null);
strip.addEventListener('pointerup',e=>{if(!touch)return;const x=e.clientX-touch[0],y=e.clientY-touch[1];touch=null;if(Math.abs(x)>57&&Math.abs(y)<Math.abs(x)*.6){switchBlade(Math.max(0,Math.min(sections.length-1,selected+(x<0?1:-1))));strip.dataset.swiped='yes';setTimeout(()=>delete strip.dataset.swiped,330);}});
strip.addEventListener('click',e=>{if(strip.dataset.swiped){e.preventDefault();e.stopImmediatePropagation();}},true);
// Standard Gamepad API layout. Only the focused, top-level page reads input.
const padNotice=document.querySelector('#pad-status');
let padRAF=0,padMessage='',padOwner=null;
const controllers=new Map();
function statusPad(message,connected=false){
 if(padMessage!==message){
  padMessage=message;
  if(padNotice)padNotice.textContent=message;
 }
 document.body.classList.toggle('with-pad',connected);
 if(!connected)document.body.classList.remove('pad-nav');
}
function pressControl(el){
 if(!el)return;
 // Gamepad events cannot reliably open a new tab. Keep external links
 // in this tab for the pad, with browser Back available on return.
 if(el.matches('a[href]')&&el.target==='_blank'){
  el.removeAttribute('target');
  try{el.click()}finally{el.target='_blank'}
 }else el.click();
}

function runPad(key){
 usage.count('gamepad');
 if(window.LoomirrPlayer?.pad(key))return;
 const player=document.querySelector('.library-player[open]');
 if(player){
  if(key==='b'||key==='start')player.close();
  if(key==='a'){
   const v=player.querySelector('video');
   if(v){if(v.paused)v.play().catch(()=>{});else v.pause()}
   else if(player.querySelector('iframe'))player.querySelector('iframe').focus();
   else player.close();
  }
  return;
 }

 const delta=key==='right'||key==='down'?1:-1;
 const horizontal=key==='left'||key==='right',vertical=key==='up'||key==='down';
 if(controlsHelp?.open){
  if(['b','y','start'].includes(key))return controlsHelp.close();
  if(key==='a')return pressControl(controlsHelp.querySelector(':focus'));
  if(vertical||horizontal)moveDialogFocus(controlsHelp,delta);
  return;
 }
 if(tour.open){
  const zoom=tour.classList.contains('enlarged');
  const stage=tour.querySelector('.tour-stage');
  if(key==='b'||key==='start')return tourBack();
  if(horizontal){
   showSlide(slideIndex+delta);
   if(slides(projects[tourIndex]).length)stage.focus({preventScroll:true});
  }else if(vertical&&!zoom){
   moveDialogFocus(tour,delta,'.tour-stage,footer button,footer a[href],[data-dismiss]');
  }else if(key==='a'){
   const active=tour.querySelector('footer button:focus,footer a[href]:focus,[data-dismiss]:focus');
   if(active&&!zoom)pressControl(active);
   else if(slides(projects[tourIndex]).length)zoomSlide();
   else tourBack();
  }else if(!zoom&&(key==='x'||key==='y'))pressControl(tour.querySelector(key==='x'?'[data-docs]':'[data-download]'));
  return;
 }
 if(key==='start')return guide.open?closeGuide():openGuide();
 if(guide.open){
  if(horizontal&&document.activeElement===volumeSlider){
    const previous=volumeSlider.value;
    volumeSlider.valueAsNumber+=delta*5;
    if(volumeSlider.value!==previous)volumeSlider.dispatchEvent(new Event('input',{bubbles:true}));
    return;
  }
  if(key==='y'||key==='b')return closeGuide();
  if(key==='a')return pressControl(guide.querySelector(':focus'));
  if(key==='x')return finish.click();
  if(vertical||horizontal)moveDialogFocus(guide,delta);
  return;
 }
 if(horizontal)return switchBlade(Math.max(0,Math.min(sections.length-1,selected+delta)),true);
 if(vertical){
  navigateMenu(delta);
  if(compact.matches)document.activeElement?.scrollIntoView({block:'nearest'});
  return;
 }
 if(key==='a'){
   const focused=currentBlade().querySelector('button:focus,a[href]:focus');
   if(focused&&!focused.matches('.rail,.row'))return pressControl(focused);
   if(selected===workIndex)return activate();
   return pressControl(currentBlade().querySelector('.story .go:focus,.chosen')||currentBlade().querySelector('.story .go'));
 }
 if(key==='x'||key==='y'){
  const link=selected===workIndex&&preview.querySelector(key==='x'?'[data-docs]':'[data-download]');
  if(link)return pressControl(link);
  return key==='x'?finish.click():openGuide();
 }
 if(key==='b')currentBlade().querySelector('[data-legend=back]')?.click();
}
function readPad(now){
 padRAF=0;
 if(document.hidden||!document.hasFocus())return;
 let pads;
 try{pads=Array.from(navigator.getGamepads()).filter(p=>p&&p.connected!==false)}
 catch{statusPad('Controller access blocked by browser');return}
 const usable=pads.filter(p=>p.mapping==='standard');
 for(const index of controllers.keys())if(!usable.some(p=>p.index===index))controllers.delete(index);
 if(!usable.length){
  padOwner=null;
  statusPad(pads.length?'Use a standard-mapped controller':'Press a button to connect a controller');
  return;
 }
 statusPad('Controller connected',true);
 let action=null;
 for(const pad of usable){
  const prev=controllers.get(pad.index);
  const scroll=pad.axes[3]||0;
  if(prev?.armed&&Math.abs(scroll)>.28&&(padOwner===null||padOwner===pad.index)){
   const activeDialog=document.querySelector('.library-player[open]')||
     (controlsHelp?.open?controlsHelp:null)||(guide.open?guide:null)||(tour.open?tour:null);
   const region=activeDialog===tour&&!compact.matches?tour.querySelector('.tour-copy'):
     (activeDialog||currentBlade().querySelector('.split-note,.preview-copy,.story'));
   const focused=document.activeElement;
   const pane=region?.contains(focused)?focused.closest('.drawer,.help-panel,.tour-copy,.guide-choices nav')||region:region;
   const amount=scroll*Math.min(40,now-(prev.at||now))*.64;
   if(pane&&pane.scrollHeight>pane.clientHeight)pane.scrollTop+=amount;
   else if(compact.matches&&!activeDialog)window.scrollBy(0,amount);
  }
  const held=n=>!!pad.buttons[n]?.pressed;
  const x=pad.axes[0]||0,y=pad.axes[1]||0;
  // Prefer the stronger stick axis. Release below the lower threshold
  // to avoid repeated trips across a blade boundary from stick noise.
  let dir=held(4)||held(14)?'left':held(5)||held(15)?'right':held(12)?'up':held(13)?'down':'';
  if(!dir){
   const axis=Math.abs(x)>Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down');
   if(Math.max(Math.abs(x),Math.abs(y))>(prev?.dir===axis ? .38 : .62))dir=axis;
  }
  const buttons={start:held(9),view:held(8),b:held(1),a:held(0),x:held(2),y:held(3)};
  const next={at:now,buttons,dir,repeat:now+380,armed:prev?.armed||(!dir&&!Object.values(buttons).some(Boolean))};
  controllers.set(pad.index,next);
  if(!prev?.armed)continue;
  const key=Object.keys(buttons).find(k=>buttons[k]&&!prev.buttons[k]);
  const changed=dir&&dir!==prev.dir;
  if(dir&&!changed)next.repeat=prev.repeat;
  const repeated=dir&&!changed&&now>=prev.repeat&&padOwner===pad.index;
  if(repeated)next.repeat=now+(['left','right'].includes(dir)?265:145);
  if(key||changed||repeated){
   if(!action||key||action.repeat&&!repeated)action={key:key||dir,index:pad.index,repeat:repeated};
  }
 }
 padRAF=requestAnimationFrame(readPad);
 if(action){
  padOwner=action.index;
  document.body.classList.add('pad-nav');
  if(audioCtx?.state!=='running')unlockAudio();
  runPad(action.key);
 }
}
function startPad(){
 if(!padRAF&&!document.hidden&&document.hasFocus())padRAF=requestAnimationFrame(readPad);
}
function stopPad(){
 cancelAnimationFrame(padRAF);padRAF=0;controllers.clear();padOwner=null;
 document.body.classList.remove('pad-nav');
}
if(window.top===window&&typeof navigator.getGamepads==='function'){
 window.addEventListener('gamepadconnected',startPad);
 window.addEventListener('gamepaddisconnected',e=>{controllers.delete(e.gamepad.index);startPad()});
 window.addEventListener('focus',startPad);
 window.addEventListener('blur',stopPad);
 document.addEventListener('visibilitychange',()=>document.hidden?stopPad():startPad());
 window.addEventListener('pageshow',startPad);
 window.addEventListener('pagehide',stopPad);
 startPad();
}else statusPad(window.top!==window?'Open the dashboard to use a controller':'Gamepad API unavailable in this browser');
document.addEventListener('pointerdown',()=>document.body.classList.remove('pad-nav'),true);
document.addEventListener('keydown',()=>document.body.classList.remove('pad-nav'),true);

// Keep one logical desktop canvas. Only its scale changes on narrow hosts.
const board = document.getElementById('board-canvas');
const device = document.getElementById('portfolio');
const nativeWidth = bounded(theme.minimumCanvasWidth, 1080, 800, 1600);
const supportsZoom = CSS.supports('zoom','0.5');
let appliedWidth = 0, appliedScale = 0;
function fitBoard() {
  const available = device.clientWidth;
  if (!available) return;
  const width = compact.matches ? available : Math.max(nativeWidth, available);
  const scale = available / width;
  if (appliedWidth === width && appliedScale === scale) return;
  appliedWidth = width; appliedScale = scale;
  board.style.width = width+'px';
  if (supportsZoom) {
    board.style.zoom = scale;
  } else {
    board.style.transform = 'scale('+scale+')';
    device.style.height = compact.matches?'':(available/(aw/ah))+'px';
  }
}
fitBoard();
new ResizeObserver(fitBoard).observe(device);
compact.addEventListener('change',()=>{stopMotion();fitBoard()});
if(liveSite&&location.hash)readRoute();
document.getElementById('startup')?.remove();

// Slow light inside every page, a highlight that follows the pointer, and keys that press down on screen.
strip.dataset.active=sections[selected].id;
strip.querySelectorAll('.leaf').forEach(leaf=>leaf.insertAdjacentHTML('afterbegin','<div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>'));
if(matchMedia('(hover:hover)').matches)strip.addEventListener('pointermove',e=>{
 const leaf=currentBlade().querySelector('.leaf'),b=leaf.getBoundingClientRect();
 leaf.style.setProperty('--px',(e.clientX-b.left)/b.width*100+'%');leaf.style.setProperty('--py',(e.clientY-b.top)/b.height*100+'%');
},{passive:true});
document.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
 const name={Escape:'Esc'}[e.key]||e.key,cap=[...currentBlade().querySelectorAll('.kb-hint')].find(k=>k.textContent.toLowerCase()===name.toLowerCase());
 if(cap&&!dashboardPrefs.quiet())cap.animate([{transform:'none'},{transform:'translateY(.16em) scale(.93)',filter:'brightness(1.25)'},{transform:'none'}],{duration:190});
},true);
// First look: the blades fan in from both sides.
if(!dashboardPrefs.quiet()&&!compact.matches&&theme.motion!==false){
 const wait=document.getElementById('boot')?430:60,tabs=[...strip.children].map(b=>b.querySelector('.rail')),width=strip.offsetWidth;
 tabs.forEach((tab,k)=>{
   const far=k>selected,order=far?tabs.length-1-k:k;
   animateBlade(tab,[{transform:'translateX('+(far?1:-1)*width*.34+'px)'},{transform:'none'}],{duration:620,delay:wait+order*70,fill:'backwards',easing:'cubic-bezier(.16,.84,.24,1)'});
 });
 const leaf=currentBlade().querySelector('.leaf');
 animateBlade(leaf.querySelector('.leaf-inner'),[{opacity:0,transform:'scale(.965)'},{opacity:1,transform:'none'}],{duration:520,delay:wait+300,fill:'backwards',easing:'cubic-bezier(.16,.84,.24,1)'});
 setTimeout(()=>{if(navigator.userActivation?.hasBeenActive)playSound('intro')},wait);
}
// Wide frames show the whole picture over a soft copy of itself.
const backdrop=art=>{const img=art.querySelector('img');art.style.setProperty('--art',img?'url('+JSON.stringify(img.src)+')':'none')};
strip.querySelectorAll('.note-art').forEach(art=>{backdrop(art);new MutationObserver(()=>backdrop(art)).observe(art,{childList:true,subtree:true})});
