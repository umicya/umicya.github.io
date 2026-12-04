import {createEnemies} from './enemies.js?v=0.10';
import {DEFAULT_ENEMY_COMMANDS,LOOT_TABLE} from './definitions.js?v=0.10';
import {ZONES,PARTS,GEMS,makePart,createItem,uid} from './public-api.js?v=0.10';
export function generateRoute(zone,rng=Math.random){const camp=3+Math.floor(rng()*2);return{id:uid(),zone,index:0,status:'active',ground:[],acquired:[],dust:0,sigils:0,temporary:{damage:0,block:0},nodes:Array.from({length:7},(_,i)=>({kind:i===6?'boss':i===camp?'camp':i===2||i===5?'elite':'battle',variant:Math.floor(rng()*3),roll:rng()}))};}
export function atExit(run){return run?.status==='active'&&[2,4,6].includes(run.index);}
export function encounter(run){const z=ZONES[run.zone],n=run.nodes[run.index],elite=n.kind==='elite',boss=n.kind==='boss',hp=Math.floor((boss?z.bossHp:z.hp+z.hpStep*run.index)*(elite?1.25:1)*(.95+n.roll*.1));const base={commands:structuredClone(z.commands||DEFAULT_ENEMY_COMMANDS),name:boss?z.boss:z.enemies[n.variant],hp,maxHp:hp,atk:Math.ceil(boss?z.bossAtk:(z.atk+z.atkStep*run.index)*(elite?1.15:1)),armor:z.armor+(boss?1:0),art:z.art,kind:n.kind};return{...base,enemies:createEnemies(run,base)};}
export function lootReward(run,rng=Math.random){
 const z=ZONES[run.zone],node=run.nodes[run.index],loot=[];const level=Math.min(10,1+run.zone+Math.floor(run.index/2)+(node.kind==='elite'?1:0));
 const pick=entries=>{const total=entries.reduce((n,[,weight])=>n+weight,0);let roll=rng()*total;for(const[id,weight]of entries){roll-=weight;if(roll<0)return id;}return entries.at(-1)[0];};
 const part=()=>{const pool=Object.entries(LOOT_TABLE.partWeights).filter(([id])=>PARTS[id].depth<=run.zone+(node.kind==='boss'?1:0)),type=pick(pool);return makePart(type,'iron',1,level);};
 for(let i=0;i<(LOOT_TABLE.partCounts[node.kind]||1);i++)loot.push(part());
 if(node.kind==='boss'||rng()<LOOT_TABLE.gemChance)loot.push(createItem({id:uid(),kind:'gem',gemId:pick(Object.keys(GEMS).map(id=>[id,1]))}));
 if(node.kind==='boss'||rng()<LOOT_TABLE.stoneChance)loot.push(createItem({id:uid(),kind:'stone',level:Math.min(10,1+run.zone*3+Math.floor(run.index/2))}));
 return{loot,dust:z.reward+(node.kind==='elite'?4:0),sigils:1};
}
