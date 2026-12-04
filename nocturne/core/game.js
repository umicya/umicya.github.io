import {createTurnEngine,HAND_SIZE} from './turns.js?v=0.10';
import {hydrateState,initialState} from './state.js?v=0.10';
import {buildCards,detect} from './crafting.js?v=0.10';
import {EffectRegistry} from './registry.js?v=0.10';
import {hydrateItem,updateItem,validateItem,component} from './components.js?v=0.10';
import {transfer,validate,frontier,occupant} from './inventory.js?v=0.10';
import {mergeCompatible} from './progression.js?v=0.10';
import {arrangeWarehouse,sortWarehouse} from './warehouse.js?v=0.10';
import {capture,planLoadout} from './loadouts.js?v=0.10';
import {generateRoute,encounter,lootReward,atExit} from './expedition.js?v=0.10';
import {fieldStorage,recordPickup,restoreKit} from './journey.js?v=0.10';
export const formation = count => ({maxHp:80+Math.max(0,count-10)*4,energy:Math.min(5,3+Math.floor(Math.max(0,count-10)/4))});
export const discoveryKey = p => [p.kind,p.type,p.mat,p.tier,p.gemId||'',component(p,'nocturne:identity')?.id||''].join(':');
export function createGame(initial=initialState(),{registry=new EffectRegistry(),rng=Math.random}={}) {
  let state = hydrateState(initial);
  const handlers = new Map(),subscribers=new Set(),hooks=new Map();
  const emit=(event,s,context={})=>{for(const hook of [...(hooks.get(event)||[])].sort((a,b)=>a.order-b.order))hook.handler(s,context);};
  const cards = s => buildCards(s.bag,registry,s.assemblies,s.run?.temporary||{},s.combat);
  const remember = (s,items) => {
    for (const p of items) if (!s.journal.items.some(q=>q.key===discoveryKey(p))) s.journal.items.push({key:discoveryKey(p),kind:p.kind,type:p.type,mat:p.mat,tier:p.tier,gemId:p.gemId,recipe:p.recipe,components:structuredClone(p.components)});
  };
  const refresh = s => {
    s.assemblies = detect(s.bag,s.assemblies);
    s.maxHp = formation(s.assemblies.length).maxHp;
    s.hp = Math.min(s.hp,s.maxHp);
    for(const t of s.assemblies){const book=s.run?(s.run.discoveredRecipes||=[]):s.journal.recipes;if(!book.includes(t.recipe))book.push(t.recipe);}
    remember(s,[...s.bag,...s.warehouse,...(s.run?.ground||[])].flatMap(p=>[p,...p.gems]));
    s.journal.masteredItems||=[];s.journal.masteredRecipes||=[];s.journal.collectionRewards||=0;
    if(!s.run){
     for(const p of [...s.bag,...s.warehouse].flatMap(p=>[p,...(component(p,'nocturne:fusion')?.parts||[]).map(hydrateItem)]))if(p.kind==='part'&&p.level===10){const identity=component(p,'nocturne:identity')?.id||p.type;if(!s.journal.masteredItems.includes(identity))s.journal.masteredItems.push(identity);}
     for(const t of s.assemblies)if(t.level===10&&!s.journal.masteredRecipes.includes(t.recipe))s.journal.masteredRecipes.push(t.recipe);
     const rewards=Math.floor(s.journal.masteredItems.length/10);if(rewards>s.journal.collectionRewards){s.sigils+=(rewards-s.journal.collectionRewards)*3;s.journal.collectionRewards=rewards;}
    }

  };
  const shuffle = a => {
    const b = [...a];
    for (let i=b.length-1;i>0;i--) {const j=Math.floor(rng()*(i+1));[b[i],b[j]]=[b[j],b[i]];}
    return b;
  };
  const turns=createTurnEngine({cards,shuffle,onEnemyDefeated:(s,enemy)=>emit('enemy:defeated',s,{enemy})});
  const editable = s => {if(s.combat)throw Error('战斗中');};
  const clearGround = r => {r.missed=(r.missed||0)+r.ground.length;r.ground=[];};
  const finish = (s,success) => {
    const r = s.run;
    if (!r) throw Error('没有远征');
    emit('finish:start',s,{success,run:r});
    const items = success?r.acquired.map(p=>{const q=updateItem(p);delete q.x;delete q.y;return q;}):[];
    const cleared = success && !!r.bossDefeated;
    s.result = {success,cleared,zone:r.zone,depth:r.index,dust:success?r.dust:0,sigils:success?r.sigils:0,items,lost:(r.missed||0)+r.ground.length+(success?0:r.acquired.length)};
    s.lastBattle=s.combat?.events||s.lastBattle||[];restoreKit(s);
    if (success) {
      for(const id of r.discoveredRecipes||[])if(!s.journal.recipes.includes(id))s.journal.recipes.push(id);
      s.warehouse.push(...items);s.newItems.push(...items.map(p=>p.id));s.dust+=r.dust;s.sigils+=r.sigils;
      if(cleared){s.clears[r.zone]++;const bonus=24*(r.zone+1);s.dust+=bonus;s.result.dust+=bonus;}
    }
    emit('finish:restored',s,{success,run:r});
    s.run=null;s.combat=null;s.maxHp=formation(s.assemblies.length).maxHp;s.hp=s.maxHp;
  };
  const win = s => {
    const r=s.run,reward=lootReward(r,rng),kind=r.nodes[r.index].kind;
    const progress={advance:1,bossDefeated:kind==='boss',choicePending:kind==='elite',...(s.combat.progress||{})};
    emit('battle:won',s,{reward,enemy:s.combat,kind,rng,progress});
    r.ground=reward.loot;r.dust+=reward.dust;r.sigils+=reward.sigils;r.index+=progress.advance;
    s.best[r.zone]=Math.max(s.best[r.zone],r.index);s.hp=Math.min(s.maxHp,s.hp+3);s.lastBattle=s.combat.events;s.combat=null;
    r.bossDefeated=progress.bossDefeated;r.choicePending=progress.choicePending;
  };
  const beginEncounter=(s,e)=>{if(!s.run||s.combat)throw Error('无法进入遭遇');const r=s.run,f=formation(cards(s).length);s.combat={...e,id:`${r.id}:${r.index}:${e.context||'main'}`,turn:1,intent:e.atk,block:0,burn:0,energy:f.energy,energyMax:f.energy,baseIntent:e.atk,draw:shuffle(cards(s)),hand:[],discard:[],handSize:HAND_SIZE};const outcome=turns.begin(s);if(outcome==='win')win(s);else if(outcome==='defeat')finish(s,false);return{events:s.combat?.recentEvents||[]};};
  const api = {
    get state(){return state;},registry,turns,beginEncounter,subscribe(listener){subscribers.add(listener);return()=>subscribers.delete(listener);},cards:()=>cards(state),storage:()=>fieldStorage(state),
    registerHook(event,handler,{order=0}={}){const entry={handler,order};if(!hooks.has(event))hooks.set(event,[]);hooks.get(event).push(entry);return()=>hooks.set(event,hooks.get(event).filter(p=>p!==entry));},
    registerCommand(id,handler,{campOnly=false}={}) {
      if(handlers.has(id))throw Error('命令已注册');handlers.set(id,{handler,campOnly});return()=>handlers.delete(id);
    },
    dispatch(id,payload={}) {
      const h=handlers.get(id);if(!h)throw Error('功能未安装');if(h.campOnly&&state.run)throw Error('远征中');
      const next=hydrateState(state),result=h.handler(next,payload);
      validate(next.bag,next.cells);next.warehouse=arrangeWarehouse(next.warehouse,next.warehouseColumns||8);
      const ids=new Set();
      const check=p=>{validateItem(p);if(ids.has(p.id))throw Error('物件实例重复');ids.add(p.id);(component(p,'nocturne:socket')?.gems||[]).forEach(check);(component(p,'nocturne:fusion')?.parts||[]).forEach(check);};
      [...next.bag,...next.warehouse,...(next.run?.ground||[])].forEach(check);
      refresh(next);if(next.combat){const c=next.combat,ids=[...c.draw,...c.hand,...c.discard].map(p=>p.id);if(ids.length!==new Set(ids).size||ids.length!==c.cardIds.length||ids.some(id=>!c.cardIds.includes(id)))throw Error('卡组实例不一致');}state=next;for(const listener of subscribers)try{listener({id,payload,result,state});}catch{}return result;
    },
    canExtract:()=>!!state.run&&!state.combat&&(state.run.bossDefeated||atExit(state.run)),
    templatePlan:(t,options)=>planLoadout(state.bag,fieldStorage(state),state.cells,t,options)
  };
  const on=(id,handler,campOnly=false)=>api.registerCommand(id,handler,{campOnly});
  const move=(s,p)=>{
    editable(s);if(s.run&&(p.from.source!=='bag'||p.to.source!=='bag'))throw Error('远征中只能操作背包与掉落');
    const r=transfer(s.bag,fieldStorage(s),s.cells,p.from,p.to);
    s.bag=r.bag;if(!s.run)s.warehouse=r.warehouse;
    return r;
  };
  on('warehouse:layout',(s,{columns,compact=false})=>{s.warehouseColumns=columns;s.warehouse=compact?sortWarehouse(s.warehouse,columns):arrangeWarehouse(s.warehouse,columns);},true);
  on('inventory:transfer',move);
  on('inventory:pickup',(s,{id,pos})=>{
    editable(s);const r=s.run,p=r?.ground.find(p=>p.id===id);if(!p)throw Error('掉落不存在');
    const target=pos||s.cells.find(k=>{const[x,y]=k.split(',').map(Number);return !occupant(s.bag,x,y);});
    if(!target)throw Error('秘匣已满');
    const [x,y]=target.split(',').map(Number),occupied=occupant(s.bag,x,y);
    if(occupied&&(!mergeCompatible(p,occupied)||p.level+occupied.level>10))throw Error('需要空格拾取');
    const moved=transfer(s.bag,[p],s.cells,{source:'warehouse',id},{source:'bag',pos:target});
    if(moved.warehouse.length)throw Error('需要空格拾取');
    recordPickup(s,p);s.bag=moved.bag;return moved;
  });
  on('inventory:store-all',s=>{editable(s);for(const p of s.bag){delete p.x;delete p.y;s.warehouse.push(p);}s.bag=[];s.assemblies=[];},true);
  on('inventory:seen',(s,{id})=>{s.newItems=s.newItems.filter(k=>k!==id);});
  on('inventory:expand',(s,{pos})=>{if(s.cells.length>=s.baseCells.length*2)throw Error('格子已达上限');if(!frontier(s.cells).includes(pos))throw Error('无效格子');if(s.sigils<1)throw Error('拓印不足');s.cells.push(pos);s.expansions.push({pos,cost:1});s.sigils--;},true);
  on('inventory:reset-grid',s=>{for(const p of s.bag){delete p.x;delete p.y;s.warehouse.push(p);}const refund=s.expansions.reduce((n,e)=>n+e.cost,0);s.bag=[];s.assemblies=[];s.cells=[...s.baseCells];s.expansions=[];s.sigils+=refund;return{refund};},true);
  on('inventory:buy-sigil',s=>{if(s.dust<12)throw Error('灵尘不足');s.dust-=12;s.sigils++;},true);
  on('template:save',(s,{slot,name})=>{editable(s);if(!Number.isInteger(slot)||slot<0||slot>=3)throw Error('无效栏位');s.templates[slot]=capture(name||`编队 ${slot+1}`,s.bag,s.cells,detect(s.bag,s.assemblies));},true);
  on('template:apply',(s,{slot,force=false})=>{editable(s);const t=s.templates[slot];if(!t)throw Error('空模板');const p=planLoadout(s.bag,fieldStorage(s),s.cells,t,{force});if(!p.ok)throw Error(`缺少 ${p.missing.length} 件 / ${p.missingCells.length} 格`);s.bag=p.bag;s.warehouse=p.warehouse;s.assemblies=p.assemblies;return p;},true);
  on('expedition:start',(s,{zone})=>{
    if(s.run)throw Error('远征中');if(!Number.isInteger(zone)||zone<0||zone>2)throw Error('无效领域');if(!cards(s).length)throw Error('没有卡牌');
    s.result=null;s.zone=zone;s.run=generateRoute(zone,rng);
    s.run.kit={bag:s.bag.map(p=>updateItem(p)),cells:[...s.cells],assemblies:structuredClone(s.assemblies)};s.hp=s.maxHp;
  });
  on('expedition:advance',s=>{
    if(!s.run||s.combat||s.run.bossDefeated)throw Error('无法前进');
    const r=s.run;if(r.choicePending)throw Error('请选择刻印');if(!cards(s).length)throw Error('没有卡牌');
    clearGround(r);const n=r.nodes[r.index];
    if(n.kind==='camp'){s.hp=Math.min(s.maxHp,s.hp+Math.ceil(s.maxHp*.5));r.index++;return{camp:true};}
    beginEncounter(s,encounter(r));
  });
  on('expedition:inscribe',(s,{stat})=>{if(!s.run?.choicePending||!['damage','block'].includes(stat))throw Error('无效刻印');s.run.temporary[stat]++;s.run.choicePending=false;});
  on('expedition:extract',s=>{if(s.combat||!s.run||(!s.run.bossDefeated&&!atExit(s.run)))throw Error('未到撤离点');finish(s,true);});
  on('expedition:abort',s=>finish(s,false));
  on('result:close',s=>{if(s.run)throw Error('远征中');s.result=null;});
  on('combat:play',(s,p)=>{
    if(!s.combat)throw Error('没有战斗');const result=turns.play(s,p);
    if(result.terminal==='win')win(s);else if(result.terminal==='defeat')finish(s,false);return result;
  });
  on('combat:end-turn',s=>{
    if(!s.combat)throw Error('没有战斗');const result=turns.endTurn(s);
    if(result.terminal==='win')win(s);else if(result.terminal==='defeat')finish(s,false);return result;
  });
  state.warehouseColumns ||= 8;state.warehouse=arrangeWarehouse(state.warehouse,state.warehouseColumns);refresh(state);if(state.combat&&!state.combat.cardIds){const c=state.combat;Object.assign(c,{phase:'player:action',baseIntent:c.intent,enemyBlock:0,modifiers:{},roundModifiers:{},events:[],recentEvents:[],sequence:0,drawTriggers:[],cardIds:cards(state).map(p=>p.id),handSize:HAND_SIZE});if(c.hand.length>HAND_SIZE)c.discard.push(...c.hand.splice(HAND_SIZE));turns.syncDeck(state);}return api;
}
