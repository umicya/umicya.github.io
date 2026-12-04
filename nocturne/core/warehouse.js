import {updateItem} from './components.js?v=0.10';
import {footprint} from './inventory.js?v=0.10';

// Retain valid placement. Reflow conflicts after the preserved tail; sorting compacts.
export function arrangeWarehouse(items,columns=8,{compact=false}={}) {
  if(!Number.isInteger(columns)||columns<4||columns>20)throw Error('无效仓库列数');
  const occupied=new Set(),placed=[],pending=[];
  const fits=p=>footprint(p).every(([x,y])=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<columns&&y>=0&&!occupied.has(`${x},${y}`));
  const put=p=>{footprint(p).forEach(([x,y])=>occupied.add(`${x},${y}`));placed.push(p);};
  for(const original of items){const p=updateItem(original);const xs=p.shape.map(([x])=>x);if(Math.max(...xs)-Math.min(...xs)+1>columns)throw Error('物件超出仓库宽度');if(!compact&&fits(p))put(p);else pending.push(p);}
  let tail=compact?0:placed.reduce((n,p)=>Math.max(n,...footprint(p).map(([,y])=>y+1)),0);
  for(const p of pending){let found=false;for(let y=compact?0:tail;!found;y++)for(let x=0;x<columns;x++){const next=updateItem(p,{x,y});if(fits(next)){put(next);found=true;break;}}}
  const order=new Map(items.map((p,i)=>[p.id,i]));
  return placed.sort((a,b)=>order.get(a.id)-order.get(b.id));
}
export const warehouseRows=items=>Math.max(0,...items.flatMap(p=>footprint(p).map(([,y])=>y+1)))+1;
export function sortWarehouse(items,columns){
  const sorted=[...items].sort((a,b)=>a.kind.localeCompare(b.kind)||b.tier-a.tier||a.mat.localeCompare(b.mat)||a.type.localeCompare(b.type)||b.level-a.level||a.id.localeCompare(b.id));
  return arrangeWarehouse(sorted,columns,{compact:true});
}
