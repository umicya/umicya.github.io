import {PRESENTATIONS} from '../core/definitions.js?v=0.10';
// Presentation consumes the event stream; deterministic rules never await the DOM.
export function installPresentation(game,{onComplete=()=>{}}={}){
 let busy=false,queue=[],timer=null,statTimer=null;
 const activeClasses=new Set();
 const highlight=(selector,cls)=>document.querySelectorAll(selector).forEach(node=>{node.classList.add(cls);activeClasses.add(node);});
 const clear=()=>{for(const node of activeClasses)node.classList.remove('effect-spark','effect-push','effect-hurt','effect-heal','effect-guard','enemy-lunge','card-incinerate');activeClasses.clear();document.querySelectorAll('.effect-number,.effect-sigil').forEach(n=>n.remove());};
 const enemySelector=event=>event.enemyId?`.enemy-unit[data-enemy-id="${CSS.escape(event.enemyId)}"]`:".arena";
 const paintStats=(event,before=false)=>{
  if(event.type!=='stat'||!event.target)return;const hp=before?event.previousHp:event.nextHp,block=before?event.previousBlock:event.nextBlock;
  const label=document.querySelector(event.target==='player'?'.hero-hp small':enemySelector(event)+' .enemy-caption .hp-label span:last-child');if(label)label.textContent=`${hp}/${event.maxHp}`;
  const bar=document.querySelector(event.target==='player'?'.hero-hp .hp-track span':enemySelector(event)+' .enemy-caption .hp-track span');if(bar)bar.style.width=`${hp/event.maxHp*100}%`;
  if(event.target==='player'){const shield=document.querySelector('.hero-name span');if(shield)shield.textContent=block?`◇ ${block}`:'';}
 };
 const play=()=>{
  clear();const event=queue.shift();if(!event){busy=false;delete document.body.dataset.presenting;onComplete();return;}
  const definition=PRESENTATIONS[event.presentation];if(!definition){play();return;}
  busy=true;document.body.dataset.presenting='true';const style=definition.style;
  if(style==='enemy-attack'){highlight(enemySelector(event)+' .enemy-stage','enemy-lunge');highlight('.battle-strip','effect-hurt');}
  else if(['push','blocked'].includes(style)){highlight('.battle-route','effect-push');const arena=document.querySelector('.arena');if(arena){const sigil=document.createElement('i');sigil.className='effect-sigil';sigil.textContent=style==='blocked'?'◇':'➜';arena.append(sigil);}}
  else if(style==='card-burn')highlight('.deck-counts','card-incinerate');
  else{
   const target=event.target==='enemy'?enemySelector(event):event.target==='player'?'.battle-strip':'.battle-route';
   const cls=style==='heal'?'effect-heal':style==='guard'?'effect-guard':style==='hurt'||style==='burn'?'effect-hurt':'effect-spark';highlight(target,cls);
   for(const id of event.targets||[])highlight(`[data-tool="${CSS.escape(id)}"]`,'effect-spark');
  }
  if(event.type==='stat'&&event.amount&&event.target){const parent=document.querySelector(event.target==='enemy'?enemySelector(event):'.battle-strip');if(parent){const n=document.createElement('span');n.className='effect-number '+(event.stat==='heal'?'positive':'');n.textContent=event.stat==='heal'?`+${event.amount}`:event.stat==='block'?`◇${event.amount}`:`${event.amount}`;parent.append(n);}}
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(event.type==='stat'){paintStats(event,true);statTimer=setTimeout(()=>paintStats(event),reduced?0:Math.floor(definition.duration*.45));}
  timer=setTimeout(play,reduced?0:definition.duration);
 };
 const unsubscribe=game.subscribe(({id,result,state})=>{
  if(!id.startsWith('combat:')&&id!=='expedition:advance'&&!result?.events)return;
  const events=(result?.events||state.combat?.recentEvents||[]).filter(e=>e.presentation&&PRESENTATIONS[e.presentation]&&!(e.type==='modifier'&&!e.targets?.length));
  if(!events.length)return;queue.push(...events);if(!busy){busy=true;queueMicrotask(()=>{for(const target of ['player','enemy']){const first=queue.find(e=>e.type==='stat'&&e.target===target);if(first)paintStats(first,true);}play();});}
 });
 return{get busy(){return busy;},dispose(){unsubscribe();clearTimeout(timer);clearTimeout(statTimer);queue=[];busy=false;delete document.body.dataset.presenting;clear();}};
}
