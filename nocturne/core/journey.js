import {hydrateItem,updateItem} from './components.js?v=0.10';

export const fieldStorage = state => state.run ? [] : state.warehouse;
export function findAvailable(state,id) {
  return [...state.bag,...fieldStorage(state),...(state.run?.ground || [])].find(item => item.id === id);
}
export function recordPickup(state,item) {
  if (state.run && state.run.ground.some(p => p.id === item.id)) {
    state.run.acquired.push(updateItem(item));
    state.run.ground = state.run.ground.filter(p => p.id !== item.id);
  }
}
export function consumeAvailable(state,id) {
  const item = findAvailable(state,id);
  if (!item) throw Error('物件不存在');
  recordPickup(state,item);
  state.bag = state.bag.filter(p => p.id !== id);
  if (!state.run) state.warehouse = state.warehouse.filter(p => p.id !== id);
  return item;
}
export function restoreKit(state) {
  const kit = state.run.kit;
  state.bag = kit.bag.map(hydrateItem);
  state.cells = [...kit.cells];
  state.assemblies = structuredClone(kit.assemblies);
}

export function replaceAvailable(state,item){
 state.bag=state.bag.map(p=>p.id===item.id?item:p);
 if(!state.run)state.warehouse=state.warehouse.map(p=>p.id===item.id?item:p);
}
