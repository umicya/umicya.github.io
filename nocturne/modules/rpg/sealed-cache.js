import {registerSpecial,special} from '../../core/special-items.js?v=0.10';
import {makePart} from '../../core/catalog.js?v=0.10';
import {makeSpecial,editable,owned,consume,placeAtSource,isSpecial} from './shared.js?v=0.10';
export const makeCache=()=>makeSpecial('cache','prism',[[0,0],[1,0],[0,1],[1,1]]);
function reagents(s,p){return s.bag.filter(q=>q.id!==p.id&&!special(q)&&q.kind==='part'&&q.shape.length===1&&Math.min(...p.shape.map(([dx,dy])=>Math.abs(p.x+dx-q.x)+Math.abs(p.y+dy-q.y)))===1);}
export function cacheKeys(s,p){const pool=reagents(s,p);return[pool.find(q=>q.type==='mirror_1'),pool.find(q=>q.type==='core_1')];}
export function installSealedCache(game){
 const remove=[registerSpecial({icon:'logo',make:makeCache,id:'cache',name:()=> '封蜡遗匣',category:'treasure',lore:'封蜡上刻着一行细字：银月照镜，余烬映心。',description:()=> '四向邻接放置银月镜片与余烬晶石，消耗二者解封。局内须使用本次拾取的遗匣与钥材。',actions:(s,p)=>[{label:'解封',command:'rpg:unseal',payload:{id:p.id},disabled:!!s.combat||!s.bag.some(q=>q.id===p.id)||cacheKeys(s,p).some(q=>!q)||!!s.run&&[p,...cacheKeys(s,p)].some(q=>!s.run.acquired.some(a=>a.id===q?.id))}]})];
 remove.push(game.registerCommand('rpg:unseal',(s,{id})=>{
  editable(s);const p=s.bag.find(p=>p.id===id);if(!isSpecial(p,'cache'))throw Error('需要放入秘匣');const keys=cacheKeys(s,p);if(keys.some(q=>!q))throw Error('封印未解');
  // Validate source provenance before any removal; outer command remains atomic.
  if(s.run&&[p,...keys].some(q=>!s.run.acquired.some(a=>a.id===q.id)))throw Error('需要本次拾取的遗匣与钥材');
  keys.forEach(q=>consume(s,q));const blade=makePart('blade_1','void',1,3),gem=makePart('crystal_1','ember',1,3);placeAtSource(s,p,[blade,gem]);return{count:2};
 }));
 remove.push(game.registerHook('battle:won',(_s,{reward,rng,kind})=>{if(rng()<(kind==='boss'?.25:kind==='elite'?.16:.05))reward.loot.push(makeCache());}));
 return()=>remove.reverse().forEach(fn=>fn());
}
