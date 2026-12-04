import {PARTS,RECIPES} from './definitions.js?v=0.10';
import {searchRecipes} from './recipe-index.js?v=0.10';
export const ROLE_NAMES={disk:'圆片',rod:'握柄',core:'晶石',blade:'剑刃',arc:'弓身',string:'弦',leaf:'药叶',fang:'毒牙',bell:'钟',gear:'齿轮',crystal:'棱晶',mirror:'镜片',horse:'马',cart:'车'};
const groups=new Map(),reverse=new Map();
for(const r of RECIPES){
 const shape=r.shape.map(([x,y,type])=>[x,y,PARTS[type].family||type]);
 const id=JSON.stringify(shape);if(!groups.has(id))groups.set(id,{id:'pattern-'+groups.size,name:shape.map(p=>ROLE_NAMES[p[2]]||PARTS[p[2]].name).join(' + '),shape,icon:PARTS[shape[0][2]].icon,members:[]});
 const group=groups.get(id);group.members.push(r.id);
 for(const type of new Set(r.shape.map(p=>p[2]))){if(!reverse.has(type))reverse.set(type,new Set());reverse.get(type).add(group);}
}
export const RECIPE_GROUPS=[...groups.values()];
export const groupsForPart=type=>[...(reverse.get(type)||[])];
export const recipeGroup=id=>RECIPE_GROUPS.find(g=>g.id===id);
export function searchRecipeGroups(query='',type=null){
 const q=query.trim().toLowerCase(),hits=new Set(searchRecipes(q,type).map(r=>r.id));
 return(type?groupsForPart(type):RECIPE_GROUPS).filter(g=>!q||g.name.toLowerCase().includes(q)||g.members.some(id=>hits.has(id)));
}
export const collectedCards=(journal,query='',type=null,groupId=null)=>{
 const unlocked=new Set(journal.recipes),group=groupId?recipeGroup(groupId):null;
 return searchRecipes(query,type).filter(r=>unlocked.has(r.id)&&(!group||group.members.includes(r.id)));
};
