(()=>{"use strict";const root=document.querySelector('.blind-lab-stage');if(!root)return;const svg=root.querySelector('[data-ink-canvas]'),group=root.querySelector('[data-ink-lines]'),cursor=root.querySelector('[data-ink-cursor]'),count=root.querySelector('[data-ink-count]'),status=root.querySelector('[data-ink-status]'),reveal=root.querySelector('[data-ink-reveal]'),ns='http://www.w3.org/2000/svg';const palettes={aurora:['#ffc2e4','#a5dfff','#d9b6ff','#fce39b','#82eed7'],ember:['#ff876f','#ffd18a','#ffb8d5','#ffefc2'],ocean:['#9ee7ff','#73d6c6','#a2baff','#d6f9ff']};let palette='aurora';const width=root.querySelector('[data-ink-width]'),paletteButtons=[...root.querySelectorAll('[data-ink-palette]')];paletteButtons.forEach(button=>button.addEventListener('click',()=>{if(!Object.hasOwn(palettes,button.dataset.inkPalette))return;palette=button.dataset.inkPalette;paletteButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));status.textContent=button.textContent.trim()+' palette selected for new strokes.';}));let pen={x:160,y:120},strokes=0,points=0,shown=false,active=null,promptIndex=0,countedCanvas=false;const history=[],redoHistory=[];const undo=document.createElement('button'),redo=document.createElement('button');undo.type=redo.type='button';undo.textContent='Undo last stroke';redo.textContent='Redo stroke';undo.disabled=redo.disabled=true;root.querySelector('[data-ink-clear]').before(undo,redo);const result=root.querySelector('[data-ink-result]'),prompts=['Draw a sleepy cat','Draw a little rocket','Draw a happy flower','Draw a puppy with floppy ears','Draw a castle on a hill','Draw a fish with a crown','Draw a penguin with an umbrella','Draw a tiny dinosaur','Draw a fox wearing boots','Draw a moonlit lighthouse','Draw a treehouse','Draw a floating island','Draw a robot making pancakes','Draw a dancing toaster','Draw a bicycle with wings','Draw a magical doorway','Draw a cloud shaped like a dragon','Draw a teacup spaceship'];const updateResult=()=>{result.hidden=!(shown&&strokes>0);undo.disabled=!!active||!strokes;redo.disabled=!!active||!redoHistory.length;};const decks={all:prompts.map((_,i)=>i),animals:[0,3,5,6,7,8],places:[1,2,4,9,10,11],silly:[12,13,14,15,16,17]};const deckLabel=document.createElement('label'),deckPicker=document.createElement('select');deckLabel.textContent='Prompt theme ';deckLabel.className='ink-width';deckPicker.setAttribute('aria-label','Drawing prompt theme');for(const [key,label] of Object.entries({all:'All ideas',animals:'Animals',places:'Places & nature',silly:'Silly inventions'})){const option=document.createElement('option');option.value=key;option.textContent=label;deckPicker.append(option);}deckLabel.append(deckPicker);root.querySelector('.ink-prompt').after(deckLabel);function choosePrompt(index){promptIndex=index;root.querySelector('[data-ink-prompt]').textContent=prompts[promptIndex];status.textContent='New prompt. Your current drawing is unchanged.';}deckPicker.addEventListener('change',()=>choosePrompt(decks[deckPicker.value][0]));const shuffle=document.createElement('button');shuffle.type='button';shuffle.textContent='Surprise me';root.querySelector('[data-ink-next-prompt]').after(shuffle);shuffle.addEventListener('click',()=>{const options=(decks[deckPicker.value]||decks.all).filter(index=>index!==promptIndex);if(options.length)choosePrompt(options[Math.floor(Math.random()*options.length)]);});root.querySelector('[data-ink-next-prompt]').addEventListener('click',()=>{const deck=decks[deckPicker.value]||decks.all;promptIndex=deck[(deck.indexOf(promptIndex)+1)%deck.length];root.querySelector('[data-ink-prompt]').textContent=prompts[promptIndex];status.textContent='New prompt. Your current drawing is unchanged.';});
try{const requested=new URL(window.location.href).searchParams.get('demo-prompt');if(requested!==null&&/^\d+$/.test(requested)){const n=Number(requested);if(Number.isInteger(n)&&n>=0&&n<prompts.length){promptIndex=n;root.querySelector('[data-ink-prompt]').textContent=prompts[n];status.textContent='Shared drawing challenge: '+prompts[n]+'.';}}}catch{}
const daily=document.createElement('button');daily.type='button';daily.textContent="Today's prompt (UTC)";root.querySelector('[data-ink-next-prompt]').after(daily);daily.addEventListener('click',()=>{const now=new Date();deckPicker.value='all';promptIndex=Math.floor(now.getTime()/86400000)%6;root.querySelector('[data-ink-prompt]').textContent=prompts[promptIndex];status.textContent='Daily prompt '+now.toISOString().slice(0,10)+' (UTC): '+prompts[promptIndex]+'. Your drawing is unchanged.';});
const clamp=(v,max)=>Math.max(3,Math.min(max-3,v));function updateCursor(p){pen=p;cursor.setAttribute('cx',String(p.x));cursor.setAttribute('cy',String(p.y));showPosition();}
function point(e){const matrix=svg.getScreenCTM();if(!matrix)return null;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(matrix.inverse());return{x:clamp(q.x,320),y:clamp(q.y,240)};}
function newStroke(p){if(strokes>=100||points>=3000){status.textContent='Canvas is full. Reveal or clear it.';return null;}const el=document.createElementNS(ns,'path');el.setAttribute('d','M '+p.x.toFixed(1)+' '+p.y.toFixed(1)+' l 0.1 0');const colors=palettes[palette];el.setAttribute('stroke',colors[strokes%colors.length]);el.setAttribute('stroke-width',['2','4','7'].includes(width.value)?width.value:'4');el.setAttribute('stroke-linecap','round');el.setAttribute('stroke-linejoin','round');el.setAttribute('fill','none');group.appendChild(el);redoHistory.length=0;history.push({el,start:{...pen},end:{...p},points:1});strokes++;points++;count.textContent=strokes+(strokes===1?' stroke':' strokes');updateResult();return el;}
function line(el,p){if(!el||points>=3000)return;el.setAttribute('d',el.getAttribute('d')+' L '+p.x.toFixed(1)+' '+p.y.toFixed(1));points++;const record=history[history.length-1];if(record&&record.el===el){record.points++;record.end={...p};}updateCursor(p);}
function end(e){if(!active||active.id!==e.pointerId)return;active=null;updateResult();status.textContent=shown?'Stroke added to your revealed drawing.':'Stroke added. Keep drawing or reveal.';}
svg.addEventListener('pointerdown',e=>{if(active||e.button!==0)return;const p=point(e);if(!p)return;const el=newStroke(p);if(!el)return;updateCursor(p);active={id:e.pointerId,el};updateResult();svg.setPointerCapture(e.pointerId);e.preventDefault();});
svg.addEventListener('pointermove',e=>{if(!active||e.pointerId!==active.id)return;const p=point(e);if(p)line(active.el,p);});
svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);svg.addEventListener('lostpointercapture',end);
const directionGroup=root.querySelector('.blind-lab-directions'),directionTools=document.createElement('div'),stepLabel=document.createElement('label'),stepPicker=document.createElement('select'),penToggle=document.createElement('button'),position=document.createElement('p');
directionTools.className='ink-direction-tools';stepLabel.className='ink-width';stepLabel.textContent='Directional step ';
for(const [value,label] of [['8','Fine'],['22','Normal'],['44','Long']]){const option=document.createElement('option');option.value=value;option.textContent=label;stepPicker.append(option);}stepPicker.value='22';stepLabel.append(stepPicker);
let penUp=false;penToggle.type='button';penToggle.textContent='Pen up: off';penToggle.setAttribute('aria-pressed','false');
position.className='ink-position';position.textContent='Pen position: center (160, 120). Coordinates are in the demo canvas, with origin at the top left.';
function showPosition(){position.textContent='Pen position: '+Math.round(pen.x)+', '+Math.round(pen.y)+' on the 320 × 240 canvas.';}
penToggle.addEventListener('click',()=>{penUp=!penUp;penToggle.setAttribute('aria-pressed',String(penUp));penToggle.textContent=penUp?'Pen up: on':'Pen up: off';status.textContent=penUp?'Directional controls now move the pen without drawing.':'Directional controls now draw lines.';});
directionTools.append(stepLabel,penToggle,position);directionGroup.before(directionTools);
function directionalMove(direction){if(active)return;const delta={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[direction];if(!delta)return;const step=[8,22,44].includes(Number(stepPicker.value))?Number(stepPicker.value):22;const next={x:clamp(pen.x+delta[0]*step,320),y:clamp(pen.y+delta[1]*step,240)};if(next.x===pen.x&&next.y===pen.y){status.textContent='Edge of canvas. Try another direction.';return;}if(penUp){updateCursor(next);status.textContent='Pen moved '+direction+' without drawing. '+position.textContent;return;}const el=newStroke(pen);if(el){line(el,next);status.textContent=(shown?'Line drawn ':'Hidden line drawn ')+direction+'. '+position.textContent;}}
root.querySelectorAll('[data-ink-direction]').forEach(b=>b.addEventListener('click',()=>directionalMove(b.dataset.inkDirection)));
directionGroup.addEventListener('keydown',event=>{if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'};if(!Object.hasOwn(keys,event.key))return;event.preventDefault();directionalMove(keys[event.key]);});
function setShown(value){shown=value;root.dataset.revealed=String(shown);root.querySelector('[data-ink-canvas-caption]').textContent=shown?'ARTWORK REVEALED':'STROKES HIDDEN';group.setAttribute('visibility',shown?'visible':'hidden');reveal.setAttribute('aria-pressed',String(shown));reveal.textContent=shown?'Hide my drawing':'Reveal my drawing ✦';updateResult();}
reveal.addEventListener('click',()=>{if(!strokes){status.textContent='Draw at least one stroke before revealing.';return;}setShown(!shown);if(shown&&!countedCanvas){countedCanvas=true;personalRecords.record('canvas');}if(shown&&group.animate&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){group.getAnimations?.().forEach(a=>a.cancel());group.animate([{opacity:.25},{opacity:1}],{duration:420,easing:'ease-out'});}status.textContent=shown?'Revealed '+strokes+' stroke'+(strokes===1?'':'s')+'. Save your drawing or share the prompt.':'Your strokes are hidden again.';});
function drawingBlob(){const paths=[...group.querySelectorAll('path')].map(path=>new XMLSerializer().serializeToString(path)).join('');return new Blob(['<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="960" viewBox="0 0 320 240"><rect width="320" height="240" fill="#080610"/>'+paths+'</svg>'],{type:'image/svg+xml'});}
function downloadBlob(blob,filename){const url=URL.createObjectURL(blob);try{const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);try{a.click();}finally{a.remove();}}finally{setTimeout(()=>URL.revokeObjectURL(url),1000);}}
root.querySelector('[data-ink-save]').addEventListener('click',()=>{if(!shown||!strokes)return;try{downloadBlob(drawingBlob(),'invisible-ink-drawing.svg');status.textContent='SVG export requested. Check your browser downloads.';}catch{status.textContent='Drawing export is unavailable in this browser.';}});
const savePng=document.createElement('button');savePng.type='button';savePng.textContent='Save drawing (PNG)';savePng.setAttribute('data-ink-save-png','');root.querySelector('[data-ink-save]').after(savePng);
savePng.addEventListener('click',async()=>{if(!shown||!strokes||savePng.disabled)return;savePng.disabled=true;let source;try{source=URL.createObjectURL(drawingBlob());const image=new Image();await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=source;});const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=960;const context=canvas.getContext('2d');if(!context)throw new Error('Canvas unavailable');context.drawImage(image,0,0,canvas.width,canvas.height);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw new Error('PNG unavailable');downloadBlob(blob,'invisible-ink-drawing.png');status.textContent='PNG export requested. Check your browser downloads.';}catch{status.textContent='PNG export is unavailable. Try saving SVG instead.';}finally{if(source)URL.revokeObjectURL(source);savePng.disabled=false;}});
undo.addEventListener('click',()=>{if(active||!history.length)return;const wasFocused=document.activeElement===undo;const record=history.pop();record.el.remove();redoHistory.push(record);strokes--;points-=record.points;updateCursor(record.start);if(!strokes)setShown(false);count.textContent=strokes+(strokes===1?' stroke':' strokes');updateResult();if(!strokes&&wasFocused)redo.focus();status.textContent='Last stroke removed. '+(strokes?'Continue drawing.':'Canvas is empty.');});
redo.addEventListener('click',()=>{if(active||!redoHistory.length)return;const wasFocused=document.activeElement===redo;const record=redoHistory.pop();group.appendChild(record.el);history.push(record);strokes++;points+=record.points;updateCursor(record.end);count.textContent=strokes+(strokes===1?' stroke':' strokes');updateResult();if(wasFocused&&redo.disabled)undo.focus();status.textContent='Stroke restored. '+(shown?'Your drawing remains revealed.':'Your strokes stay hidden.');});
root.querySelector('[data-ink-clear]').addEventListener('click',()=>{if((strokes||redoHistory.length)&&!window.confirm('Clear this drawing and its undo history?'))return;if(active&&svg.hasPointerCapture(active.id))svg.releasePointerCapture(active.id);active=null;group.replaceChildren();history.length=redoHistory.length=0;strokes=points=0;countedCanvas=false;updateCursor({x:160,y:120});setShown(false);count.textContent='0 strokes';status.textContent='Canvas cleared. Draw something new.';});


