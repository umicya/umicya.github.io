import {levelMultiplier} from './progression.js?v=0.10';
import {recipesById} from './recipe-index.js?v=0.10';
import {storeEnemy,selectEnemy,updateEnemyIntents} from './enemies.js?v=0.10';
import {component,hydrateItem,updateItem} from './components.js?v=0.10';
import {PARTS,RECIPES,STAT_KEYS,STATUS_DEFS,PRESENTATIONS,DEFAULT_ENEMY_COMMANDS} from './definitions.js?v=0.10';
import {detect} from './crafting.js?v=0.10';
import {footprint,occupant} from './inventory.js?v=0.10';
const recipe=id=>recipesById.get(id);
export const HAND_SIZE=4;
export const legalTargets=card=>(card.damage||card.burn||card.poison||card.weak)?['player','enemy']:['player'];
export function itemViews(items){
 return items.flatMap(root=>root.kind==='fused'?(component(root,'nocturne:fusion')?.parts||[]).map((raw,i)=>{const p=hydrateItem(raw),[x,y]=root.shape[i]||[0,0];return{item:p,id:p.id,rootId:root.id,x:root.x+x,y:root.y+y};}):[{item:root,id:root.id,rootId:root.id,x:root.x,y:root.y}]);
}
// All-or-nothing displacement. The queue expands through loose items only.
export function pushGroup(state,tool){
 if(tool.fused)return{ok:false,reason:'fused'};
 const [dx,dy]=tool.direction||[0,0];if(Math.abs(dx)+Math.abs(dy)!==1)return{ok:false,reason:'direction'};
 const moving=new Set(tool.parts),queue=[...moving],allowed=new Set(state.cells);
 for(let i=0;i<queue.length;i++){
  const p=state.bag.find(p=>p.id===queue[i]);if(!p)return{ok:false,reason:'missing'};
  for(const[x,y]of footprint(p)){
   const tx=x+dx,ty=y+dy;if(!allowed.has(`${tx},${ty}`))return{ok:false,reason:'edge'};
   const other=occupant(state.bag,tx,ty);if(!other||moving.has(other.id))continue;
   if(other.kind==='fused')return{ok:false,reason:'fused'};
   moving.add(other.id);queue.push(other.id);
  }
 }
 const moves=[];state.bag=state.bag.map(p=>{if(!moving.has(p.id))return p;moves.push({id:p.id,from:[p.x,p.y],to:[p.x+dx,p.y+dy]});return updateItem(p,{x:p.x+dx,y:p.y+dy});});
 return{ok:true,moves};
}
export function createTurnEngine({cards,shuffle,onEnemyDefeated=()=>{}}){
 const terminal=s=>{const c=s.combat;storeEnemy(c);return s.hp<=0?'defeat':(c.enemies?c.enemies.every(e=>e.hp<=0):c.hp<=0)?'win':null;};
 const emit=(s,event)=>{const c=s.combat,record={seq:++c.sequence,turn:c.turn,phase:c.phase,enemyId:c.activeEnemy,...(c.trigger||{}),...event};c.events.push(record);c.recentEvents.push(record);if(c.events.length>1200)c.events.shift();return record;};
 const entityStat=(s,target,stat,amount,source,presentation)=>{
  const c=s.combat,previousHp=target==='player'?s.hp:c.hp,previousBlock=target==='player'?c.block:c.enemyBlock;amount=Math.max(0,Math.floor(amount||0));let actual=amount;
  if(stat==='damage'){
   const block=target==='player'?c.block:c.enemyBlock;
   const absorbed=Math.min(block,amount);if(target==='player'){c.block-=absorbed;s.hp=Math.max(0,s.hp-(amount-absorbed));}else{c.enemyBlock-=absorbed;c.hp=Math.max(0,c.hp-(amount-absorbed));}actual=amount-absorbed;
  }else if(stat==='block'){if(target==='player')c.block+=amount;else c.enemyBlock+=amount;}
  else if(stat==='heal'){if(target==='player'){actual=Math.min(s.maxHp-s.hp,amount);s.hp+=actual;}else{actual=c.hp>0?Math.min(c.maxHp-c.hp,amount):0;c.hp+=actual;}}
  else if(stat==='energy'&&target==='player')c.energy+=amount;
  else if(['burn','poison','regen','weak'].includes(stat)){const key=target==='player'?`player${stat[0].toUpperCase()+stat.slice(1)}`:stat==='burn'?'burn':`enemy${stat[0].toUpperCase()+stat.slice(1)}`;c[key]=(c[key]||0)+amount;}
  emit(s,{type:'stat',source,target,stat,amount:actual,previousHp,previousBlock,nextHp:target==='player'?s.hp:c.hp,nextBlock:target==='player'?c.block:c.enemyBlock,maxHp:target==='player'?s.maxHp:c.maxHp,presentation:presentation||({damage:'hurt',block:'guard',heal:'heal'}[stat]||'spark')});
  if(target==='enemy'&&previousHp>0&&c.hp===0)onEnemyDefeated(s,c);
 };
 const syncDeck=s=>{
  const c=s.combat,derived=cards(s),byId=new Map(derived.map(card=>[card.id,card])),old=new Set(c.cardIds||[]),next=new Set(byId.keys());
  const removed=[...old].filter(id=>!next.has(id));
  for(const pile of ['draw','hand','discard'])c[pile]=c[pile].filter(card=>next.has(card.id)).map(card=>({...byId.get(card.id)}));
  for(const id of removed){delete c.modifiers[id];delete c.roundModifiers[id];emit(s,{type:'card:destroy',source:id,presentation:'card-burn'});}
  for(const card of derived)if(!old.has(card.id)){c.draw.push({...card});emit(s,{type:'card:create',source:card.id,recipe:card.recipe,presentation:'draw'});}
  c.cardIds=[...next];s.assemblies=detect(s.bag,s.assemblies);
 };
 const operations=new Map();
 operations.set('neighbor_mod',(s,trait,ctx)=>{
  const c=s.combat,targets=detect(s.bag,s.assemblies).filter(t=>t.cells.some(([x,y])=>Math.abs(x-ctx.x)+Math.abs(y-ctx.y)===1));
  const bucket=trait.scope==='round'?c.roundModifiers:c.modifiers;
  for(const target of targets){bucket[target.id]||={};bucket[target.id][trait.stat]=(bucket[target.id][trait.stat]||0)+trait.amount;}
  emit(s,{type:'modifier',source:ctx.id,targets:targets.map(t=>t.id),stat:trait.stat,amount:trait.amount,presentation:trait.presentation});
 });
 operations.set('push_group',(s,trait,ctx)=>{const result=pushGroup(s,ctx.tool);emit(s,{type:result.ok?'move':'blocked',source:ctx.tool.id,...result,presentation:result.ok?trait.presentation:'blocked'});s.assemblies=detect(s.bag,s.assemblies);});
 operations.set('entity_stat',(s,trait,ctx)=>{if(trait.stat==='draw'){drawCards(s,trait.amount);return;}entityStat(s,trait.target||'player',trait.stat,trait.amount,ctx.id,trait.presentation);});
 const execute=(s,trait,ctx)=>{const operation=operations.get(trait.op);if(!operation)throw Error(`未知效果：${trait.op}`);const previous=s.combat.trigger;s.combat.trigger={priority:trait.priority};try{const resolved=trait.amountFrom?{...trait,amount:s.combat[trait.amountFrom]*(trait.multiplier??1)}:trait;if(resolved.amount!==undefined&&!Number.isFinite(resolved.amount))throw Error('无效效果数值');operation(s,resolved,ctx);}finally{s.combat.trigger=previous||null;}};
 const ownerStatuses=(s,owner,moment)=>{
  const c=s.combat;
  for(const[status,definition]of Object.entries(STATUS_DEFS))if(definition.event===moment){const key=owner==='player'?`player${status[0].toUpperCase()+status.slice(1)}`:status==='burn'?'burn':`enemy${status[0].toUpperCase()+status.slice(1)}`,amount=c[key]||0;if(!amount)continue;entityStat(s,owner,definition.stat,amount,status,definition.presentation);c[key]=Math.max(0,amount-definition.decay);if(terminal(s))break;}
 };
 const phase=(s,id,skipOwner=false)=>{
  const c=s.combat;c.phase=id;emit(s,{type:'phase',source:id});
  const initialTools=detect(s.bag,s.assemblies),initialCards=new Map(initialTools.map(t=>[t.id,t]));
  const agenda=itemViews(s.bag).map(view=>({...view,priority:PARTS[view.item.type]?.priority??Math.min(100,...(component(view.item,'nocturne:traits')?.entries||[]).filter(t=>t.event===id).map(t=>t.priority))})).sort((a,b)=>a.priority-b.priority||a.x-b.x||a.y-b.y||a.id.localeCompare(b.id));
  const fired=new Set();
  for(const scheduled of agenda){
   if(terminal(s))break;
   const current=itemViews(s.bag).find(p=>p.id===scheduled.id);if(!current)continue;
   const traits=(component(current.item,'nocturne:traits')?.entries||[]).filter(t=>t.event===id).sort((a,b)=>a.priority-b.priority);
   for(const trait of traits){execute(s,trait.amount&&!(['draw','energy'].includes(trait.stat))?{...trait,amount:Math.floor(trait.amount*levelMultiplier(current.item.level))}:trait,current);if(terminal(s))break;}
   if(terminal(s))break;
   const tool=detect(s.bag,s.assemblies).find(t=>t.parts.includes(current.rootId));
   if(!tool||!initialCards.has(tool.id)||fired.has(tool.id))continue;
   fired.add(tool.id);
   for(const trait of (recipe(tool.recipe).traits||[]).filter(t=>t.event===id).sort((a,b)=>a.priority-b.priority)){execute(s,trait,{...current,tool,id:tool.id});if(terminal(s))break;}
  }
  syncDeck(s);
  if(id==='player:start'||id==='player:end')ownerStatuses(s,'player',id.endsWith('start')?'start':'end');
  if(!skipOwner&&(id==='enemy:start'||id==='enemy:end'))ownerStatuses(s,'enemy',id.endsWith('start')?'start':'end');
  return terminal(s);
 };
 function drawCards(s,count){
  const c=s.combat,batch=[];c.phase='draw:after';emit(s,{type:'phase',source:'draw:after'});
  for(let i=0;i<count&&c.hand.length<10;i++){
   if(!c.draw.length){if(!c.discard.length)break;c.draw=shuffle(c.discard);c.discard=[];emit(s,{type:'shuffle',source:'discard',presentation:'draw'});}
   const card=c.draw.pop();c.hand.push(card);batch.push(card);
  }
  // Resolve the complete draw batch before on-draw traits; once per card per turn.
  for(const card of batch){
   if(c.drawTriggers.includes(card.id))continue;c.drawTriggers.push(card.id);
   for(const trait of (recipe(card.recipe).traits||[]).filter(t=>t.event==='draw:after').sort((a,b)=>a.priority-b.priority)){c.phase='draw:after';execute(s,trait,{id:card.id,tool:card});if(terminal(s))break;}
  }
  return batch;
 }
 const startPlayer=s=>{
  const c=s.combat;if(c.enemies&&c.hp<=0){const next=c.enemies.find(e=>e.hp>0);if(next)selectEnemy(c,next.id);}c.block=0;c.energy=c.energyMax;c.roundModifiers={};c.drawTriggers=[];updateEnemyIntents(c);
  const result=phase(s,'player:start');if(result)return result;
  updateEnemyIntents(c);c.phase='draw:after';drawCards(s,Math.max(0,(c.handSize||HAND_SIZE)-c.hand.length));syncDeck(s);c.phase='player:action';return terminal(s);
 };
 return{
  registerOperation(id,operation){if(operations.has(id))throw Error('效果已注册');operations.set(id,operation);return()=>operations.delete(id);},
  begin(s){const c=s.combat;if(c.enemies){c.activeEnemy=c.enemies[0].id;const first=c.enemies[0];const combatId=c.id;Object.assign(c,first);c.id=combatId;}Object.assign(c,{phase:'player:start',enemyBlock:0,modifiers:{},roundModifiers:{},events:[],recentEvents:[],sequence:0,drawTriggers:[],cardIds:cards(s).map(card=>card.id)});return startPlayer(s);},
  startPlayer,phase,syncDeck,drawCards,
  play(s,{index,target}){
   const c=s.combat,card=c.hand[index];if(!card)throw Error('手牌不存在');if(card.cost>c.energy)throw Error('能量不足');target??=legalTargets(card).includes('enemy')?'enemy':'player';if(target==='enemy'&&c.enemies&&c.hp<=0){const next=c.enemies.find(e=>e.hp>0);if(next)selectEnemy(c,next.id);}if(target?.startsWith('enemy:')){const id=target.slice(6);const e=c.enemies?.find(e=>e.id===id);if(!e||e.hp<=0)throw Error('目标无效');selectEnemy(c,id);target='enemy';}if(!legalTargets(card).includes(target))throw Error('目标无效');
   c.recentEvents=[];c.phase='card:play';c.energy-=card.cost;c.hand.splice(index,1);c.discard.push(card);
   // Damage uses the target's previous shield. This card's shield is applied after damage.
   const damage=Math.max(0,(card.damage||0)-(c.playerWeak||0)-(target==='enemy'?c.armor:0));
   if(damage)entityStat(s,target,'damage',damage,card.id,'hurt');
   if(card.block)entityStat(s,target,'block',card.block,card.id,'guard');
   if(card.heal)entityStat(s,card.healTarget==='chosen'?target:'player','heal',card.heal,card.id,'heal');
   for(const stat of ['burn','poison','weak'])if(card[stat])entityStat(s,target,stat,card[stat],card.id,'spark');
   if(card.energy)entityStat(s,'player','energy',card.energy,card.id,'spark');
   for(const trait of (recipe(card.recipe).traits||[]).filter(t=>t.event==='card:play').sort((a,b)=>a.priority-b.priority)){if(terminal(s))break;execute(s,trait,{id:card.id,tool:card});}
   if(card.draw&&!terminal(s))drawCards(s,card.draw);
   syncDeck(s);updateEnemyIntents(c);c.phase='player:action';return{terminal:terminal(s),damage,block:card.block||0,target,events:c.recentEvents};
  },
  endTurn(s){
   const c=s.combat;c.recentEvents=[];let result=phase(s,'player:end');
   if(!result){c.discard.push(...c.hand);c.hand=[];c.enemyBlock=0;updateEnemyIntents(c);result=c.enemies?null:phase(s,'enemy:start');}
   if(!result){
    const ids=c.enemies?c.enemies.filter(e=>e.hp>0).map(e=>e.id):[null];
    if(c.enemies){for(const e of c.enemies)e.enemyBlock=0;c.enemyBlock=0;if(ids.length)selectEnemy(c,ids[0]);result=phase(s,'enemy:start',true);}
    if(!result)for(const id of ids){if(id){selectEnemy(c,id);ownerStatuses(s,'enemy','start');result=terminal(s);}if(result)break;if(id&&c.hp<=0){storeEnemy(c);continue;}
     for(const command of c.commands||DEFAULT_ENEMY_COMMANDS){execute(s,command,{id:'enemy'});result=terminal(s);if(result)break;}
     if(!result){if(id){ownerStatuses(s,'enemy','end');result=terminal(s);}else result=phase(s,'enemy:end');}storeEnemy(c);if(result)break;
    }
    if(c.enemies&&!result)result=phase(s,'enemy:end',true);
   }
   if(!result)result=phase(s,'round:end');
   if(!result){if(c.enemies){storeEnemy(c);for(const e of c.enemies)e.enemyWeak=Math.max(0,(e.enemyWeak||0)-1);const active=c.enemies.find(e=>e.id===c.activeEnemy);c.enemyWeak=active.enemyWeak;}else c.enemyWeak=Math.max(0,(c.enemyWeak||0)-1);c.playerWeak=Math.max(0,(c.playerWeak||0)-1);c.turn++;result=startPlayer(s);}
   return{terminal:result,events:c.recentEvents};
  }
 };
}
