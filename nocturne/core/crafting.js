import {recipesForHead} from './recipe-index.js?v=0.10';
import {RECIPES,PARTS,recipe,key} from './catalog.js?v=0.10';
import {footprint} from './inventory.js?v=0.10';
import {rawStats,finalizeStats} from './progression.js?v=0.10';
const rotate=([x,y,type],n)=>{for(let i=0;i<n;i++)[x,y]=[-y,x];return[x,y,type];};
export function detect(items,previous=[]){
 const atoms=items.filter(p=>p.kind==='part'&&!PARTS[p.type]?.standalone),at=new Map(atoms.map(p=>[key(p.x,p.y),p])),used=new Set(),result=[];
 for(const p of items.filter(p=>p.kind==='fused'))result.push({id:p.id,recipe:p.recipe,parts:[p.id],cells:footprint(p),level:p.level,tier:p.tier,mat:p.mat,fused:true,gems:p.gems,slots:p.slots,direction:p.components['nocturne:fusion']?.direction||[0,0]});
 const add=(r,parts)=>{parts.forEach(p=>used.add(p.id));result.push({id:parts.map(p=>p.id).sort().join(':'),recipe:r.id,parts:parts.map(p=>p.id),cells:parts.map(p=>[p.x,p.y]),level:Math.min(...parts.map(p=>p.level)),tier:parts[0].tier,mat:parts[0].mat,direction:parts.length>1?[Math.sign(parts[0].x-parts[1].x),Math.sign(parts[0].y-parts[1].y)]:[0,0],fused:false});};
 const candidate=(r,head,only)=>{for(let n=0;n<4;n++){const ps=r.shape.map(s=>{const[x,y,type]=rotate(s,n),p=at.get(key(head.x+x,head.y+y));return p?.type===type&&!used.has(p.id)&&(!only||only.has(p.id))?p:null;});if(ps.every(Boolean))return ps;}return null;};
 // Preserve legal assemblies, so a neighboring unrelated head cannot steal a handle.
 const reserved=new Set(previous.flatMap(t=>t.parts));
 for(const t of previous.filter(t=>!t.fused)){const old=atoms.filter(p=>t.parts.includes(p.id));if(old.length!==t.parts.length)continue;const head=old.find(p=>p.type===recipe(t.recipe)?.shape[0][2]);if(!head)continue;const r=recipe(t.recipe),ps=candidate(r,head,new Set(t.parts));if(ps){const upgrades=recipesForHead(head.type).filter(q=>q.priority>r.priority).map(q=>({r:q,ps:candidate(q,head)})),upgrade=upgrades.find(u=>u.ps&&u.ps.every(p=>t.parts.includes(p.id)||!reserved.has(p.id)));if(upgrade)add(upgrade.r,upgrade.ps);else add(r,ps);}}
 for(const r of [...new Set(atoms.flatMap(p=>recipesForHead(p.type)))].sort((a,b)=>b.priority-a.priority||a.id.localeCompare(b.id)))for(const head of atoms.filter(p=>p.type===r.shape[0][2]&&!used.has(p.id))){const ps=candidate(r,head);if(ps)add(r,ps);}
 return result;
}
export function buildCards(items,registry,previous=[],temporary={},combat=null){const tools=detect(items,previous);return tools.map(t=>{const raw={...t,...rawStats(t),effects:[]};const modified=registry.apply(raw,{items,tools,tool:t,temporary,combat});return{...t,...finalizeStats(modified),name:recipe(t.recipe).card,icon:recipe(t.recipe).icon};});}
