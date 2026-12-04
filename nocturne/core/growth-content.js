// Identity data and generative fallback recipes; no inventory or DOM dependencies.
export function extendGrowthContent({PARTS,RECIPES,LOOT_TABLE}){
 const bases=Object.entries(PARTS),basePower={disk:6,rod:0,core:10,blade:8,arc:7,string:0,leaf:4,fang:3,bell:3,gear:4,crystal:5,mirror:7,horse:8,cart:0};
 for(const[id,p]of bases){p.family=id;p.depth=0;p.power=basePower[id]||0;p.preference=['disk','blade','arc','fang'].includes(id)?'攻击偏好':['core','crystal'].includes(id)?'法术偏好':id==='rod'?'连接部件':p.standalone?'独立效果':'防护与辅助';}
 const names={disk:['战锤圆盘','日冕圆盘'],rod:['精钢长柄','超维钢棍'],core:['余烬晶石','星渊晶石'],blade:['落星剑刃','裂界剑刃'],arc:['铁脊弓身','星轨弓身'],string:['钢丝弦','虚空弦'],leaf:['月露药叶','永生药叶'],fang:['腐蚀毒牙','灾厄毒牙'],bell:['银辉晨钟','天穹晨钟'],gear:['秘银齿轮','永动齿轮'],crystal:['辉光棱晶','万象棱晶'],mirror:['银月镜片','无相镜片'],prism:['辉耀棱镜','万象棱镜'],horse:['铁蹄战马','星界战马'],cart:['铁甲战车','星界战车'],moss:['月露苔种','永生苔种'],thorn:['荆冠血棘','灾厄血棘'],conductor:['雷鸣相生','天劫相生']};
 const powers={disk:[38,260],rod:[12,80],core:[42,220],blade:[60,360],arc:[28,170],string:[5,35],leaf:[20,120],fang:[18,90],bell:[16,90],gear:[24,140],crystal:[35,210],mirror:[45,280],prism:[0,0],horse:[30,200],cart:[12,80],moss:[4,16],thorn:[8,32],conductor:[4,16]};
 const costs={disk:[2,3],core:[2,3],blade:[1,3],arc:[1,2],leaf:[1,2],fang:[1,2],bell:[1,2],gear:[1,2],crystal:[1,2],mirror:[1,2],horse:[1,2]};
 const legacy={};
 for(const[id,p]of bases){legacy[id]=[id];for(let n=0;n<2;n++){const key=`${id}_${n+1}`;PARTS[key]={...structuredClone(p),name:names[id][n],identity:true,depth:n+1,power:powers[id][n],mana:costs[id]?.[n],lore:`${names[id][n]}来自${n?'星渊深处':'旧庭深层'}，其中的力量仍在苏醒。`,functionText:p.standalone?p.functionText:`${p.preference} · ${p.family==='rod'?'握柄':p.family==='core'?'法术头部':'构筑部件'}。`};if(PARTS[key].components?.['nocturne:traits'])for(const trait of PARTS[key].components['nocturne:traits'].entries)if(trait.amount)trait.amount*=n?16:4;legacy[id].push(key);}}
 Object.assign(PARTS,{
  woodRod:{name:'木棍',icon:'rod',family:'rod',identity:true,depth:0,power:0,affix:'木杖',category:'component',preference:'连接部件',functionText:'连接部件 · 木质握柄。',lore:'最普通的枝条，也能承载第一缕魔法。'},
  waterCrystal:{name:'潮汐晶石',icon:'core',family:'core',identity:true,depth:0,power:16,element:'water',category:'component',preference:'法术偏好',functionText:'法术偏好 · 水元素头部。',lore:'晶面之间传来潮水回返的声音。'},
  woodCrystal:{name:'森息晶石',icon:'core',family:'core',identity:true,depth:0,power:12,element:'wood',category:'component',preference:'法术偏好',functionText:'法术偏好 · 木元素头部。',lore:'枝叶的影子在石中缓慢生长。'}
 });
 PARTS.core_1.element='fire';PARTS.core_2.element='star';PARTS.rod_2.affix='超维钢杖';PARTS.rod_1.affix='精钢杖';PARTS.rod.affix='短杖';
 for(const p of Object.values(PARTS))if(!p.standalone&&!p.identity)p.functionText=`${p.preference} · ${p.family==='rod'?'握柄':p.family==='core'?'法术头部':'构筑部件'}。`;
 const original=[...RECIPES];
 for(const r of original){r.priority=r.shape.length*10;r.pattern=r.id;}
 // Expand role patterns once. Runtime matching and reverse lookup use concrete IDs.
 for(const pattern of original){
  const choices=pattern.shape.map(([, ,family])=>Object.entries(PARTS).filter(([,p])=>p.family===family&&!p.standalone));
  const visit=(selected,slot)=>{if(slot<choices.length){for(const pair of choices[slot])visit([...selected,pair],slot+1);return;}
   if(selected.every(([id],i)=>id===pattern.shape[i][2]))return;
   if(pattern.id==='shield'&&(selected[0][1].power||0)<(selected[1][1].power||0))return;
   const [headId,head]=selected[0],shaft=selected.find(([,p])=>p.family==='rod')?.[1],power=head.power??pattern.stats.damage??pattern.stats.block??pattern.stats.heal??8,boost=selected.slice(1).reduce((n,[,p])=>n+(p.family==='rod'?p.power||0:0),0),support=selected.slice(1).reduce((n,[,p])=>n+(p.identity&&p.family!=='rod'?p.power||0:0),0),stats={...pattern.stats};
   for(const stat of ['damage','block','heal'])if(stats[stat])stats[stat]=power+Math.floor(boost*.5)+support;
   if(stats.poison&&!stats.damage)stats.poison=power+Math.floor(boost*.5)+support;
   if(head.family==='disk'&&head.depth&&stats.damage)stats.weak=head.depth*2;
   if(head.element==='fire')stats.burn=8;if(head.element==='water')stats.weak=3;if(head.element==='wood')stats.heal=6;
   const name=head.family==='core'?`${head.name}之${shaft?.affix||shaft?.name||'杖'}`:`${head.name}·${pattern.name}·${selected.slice(1).map(([,p])=>p.name).join('·')}`;
   RECIPES.push({...structuredClone(pattern),id:`${pattern.id}:${selected.map(([id])=>id).join(',')}`,name,card:name,shape:pattern.shape.map(([x,y],i)=>[x,y,selected[i][0]]),stats,cost:head.mana??pattern.cost,priority:pattern.priority+1,generated:true,lore:head.lore});
  };visit([],0);
 }
 RECIPES.push({id:'ember-detonation',name:'余烬爆破魔法',card:'余烬爆破',icon:'flame',shape:[[0,0,'core_1'],[0,1,'rod_2']],stats:{damage:360,burn:24},cost:3,priority:1000,pattern:'staff',lore:'余烬在超维钢的约束中坍缩，直到最后一次爆发。',description:'专属模板 · 攻击并施加灼烧。'});
 RECIPES.push(
  {id:'scrap-maul',name:'粗制战锤',card:'震荡锤击',icon:'disk',shape:[[0,0,'disk'],[0,1,'woodRod']],stats:{damage:9,weak:1},cost:1,priority:1000,pattern:'shovel',lore:'圆片不必成为铲子，它也能敲开一条路。'},
  {id:'sunder-maul',name:'裂甲重锤',card:'裂甲震击',icon:'blade',shape:[[0,0,'disk_1'],[0,1,'rod_1']],stats:{damage:90,weak:5},cost:2,priority:1000,pattern:'shovel',lore:'精钢承住落锤，敌人的甲胄却未必。'},
  {id:'solar-judgement',name:'日冕裁决',card:'日冕裁决',icon:'core',shape:[[0,0,'disk_2'],[0,1,'rod_2']],stats:{damage:800,heal:40},cost:3,priority:1000,pattern:'shovel',lore:'一轮日冕压在杖端，等待裁决落下。'}
 );
 for(const special of RECIPES.filter(r=>r.priority===1000))for(let i=RECIPES.length-1;i>=0;i--)if(RECIPES[i].generated&&special.shape.every(([x,y,type])=>RECIPES[i].shape.some(p=>p[0]===x&&p[1]===y&&p[2]===type)))RECIPES.splice(i,1);
 for(let i=RECIPES.length-1;i>=0;i--)if(RECIPES[i].generated&&RECIPES[i].pattern==='staff'&&RECIPES[i].shape[0][2]==='core_1'&&RECIPES[i].shape[1][2]==='rod_2')RECIPES.splice(i,1);
 RECIPES.sort((a,b)=>b.priority-a.priority||a.id.localeCompare(b.id));
 for(const[id,p]of Object.entries(PARTS))LOOT_TABLE.partWeights[id]=p.depth?Math.max(1,3-p.depth):LOOT_TABLE.partWeights[id]||2;
 return legacy;
}
