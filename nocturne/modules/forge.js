import {fuse,socket,fusedParts,withFusedParts} from './equipment.js?v=0.10';
import {mergeInstances} from '../core/progression.js?v=0.10';
import {detect} from '../core/crafting.js?v=0.10';
import {findAvailable,consumeAvailable,fieldStorage,replaceAvailable} from '../core/journey.js?v=0.10';
export function installForge(game) {
  const removers = [];
  removers.push(game.registerCommand('forge:fuse',(s,{toolId,stoneId}) => {
    if (s.combat) throw Error('战斗中');
    const t = detect(s.bag,s.assemblies).find(t=>t.id===toolId);
    const stone = findAvailable(s,stoneId);
    if (!t) throw Error('工具已改变');
    const result = fuse(t,s.bag,stone);
    consumeAvailable(s,stoneId);
    s.bag = [...s.bag.filter(p=>!t.parts.includes(p.id)),result.fused];
    return result.fused;
  }));
  removers.push(game.registerCommand('forge:socket',(s,{itemId,gemId}) => {
    if (s.combat) throw Error('战斗中');
    const root=findAvailable(s,itemId), gem = findAvailable(s,gemId);
    if (!root || !gem) throw Error('物件不存在');
    const next = socket(root,gem);
    consumeAvailable(s,gemId);
    replaceAvailable(s,next);
  }));
  removers.push(game.registerCommand('forge:upgrade',(s,{itemId,partId,sourceId}) => {
    if(s.combat)throw Error('战斗中');
    const root=findAvailable(s,itemId),source=findAvailable(s,sourceId);
    if(root?.kind!=='fused'||source?.kind!=='part')throw Error('需要同类散件');
    const parts=fusedParts(root),index=parts.findIndex(p=>p.id===partId);
    if(index<0)throw Error('部件不存在');
    if(s.run?.ground.some(p=>p.id===sourceId)&&source.level+parts[index].level>10)throw Error('先拾取散件');
    const {merged,remainder}=mergeInstances(source,parts[index]);
    // Pickup provenance is recorded before levels move into a constituent.
    const fromBag=s.bag.some(p=>p.id===sourceId);
    consumeAvailable(s,sourceId);
    if(remainder){if(fromBag)s.bag.push(remainder);else fieldStorage(s).push(remainder);}
    parts[index]=merged;
    const next=withFusedParts(root,parts);
    replaceAvailable(s,next);
    return next;
  }));
  return () => removers.forEach(remove=>remove());
}
