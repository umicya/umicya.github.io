// Ordered pure reducers: no access to DOM, storage, or the mutable game state.
export class EffectRegistry{
 #modules=new Map();
 install(module){if(!module?.id||typeof module.apply!=='function')throw Error('模块需要 id 与 apply');if(this.#modules.has(module.id))throw Error('模块已注册');this.#modules.set(module.id,Object.freeze({...module}));return()=>this.remove(module.id);}
 remove(id){return this.#modules.delete(id);}
 has(id){return this.#modules.has(id);}
 apply(card,context){let result={...card,effects:[]};for(const m of [...this.#modules.values()].sort((a,b)=>(a.order||0)-(b.order||0)||a.id.localeCompare(b.id))){result=m.apply(Object.freeze({...result}),context);if(!result||!Number.isFinite(result.cost))throw Error(`模块 ${m.id} 返回无效卡牌`);}return result;}
}
