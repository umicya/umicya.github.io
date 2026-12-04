import {recipesById} from './recipe-index.js?v=0.10';
import {specialDefinition} from './special-items.js?v=0.10';
import {createItem} from './components.js?v=0.10';
export {MATERIALS,PARTS,TIERS,RECIPES,GEMS,LEGACY_IDENTITIES} from './definitions.js?v=0.10';
import {MATERIALS,PARTS,TIERS,RECIPES,GEMS,LEGACY_IDENTITIES} from './definitions.js?v=0.10';
export const ZONES=[
 {name:'余烬庭院',en:'THE ASHEN COURT',art:'guardian',tier:1,hp:35,atk:8,hpStep:5,atkStep:.8,bossHp:110,bossAtk:15,armor:0,reward:6,enemies:['失誓守卫','空壳侍从','残烛执事'],boss:'失誓领主'},
 {name:'烬火回廊',en:'EMBER CLOISTER',art:'moth',tier:2,hp:49,atk:11,hpStep:6,atkStep:1,bossHp:140,bossAtk:19,armor:1,reward:10,enemies:['烬翼飞蛾','燃尽祷者','余火之影'],boss:'烬翼母神'},
 {name:'无声星渊',en:'THE SILENT ABYSS',art:'watcher',tier:3,hp:58,atk:13,hpStep:8,atkStep:1.3,bossHp:170,bossAtk:23,armor:2,reward:15,enemies:['无声观测者','裂隙之瞳','迷途星使'],boss:'星渊之主'}
];
export const recipe=id=>recipesById.get(id);
export const key=(x,y)=>`${x},${y}`;
export const uid=()=>crypto.randomUUID();
export function itemName(p){const special=specialDefinition(p);if(special)return special.name(p);if(p.kind==='stone')return '熔铸石';if(p.kind==='gem')return GEMS[p.gemId].name;if(p.kind==='fused')return recipe(p.recipe).name;if(PARTS[p.type].identity)return PARTS[p.type].name;return `${p.tier>1?TIERS[p.tier-1].name:''}${MATERIALS[p.mat].name}${PARTS[p.type].name}`;}
export function makePart(type='disk',mat='iron',tier=1,level=1){return createItem({id:uid(),kind:'part',type:LEGACY_IDENTITIES[type]?.[tier-1]||type,mat,tier:1,level});}

