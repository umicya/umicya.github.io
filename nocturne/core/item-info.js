import {component} from './components.js?v=0.10';
import {levelMultiplier} from './progression.js?v=0.10';
import {recipesById} from './recipe-index.js?v=0.10';
import {specialDefinition} from './special-items.js?v=0.10';
import {PARTS,GEMS,MATERIALS,RECIPES,ITEM_CATEGORIES,SPECIAL_ITEMS} from './definitions.js?v=0.10';
const statNames={damage:'攻击',block:'护盾',burn:'灼烧',heal:'治疗',weak:'削弱',draw:'抽牌',energy:'能量',poison:'中毒'};
export function itemInfo(item){
 const special=specialDefinition(item);if(special)return{category:special.category,categoryName:ITEM_CATEGORIES[special.category],lore:special.lore,functionText:special.description(item)};
 const def=item.kind==='part'?PARTS[item.type]:item.kind==='gem'?GEMS[item.gemId]:SPECIAL_ITEMS[item.kind];
 const category=def.category;const traits=component(item,'nocturne:traits')?.entries||[];const traitText=traits.map(t=>`${t.event==='player:start'?'回合开始':'回合结束'}：${t.op==='neighbor_mod'?'邻接卡牌':t.stat==='damage'?'自身受到':'自身'}${statNames[t.stat]||t.stat} ${t.stat==='damage'&&t.op==='entity_stat'?'':'+'}${Math.floor((t.amount||0)*levelMultiplier(item.level))}${t.scope==='combat'?'，本场累加':t.scope==='round'?'，仅本轮':''}。`).join('');
 return{category,categoryName:ITEM_CATEGORIES[category],lore:def.lore,functionText:item.kind==='gem'?`镶嵌：${statNames[def.stat]} +${def.value}，镶嵌后不可取下。`:(traitText||def.functionText)+(item.kind==='part'&&!def.standalone?`基础强度 ${def.power||0}。`:'')+(item.kind==='part'&&!PARTS[item.type].standalone?(MATERIALS[item.mat].functionText||''):'')};
}
export function recipeInfo(id){
 const r=recipesById.get(id);
 return{categoryName:'构筑装备',lore:r.lore||`以${r.shape.map(p=>PARTS[p[2]].name).join('、')}构成的${r.name}，是旧庭工坊流传下来的制式。`,functionText:`提供「${r.card}」。${r.description||''}`};
}
export function matchesItemFilter(item,filter){
 if(filter==='all')return true;
 if(filter.startsWith('category:'))return itemInfo(item).category===filter.slice(9);
 return filter==='gems'?item.kind==='gem':filter==='fused'||filter==='stone'?item.kind===filter:item.type===filter;
}
