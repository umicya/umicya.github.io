import {MATERIALS} from './definitions.js?v=0.10';
import {TIERS,recipe} from './catalog.js?v=0.10';
import {updateItem,component} from './components.js?v=0.10';
export const MAX_LEVEL=10;
export const clampLevel=n=>Math.max(1,Math.min(MAX_LEVEL,Math.trunc(Number(n)||1)));
export const levelMultiplier=level=>1+(clampLevel(level)-1)/9;
export function rawStats(tool){
 const r=recipe(tool.recipe),factor=levelMultiplier(tool.level),s={damage:0,block:0,burn:0,heal:0,weak:0,draw:0,energy:0,poison:0,cost:r.cost,healTarget:r.healTarget||'caster'};
 for(const[k,v]of Object.entries(r.stats))s[k]=v*(['draw','energy'].includes(k)?1:factor);
 for(const effect of MATERIALS[tool.mat].effects||[])if(!effect.when||(effect.when==='attack'&&s.damage)||(effect.when==='guard'&&s.block)){s[effect.stat]=(s[effect.stat]||0)+effect.value;if(effect.target&&effect.stat==='heal')s.healTarget=effect.target;}
 return s;
}
export function finalizeStats(s){const result={...s};for(const k of ['damage','block','burn','heal','weak','draw','energy','poison'])result[k]=Math.floor(Math.max(0,result[k]||0)+1e-9);return result;}
export function mergeCompatible(a,b){return a&&b&&a.id!==b.id&&a.kind===b.kind&&a.type===b.type&&a.mat===b.mat&&a.tier===b.tier&&a.recipe===b.recipe&&a.kind!=='gem'&&component(a,'nocturne:merge')?.source!==false&&component(b,'nocturne:merge')?.target!==false&&a.kind!=='fused'&&a.gems.length===0&&b.gems.length===0&&(a.kind!=='fused'||(a.slots===b.slots&&JSON.stringify(a.shape)===JSON.stringify(b.shape)));}
export function mergeInstances(source,target){if(!mergeCompatible(source,target))throw Error('物件身份与材质必须相同；镶嵌装备不能合并');if(target.level>=10)throw Error('目标已满级');const total=source.level+target.level,merged=updateItem(target,{level:Math.min(10,total)});for(const stat of ['power','toughness'])if(source[stat]!==undefined||target[stat]!==undefined)merged[stat]=Math.max(source[stat]||0,target[stat]||0);return{merged,remainder:total>10?updateItem(source,{level:total-10}):null};}
