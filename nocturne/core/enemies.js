const attack=(scale=1,hits=1)=>({name:hits>1?'连击':scale>1.6?'蓄力重击':'攻击',icon:'⚔',hits,scale,op:'attack'});
export const ENEMY_TYPES={
 raider:{name:'突袭者',art:'guardian',pattern:[attack(),attack(1.4)]},
 hexer:{name:'咒术师',art:'watcher',pattern:[{name:'虚弱咒',icon:'↓',op:'weak',amount:3},attack(1.2)]},
 healer:{name:'祷者',art:'guardian',pattern:[attack(.7),{name:'回血',icon:'♥',op:'heal',fraction:.25},attack(1.4)]},
 charger:{name:'重锤卫士',art:'guardian',pattern:[{name:'蓄力',icon:'◈',op:'guard',fraction:.4},attack(2.8)]},
 guardian:{name:'铁壁卫士',art:'guardian',pattern:[{name:'防御',icon:'◇',op:'guard',fraction:1},attack(1.2)]},
 leech:{name:'噬血者',art:'moth',pattern:[{name:'汲血',icon:'♥',op:'leech',scale:.8,fraction:.12},attack()]},
 swarm:{name:'裂翼群',art:'moth',pattern:[attack(.45,3),attack(.6,2)]},
 venom:{name:'毒使',art:'watcher',pattern:[{name:'毒雾',icon:'☷',op:'poison',amount:3},attack()]}
};
const fields=['hp','maxHp','name','atk','armor','art','enemyBlock','enemyWeak','enemyPoison','enemyRegen','burn','commands','intent','baseIntent','type','intentName','intentIcon','intentText'];
export function storeEnemy(c){if(!c.enemies)return;const unit=c.enemies.find(e=>e.id===c.activeEnemy);if(unit)for(const k of fields)unit[k]=c[k];}
export function selectEnemy(c,id){if(!c.enemies)return;storeEnemy(c);const unit=c.enemies.find(e=>e.id===id);if(!unit)throw Error('目标不存在');c.activeEnemy=id;for(const k of fields)c[k]=unit[k];}
export function updateEnemyIntents(c){
 if(!c.enemies){c.baseIntent=Math.round(c.atk*(c.turn%3===0?1.6:1));c.intent=Math.max(0,c.baseIntent-(c.enemyWeak||0));return;}
 storeEnemy(c);
 for(const e of c.enemies){
  const def=ENEMY_TYPES[e.type],a=def.pattern[(c.turn-1)%def.pattern.length],hit=Math.max(0,Math.round(e.atk*(a.scale||1))-(e.enemyWeak||0));e.intentName=a.name;e.intentIcon=a.icon;
  const command=(target,stat,amount,presentation)=>({op:'entity_stat',target,stat,amount,presentation});
  e.commands=a.op==='attack'?Array.from({length:a.hits},()=>command('player','damage',hit,'enemy-attack')):a.op==='leech'?[command('player','damage',hit,'enemy-attack'),command('enemy','heal',Math.ceil(e.maxHp*a.fraction),'heal')]:a.op==='heal'?[command('enemy','heal',Math.ceil(e.maxHp*a.fraction),'heal')]:a.op==='guard'?[command('enemy','block',Math.ceil(e.atk*a.fraction),'guard')]:[command('player',a.op,a.amount,'spark')];
  e.intentText=a.op==='attack'?`${hit}${a.hits>1?' ×'+a.hits:''}`:a.op==='leech'?`${hit} / ♥${Math.ceil(e.maxHp*a.fraction)}`:String(e.commands[0].amount);
  e.baseIntent=e.commands.filter(p=>p.stat==='damage').reduce((n,p)=>n+p.amount,0);e.intent=e.baseIntent;
 }
 const unit=c.enemies.find(e=>e.id===c.activeEnemy)||c.enemies.find(e=>e.hp>0)||c.enemies[0];c.activeEnemy=unit.id;for(const k of fields)c[k]=unit[k];
}
export const squadIntent=c=>c.enemies?c.enemies.filter(e=>e.hp>0).reduce((n,e)=>n+(e.id===c.activeEnemy?c.intent:e.intent),0):c.intent;
export function createEnemies(run,base){
 const node=run.nodes[run.index],boss=node.kind==='boss',types=Object.keys(ENEMY_TYPES),count=boss?1:Math.min(3,1+run.zone+(node.roll>.72?1:0));
 return Array.from({length:count},(_,i)=>{const type=boss?['charger','healer','swarm'][run.zone]:types[(node.variant+run.index+i*3+run.zone)%types.length],def=ENEMY_TYPES[type],scale=[1,4,15][run.zone],hp=Math.ceil(base.hp*scale/(count===1?1:1.5));return{id:`enemy-${i}`,type,name:boss?base.name:def.name,hp,maxHp:hp,atk:Math.ceil(base.atk*[1,2,5][run.zone]/(count===1?1:1.5)),armor:base.armor,art:boss?base.art:def.art,enemyBlock:0,enemyWeak:0,enemyPoison:0,enemyRegen:0,burn:0,intent:0,baseIntent:0,commands:[]};});
}
