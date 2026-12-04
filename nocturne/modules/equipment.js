import {EffectRegistry} from '../core/registry.js?v=0.10';
import {GEMS,uid} from '../core/catalog.js?v=0.10';
import {component,createItem,updateItem,hydrateItem} from '../core/components.js?v=0.10';
export const auraModule = {id:'adjacency-aura',order:10,apply(card,{items,tool}) {
  const emitters = items.filter(p => component(p,'nocturne:aura') && tool.cells.some(([x,y]) => Math.abs(x-p.x)+Math.abs(y-p.y) === 1));
  if (!emitters.length) return card;
  const bonus = Math.max(...emitters.map(p => component(p,'nocturne:aura').multiplier*(1+(p.level-1)/9)));
  return {...card,damage:card.damage*(1+bonus),block:card.block*(1+bonus),effects:[...card.effects,`共鸣 +${Math.round(bonus*100)}%`]};
}};
export const gemModule = {id:'socket-gems',order:20,apply(card,{tool}) {
  let next = card;
  for (const gem of tool.gems || []) {
    const g = GEMS[gem.gemId];
    if (g) next = {...next,[g.stat]:(next[g.stat]||0)+g.value,effects:[...next.effects,`${g.name} +${g.value}`]};
  }
  return next;
}};
export const temporaryModule = {id:'expedition-runes',order:30,apply(card,{temporary}) {
  return {...card,damage:card.damage?card.damage+(temporary.damage||0):0,block:card.block?card.block+(temporary.block||0):0};
}};
export function defaultRegistry() {
  const registry = new EffectRegistry();
  [auraModule,gemModule,temporaryModule,combatModifierModule].forEach(m => registry.install(m));
  return registry;
}
export const socketCount = level => Math.min(3,1+Math.floor((level-1)/3));
export function fuse(tool,items,stone) {
  if (tool.fused) throw Error('已经熔铸');
  if (stone?.kind !== 'stone') throw Error('需要熔铸石');
  const selected = tool.parts.map(id => items.find(p => p.id === id));
  const x = Math.min(...selected.map(p=>p.x)), y = Math.min(...selected.map(p=>p.y));
  const fused = createItem({id:uid(),kind:'fused',recipe:tool.recipe,mat:tool.mat,tier:tool.tier,level:tool.level,x,y,shape:selected.map(p=>[p.x-x,p.y-y]),components:{
    'nocturne:socket':{capacity:socketCount(stone.level),gems:[]},
    'nocturne:fusion':{stoneLevel:stone.level,direction:tool.direction,parts:selected.map(p=>{const q=updateItem(p);delete q.x;delete q.y;return q;})}
  }});
  return {fused,items:[...items.filter(p=>!tool.parts.includes(p.id)),fused]};
}
export function socket(item,gem) {
  if (item.kind !== 'fused') throw Error('需要熔铸装备');
  if (item.gems.length >= item.slots) throw Error('宝石槽已满');
  if (gem.kind !== 'gem') throw Error('需要宝石');
  const next = updateItem(item);
  next.components['nocturne:socket'] = {capacity:item.slots,gems:[...item.gems,updateItem(gem)]};
  return next;
}

// A fused item is a fixed spatial aggregate; its constituent instances keep their levels.
export function fusedParts(item) {
  const saved = component(item,'nocturne:fusion')?.parts;
  return saved?.length ? saved.map(hydrateItem) : [];
}
export function withFusedParts(item,parts) {
  const next=updateItem(item,{level:Math.min(...parts.map(p=>p.level))});
  next.components['nocturne:fusion']={...component(item,'nocturne:fusion'),parts:parts.map(p=>updateItem(p))};
  return next;
}

export const combatModifierModule={id:'combat-modifiers',order:40,apply(card,{combat,tool}){
 if(!combat)return card;let next={...card};
 for(const bucket of [combat.modifiers,combat.roundModifiers])for(const[stat,value]of Object.entries(bucket?.[tool.id]||{}))next[stat]=(next[stat]||0)+value;
 return next;
}};
