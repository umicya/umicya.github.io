import {specialDefinition} from '../core/special-items.js?v=0.10';
import {component} from '../core/components.js?v=0.10';
import {detect} from '../core/crafting.js?v=0.10';
import {adjacentCells as neighbors} from '../core/inventory.js?v=0.10';
export function auraPreview(state,item,source='bag'){
 const def=specialDefinition(item);let preview=def?.auraPreview?.(state,item);
 if(!preview&&(component(item,'nocturne:aura')||(component(item,'nocturne:traits')?.entries||[]).some(t=>t.op==='neighbor_mod')))preview={cells:neighbors(item),label:'四向邻接'};
 if(!preview)return null;
 const cells=[...new Map(preview.cells.map(p=>[String(p),p])).values()];
 const cards=source==='bag'?detect(state.bag,state.assemblies).filter(t=>t.cells.some(([x,y])=>cells.some(([a,b])=>a===x&&b===y))).map(t=>t.id):[];
 return{...preview,cells,cards,source};
}
