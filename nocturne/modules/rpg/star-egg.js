import {itemViews} from '../../core/turns.js?v=0.10';
import {registerSpecial,special} from '../../core/special-items.js?v=0.10';
import {PARTS} from '../../core/catalog.js?v=0.10';
import {occupant} from '../../core/inventory.js?v=0.10';
import {levelMultiplier} from '../../core/progression.js?v=0.10';
import {makeSpecial,editable,neighbors,rememberGrowth,installGrowthCommit} from './shared.js?v=0.10';
export const makeEgg=()=>{const p=makeSpecial('star-egg','prism');p.components['rpg:special'].heat=0;return p;};
const forms={fire:'赤烬星兽',void:'夜辉星兽',neutral:'守望星兽'};
const space=(s,p)=>[[1,0],[0,1],[-1,0],[0,-1]].find(([dx,dy])=>s.cells.includes(`${p.x+dx},${p.y+dy}`)&&!occupant(s.bag,p.x+dx,p.y+dy));
export const companionAura=p=>({cells:neighbors(p),label:special(p).form==='fire'?`攻击 +${Math.round(15*levelMultiplier(p.level))}%（无攻击时 +${Math.floor(6*levelMultiplier(p.level))}）` :special(p).form==='void'?`治疗 +${Math.floor(3*levelMultiplier(p.level))}`:`护盾 +${Math.round(20*levelMultiplier(p.level))}%（无护盾时 +${Math.floor(4*levelMultiplier(p.level))}）`});
export function installStarEgg(game){
 const remove=[registerSpecial({id:'star-egg',make:makeEgg,icon:'core',name:()=> '尚未出生的星卵',category:'treasure',lore:'薄壳中有一枚星辰，正等待第一声心跳。',description:p=>`温度 ${special(p).heat||0}/4。胜利 +1，邻接火元素再 +1；火与幽影接触决定分支。出发星卵撤离后孵化，本局拾取可局内孵化；需相邻空格。`,actions:(s,p)=>[{label:'孵化',command:'rpg:egg-hatch',payload:{id:p.id},confirmation:'星卵将变为占两格的星兽，确认孵化？',disabled:!!s.combat||!s.bag.includes(p)||(special(p).heat||0)<4||!space(s,p)||!!s.run&&!s.run.acquired.some(q=>q.id===p.id)}]})];
 remove.push(registerSpecial({id:'star-companion',icon:'core',name:p=>forms[special(p).form]||forms.neutral,category:'relic',lore:'它记得孵化时的那道光，也记得与你同行的路。',description:p=>`四向邻接：${companionAura(p).label}。共同赢得三场战斗提升 1 级，最高 10；成功撤离后保留。羁绊 ${special(p).bonds||0}/27。`,auraPreview:(_s,p)=>companionAura(p)}));
 remove.push(installGrowthCommit(game,['star-egg','star-companion']));
 remove.push(game.registerHook('battle:won',(s,{reward,rng,kind})=>{
  for(const p of s.bag){const data=special(p);if(data?.id==='star-egg'){const around=neighbors(p),near=itemViews(s.bag).filter(q=>q.rootId!==p.id&&around.some(([x,y])=>x===q.x&&y===q.y)).map(q=>q.item),fire=near.some(q=>q.mat==='ember'||PARTS[q.type]?.element==='fire'),dark=near.some(q=>q.mat==='void'||PARTS[q.type]?.element==='star');data.heat=Math.min(4,(data.heat||0)+1+(fire?1:0));data.fire=(data.fire||0)+(fire?1:0);data.void=(data.void||0)+(dark?1:0);rememberGrowth(s,p);}else if(data?.id==='star-companion'){data.bonds=Math.min(27,(data.bonds||0)+1);p.level=Math.min(10,1+Math.floor(data.bonds/3));rememberGrowth(s,p);}}
  if(rng()<(kind==='boss'?.22:.045))reward.loot.push(makeEgg());
 }));
 remove.push(game.registerCommand('rpg:egg-hatch',(s,{id})=>{editable(s);const p=s.bag.find(p=>p.id===id),data=special(p);if(data?.id!=='star-egg'||(data.heat||0)<4)throw Error('星卵尚未成熟');if(s.run&&!s.run.acquired.some(q=>q.id===id))throw Error('出发星卵需撤离后孵化');const dir=space(s,p);if(!dir)throw Error('需要相邻空格');const form=(data.fire||0)>(data.void||0)?'fire':data.void?'void':'neutral';p.components['rpg:special']={id:'star-companion',form,bonds:0};p.components['nocturne:identity']={id:'star-companion:'+form};p.shape=[[0,0],dir];rememberGrowth(s,p);return{form};}));
 remove.push(game.registry.install({id:'rpg:star-companion',order:12,apply(card,{items,tool}){const buffs={damage:0,block:0,heal:0};for(const p of items)if(special(p)?.id==='star-companion'&&companionAura(p).cells.some(([x,y])=>tool.cells.some(([a,b])=>a===x&&b===y))){const n=levelMultiplier(p.level),form=special(p).form;if(form==='fire')buffs.damage=Math.max(buffs.damage,.15*n);else if(form==='void')buffs.heal=Math.max(buffs.heal,Math.floor(3*n));else buffs.block=Math.max(buffs.block,.2*n);}return{...card,damage:card.damage*(1+buffs.damage)+(buffs.damage&&!card.damage?Math.floor(6*buffs.damage/.15):0),block:card.block*(1+buffs.block)+(buffs.block&&!card.block?Math.floor(4*buffs.block/.2):0),heal:card.heal+buffs.heal,effects:[...card.effects,...(Object.values(buffs).some(Boolean)?['星兽庇护']:[])]};}}));
 return()=>remove.reverse().forEach(fn=>fn());
}
