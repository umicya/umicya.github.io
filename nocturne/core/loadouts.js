import {updateItem,component} from './components.js?v=0.10';
import {validate,footprint} from './inventory.js?v=0.10';
export function capture(name,items,cells,tools){return{name:name.slice(0,24),cells:[...cells],slots:items.map(p=>({specialId:component(p,'nocturne:identity')?.id,preferredId:p.id,kind:p.kind,type:p.type,mat:p.mat,tier:p.tier,recipe:p.recipe,level:p.level,shape:p.shape,gemIds:p.gems.map(g=>g.gemId),capacity:p.slots,x:p.x,y:p.y})),assemblies:tools.filter(t=>!t.fused).map(t=>({recipe:t.recipe,slots:t.parts.map(id=>items.findIndex(p=>p.id===id))}))};}
const match=(p,r)=>component(p,'nocturne:identity')?.id===r.specialId&&p.kind===r.kind&&p.type===r.type&&p.mat===r.mat&&p.tier===r.tier&&p.recipe===r.recipe&&JSON.stringify(p.gems.map(g=>g.gemId))===JSON.stringify(r.gemIds||[])&&p.slots===(r.capacity||0)&&JSON.stringify(p.shape)===JSON.stringify(r.shape);
export function planLoadout(items,warehouse,cells,template,{force=false}={}){
 const pool=[...items,...warehouse],used=new Set(),missing=[],selected=[];
 for(const[i,r]of template.slots.entries()){
  const p=pool.filter(p=>!used.has(p.id)&&match(p,r)).sort((a,b)=>(b.id===r.preferredId)-(a.id===r.preferredId)||b.level-a.level)[0];
  if(!p){missing.push(i);continue;}used.add(p.id);selected.push(updateItem(p,{x:r.x,y:r.y}));
 }
 const missingCells=template.cells.filter(k=>!cells.includes(k));let conflict=false;
 try{if(!missing.length)validate(selected,cells);}catch{conflict=true;}
 if(missing.length||(!force&&(missingCells.length||conflict)))return{ok:false,missing,missingCells,conflict};
 let bag=selected,assemblies=template.assemblies.map(t=>({recipe:t.recipe,parts:t.slots.map(i=>selected[i].id)})),overflow=[];
 if(force){
  bag=[];const claimed=new Set(),units=[];
  for(const group of template.assemblies){const ps=group.slots.map(i=>selected[i]);if(ps.some(p=>claimed.has(p.id)))continue;ps.forEach(p=>claimed.add(p.id));units.push(ps);}
  for(const p of selected)if(!claimed.has(p.id))units.push([p]);
  units.sort((a,b)=>b.reduce((n,p)=>n+p.shape.length,0)-a.reduce((n,p)=>n+p.shape.length,0));
  const positions=cells.map(k=>k.split(',').map(Number)).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
  for(const unit of units){const minx=Math.min(...unit.map(p=>p.x)),miny=Math.min(...unit.map(p=>p.y));let placed=null;
   for(const[x,y]of positions){const candidate=unit.map(p=>updateItem(p,{x:x+p.x-minx,y:y+p.y-miny}));try{validate([...bag,...candidate],cells);placed=candidate;break;}catch{}}
   if(placed)bag.push(...placed);else overflow.push(...unit);
  }
  const inside=new Set(bag.map(p=>p.id));assemblies=assemblies.filter(t=>t.parts.every(id=>inside.has(id)));used.clear();bag.forEach(p=>used.add(p.id));
 }
 validate(bag,cells);
 const rest=pool.filter(p=>!used.has(p.id)).map(p=>{const q=updateItem(p);delete q.x;delete q.y;return q;});
 return{ok:true,bag,warehouse:rest,assemblies,overflow:overflow.length,replacements:bag.filter(p=>{const slot=template.slots.find(r=>r.preferredId===p.id);return!slot||slot.level!==p.level;}).length};
}
