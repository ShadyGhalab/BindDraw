(()=>{"use strict";const root=document.querySelector('.blind-lab-stage');if(!root)return;const svg=root.querySelector('[data-ink-canvas]'),group=root.querySelector('[data-ink-lines]'),cursor=root.querySelector('[data-ink-cursor]'),count=root.querySelector('[data-ink-count]'),status=root.querySelector('[data-ink-status]'),reveal=root.querySelector('[data-ink-reveal]'),ns='http://www.w3.org/2000/svg';const palettes={aurora:['#ffc2e4','#a5dfff','#d9b6ff','#fce39b','#82eed7'],ember:['#ff876f','#ffd18a','#ffb8d5','#ffefc2'],ocean:['#9ee7ff','#73d6c6','#a2baff','#d6f9ff']};let palette='aurora';const width=root.querySelector('[data-ink-width]'),paletteButtons=[...root.querySelectorAll('[data-ink-palette]')];paletteButtons.forEach(button=>button.addEventListener('click',()=>{if(!Object.hasOwn(palettes,button.dataset.inkPalette))return;palette=button.dataset.inkPalette;paletteButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));status.textContent=button.textContent.trim()+' palette selected for new strokes.';}));let pen={x:160,y:120},strokes=0,points=0,shown=false,active=null,promptIndex=0,countedCanvas=false;const history=[];const undo=document.createElement('button');undo.type='button';undo.textContent='Undo last stroke';undo.disabled=true;root.querySelector('[data-ink-clear]').before(undo);const result=root.querySelector('[data-ink-result]'),prompts=['Draw a sleepy cat','Draw a little rocket','Draw a happy flower','Draw a puppy with floppy ears','Draw a castle on a hill','Draw a fish with a crown'];const updateResult=()=>{result.hidden=!(shown&&strokes>0);undo.disabled=!!active||!strokes;};root.querySelector('[data-ink-next-prompt]').addEventListener('click',()=>{promptIndex=(promptIndex+1)%prompts.length;root.querySelector('[data-ink-prompt]').textContent=prompts[promptIndex];status.textContent='New prompt. Your current drawing is unchanged.';});
try{const requested=new URL(window.location.href).searchParams.get('demo-prompt');if(requested!==null&&/^\d+$/.test(requested)){const n=Number(requested);if(Number.isInteger(n)&&n>=0&&n<prompts.length){promptIndex=n;root.querySelector('[data-ink-prompt]').textContent=prompts[n];status.textContent='Shared drawing challenge: '+prompts[n]+'.';}}}catch{}
const daily=document.createElement('button');daily.type='button';daily.textContent="Today's prompt (UTC)";root.querySelector('[data-ink-next-prompt]').after(daily);daily.addEventListener('click',()=>{const now=new Date();promptIndex=Math.floor(now.getTime()/86400000)%prompts.length;root.querySelector('[data-ink-prompt]').textContent=prompts[promptIndex];status.textContent='Daily prompt '+now.toISOString().slice(0,10)+' (UTC): '+prompts[promptIndex]+'. Your drawing is unchanged.';});
const clamp=(v,max)=>Math.max(3,Math.min(max-3,v));function updateCursor(p){pen=p;cursor.setAttribute('cx',String(p.x));cursor.setAttribute('cy',String(p.y));}
function point(e){const matrix=svg.getScreenCTM();if(!matrix)return null;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(matrix.inverse());return{x:clamp(q.x,320),y:clamp(q.y,240)};}
function newStroke(p){if(strokes>=100||points>=3000){status.textContent='Canvas is full. Reveal or clear it.';return null;}const el=document.createElementNS(ns,'path');el.setAttribute('d','M '+p.x.toFixed(1)+' '+p.y.toFixed(1)+' l 0.1 0');const colors=palettes[palette];el.setAttribute('stroke',colors[strokes%colors.length]);el.setAttribute('stroke-width',['2','4','7'].includes(width.value)?width.value:'4');el.setAttribute('stroke-linecap','round');el.setAttribute('stroke-linejoin','round');el.setAttribute('fill','none');group.appendChild(el);history.push({el,start:{...pen},points:1});strokes++;points++;count.textContent=strokes+(strokes===1?' stroke':' strokes');updateResult();return el;}
function line(el,p){if(!el||points>=3000)return;el.setAttribute('d',el.getAttribute('d')+' L '+p.x.toFixed(1)+' '+p.y.toFixed(1));points++;const record=history[history.length-1];if(record&&record.el===el)record.points++;updateCursor(p);}
function end(e){if(!active||active.id!==e.pointerId)return;active=null;updateResult();status.textContent=shown?'Stroke added to your revealed drawing.':'Stroke added. Keep drawing or reveal.';}
svg.addEventListener('pointerdown',e=>{if(active||e.button!==0)return;const p=point(e);if(!p)return;const el=newStroke(p);if(!el)return;updateCursor(p);active={id:e.pointerId,el};updateResult();svg.setPointerCapture(e.pointerId);e.preventDefault();});
svg.addEventListener('pointermove',e=>{if(!active||e.pointerId!==active.id)return;const p=point(e);if(p)line(active.el,p);});
svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);svg.addEventListener('lostpointercapture',end);
root.querySelectorAll('[data-ink-direction]').forEach(b=>b.addEventListener('click',()=>{if(active)return;const [dx,dy]={up:[0,-22],down:[0,22],left:[-22,0],right:[22,0]}[b.dataset.inkDirection];const next={x:clamp(pen.x+dx,320),y:clamp(pen.y+dy,240)};if(next.x===pen.x&&next.y===pen.y){status.textContent='Edge of canvas. Try another direction.';return;}const el=newStroke(pen);if(el){line(el,next);status.textContent=shown?'Line drawn '+b.dataset.inkDirection+'.':'Hidden line drawn '+b.dataset.inkDirection+'.';}}));
function setShown(value){shown=value;root.dataset.revealed=String(shown);root.querySelector('[data-ink-canvas-caption]').textContent=shown?'ARTWORK REVEALED':'STROKES HIDDEN';group.setAttribute('visibility',shown?'visible':'hidden');reveal.setAttribute('aria-pressed',String(shown));reveal.textContent=shown?'Hide my drawing':'Reveal my drawing ✦';updateResult();}
reveal.addEventListener('click',()=>{if(!strokes){status.textContent='Draw at least one stroke before revealing.';return;}setShown(!shown);if(shown&&!countedCanvas){countedCanvas=true;personalRecords.record('canvas');}if(shown&&group.animate&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){group.getAnimations?.().forEach(a=>a.cancel());group.animate([{opacity:.25},{opacity:1}],{duration:420,easing:'ease-out'});}status.textContent=shown?'Revealed '+strokes+' stroke'+(strokes===1?'':'s')+'.':'Your strokes are hidden again.';});
root.querySelector('[data-ink-save]').addEventListener('click',()=>{if(!shown||!strokes)return;let url;try{const paths=[...group.querySelectorAll('path')].map(path=>new XMLSerializer().serializeToString(path)).join('');const drawing='<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 320 240"><rect width="320" height="240" fill="#080610"/>'+paths+'</svg>';url=URL.createObjectURL(new Blob([drawing],{type:'image/svg+xml'}));const a=document.createElement('a');a.href=url;a.download='invisible-ink-drawing.svg';document.body.appendChild(a);a.click();a.remove();status.textContent='Drawing export requested. Check your browser downloads.';}catch{status.textContent='Drawing export is unavailable in this browser.';}finally{if(url)setTimeout(()=>URL.revokeObjectURL(url),1000);}});
undo.addEventListener('click',()=>{if(active||!history.length)return;const record=history.pop();record.el.remove();strokes--;points-=record.points;updateCursor(record.start);if(!strokes)setShown(false);count.textContent=strokes+(strokes===1?' stroke':' strokes');updateResult();status.textContent='Last stroke removed. '+(strokes?'Continue drawing.':'Canvas is empty.');});
root.querySelector('[data-ink-clear]').addEventListener('click',()=>{if(active&&svg.hasPointerCapture(active.id))svg.releasePointerCapture(active.id);active=null;group.replaceChildren();history.length=0;strokes=points=0;countedCanvas=false;updateCursor({x:160,y:120});setShown(false);count.textContent='0 strokes';status.textContent='Canvas cleared. Draw something new.';});


