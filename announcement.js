// Shared by the dashboard and the feed authoring tools. Never interpret story text as HTML.
(function(){
 'use strict';
 function https(value){
   if(!/^https:\/\//i.test(value)||/[\s\\\u0000-\u001f]/.test(value))return null;
   try{
     const url=new URL(value);
     return url.hostname&&!url.username&&!url.password?url:null;
   }catch{return null}
 }
 function parseVideo(value){
   if(typeof value!=='string')return null;
   const text=value.trim();
   if(/^assets\/[a-z0-9][a-z0-9_.-]*\.(mp4|webm)$/i.test(text))
     return {type:'file',url:text,embed:text};
   const u=https(text);
   if(!u||u.port)return null;
   let id;
   if(u.hostname==='youtu.be')id=u.pathname.slice(1);
   else if(['youtube.com','www.youtube.com','m.youtube.com','www.youtube-nocookie.com','youtube-nocookie.com'].includes(u.hostname))
     id=u.pathname==='/watch'?u.searchParams.get('v'):u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)\/?$/)?.[1];
   if(!id||!/^[-\w]{11}$/.test(id))return null;
   const raw=u.searchParams.get('start')||u.searchParams.get('t')||new URLSearchParams(u.hash.slice(1)).get('t')||'0';
   const time=raw.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/i);
   if(!time)return null;
   const start=Number(time[1]||0)*3600+Number(time[2]||0)*60+Number(time[3]||0);
   if(!Number.isSafeInteger(start))return null;
   return {type:'youtube',url:'https://www.youtube.com/watch?v='+id+(start?'&t='+start+'s':''),
     embed:'https://www.youtube-nocookie.com/embed/'+id+'?playsinline=1'+(start?'&start='+start:'')};
 }

 // A small inline grammar. Stack frames keep unmatched delimiters as literal text.
 const tags={'**':'strong','*':'em','__':'u','_':'em','~~':'s'};
 function tokens(input,links=true){
   const text=String(input??'').replace(/\r\n?/g,'\n');
   const stack=[{body:[]}];
   let pos=0;
   while(pos<text.length){
     const top=stack[stack.length-1],c=text[pos];
     if(c==='\\'&&/^[*_~\x60\\[\]()]/.test(text.slice(pos+1,pos+2))){
       top.body.push(text[pos+1]);pos+=2;continue;
     }
     if(c==='\x60'){
       const end=text.indexOf(c,pos+1);
       if(end>pos+1){
         top.body.push({tag:'code',body:[text.slice(pos+1,end)]});pos=end+1;continue;
       }
     }
     if(links&&c==='['){
       const link=text.slice(pos).match(/^\[([^\]\n]+)\]\((https:\/\/[^\s()]+)\)/i);
       const url=link&&https(link[2]);
       if(url){
         top.body.push({tag:'a',href:url.href,body:tokens(link[1],false)});
         pos+=link[0].length;continue;
       }
     }
     if(top.mark&&text.startsWith(top.mark,pos)&&top.body.length&&!/\s/.test(text[pos-1])){
       stack.pop();
       stack[stack.length-1].body.push({tag:tags[top.mark],body:top.body});
       pos+=top.mark.length;continue;
     }
     const pair=text.slice(pos,pos+2);
     const mark=tags[pair]?pair:tags[c]?c:null;
     if(mark&&stack.length<12&&/\S/.test(text[pos+mark.length]||'')&&!(c==='_'&&/\w/.test(text[pos-1]||''))){
       stack.push({mark,body:[]});pos+=mark.length;continue;
     }
     const last=top.body.length-1;
     if(typeof top.body[last]==='string')top.body[last]+=c;
     else top.body.push(c);
     pos++;
   }
   while(stack.length>1){
     const open=stack.pop();
     stack[stack.length-1].body.push(open.mark,...open.body);
   }
   return stack[0].body;
 }
 function plain(text){
   const flatten=list=>list.map(t=>typeof t==='string'?t:flatten(t.body)).join('');
   return flatten(tokens(text));
 }
 function render(text){
   function build(list){
     const result=document.createDocumentFragment();
     for(const token of list){
       if(typeof token==='string'){result.append(token);continue}
       const el=document.createElement(token.tag);
       if(token.href){
         el.href=token.href;el.target='_blank';el.rel='noopener noreferrer';
       }
       el.append(build(token.body));result.append(el);
     }
     return result;
   }
   return build(tokens(text));
 }
 const api={parseVideo,plain,render};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else window.LoomirrNews=api;
})();
