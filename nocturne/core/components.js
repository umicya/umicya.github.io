import {recipesById} from './recipe-index.js?v=0.10';
import {PARTS,RECIPES,MATERIALS,GEMS,PHASES,STAT_KEYS} from './definitions.js?v=0.10';
// Namespaced item components. Placement is container metadata, never an effect.
const clone = value => structuredClone(value);
export const componentSchemas = new Map();
export function registerComponent(id, validate) {
  if (!id.includes(':') || typeof validate !== 'function') throw Error('无效组件');
  if (componentSchemas.has(id)) throw Error('组件已注册');
  componentSchemas.set(id, validate);
  return () => componentSchemas.delete(id);
}
registerComponent('nocturne:part', v => v && Object.hasOwn(PARTS,v.type) && Object.hasOwn(MATERIALS,v.mat) && Number.isInteger(v.tier) && v.tier >= 1 && v.tier <= 3);
registerComponent('nocturne:level', v => v && Number.isInteger(v.value) && v.value >= 1 && v.value <= 10);
registerComponent('nocturne:shape', v => v && Array.isArray(v.cells) && v.cells.length > 0 && v.cells.every(p => p.length === 2 && p.every(Number.isInteger)) && new Set(v.cells.map(String)).size === v.cells.length);
registerComponent('nocturne:recipe', v => v && recipesById.has(v.id));
registerComponent('nocturne:socket', v => v && Number.isInteger(v.capacity) && v.capacity >= 1 && v.capacity <= 3 && Array.isArray(v.gems) && v.gems.length <= v.capacity && v.gems.every(g => g.itemId === 'nocturne:gem'));
registerComponent('nocturne:gem', v => v && Object.hasOwn(GEMS,v.id));
registerComponent('nocturne:aura', v => v && Number.isFinite(v.multiplier) && v.multiplier >= 0 && v.multiplier <= 1 && v.radius === 1);
registerComponent('nocturne:fusion', v => v && Number.isInteger(v.stoneLevel) && v.stoneLevel >= 1 && v.stoneLevel <= 10 && Array.isArray(v.parts));
registerComponent('nocturne:traits',v=>v&&Array.isArray(v.entries)&&v.entries.every(t=>PHASES.includes(t.event)&&Number.isInteger(t.priority)&&typeof t.op==='string'&&(t.amount===undefined||Number.isFinite(t.amount)&&t.amount>=0)&&(t.stat===undefined||STAT_KEYS.includes(t.stat))&&(t.scope===undefined||['round','combat'].includes(t.scope))));
const BASE = {'nocturne:part':{type:'disk',mat:'iron',tier:1},'nocturne:level':{value:1},'nocturne:shape':{cells:[[0,0]]}};
export const component = (item,id) => Object.hasOwn(item.components || {},id) ? item.components[id] : BASE[id] ?? (item.itemId==='nocturne:part'?PARTS[item.components?.['nocturne:part']?.type||'disk']?.components?.[id]:undefined);
export function validateItem(item) {
  if (!item.id || !['nocturne:part','nocturne:fused','nocturne:gem','nocturne:stone'].includes(item.itemId)) throw Error('无效物件类型');
  for (const [id,value] of Object.entries(item.components || {})) {
    if (!id.includes(':')) throw Error('组件缺少命名空间');
    if (value !== null && componentSchemas.has(id) && !componentSchemas.get(id)(value)) throw Error(`无效组件：${id}`);
  }
  for (const id of ['nocturne:part','nocturne:level','nocturne:shape']) if (!componentSchemas.get(id)(component(item,id))) throw Error(`缺少组件：${id}`);
  if (item.itemId === 'nocturne:fused' && !component(item,'nocturne:recipe')) throw Error('缺少配方');
  if (item.itemId === 'nocturne:gem' && !component(item,'nocturne:gem')) throw Error('缺少宝石类型');
  for (const part of component(item,'nocturne:fusion')?.parts || []) {if(part.itemId!=='nocturne:part')throw Error('无效熔铸部件');validateItem(part);}
  for (const gem of component(item,'nocturne:socket')?.gems || []) {
    if (component(gem,'nocturne:socket')) throw Error('宝石不能嵌套');
    validateItem(gem);
  }
  return true;
}
const fields = {type:['nocturne:part','type'],mat:['nocturne:part','mat'],tier:['nocturne:part','tier'],level:['nocturne:level','value'],shape:['nocturne:shape','cells'],recipe:['nocturne:recipe','id'],gemId:['nocturne:gem','id'],power:['nocturne:stats','power'],toughness:['nocturne:stats','toughness']};
export function hydrateItem(record) {
  const raw = {id:record.id,itemId:record.itemId || `nocturne:${record.kind || 'part'}`,components:clone(record.components || {})};
  const socket = raw.components['nocturne:socket'];
  if (socket && !Array.isArray(socket.gems)) raw.components['nocturne:socket'] = {capacity:1,gems:socket.gem ? [socket.gem] : []};
  if (record.x !== undefined) raw.x = record.x;
  if (record.y !== undefined) raw.y = record.y;
  Object.defineProperty(raw,'kind',{get(){return this.itemId.split(':')[1];}});
  Object.defineProperty(raw,'gems',{get(){return (component(this,'nocturne:socket')?.gems || []).map(hydrateItem);}});
  Object.defineProperty(raw,'gem',{get(){return this.gems[0] || null;}});
  Object.defineProperty(raw,'slots',{get(){return component(this,'nocturne:socket')?.capacity || 0;}});
  for (const [field,[id,key]] of Object.entries(fields)) Object.defineProperty(raw,field,{get(){return component(this,id)?.[key];},set(value){this.components[id] = {...clone(component(this,id) || {}),[key]:value};}});
  for (const field of Object.keys(fields)) if (Object.prototype.propertyIsEnumerable.call(record,field) && record[field] !== undefined) raw[field] = record[field];
  if(raw.kind==='fused'&&!component(raw,'nocturne:fusion')){
    const parts=raw.shape.map((_,i)=>hydrateItem({id:`${raw.id}:part:${i}`,kind:'part',type:raw.recipe==='shield'?'disk':i===0?(raw.recipe==='staff'?'core':'disk'):'rod',mat:i===0?raw.mat:'iron',tier:raw.tier,level:raw.level}));
    raw.components['nocturne:fusion']={stoneLevel:1,parts};
  }
  validateItem(raw);
  return raw;
}
export const updateItem = (item,patch={}) => hydrateItem({...item,...patch});
export function createItem(fields) {
  const item = hydrateItem({...fields,itemId:`nocturne:${fields.kind || 'part'}`});
  return item;
}