/* Personal demo records. Fixed, anonymous numeric summaries only. */
function makeDemoRecords(mount){
 const rules={"canvas":{"label":"Drawing","single":"canvas revealed","plural":"canvases revealed","min":0,"max":0,"direction":"max","metric":"","detail":"","detailMax":0}};
 const storageKey="blinddraw.web-demo.records.v1";
 const persistent=true;
 let records=Object.create(null), saving=false;
 const panel=document.createElement('section'), heading=document.createElement('h3'), note=document.createElement('p'), summary=document.createElement('p'), feedback=document.createElement('p'), clear=document.createElement('button');
 panel.className='demo-personal-records';panel.style.marginTop='1.25rem';panel.style.padding='1rem';panel.style.border='1px solid currentColor';panel.style.borderRadius='12px';
 heading.textContent='Your browser milestones';heading.style.marginTop='0';
 note.textContent=persistent?'Records stay in this page unless you choose to save them in this browser. No account, uploads or native rewards.':'Records are only kept in this open page. No browser storage or native rewards.';
 summary.setAttribute('aria-live','polite');feedback.setAttribute('role','status');
 clear.type='button';clear.textContent=persistent?'Clear records and turn off saving':'Clear page records';
 const save=document.createElement('button');save.type='button';save.textContent='Save records on this device';
 panel.append(heading,note,summary);
 if(persistent)panel.append(save);
 panel.append(clear,feedback);mount.append(panel);
 const bounded=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
 function clean(value){
  const next=Object.create(null);
  if(!value||typeof value!=='object'||Array.isArray(value))return next;
  for(const name of Object.keys(rules)){
   const v=value[name], rule=rules[name];
   if(Array.isArray(v)&&v.length===3&&bounded(v[0],1,1000000)&&bounded(v[1],rule.min,rule.max)&&bounded(v[2],0,rule.detailMax))next[name]=v.slice();
  }
  return next;
 }
 function load(){
  try{
   const raw=window.localStorage.getItem(storageKey);
   if(!raw)return null;
   const data=JSON.parse(raw);
   return data?.version===1&&data.optIn===true?clean(data.records):null;
  }catch{return null;}
 }
 function write(){
  try{window.localStorage.setItem(storageKey,JSON.stringify({version:1,optIn:true,records}));return true;}catch{return false;}
 }
 function render(){
  const entries=Object.keys(rules).filter(name=>records[name]);
  summary.replaceChildren();
  if(!entries.length){summary.textContent='Complete a challenge to see your progress here.';}
  else{
   for(const name of entries){
    const rule=rules[name], [count,best,detail]=records[name], line=document.createElement('span');
    line.style.display='block';
    let text=rule.label+': '+count+' '+(count===1?rule.single:rule.plural);
    if(rule.metric)text+=' · best '+best+rule.metric+(rule.detail?' ('+detail+rule.detail+')':'');
    if(count>=10)text+=' · 10-completion milestone';else if(count>=3)text+=' · 3-completion milestone';
    line.textContent=text;summary.append(line);
   }
  }
  save.hidden=saving;clear.disabled=!entries.length&&!saving&&!persistent;
  note.textContent=persistent?(saving?'Saving enabled: these anonymous records are stored in this browser until you clear them.':'Records stay in this page unless you choose to save them in this browser. No account, uploads or native rewards.'):'Records are only kept in this open page. No browser storage or native rewards.';
 }
 function record(name,best=0,detail=0){
  if(!Object.hasOwn(rules,name))return;
  const rule=rules[name];
  if(!bounded(best,rule.min,rule.max)||!bounded(detail,0,rule.detailMax))return;
  if(saving&&load()===null){saving=false;feedback.textContent='Saved records are no longer available. Continuing in this page only.';}
  const old=records[name], improved=!old||(rule.direction==='min'?best<old[1]:best>old[1])||(best===old[1]&&detail<old[2]);
  records[name]=[Math.min(1000000,(old?.[0]||0)+1),improved?best:old[1],improved?detail:old[2]];
  if(saving&&!write()){saving=false;feedback.textContent='Could not save this result. It remains in this page; a previous saved copy may still exist.';}
  else if(improved&&rule.metric)feedback.textContent=old?'New personal best for '+rule.label+'!':'First personal best for '+rule.label+'!';
  else feedback.textContent='';
  render();
 }
 if(persistent){
  const loaded=load();if(loaded!==null){records=loaded;saving=true;}
  save.addEventListener('click',()=>{saving=write();feedback.textContent=saving?'Saving enabled on this device.':'Browser storage is unavailable. Records stay in this page.';render();});
  window.addEventListener('storage',event=>{
   if(event.key!==storageKey&&event.key!==null)return;
   if(!saving)return;
   const loaded=load();
   if(loaded===null){saving=false;records=Object.create(null);feedback.textContent='Saved records were cleared in another tab.';}
   else records=loaded;
   render();
  });
 }
 clear.addEventListener('click',()=>{
  let removed=true;
  if(persistent){try{window.localStorage.removeItem(storageKey);}catch{removed=false;}}
  saving=false;records=Object.create(null);feedback.textContent=removed?'Records cleared.':'Page records cleared; browser storage could not be cleared. Use your browser site-data settings.';render();
 });
 render();return {record};
}

