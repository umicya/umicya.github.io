import {registerSpecial,special} from '../../core/special-items.js?v=0.10';
import {component,updateItem} from '../../core/components.js?v=0.10';
import {makeSpecial,editable,owned,consume,isSpecial} from './shared.js?v=0.10';
export const makeSeal=()=>makeSpecial('royal-seal','prism',[[0,0],[0,1],[1,1]]);
export function installRoyalSeal(game){
 const remove=[registerSpecial({icon:'core',make:makeSeal,id:'royal-seal',name:()=> '王室铸印',category:'treasure',lore:'失落王朝的最后一枚铸印，金面上仍留着炉火的温度。',description:()=> '营地使用：分解为 120 灵尘，或首次收藏获得 3 拓印；也可消耗它，为满级熔铸装备增加一个宝石槽，最多三槽。每件装备限一次。',actions:(s,p)=>[
  {label:'分解 · 120 ✧',command:'rpg:seal-salvage',payload:{id:p.id},disabled:!!s.run},
  {label:s.rpgCollection?.royal?'已收藏':'收藏 · 3 拓印',command:'rpg:seal-collect',payload:{id:p.id},disabled:!!s.run||!!s.rpgCollection?.royal},
  ...[...s.bag,...s.warehouse].filter(q=>q.kind==='fused'&&q.level===10&&q.slots<3&&!component(q,'rpg:royal')).map(q=>({label:`铸印 · Lv.10 · ${q.slots} → ${q.slots+1} 槽`,command:'rpg:seal-apply',payload:{id:p.id,target:q.id},disabled:!!s.run}))
 ]})];
 for(const mode of ['salvage','collect','apply'])remove.push(game.registerCommand('rpg:seal-'+mode,(s,{id,target})=>{
  editable(s);const p=owned(s,id);if(!isSpecial(p,'royal-seal'))throw Error('铸印不存在');
  if(mode==='collect'){if(s.rpgCollection?.royal)throw Error('已收藏');s.rpgCollection={...s.rpgCollection,royal:true};s.sigils+=3;}
  if(mode==='salvage')s.dust+=120;
  if(mode==='apply'){const q=owned(s,target);if(q?.kind!=='fused'||q.level!==10||q.slots>=3||component(q,'rpg:royal'))throw Error('需要未铸印的满级熔铸装备，且宝石槽未满');q.components['nocturne:socket']={...component(q,'nocturne:socket'),capacity:q.slots+1};q.components['rpg:royal']={applied:true};}
  consume(s,p);
 },{campOnly:true}));
 remove.push(game.registerHook('battle:won',(_s,{reward,rng,kind})=>{if(rng()<(kind==='boss'?.2:kind==='elite'?.08:.015))reward.loot.push(makeSeal());}));
 return()=>remove.reverse().forEach(fn=>fn());
}
