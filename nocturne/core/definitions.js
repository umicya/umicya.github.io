import {extendGrowthContent} from './growth-content.js?v=0.10';
export const MATERIALS={iron:{name:'玄铁',color:'#c9c5ad'},ember:{name:'焰晶',color:'#dda27b'},void:{name:'幽石',color:'#b6a2dc'}};
export const PARTS={disk:{name:'圆片',icon:'disk'},rod:{name:'棍',icon:'rod'},core:{name:'晶核',icon:'core'},prism:{name:'共鸣棱镜',icon:'logo'}};
export const TIERS=[{name:'旧纪',factor:1},{name:'星钢',factor:1.2},{name:'蚀金',factor:1.44}];
// Shape coordinates are relative to the head; matching rotates this data, not business code.
export const RECIPES=[
 {id:'sweep',name:'长柄铲',card:'长柄横扫',icon:'sweep',shape:[[0,0,'disk'],[0,1,'rod'],[0,2,'rod']],stats:{damage:4,weak:2},cost:1},
 {id:'staff',name:'法杖',card:'星芒术',icon:'staff',shape:[[0,0,'core'],[0,1,'rod']],stats:{damage:10},cost:2},
 {id:'shovel',name:'铲子',card:'铲击',icon:'shovel',shape:[[0,0,'disk'],[0,1,'rod']],stats:{damage:6},cost:1},
 {id:'shield',name:'盾牌',card:'秘仪壁垒',icon:'shield',shape:[[0,0,'disk'],[1,0,'disk']],stats:{block:5},cost:1}
];
export const GEMS={ruby:{name:'赤玉',icon:'core',color:'#d8997e',stat:'damage',value:2},jade:{name:'青玉',icon:'core',color:'#a6c2ad',stat:'block',value:2}};
// Content is data. The phase engine implements operations, never item-name branches.
export const PHASES=['player:start','draw:after','card:play','player:end','enemy:start','enemy:end','round:end'];
export const STAT_KEYS=['damage','block','burn','heal','weak','draw','energy','poison'];
export const PRESENTATIONS={spark:{duration:180,style:'spark'},push:{duration:240,style:'push'},blocked:{duration:150,style:'blocked'},guard:{duration:160,style:'guard'},heal:{duration:160,style:'heal'},hurt:{duration:200,style:'hurt'},burn:{duration:180,style:'burn'},draw:{duration:130,style:'draw'},'enemy-attack':{duration:480,style:'enemy-attack'},'card-burn':{duration:180,style:'card-burn'}};
Object.assign(PARTS,{
 conductor:{name:'电流相生',icon:'bolt',description:'回合开始：邻接卡牌攻击 +1，本场累加。',standalone:true,components:{'nocturne:traits':{entries:[{event:'player:start',priority:10,op:'neighbor_mod',stat:'damage',amount:1,scope:'combat',presentation:'spark'}]}}},
 horse:{name:'马',icon:'horse',weight:1},cart:{name:'车',icon:'cart',weight:1},
 blade:{name:'剑刃',icon:'blade',weight:2},arc:{name:'弓身',icon:'bow',weight:2},string:{name:'弦',icon:'string',weight:2},
 leaf:{name:'药叶',icon:'leaf',weight:2},fang:{name:'毒牙',icon:'fang',weight:2},bell:{name:'晨钟',icon:'bell',weight:1,components:{'nocturne:traits':{entries:[{event:'player:start',priority:20,op:'neighbor_mod',stat:'block',amount:1,scope:'round',presentation:'guard'}]}}},
 gear:{name:'齿轮',icon:'gear',weight:2},crystal:{name:'棱晶',icon:'crystal',weight:2},mirror:{name:'镜片',icon:'mirror',weight:1},
 moss:{name:'苔种',icon:'leaf',weight:1,standalone:true,components:{'nocturne:traits':{entries:[{event:'player:end',priority:30,op:'entity_stat',target:'player',stat:'heal',amount:1,presentation:'heal'}]}}},
 thorn:{name:'血棘',icon:'fang',weight:1,standalone:true,components:{'nocturne:traits':{entries:[{event:'player:start',priority:5,op:'entity_stat',target:'player',stat:'damage',amount:1,presentation:'hurt'},{event:'player:start',priority:5,op:'neighbor_mod',stat:'damage',amount:2,scope:'round',presentation:'spark'}]}}}
});
PARTS.prism.standalone=true;PARTS.prism.components={'nocturne:aura':{radius:1,multiplier:.2,stackGroup:'resonance'}};
// Three-slot patterns are considered before their two-slot prefixes.
RECIPES.unshift(
 {id:'greatsword',name:'巨剑',card:'重斩',icon:'blade',shape:[[0,0,'blade'],[0,1,'rod'],[0,2,'rod']],stats:{damage:15},cost:2},
 {id:'crossbow',name:'机弩',card:'贯穿',icon:'bow',shape:[[0,0,'arc'],[1,0,'string'],[0,1,'gear']],stats:{damage:12,weak:1},cost:2}
);
RECIPES.push(
 {id:'carriage',name:'大马车',card:'辙迹冲撞',icon:'cart',shape:[[0,0,'horse'],[-1,0,'cart']],stats:{damage:8,block:2},cost:1,traits:[{event:'player:start',priority:50,op:'push_group',presentation:'push'}],description:'回合开始：向马头移动，推动非熔铸物件。'},
 {id:'sword',name:'长剑',card:'斩击',icon:'blade',shape:[[0,0,'blade'],[0,1,'rod']],stats:{damage:8},cost:1},
 {id:'bow',name:'长弓',card:'穿心箭',icon:'bow',shape:[[0,0,'arc'],[1,0,'string']],stats:{damage:7,poison:1},cost:1},
 {id:'salve',name:'药罐',card:'敷药',icon:'leaf',shape:[[0,0,'leaf'],[0,1,'disk']],stats:{heal:4},cost:1,healTarget:'chosen'},
 {id:'venom',name:'毒杖',card:'毒雾',icon:'fang',shape:[[0,0,'fang'],[0,1,'rod']],stats:{poison:3},cost:1},
 {id:'chime',name:'鸣钟',card:'鸣响',icon:'bell',shape:[[0,0,'bell'],[0,1,'rod']],stats:{block:3},cost:1,traits:[{event:'draw:after',priority:20,op:'entity_stat',target:'player',stat:'energy',amount:1,presentation:'spark'}],description:'抽入：能量 +1。'},
 {id:'engine',name:'发条器',card:'蓄能',icon:'gear',shape:[[0,0,'gear'],[0,1,'core']],stats:{block:4,energy:1},cost:1},
 {id:'prismwand',name:'棱光杖',card:'折光',icon:'crystal',shape:[[0,0,'crystal'],[0,1,'rod']],stats:{damage:5,draw:1},cost:1},
 {id:'reflector',name:'镜盾',card:'镜障',icon:'mirror',shape:[[0,0,'mirror'],[0,1,'disk']],stats:{block:7},cost:1,traits:[{event:'player:end',priority:40,op:'entity_stat',target:'player',stat:'block',amount:2,presentation:'guard'}],description:'回合结束：护盾 +2。'}
);
RECIPES.find(r=>r.id==='shovel').upgrades=['sweep'];
RECIPES.find(r=>r.id==='sword').upgrades=['greatsword'];
Object.assign(GEMS,{
 amber:{name:'琥珀',icon:'core',color:'#d1a96b',stat:'burn',value:1},opal:{name:'月珀',icon:'core',color:'#c2d3bd',stat:'heal',value:1},
 sapphire:{name:'蓝晶',icon:'core',color:'#9dbccf',stat:'energy',value:1},amethyst:{name:'紫萤',icon:'core',color:'#b39acb',stat:'poison',value:1}
});
MATERIALS.ember.effects=[{when:'attack',stat:'burn',value:2},{when:'guard',stat:'block',value:1}];
MATERIALS.void.effects=[{stat:'heal',value:2,target:'caster'}];
export const STATUS_DEFS={
 poison:{event:'start',stat:'damage',decay:1,presentation:'hurt'},
 burn:{event:'end',stat:'damage',decay:1,presentation:'burn'},
 regen:{event:'start',stat:'heal',decay:1,presentation:'heal'}
};

