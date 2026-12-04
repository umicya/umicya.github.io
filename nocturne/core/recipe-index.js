import {PARTS,RECIPES,MATERIALS} from './definitions.js?v=0.10';
export const recipesById=new Map(RECIPES.map(r=>[r.id,r]));
const reverse=new Map(),heads=new Map(),grams=new Map();
const text=r=>[r.name,r.card,...r.shape.flatMap(p=>[PARTS[p[2]].name,...(!PARTS[p[2]].identity?Object.values(MATERIALS).map(m=>m.name+PARTS[p[2]].name):[])])].join(' ').toLowerCase();
for(const r of RECIPES){
 for(const type of new Set(r.shape.map(p=>p[2]))){if(!reverse.has(type))reverse.set(type,[]);reverse.get(type).push(r);}
 const head=r.shape[0][2];if(!heads.has(head))heads.set(head,[]);heads.get(head).push(r);
 for(const c of new Set(text(r))){if(!grams.has(c))grams.set(c,new Set());grams.get(c).add(r.id);}
}
export const recipesForPart=type=>reverse.get(type)||[];
export const recipesForHead=type=>heads.get(type)||[];
export function searchRecipes(query='',type=null){
 const q=query.trim().toLowerCase();let ids=null;
 if(type)ids=new Set(recipesForPart(type).map(r=>r.id));
 for(const c of new Set(q)){const hit=grams.get(c)||new Set();ids=ids?new Set([...ids].filter(id=>hit.has(id))):new Set(hit);if(!ids.size)return[];}
 return(ids?[...ids].map(id=>recipesById.get(id)):RECIPES).filter(r=>!q||q.split(/\s+/).every(token=>text(r).includes(token)));
}