/* Personal demo records. Fixed, anonymous numeric summaries only. */
function makeDemoRecords(mount){
 const rules={"canvas":{"label":"Drawing","single":"canvas revealed","plural":"canvases revealed","min":0,"max":0,"direction":"max","metric":"","detail":"","detailMax":0}};
 const storageKey="blinddraw.web-demo.records.v1";
 const persistent=true;
 let records=Object.create(null), saving=false;
 const panel=document.createElement('section'), heading=document.createElement('h3'), note=document.createElement('p'), summary=document.createElement('div'), feedback=document.createElement('p'), clear=document.createElement('button');
 panel.className='demo-personal-records';summary.className='demo-record-grid';
 heading.textContent="Sketchbook stamps";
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
  const milestones=["First reveal","Creative rhythm","Studio regular"];
  for(const name of Object.keys(rules)){
   const rule=rules[name], record=records[name], count=record?.[0]||0;
   const card=document.createElement('div'), title=document.createElement('strong'), detail=document.createElement('span'), track=document.createElement('div');
   card.className='demo-record-card';title.className='demo-record-title';title.textContent=rule.label;detail.className='demo-record-detail';
   let text=count?count+' '+(count===1?rule.single:rule.plural):'Not completed yet';
   if(record&&rule.metric){const best=record[1], extra=record[2];text+=' · best '+best+rule.metric+(rule.detail?' ('+extra+rule.detail+')':'');}
   detail.textContent=text;track.className='demo-milestone-track';
   [1,3,10].forEach((target,i)=>{
    const stamp=document.createElement('span');stamp.className='demo-milestone';stamp.dataset.earned=String(count>=target);
    stamp.textContent=(count>=target?'✓ ':'○ ')+milestones[i]+' · '+Math.min(count,target)+'/'+target;
    stamp.setAttribute('aria-label',milestones[i]+': '+(count>=target?'earned':count+' of '+target+' completions'));
    track.append(stamp);
   });
   card.append(title,detail,track);summary.append(card);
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

/* Optional guided-play knowledge check: independent of the actual demo. */
function makePlayGuide(mount){
 const lessons=[["The canvas is dark. What happens when you draw?","Your strokes are hidden until you reveal them.",["Strokes stay hidden","The app deletes every stroke","The colors are always visible"],0,"Draw using your finger, pointer or directional buttons. The reveal shows the hidden strokes."],["You want to fix one line without losing the whole drawing.","Undo removes only the last stroke.",["Clear the canvas","Undo last stroke","Change the palette"],1,"Undo works even when the artwork is hidden."],["You want a friend to attempt the same idea.","Share the prompt, not the artwork automatically.",["Send a challenge link","Change brush width","Hide the drawing"],0,"A challenge link restores the drawing prompt. Export your SVG separately if you want to share your artwork."]];
 const guide=document.createElement('details'), title=document.createElement('summary'), body=document.createElement('div'), label=document.createElement('p'), question=document.createElement('h3'), context=document.createElement('p'), choices=document.createElement('div'), feedback=document.createElement('p'), next=document.createElement('button'), restart=document.createElement('button');
 guide.className='demo-play-guide';title.textContent="Sketchbook secrets · 3 quick lessons";body.className='demo-guide-body';label.className='demo-guide-label';question.tabIndex=-1;choices.className='demo-guide-choices';feedback.className='demo-guide-feedback';feedback.setAttribute('role','status');next.type=restart.type='button';restart.textContent='Restart lessons';
 guide.append(title,body);body.append(label,question,context,choices,feedback,next,restart);mount.prepend(guide);
 let index=0,answered=false;
 function render(){
  answered=false;feedback.textContent='';choices.replaceChildren();restart.hidden=index===0;next.hidden=true;
  if(index===lessons.length){label.textContent='3 / 3 complete';question.textContent='Ready to play';context.textContent='Try the browser demo below. These lessons do not change your current game or records.';restart.hidden=false;return;}
  const [prompt,description,options,correct,explanation]=lessons[index];
  label.textContent='Lesson '+(index+1)+' of '+lessons.length;question.textContent=prompt;context.textContent=description;
  options.forEach((option,i)=>{
   const button=document.createElement('button');button.type='button';button.textContent=option;
   button.addEventListener('click',()=>{
    if(answered||button.disabled)return;
    if(i!==correct){feedback.textContent='Not quite. '+description+' Try another choice.';return;}
    answered=true;choices.querySelectorAll('button').forEach(b=>{b.disabled=true;});
    button.dataset.correct='true';feedback.textContent='Correct! '+explanation;next.hidden=false;next.textContent=index===lessons.length-1?'Finish lessons':'Next lesson';next.focus();
   });choices.append(button);
  });
 }
 next.addEventListener('click',()=>{if(!answered||index>=lessons.length)return;index++;render();question.focus();});
 restart.addEventListener('click',()=>{index=0;render();question.focus();});
 render();
}
makePlayGuide(root);

/* Explicit, local challenge sharing. Never publish automatically. */
{
 const button=document.createElement('button'), feedback=document.createElement('p'), fallback=document.createElement('textarea');
 button.type='button';button.textContent="Share this prompt";button.className="";
 feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
 fallback.readOnly=true;fallback.rows=4;fallback.hidden=true;fallback.setAttribute('aria-label',"Drawing challenge text");
 fallback.style.width='100%';fallback.style.boxSizing='border-box';
 const sharePanel=document.createElement('div');sharePanel.className='ink-share-panel';sharePanel.append(button,feedback,fallback);root.querySelector('.ink-prompt').after(sharePanel);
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
/* Accessible screenshot viewer; original links remain the fallback. */
(() => {
  'use strict';
  const dialog=document.getElementById("ink-shot-viewer"),links=[...document.querySelectorAll(".ink-shot-link")],defaultDescription="App screenshot";
  if(!dialog||typeof dialog.showModal!=='function'||!links.length)return;
  const get=n=>dialog.querySelector('[data-shot-'+n+']');
  const image=get('image'),caption=get('caption'),count=get('count'),previous=get('prev'),next=get('next'),close=get('close'),original=get('original');
  if(![image,caption,count,previous,next,close,original].every(Boolean))return;
  const frames=[],byHref=new Map();
  for(const link of links){
    if(!byHref.has(link.href)){byHref.set(link.href,frames.length);frames.push(link);}
  }
  let index=-1,opener=null,description='';
  const stage=image.parentElement;
  if(!stage)return;
  const toolbar=document.createElement('div'), label=document.createElement('label'), picker=document.createElement('select'), zoom=document.createElement('button'), help=document.createElement('p');
  toolbar.className='shot-detail-tools';
  label.textContent='Choose screenshot';picker.setAttribute('aria-label','Choose screenshot');
  zoom.type='button';zoom.className='shot-zoom-button';zoom.textContent='Enlarge details';zoom.setAttribute('aria-pressed','false');zoom.setAttribute('aria-disabled','true');
  help.id=dialog.id+'-detail-help';help.className='shot-detail-help';help.hidden=true;
  help.textContent='Scroll the enlarged image to read its details. Keyboard: Tab to the image area and use the arrow keys to scroll.';
  zoom.setAttribute('aria-describedby',help.id);
  for(const [i,link] of frames.entries()){
    const option=document.createElement('option');
    option.value=String(i);
    option.textContent=(i+1)+'. '+(link.querySelector('img')?.alt||link.getAttribute('aria-label')||defaultDescription);
    picker.append(option);
  }
  label.append(picker);toolbar.append(label,zoom,help);stage.before(toolbar);
  let enlarged=false;
  function setEnlarged(value){
    enlarged=!!value;
    stage.dataset.shotEnlarged=String(enlarged);
    zoom.setAttribute('aria-pressed',String(enlarged));
    zoom.textContent=enlarged?'Fit screenshot':'Enlarge details';
    help.hidden=!enlarged;
    if(enlarged){
      stage.setAttribute('tabindex','0');stage.setAttribute('role','region');
      stage.setAttribute('aria-label','Enlarged screenshot');stage.setAttribute('aria-describedby',help.id);
    }else{
      stage.removeAttribute('tabindex');stage.removeAttribute('role');
      stage.removeAttribute('aria-label');stage.removeAttribute('aria-describedby');
    }
    stage.scrollLeft=0;stage.scrollTop=0;
  }
  function refreshZoom(){
    zoom.setAttribute('aria-disabled',String(!(dialog.open&&index>=0&&image.complete&&image.naturalWidth>0)));
  }
  picker.addEventListener('change',()=>{
    const chosen=Number(picker.value);
    if(dialog.open&&Number.isInteger(chosen)&&chosen>=0&&chosen<frames.length)show(chosen);
  });
  zoom.addEventListener('click',()=>{
    if(zoom.getAttribute('aria-disabled')==='true'||!dialog.open)return;
    setEnlarged(!enlarged);
  });

  previous.disabled=next.disabled=false;
  count.setAttribute('aria-atomic','true');
  caption.setAttribute('aria-live','polite');
  image.loading='eager';
  image.removeAttribute('src');
  image.removeAttribute('width');
  image.removeAttribute('height');
  function show(i){
    const target=Math.max(0,Math.min(frames.length-1,i));
    if(index===target)return;
    index=target;
    setEnlarged(false);picker.value=String(index);zoom.setAttribute('aria-disabled','true');
    const link=frames[index],thumb=link.querySelector('img');
    description=thumb?.alt||link.getAttribute('aria-label')||defaultDescription;
    image.alt=description;
    caption.textContent=description;
    count.textContent=(index+1)+' / '+frames.length;
    previous.setAttribute('aria-disabled',String(index===0));
    next.setAttribute('aria-disabled',String(index===frames.length-1));
    original.href=link.href;
    image.src=link.href;refreshZoom();
  }
  image.addEventListener('error',()=>{
    if(dialog.open&&index>=0&&image.complete&&image.naturalWidth===0){
      setEnlarged(false);refreshZoom();
      caption.textContent=description+' — Preview unavailable. Try the original image link.';
    }
  });
  image.addEventListener('load',()=>{
    if(dialog.open&&index>=0&&image.naturalWidth>0){caption.textContent=description;refreshZoom();}
  });
  for(const link of links){
    link.addEventListener('click',event=>{
      if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
      if(link.hasAttribute('download'))return;
      try{if(!dialog.open)dialog.showModal();}catch{return;}
      event.preventDefault();
      opener=link;
      show(byHref.get(link.href));
      close.focus();
    });
  }
  previous.addEventListener('click',()=>{if(dialog.open&&index>0)show(index-1);});
  next.addEventListener('click',()=>{if(dialog.open&&index<frames.length-1)show(index+1);});
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('keydown',event=>{
    if(!dialog.open||event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    if(event.target===picker||picker.contains(event.target)||(enlarged&&stage.contains(event.target)))return;
    const destinations={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:frames.length-1};
    if(!Object.hasOwn(destinations,event.key))return;
    event.preventDefault();
    show(destinations[event.key]);
  });
  dialog.addEventListener('close',()=>{
    if(dialog.open)return;
    setEnlarged(false);image.removeAttribute('src');
    index=-1;refreshZoom();
    const target=opener;opener=null;
    if(target?.isConnected)target.focus();
  });
})();
