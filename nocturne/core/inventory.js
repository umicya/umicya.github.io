import {key} from './catalog.js?v=0.10';
import {mergeCompatible,mergeInstances} from './progression.js?v=0.10';
import {updateItem} from './components.js?v=0.10';
export function footprint(item){return(item.shape||[[0,0]]).map(([dx,dy])=>[item.x+dx,item.y+dy]);}
export function occupant(items,x,y){return items.find(p=>footprint(p).some(([a,b])=>a===x&&b===y));}
export function frontier(cells){const s=new Set(cells),f=new Set();for(const c of cells){const[x,y]=c.split(',').map(Number);for(const[dx,dy]of [[0,1],[1,0],[0,-1],[-1,0]])if(!s.has(key(x+dx,y+dy)))f.add(key(x+dx,y+dy));}return[...f];}
export function validate(items,cells){const allowed=new Set(cells),used=new Set(),ids=new Set();for(const item of items){if(ids.has(item.id))throw Error('物件身份重复');ids.add(item.id);for(const[x,y]of footprint(item)){const k=key(x,y);if(!allowed.has(k))throw Error('装备超出已解锁空间');if(used.has(k))throw Error('装备重叠');used.add(k);}}return true;}
const place=(p,where)=>{const q=updateItem(p);delete q.x;delete q.y;if(where)Object.assign(q,where);return q;};
export function transfer(bag,warehouse,cells,from,to){
 const lists={bag:bag.map(p=>updateItem(p)),warehouse:warehouse.map(p=>updateItem(p))};if(!lists[from.source]||!lists[to.source])throw Error('无效区域');
 const ai=lists[from.source].findIndex(p=>p.id===from.id),a=lists[from.source][ai];if(!a)throw Error('物件不存在');
 let b,pos;if(to.source==='bag'){const[x,y]=to.pos.split(',').map(Number);pos={x,y};b=occupant(lists.bag,x,y);}else{if(to.pos){const[x,y]=to.pos.split(',').map(Number);pos={x,y};b=occupant(lists.warehouse,x,y);}else b=lists.warehouse.find(p=>p.id===to.id);}
 if(a.id===b?.id){if(!pos||(a.x===pos.x&&a.y===pos.y))return{bag,warehouse,action:'none'};b=undefined;}
 if(mergeCompatible(a,b)){
   const {merged,remainder}=mergeInstances(a,b);lists[to.source][lists[to.source].findIndex(p=>p.id===b.id)]=merged;
   if(remainder)lists[from.source][lists[from.source].findIndex(p=>p.id===a.id)]=remainder;else lists[from.source].splice(ai,1);
   validate(lists.bag,cells);return{bag:lists.bag,warehouse:lists.warehouse,action:'merge',level:merged.level,remainder:remainder?.level||0};
 }
 if(b){const bi=lists[to.source].findIndex(p=>p.id===b.id);lists[from.source][ai]=place(b,Number.isFinite(a.x)?{x:a.x,y:a.y}:null);lists[to.source][bi]=place(a,Number.isFinite(b.x)?{x:b.x,y:b.y}:pos);}
 else{lists[from.source].splice(ai,1);lists[to.source].push(place(a,pos));}
 validate(lists.bag,cells);return{bag:lists.bag,warehouse:lists.warehouse,action:b?'swap':'move'};
}

export function adjacentCells(p){const self=new Set(footprint(p).map(String)),out=new Map();for(const[x,y]of footprint(p))for(const[dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const pos=[x+dx,y+dy];if(!self.has(String(pos)))out.set(String(pos),pos);}return[...out.values()];}
