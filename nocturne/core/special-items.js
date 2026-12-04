// Optional item scripts register presentation metadata and context actions here.
const definitions=new Map();
export const special=item=>item?.components?.['rpg:special'];
export const specialDefinition=item=>definitions.get(special(item)?.id);
export function registerSpecial(def){
 if(definitions.has(def.id))throw Error('特殊物品已注册');definitions.set(def.id,def);
 return()=>definitions.delete(def.id);
}
export const specialActions=(state,item)=>specialDefinition(item)?.actions?.(state,item)||[];

export const specialFactories=()=>[...definitions.values()].map(def=>def.make).filter(Boolean);

export const specialMarkers=state=>state.run?state.bag.flatMap(item=>specialDefinition(item)?.markers?.(state,item)||[]):[];