const personalRecords=makeDemoRecords(root);
/* Explicit, local challenge sharing. Never publish automatically. */
{
 const button=document.createElement('button'), feedback=document.createElement('p'), fallback=document.createElement('textarea');
 button.type='button';button.textContent="Challenge a friend";button.className="";
 feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
 fallback.readOnly=true;fallback.rows=4;fallback.hidden=true;fallback.setAttribute('aria-label',"Drawing challenge text");
 fallback.style.width='100%';fallback.style.boxSizing='border-box';
 result.querySelector('.ink-result-actions').append(button,feedback,fallback);
 let busy=false;
 button.addEventListener('click',async()=>{
   if(busy)return;busy=true;fallback.hidden=true;feedback.textContent='';
   try{
     let text=(()=>'Try this Invisible Ink browser drawing prompt: '+prompts[promptIndex]+'. Draw without seeing your lines, then reveal your picture!')();
     const url=new URL(window.location.href);url.search='';url.searchParams.set('demo-prompt',String(promptIndex));url.hash="#mini-demo";text+='\n'+url.href;
     if(typeof navigator.share==='function'){try{await navigator.share({text});feedback.textContent='Share completed.';return;}catch(error){if(error?.name==='AbortError'){feedback.textContent='Share canceled.';return;}}}
     try{if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');await navigator.clipboard.writeText(text);feedback.textContent='Copied. You can paste it into a message.';}
     catch{fallback.value=text;fallback.hidden=false;fallback.focus();fallback.select();feedback.textContent='Copy the selected text manually.';}
   }catch{feedback.textContent='Sharing is unavailable. Please try again.';}
   finally{busy=false;}
 });
}
})();
(()=>{'use strict';const dialog=document.getElementById('ink-shot-viewer'),links=[...document.querySelectorAll('.ink-shot-link')];if(!dialog||typeof dialog.showModal!=='function'||!links.length)return;const get=n=>dialog.querySelector('[data-shot-'+n+']'),image=get('image'),caption=get('caption'),previous=get('prev'),next=get('next'),close=get('close');let index=0,opener=null;function show(i){index=Math.max(0,Math.min(links.length-1,i));const link=links[index],thumb=link.querySelector('img');image.src=link.href;image.alt=thumb?.alt||link.getAttribute('aria-label')||'App screenshot';caption.textContent=image.alt;get('count').textContent=(index+1)+' / '+links.length;get('original').href=link.href;previous.disabled=index===0;next.disabled=index===links.length-1;}links.forEach((link,i)=>link.addEventListener('click',e=>{if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;e.preventDefault();opener=link;show(i);if(!dialog.open)dialog.showModal();close.focus();}));previous.addEventListener('click',()=>show(index-1));next.addEventListener('click',()=>show(index+1));close.addEventListener('click',()=>dialog.close());dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();show(index-1)}else if(e.key==='ArrowRight'){e.preventDefault();show(index+1)}});dialog.addEventListener('close',()=>{image.removeAttribute('src');opener?.focus();opener=null;});})();