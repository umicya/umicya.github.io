import {makePart,uid} from '../../core/catalog.js?v=0.10';
import {hydrateItem,updateItem,component} from '../../core/components.js?v=0.10';
import {special} from '../../core/special-items.js?v=0.10';
export function makeSpecial(id,type,shape=[[0,0]]){const p=makePart(type);p.components['rpg:special']={id};p.components['nocturne:identity']={id};p.components['nocturne:merge']={source:false,target:false};if(type==='prism')p.components['nocturne:aura']=null;p.shape=shape;return p;}
export function allParts(items){return items.flatMap(root=>[root,...(component(root,'nocturne:fusion')?.parts||[]).map(hydrateItem)]);}
export function updateParts(items,fn){return items.map(root=>{let next=fn(updateItem(root));const fusion=component(next,'nocturne:fusion');if(fusion)next.components['nocturne:fusion']={...fusion,parts:fusion.parts.map(p=>fn(hydrateItem(p)))};return next;});}
export const editable=s=>{if(s.combat)throw Error('战斗中');};
export const owned=(s,id)=>[...s.bag,...(!s.run?s.warehouse:[])].find(p=>p.id===id);
// Replace acquired provenance, rather than refunding consumed reagents on extraction.
export function consume(s,item){
 if(s.run){if(!s.run.acquired.some(p=>p.id===item.id))throw Error('局内只能消耗本次拾取的物品');s.run.acquired=s.run.acquired.filter(p=>p.id!==item.id);}
 s.bag=s.bag.filter(p=>p.id!==item.id);if(!s.run)s.warehouse=s.warehouse.filter(p=>p.id!==item.id);
}
export function placeAtSource(s,source,outputs){
 const inBag=s.bag.some(p=>p.id===source.id),x=source.x,y=source.y;
 consume(s,source);
 outputs.forEach((p,i)=>{if(inBag)s.bag.push(updateItem(p,{x:x+i,y}));else s.warehouse.push(p);if(s.run)s.run.acquired.push(updateItem(p));else s.newItems.push(p.id);});
}
export const isSpecial=(p,id)=>special(p)?.id===id;

export function rememberGrowth(s,item){if(s.run){s.run.rpgGrowth||={};s.run.rpgGrowth[item.id]=updateItem(item);}}
export function installGrowthCommit(game,ids){return game.registerHook('finish:restored',(s,{success,run})=>{if(!success)return;const apply=p=>{const patch=run.rpgGrowth?.[p.id];return patch&&ids.includes(special(patch)?.id)?updateItem(p,{components:patch.components}):p;};s.bag=s.bag.map(apply);s.warehouse=s.warehouse.map(apply);s.result.items=s.result.items.map(apply);});}
export {adjacentCells as neighbors} from '../../core/inventory.js?v=0.10';
