import {registerSpecial,special} from '../../core/special-items.js?v=0.10';
import {detect} from '../../core/crafting.js?v=0.10';
import {makeSpecial,allParts,updateParts,isSpecial} from './shared.js?v=0.10';
export const makeNameless=()=>{const p=makeSpecial('nameless','blade');p.components['nocturne:merge'].target=true;return p;};
export function installNameless(game){
 const remove=[registerSpecial({icon:'blade',make:makeNameless,id:'nameless',name:p=>special(p).awakened?'归名之刃':'失名者的佩剑',category:'component',lore:'剑身上的名字被锈色掩住，只有战斗能唤回它的主人。',description:p=>`以此剑构成的卡牌击败三种不同敌人，并成功撤离。铭文 ${Math.min(3,special(p).kills?.length||0)}/3${special(p).awakened?' · 已归名：以此剑击败敌人，额外恢复 2 生命。':''}`})];
 remove.push(game.registerHook('enemy:defeated',(s,{enemy})=>{
  const hit=[...enemy.events].reverse().find(e=>e.type==='stat'&&e.stat==='damage'&&e.target==='enemy'&&e.nextHp===0);
  const tool=detect(s.bag,s.assemblies).find(t=>t.id===hit?.source);if(!tool)return;
  const roots=s.bag.filter(p=>tool.parts.includes(p.id)),blades=allParts(roots).filter(p=>isSpecial(p,'nameless'));
  for(const blade of blades){const data=special(blade),kills=[...new Set([...(data.kills||[]),enemy.name])].slice(0,3);s.run.rpgProgress||={};s.run.rpgProgress[blade.id]={...data,kills,awakened:kills.length>=3};if(data.awakened){const previousHp=s.hp;s.hp=Math.min(s.maxHp,s.hp+2);const event={seq:++enemy.sequence,turn:enemy.turn,phase:enemy.phase,type:'stat',source:blade.id,target:'player',stat:'heal',amount:s.hp-previousHp,previousHp,nextHp:s.hp,previousBlock:enemy.block,nextBlock:enemy.block,maxHp:s.maxHp,presentation:'heal'};enemy.events.push(event);enemy.recentEvents.push(event);}}
  s.bag=updateParts(s.bag,p=>{if(s.run.rpgProgress?.[p.id])p.components['rpg:special']=s.run.rpgProgress[p.id];return p;});
 }));
 remove.push(game.registerHook('finish:restored',(s,{success,run})=>{
  if(!success)return;const apply=p=>{if(run.rpgProgress?.[p.id])p.components['rpg:special']=run.rpgProgress[p.id];return p;};s.bag=updateParts(s.bag,apply);s.warehouse=updateParts(s.warehouse,apply);s.result.items=updateParts(s.result.items,apply);
 }));
 remove.push(game.registerHook('battle:won',(_s,{reward,rng,kind})=>{if(rng()<(kind==='boss'?.3:.09))reward.loot.push(makeNameless());}));
 return()=>remove.reverse().forEach(fn=>fn());
}