Object.assign(PARTS.horse,{priority:50});Object.assign(PARTS.cart,{priority:50});
RECIPES.find(r=>r.id==='bow').upgrades=['crossbow'];
export const EXPERIMENTAL_BLUEPRINT={name:'巡游试验',slots:[
 ['cart',0,0],['horse',1,0],['disk',2,0],['disk',2,1],['disk',4,1],['conductor',1,1],
 ['blade',0,3],['rod',0,4],['disk',2,3],['rod',2,4],['core',4,2],['rod',4,3],['disk',0,1],['disk',0,2]
],groups:[{recipe:'carriage',indices:[1,0]},{recipe:'shield',indices:[2,3]},{recipe:'sword',indices:[6,7]},{recipe:'shovel',indices:[8,9]},{recipe:'staff',indices:[10,11]},{recipe:'shield',indices:[12,13]}]};
export const DEFAULT_ENEMY_COMMANDS=[{op:'entity_stat',target:'player',stat:'damage',amountFrom:'intent',priority:0,presentation:'enemy-attack'}];

export const ITEM_CATEGORIES={treasure:'珍宝',component:'构筑部件',relic:'遗物',gem:'宝石',catalyst:'熔铸材料',fused:'熔铸装备'};
const partText={
 disk:['工具头部，也可用作防护部件。','旧庭匠人从废弃铠甲上裁下的圆片。'],
 rod:['工具握柄，支持长柄构筑。','刻着握痕的短棍，仍保留着前任主人的温度。'],
 core:['为法术与能量类工具供能。','熄灭的星灯里，留下了一粒尚未冷却的心。'],
 prism:['四向相邻卡牌的攻击、护盾获得共鸣加成；同类光环取最强。','碎裂的棱面里，映着一座不存在的钟塔。'],
 conductor:['回合开始：四向相邻卡牌攻击 +1，本场逐回合累加，战后清零。','两道永不相触的电弧，在黑匣中彼此追逐。'],
 horse:['马车的车头部件，决定行进方向。','没有缰绳的木马，只认得朝前的方向。'],
 cart:['马车的承载部件；推动散件，遇熔铸物或边界时停止。','车轮碾过旧王道，辙迹却从不留在原地。'],
 blade:['攻击型工具头部，提供直接伤害。','剑刃上的缺口曾被人用金线缝合。'],
 arc:['弓弩的支撑部件。','月下生长的弯木，被制成了一张无声的弓。'],
 string:['弓弩的发射部件。','据说这是从星兽梦里抽出的一缕细丝。'],
 leaf:['治疗型工具部件，提供生命恢复。','不见天日的药草，叶脉里仍流动着晨光。'],
 fang:['剧毒工具的头部，提供中毒效果。','主人早已化尘，毒牙仍在缓缓渗出墨色。'],
 bell:['回合开始：四向相邻卡牌本轮护盾 +1。','一口不曾迎来清晨的小钟。'],
 gear:['机械工具的传动部件。','时计停摆之后，这枚齿轮仍在独自转动。'],
 crystal:['折光工具的头部，提供攻击与抽牌效果。','光穿过它时，会短暂地忘记自己的方向。'],
 mirror:['防护工具的镜面部件，提供护盾效果。','镜中的倒影总比你晚一瞬抬起盾。'],
 moss:['玩家回合结束：恢复 1 生命。','枯井底部的一簇微光，靠失落的愿望生长。'],
 thorn:['回合开始：自身受到 1 伤害，邻接卡牌本轮攻击 +2。','荆棘不索取誓言，只索取一滴鲜血。']
};
for(const[id,[functionText,lore]]of Object.entries(partText))Object.assign(PARTS[id],{category:PARTS[id].standalone?'relic':'component',functionText,lore});
const gemLore={ruby:'凝固的火光，被打磨成一颗不肯熄灭的心。',jade:'古老石门的碎片，仍记得守护的形状。',amber:'一缕余烬封在其中，等待下一次呼吸。',opal:'月色沉入树脂，留下温柔的冷光。',sapphire:'潮汐退去后，仍有魔力在晶面间涨落。',amethyst:'紫色微光深处，封存着星兽的毒息。'};
for(const[id,g]of Object.entries(GEMS))Object.assign(g,{category:'gem',lore:gemLore[id]});
export const SPECIAL_ITEMS={
 stone:{name:'熔铸石',category:'catalyst',lore:'匠人将最后的炉火封进石中，等待一件值得留下的作品。',functionText:'固化已组成的工具，整件移动、不可旋转；内部部件仍可升级。按等级提供 1–3 个永久宝石槽。'},
 fused:{category:'fused',lore:'散件的接缝被金色封蜡填满，从此成为不可拆分的整体。',functionText:'整件移动，不可拆分或旋转；内部部件可单独升级，宝石镶嵌后不可取下。'}
};
export const LOOT_TABLE={partCounts:{battle:1,elite:2,boss:3},partWeights:{disk:5,rod:5,core:3,prism:1,conductor:2,horse:2,cart:2,blade:3,arc:2,string:2,leaf:2,fang:2,bell:1,gear:2,crystal:2,mirror:2,moss:1,thorn:1},gemChance:.12,stoneChance:.1};
const recipeLore={
 shovel:'挖开庭院荒土的工具，后来也用来掩埋庭院的守卫。',sweep:'长柄将力量送向远处，也让持有者离危险稍远一些。',staff:'熄灭的星灯被安在杖端，照向不再回应祈祷的夜空。',shield:'两片残甲并在一起，足以挡住归途上的第一阵风。',
 greatsword:'一把需要双手握紧的剑，剑身上没有留给纹章的位置。',crossbow:'旧猎人的机括仍咬合得分毫不差，唯独忘记了停下。',carriage:'载客的木牌早已腐朽，马车却仍按旧时刻表出发。',sword:'剑柄上的刻痕记着许多个名字，最后一行仍是空白。',bow:'弦声很轻，箭离弓时却像惊醒了一整片树林。',salve:'药罐边缘留着指印，像有人刚刚放下它。',venom:'毒牙在杖端轻轻颤动，仿佛仍在寻找旧日猎物。',chime:'钟声只在持有者耳边响起，恰好足够唤醒一缕魔力。',engine:'工坊最后一台还在运作的机器，只需要一颗微弱的星心。',prismwand:'棱面将一道光折成两道，也照见下一种可能。',reflector:'镜面没有照出敌人，只照出尚未落下的那一击。'
};
for(const r of RECIPES)r.lore=recipeLore[r.id];
MATERIALS.ember.functionText='作为头部：攻击牌灼烧 +2，防御牌护盾 +1。';
MATERIALS.void.functionText='作为头部：卡牌治疗施法者 2。';

export const LEGACY_IDENTITIES=extendGrowthContent({PARTS,RECIPES,LOOT_TABLE});
