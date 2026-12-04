import {EXPERIMENTAL_BLUEPRINT,LEGACY_IDENTITIES} from './definitions.js?v=0.10';
import {makePart,key,uid} from './catalog.js?v=0.10';
import {createItem,hydrateItem,updateItem} from './components.js?v=0.10';
import {detect} from './crafting.js?v=0.10';
import {capture} from './loadouts.js?v=0.10';
export function initialState(){
 const bag=[],assemblies=[];const add=(type,mat,x,y)=>{const p=makePart(type,mat);p.x=x;p.y=y;bag.push(p);return p;};
 const pairs=[['shovel','iron',0,0],['shovel','iron',1,0],['shovel','iron',2,0],['staff','iron',4,0],['shield','iron',0,2],['shield','iron',2,2]];
 for(const[r,mat,x,y]of pairs){const a=add(r==='staff'?'core':'disk',mat,x,y),b=add(r==='shield'?'disk':'rod','iron',r==='shield'?x+1:x,r==='shield'?y:y+1);assemblies.push({recipe:r,parts:[a.id,b.id]});}
 const state={version:9,bag,cells:Array.from({length:25},(_,i)=>key(i%5,Math.floor(i/5))),warehouse:[],assemblies,dust:24,sigils:2,hp:80,maxHp:80,zone:0,run:null,combat:null,result:null,best:[0,0,0],clears:[0,0,0],templates:[null,null,null],seen:[],newItems:[],journal:{recipes:[],items:[]},haptics:true};
 state.baseCells=[...state.cells];state.expansions=[];
 state.templates[0]=capture('初始编队',bag,state.cells,detect(bag,assemblies));return state;
}
export function hydrateState(raw){
 const s=structuredClone(raw);
 if((s.version||0)<9){
  const convert=p=>{if(!p)return;const c=p.components||{},part=c['nocturne:part'];const type=part?.type||p.type,tier=part?.tier||p.tier||1;
   if(type&&LEGACY_IDENTITIES[type]&&tier>1){if(part){part.type=LEGACY_IDENTITIES[type][tier-1];part.tier=1;}else{p.type=LEGACY_IDENTITIES[type][tier-1];p.tier=1;}}
   const level=c['nocturne:level'];if(level)level.value=1+Math.floor((Math.min(50,level.value)-1)*9/49);else if(p.level)p.level=1+Math.floor((Math.min(50,p.level)-1)*9/49);
   const fusion=c['nocturne:fusion'];if(fusion){fusion.stoneLevel=1+Math.floor((Math.min(50,fusion.stoneLevel)-1)*9/49);fusion.parts.forEach(convert);const atoms=fusion.parts.map((q,i)=>({...q,x:p.components['nocturne:shape'].cells[i][0],y:p.components['nocturne:shape'].cells[i][1]})).map(hydrateItem);const match=detect(atoms)[0];if(match)c['nocturne:recipe']={id:match.recipe};}
   for(const gem of c['nocturne:socket']?.gems||[])convert(gem);
  };
  if(s.run){s.bag=s.run.kit?.bag||s.bag;s.cells=s.run.kit?.cells||s.cells;s.assemblies=s.run.kit?.assemblies||[];s.run=null;s.combat=null;s.result=null;s.migrationNotice=true;}
  [...s.bag,...s.warehouse].forEach(convert);
  for(const t of s.templates||[])if(t)for(const slot of t.slots){const old=slot.type;if(LEGACY_IDENTITIES[old]&&slot.tier>1)slot.type=LEGACY_IDENTITIES[old][slot.tier-1];slot.tier=1;slot.level=1+Math.floor((Math.min(50,slot.level||1)-1)*9/49);if(slot.kind==='fused'){const owned=[...s.bag,...s.warehouse].find(p=>p.id===slot.preferredId);if(owned?.components?.['nocturne:recipe'])slot.recipe=owned.components['nocturne:recipe'].id;}}
  s.assemblies=[];s.journal={recipes:[],items:[],masteredItems:[],masteredRecipes:[]};
 }

 s.bag=s.bag.map(hydrateItem);s.warehouse=s.warehouse.map(hydrateItem);
 s.baseCells ||= Array.from({length:25},(_,i)=>key(i%5,Math.floor(i/5)));s.expansions ||= s.cells.filter(pos=>!s.baseCells.includes(pos)).map(pos=>({pos,cost:1}));
 s.newItems ||= [];s.journal ||= {recipes:[],items:[]};
 for(const t of s.templates||[])if(t)for(const slot of t.slots){slot.gemIds ||= slot.gemId?[slot.gemId]:[];slot.capacity ??= slot.kind==='fused'?1:0;}
 if(s.run){
   const r=s.run;r.ground=(r.ground||r.loot||[]).map(hydrateItem);delete r.loot;
   delete r.reserve;r.acquired=(r.acquired||[]).map(hydrateItem);
   r.kit ||= {bag:s.bag,cells:s.cells,assemblies:s.assemblies};
   r.kit={...r.kit,bag:r.kit.bag.map(hydrateItem),cells:[...r.kit.cells],assemblies:structuredClone(r.kit.assemblies)};
 }
 if(s.result?.items)s.result.items=s.result.items.map(hydrateItem);
 s.version=9;
 if(s.cells.length>s.baseCells.length*2&&s.run){s.bag=s.run.kit.bag.map(hydrateItem);s.cells=[...s.run.kit.cells];s.assemblies=structuredClone(s.run.kit.assemblies);s.run=null;s.combat=null;s.result=null;}
 if(s.cells.length>s.baseCells.length*2){const baseSet=new Set(s.baseCells);s.cells=[...s.cells.filter(pos=>baseSet.has(pos)),...s.cells.filter(pos=>!baseSet.has(pos))];const removed=s.cells.splice(s.baseCells.length*2);const allowed=new Set(s.cells);const displaced=s.bag.filter(p=>p.shape.some(([dx,dy])=>!allowed.has(key(p.x+dx,p.y+dy))));s.bag=s.bag.filter(p=>!displaced.includes(p));for(const p of displaced){delete p.x;delete p.y;s.warehouse.push(p);}s.sigils+=removed.length;s.expansions=s.expansions.filter(e=>allowed.has(e.pos));}
 return s;
}
export function migrateLegacy(old){
 const s=initialState();if(!old||!Array.isArray(old.items))return s;s.bag=[];s.warehouse=[];
 for(const [list,dest]of [[old.items,s.bag],[old.stash||[],s.warehouse]])for(const p of list){let remaining=Math.max(1,Math.trunc(p.level||1));let first=true;while(remaining>0){const item=createItem({id:first?p.id:uid(),kind:'part',type:p.type,mat:p.mat,tier:1,level:1+Math.floor((Math.min(50,remaining)-1)*9/49)});if(dest===s.bag&&first){item.x=p.x;item.y=p.y;s.bag.push(item);}else s.warehouse.push(item);remaining-=50;first=false;}}
 s.cells=[...old.cells];s.dust=old.dust||0;s.sigils=old.expansion||0;s.best=old.best||[0,0,0];s.clears=old.clears||[0,0,0];s.assemblies=(old.tools||[]).map(t=>({recipe:t.type,parts:t.parts}));s.templates[0]=capture('迁移编队',s.bag,s.cells,detect(s.bag,s.assemblies));return s;
}
export function load(storage){
 try{
  if(storage.getItem('nocturne-fresh-v6')){storage.removeItem('nocturne-fresh-v6');return initialState();}
  const current=storage.getItem('nocturne-save-v9')||storage.getItem('nocturne-save-v6')||storage.getItem('nocturne-save-v5')||storage.getItem('nocturne-save-v4');
  if(current)return hydrateState(JSON.parse(current));
  return migrateLegacy(JSON.parse(storage.getItem('nocturne-save-v1')||'null'));
 }catch{
  try{const raw=storage.getItem('nocturne-save-v9')||storage.getItem('nocturne-save-v6');if(raw)storage.setItem('nocturne-recovery-v9',raw);}catch{}
  const fresh=initialState();fresh.recoveryNotice=true;return fresh;
 }
}
export function save(storage,state){storage.setItem('nocturne-save-v9',JSON.stringify(state));}

export function seedExperimentalTemplate(s){
 if(s.templates[1])return;const pool=[...s.bag,...s.warehouse],used=new Set(),items=[];
 for(const[type,x,y]of EXPERIMENTAL_BLUEPRINT.slots){const p=pool.find(p=>p.kind==='part'&&p.type===type&&!used.has(p.id));if(!p)return;used.add(p.id);items.push(updateItem(p,{x,y}));}
 const assemblies=EXPERIMENTAL_BLUEPRINT.groups.map(g=>({recipe:g.recipe,parts:g.indices.map(i=>items[i].id)}));
 s.templates[1]=capture(EXPERIMENTAL_BLUEPRINT.name,items,s.baseCells||s.cells,detect(items,assemblies));
}
