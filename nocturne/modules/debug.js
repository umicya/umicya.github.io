import {specialFactories} from '../core/special-items.js?v=0.10';
import {PARTS,MATERIALS,TIERS,GEMS,makePart,uid} from '../core/catalog.js?v=0.10';
import {createItem} from '../core/components.js?v=0.10';
import {seedExperimentalTemplate} from '../core/state.js?v=0.10';
// Optional adapter. Observes committed commands; grants use a removable, camp-only command.
export function installDebugCommands(game,{isEnabled=()=>false}={}){
 return game.registerCommand('debug:grant-all',s=>{
  if(!isEnabled())throw Error('Debug 未开启');
  const items=[];
  for(const type of Object.keys(PARTS))items.push(makePart(type));
  for(const gemId of Object.keys(GEMS))items.push(createItem({id:uid(),kind:'gem',gemId}));
  for(const level of [1,4,7])items.push(createItem({id:uid(),kind:'stone',level}));
  items.push(...specialFactories().map(make=>make()));
  s.warehouse.push(...items);s.newItems.push(...items.map(p=>p.id));seedExperimentalTemplate(s);return{count:items.length};
 },{campOnly:true});
}
export function installDebug(game,{storage=localStorage,onGrant=()=>{}}={}){
 let enabled=storage.getItem('nocturne-debug')==='1',panel=null,style=null,last=null;
 const uninstallCommands=installDebugCommands(game,{isEnabled:()=>enabled});
 const escape=s=>String(s??'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
 const remove=()=>{panel?.remove();style?.remove();panel=null;style=null;};
 const draw=()=>{
  if(!enabled)return;const s=game.state,c=s.combat;
  if(!panel){style=document.createElement('style');style.dataset.debugAdapter='true';style.textContent='#nocturne-debug{position:fixed;right:10px;bottom:10px;z-index:120;width:min(400px,calc(100vw - 20px));max-height:48vh;overflow:auto;background:#09150ff2;border:1px solid #77a980;color:#bbd8b6;padding:13px;font:11px/1.7 Consolas,monospace;box-shadow:0 8px 35px #000b}#nocturne-debug summary{cursor:pointer}#nocturne-debug pre{white-space:pre-wrap;overflow-wrap:anywhere;margin:8px 0}';document.head.append(style);panel=document.createElement('details');panel.id='nocturne-debug';panel.open=true;panel.addEventListener('click',grant);document.body.append(panel);}
  const events=(c?.events||s.lastBattle||[]).slice(-24).map(e=>`${e.seq} ${e.phase} ${e.priority!==undefined?'@'+e.priority+' ':''}${e.type} ${e.source||''}${e.stat?' '+e.stat+' '+e.amount:''}${e.reason?' '+e.reason:''}`);
  panel.innerHTML=`<summary>DEBUG · ${escape(c?.phase||'camp')}</summary><button type="button" data-debug-grant ${s.run?'disabled':''} title="营地：每种物件各一件、全部宝石、三档熔铸石与已安装特殊物品">发放全部道具</button><span data-debug-feedback></span><pre>${escape(JSON.stringify({command:{id:last?.id,payload:last?.payload},turn:c?.turn,enemies:c?.enemies,hand:c?.hand.map(p=>p.recipe),draw:c?.draw.length,discard:c?.discard.length,liveCards:c?.cardIds.length,bag:s.bag.length,cells:s.cells.length,cap:s.baseCells.length*2,picked:s.run?.acquired.length,modifiers:c?.modifiers,items:s.bag.map(p=>({id:p.id,type:p.type,x:p.x,y:p.y}))},null,2))}</pre><pre>${escape(events.join('\n'))}</pre>`;
 };
 const grant=e=>{if(!e.target.closest('[data-debug-grant]'))return;try{const result=game.dispatch('debug:grant-all');onGrant(result);draw();panel.querySelector('[data-debug-feedback]').textContent=` +${result.count}`;}catch(error){panel.querySelector('[data-debug-feedback]').textContent=error.message;}};
 const unsubscribe=game.subscribe(event=>{last=event;if(enabled)queueMicrotask(draw);});
 draw();
 return{get enabled(){return enabled;},setEnabled(value){enabled=!!value;storage.setItem('nocturne-debug',enabled?'1':'0');if(enabled)draw();else remove();},dispose(){enabled=false;unsubscribe();uninstallCommands();remove();}};
}
