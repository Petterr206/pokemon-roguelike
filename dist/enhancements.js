// Extended run mechanics, layered over the offline prototype.
Object.assign(gameChinese,{
 'Choose your route':'选择路线','Pick a preparation for the next battle.':'选择下一场战斗的准备路线。',
 'Healing spring · restore 3 HP':'治愈之泉 · 恢复 3 生命','Elite encounter · tougher enemies, extra gems':'精英遭遇 · 敌人更强，额外宝石',
 'Treasure cache · gain 5 gems':'宝藏 · 获得 5 宝石','Battle route · gain a shield':'战斗路线 · 获得 1 层护盾',
 'Your buffs':'已选强化','None yet':'暂无','Reroll choices · once per run':'刷新选项 · 每局一次',
 'S lost: too slow':'无法获得 S：耗时过长','S lost: too much damage':'无法获得 S：受到伤害过多',
 'BOSS':'首领','ELITE':'精英','R: switch auto / ranged':'R：切换自动 / 远程',
 'AUTO':'自动','RANGED ONLY':'仅远程','FIRE':'火','WATER':'水','GRASS':'草','ELECTRIC':'电','NORMAL':'一般',
 'Electric Chain':'闪电连锁','Lightning skills strike one additional nearby enemy.':'闪电技能额外攻击附近一名敌人。',
 'Burning Dash':'烈焰冲刺','Dash leaves a burning trail that damages enemies.':'冲刺留下火焰轨迹，对敌人造成伤害。',
 'Vine Trap':'藤蔓陷阱','Hitting a slowed enemy with a skill briefly roots it.':'技能命中减速中的敌人时使其短暂定身。',
 'Last Stand':'背水一战','Once per run, gain a shield when low on health.':'每局一次，生命较低时获得护盾。',
 'Weapon forge':'武器锻造','Choose a weapon. Unlocks are permanent.':'选择武器；解锁后永久保留。',
 'Equip Seed Blaster':'装备种子发射器','Equip Forged Blaster':'装备锻造发射器',
 'Forge and equip · 5 gems':'锻造并装备 · 5 宝石','Equip Scatter Blaster':'装备散射发射器',
 'Unlock Scatter Blaster · 12 gems':'解锁散射发射器 · 12 宝石','Equip Swift Blaster':'装备疾速发射器',
 'Unlock Swift Blaster · 12 gems':'解锁疾速发射器 · 12 宝石','Close':'关闭',
 'Garden':'花园','Plant a seed for free. Clear one battle room to grow it.':'免费种植；通过一个战斗房间后成熟。',
 'Plant vitality seed':'种植生命种子','Plant power seed':'种植力量种子','Plant swift seed':'种植迅捷种子','Plant guard seed':'种植护盾种子',
 'Your plant is growing. Clear one battle room, then return to harvest.':'植物正在生长。通过一个战斗房间后返回收获。',
 'You already have a buff ready. Use it on a run before harvesting another.':'已有待使用的增益，请先进入冒险再收获。',
 'Harvest a buff for your next run.':'收获增益，供下次冒险使用。','Harvest':'收获',
 'Records':'冒险记录','Wins':'胜利','Best rank':'最高评价','No wins yet':'暂无胜利',
 'First Victory badge unlocked':'已解锁初胜徽章','S-rank badge unlocked':'已解锁 S 级徽章',
 'Seed Blaster equipped':'已装备种子发射器','Forged Blaster equipped':'已装备锻造发射器',
 'Scatter Blaster equipped':'已装备散射发射器','Swift Blaster equipped':'已装备疾速发射器',
 'Buff ready: +2 HP':'增益就绪：生命 +2','Buff ready: +1 damage':'增益就绪：伤害 +1',
 'Buff ready: speed':'增益就绪：移动加速','Buff ready: shield':'增益就绪：护盾',
 'Weakness!':'效果拔群！','Resisted':'效果不佳',
 'Fire > Grass · Grass > Water · Water > Fire · Electric > Water':'火克草 · 草克水 · 水克火 · 电克水',
 'Scatter: three weaker projectiles. Swift: faster attacks and projectiles.':'散射：三发较弱弹丸。疾速：提高攻击和弹丸速度。'
});
Object.assign(gameChinese,{
 'Swift · faster attacks, movement and dash recovery':'敏捷 · 攻击、移动与冲刺恢复更快',
 'Sturdy · +2 HP, starting shield, faster armor recharge':'坚韧 · 生命上限 +2，初始护盾，护甲恢复更快',
 '★ FIRST VICTORY':'★ 首胜徽章','★ S RANK':'★ S 级徽章'
});
pokemonProfiles.swift.speed=1.08;pokemonProfiles.swift.label='Swift · faster attacks, movement and dash recovery';
pokemonProfiles.sturdy.label='Sturdy · +2 HP, starting shield, faster armor recharge';

// Preserve the original save format and migrate newly added hall options.
try{
 const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');
 home.unlocks={scatter:!!saved.unlocks?.scatter,swift:!!saved.unlocks?.swift};
 home.wins=Number.isFinite(saved.wins)?Math.max(0,Math.floor(saved.wins)):0;
 home.bestRank=['S','A','B','C','D'].includes(saved.bestRank)?saved.bestRank:null;
 if(['scatter','swift'].includes(saved.weapon)&&home.unlocks[saved.weapon])home.weapon=saved.weapon;
 if(saved.crop&&['health','power','swift','guard'].includes(saved.crop.type))home.crop={type:saved.crop.type,ready:saved.crop.ready===true};
 if(['health','power','swift','guard'].includes(saved.buff))home.buff=saved.buff;
}catch(_){home.unlocks={scatter:false,swift:false};home.wins=0;home.bestRank=null}
if(!home.unlocks)home.unlocks={scatter:false,swift:false};
home.wins=home.wins||0;
stations.push({id:'records',x:660,y:315,label:'RECORDS'});
gameChinese.RECORDS='记录';

ROOM_LAYOUTS.push(
 [{x:200,y:140,w:100,h:40},{x:500,y:320,w:100,h:40},{x:340,y:90,w:40,h:80},{x:420,y:330,w:40,h:80}],
 [{x:150,y:200,w:100,h:40},{x:550,y:260,w:100,h:40},{x:290,y:100,w:40,h:100},{x:470,y:300,w:40,h:100}]
);
let routeChoice='battle',runBuffs=[],rerolls=1,forceRanged=false,runRecorded=false,activeSkillType=null,burningTrails=[],typeNotices=[];
const typeGroups={
 fire:['charmander','charmeleon','charizard'],water:['squirtle','wartortle','blastoise'],
 grass:['bulbasaur','ivysaur','venusaur'],electric:['pikachu','raichu']
};
function pokemonType(key){return Object.keys(typeGroups).find(t=>typeGroups[t].includes(key))||'normal'}
function effectiveness(attack,defender){
 const strong={fire:'grass',water:'fire',grass:'water',electric:'water'};
 const weak={fire:'water',water:'grass',grass:'fire',electric:'grass'};
 return strong[attack]===defender?1.25:weak[attack]===defender?.8:1;
}
const originalDamageEnemy=damageEnemy;
damageEnemy=function(enemy,raw,px,py){
 const multiplier=activeSkillType?effectiveness(activeSkillType,pokemonType(enemy.type)):1;
 originalDamageEnemy(enemy,Math.max(1,Math.round(raw*multiplier)),px,py);
 if(multiplier!==1){typeNotices.push({x:enemy.x,y:enemy.y-60,until:portalClock+.8,text:multiplier>1?'Weakness!':'Resisted'});if(typeNotices.length>12)typeNotices.shift()}
};
const originalApplySkill=applySkillToEnemy;
applySkillToEnemy=function(skill,enemy){
 const wasSlowed=(enemy.slowTime||0)>0;
 activeSkillType=pokemonType(home.character);
 try{originalApplySkill(skill,enemy)}finally{activeSkillType=null}
 if(perk.vineTrap&&wasSlowed&&enemy.hp>0)enemy.stunTime=Math.max(enemy.stunTime||0,1);
};
const originalUseSkill=useSkill;
useSkill=function(){
 const canUse=state==='battle'&&skillCooldown<=0, skill=SKILLS[home.character];
 const before=new Set(enemies.filter(e=>e.hp>0).map(e=>[e,e.hp]));
 const beforeHealth=new Map(before);
 originalUseSkill();
 if(!canUse||!perk.electricChain||!skill.lightning||skillCooldown<=0)return;
 const hit=enemies.filter(e=>beforeHealth.has(e)&&e.hp<beforeHealth.get(e));
 const next=enemies.filter(e=>e.hp>0&&!hit.includes(e)&&Math.hypot(e.x-p.x,e.y-p.y)<=skill.range+60&&clearSight(p.x,p.y,e.x,e.y)).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
 if(next&&hit.length){lightningBolts.push({x1:hit[hit.length-1].x,y1:hit[hit.length-1].y,x2:next.x,y2:next.y,age:0});applySkillToEnemy(skill,next)}
};
const originalDamagePlayer=damagePlayer;
damagePlayer=function(amount){
 const previous=p.hp;
 originalDamagePlayer(amount);
 if(perk.lastStand&&!perk.lastStandUsed&&p.hp>0&&p.hp<previous&&p.hp<=Math.ceil(p.max*.35)){
  perk.lastStandUsed=true;shieldCharges=Math.min(3,shieldCharges+1);burst('heal',p.x,p.y);updateHud();
 }
};

UPGRADE_POOL.push(
 {id:'chain',name:'Electric Chain',desc:'Lightning skills strike one additional nearby enemy.',eligible:()=>!!SKILLS[home.character].lightning&&!perk.electricChain,apply:()=>{perk.electricChain=true}},
 {id:'burning-dash',name:'Burning Dash',desc:'Dash leaves a burning trail that damages enemies.',eligible:()=>!perk.burningDash,apply:()=>{perk.burningDash=true}},
 {id:'vine-trap',name:'Vine Trap',desc:'Hitting a slowed enemy with a skill briefly roots it.',eligible:()=>!!SKILLS[home.character].slow&&!perk.vineTrap,apply:()=>{perk.vineTrap=true}},
 {id:'riposte',name:'Deflector Guard',desc:'Deflect 3 projectiles with melee to gain a shield. Maximum 3 shields.',eligible:()=>!perk.deflectorGuard,apply:()=>{perk.deflectorGuard=true;perk.deflections=0}},
 {id:'last-stand',name:'Last Stand',desc:'Once per run, gain a shield when low on health.',eligible:()=>!perk.lastStand,apply:()=>{perk.lastStand=true}}
);

const baseResults=showResults;
showResults=function(won){
 if(!runRecorded){
  runRecorded=true;
  if(won)home.wins++;
  const grade=evaluateRun(won,runScore,battleSeconds,damageTaken,cleanRooms,eliteClears).rank;
  const order=['D','C','B','A','S'];
  if(!home.bestRank||order.indexOf(grade)>order.indexOf(home.bestRank))home.bestRank=grade;
  saveHome();
 }
 baseResults(won);
};
const baseStartRun=startRun;
startRun=function(){
 const plant=home.buff;
 if(plant==='swift'||plant==='guard')home.buff=null;
 routeChoice='battle';runBuffs=[];rerolls=1;forceRanged=false;runRecorded=false;burningTrails=[];typeNotices=[];
 baseStartRun();
 if(pokemonByKey[home.character].profile==='sturdy')shieldCharges=Math.min(3,shieldCharges+1);
 if(pokemonByKey[home.character].profile==='swift')perk.dashCooldown*=.85;
 if(plant==='swift')perk.speed*=1.15;
 if(plant==='guard')shieldCharges=Math.min(3,shieldCharges+1);
 if(home.weapon==='swift'){perk.rate*=1.2;perk.projectileSpeed*=1.2}
 updateHud();
};

function chooseRoute(){
 const sets=room%2===0?[
  ['Healing spring · restore 3 HP',()=>{p.hp=Math.min(p.max,p.hp+3);routeChoice='healing';startRoom()}],
  ['Elite encounter · tougher enemies, extra gems',()=>{routeChoice='elite';startRoom()}]
 ]:[
  ['Treasure cache · gain 5 gems',()=>{home.gems+=5;saveHome();routeChoice='treasure';startRoom()}],
  ['Battle route · gain a shield',()=>{shieldCharges=Math.min(3,shieldCharges+1);routeChoice='battle';startRoom()}]
 ];
 showDialog('Choose your route','Pick a preparation for the next battle.',sets);
}
showUpgradeChoices=function(){
 showDialog('Room cleared!','You earned 2 gems. Pick one of three random buffs.',[]);
 const modal=overlay.querySelector('.modal'),box=overlay.querySelector('.choices');
 modal.classList.add('upgrade-modal');
 box.classList.add('upgrade-choices');
 const selected=document.createElement('p');selected.className='result-ranks';
 const label=document.createElement('span');label.dataset.gameText='Your buffs';label.textContent=translateGame(label.dataset.gameText);selected.appendChild(label);selected.appendChild(document.createTextNode(': '));
 const names=runBuffs.length?runBuffs:['None yet'];
 names.forEach((name,index)=>{if(index)selected.appendChild(document.createTextNode(', '));const el=document.createElement('span');el.dataset.gameText=name;el.textContent=translateGame(name);selected.appendChild(el)});
 modal.insertBefore(selected,box);
 const reroll=document.createElement('button');reroll.type='button';reroll.className='reroll-button';reroll.dataset.gameText='Reroll choices · once per run';reroll.textContent=translateGame(reroll.dataset.gameText);reroll.disabled=rerolls<=0;
 modal.appendChild(reroll);
 let used=false;
 function drawChoices(){
  box.replaceChildren();
  for(const upgrade of randomUpgradeChoices()){
   const button=document.createElement('button');button.className='upgrade-choice';button.type='button';button.dataset.sfx='upgrade';
   button.appendChild(makeItemIcon(upgradeIcons[upgrade.id] || 'skill'));
   for(const [tag,value] of [['strong',upgrade.name],['span',upgrade.desc]]){
    const el=document.createElement(tag);
    if(tag==='span')el.className='upgrade-effect';
    el.dataset.gameText=value;el.textContent=translateGame(value);button.appendChild(el);
   }
   button.onclick=()=>{
    if(used||state!=='pause')return;used=true;
    const oldHp=p.hp;upgrade.apply();runBuffs.push(upgrade.name);
    if(p.hp>oldHp){burst('heal',p.x,p.y);showCombatNumber('+'+(p.hp-oldHp),p.x,p.y,'heal')}
    completeRoomUpgrade();
   };
   box.appendChild(button);
  }
 }
 reroll.onclick=()=>{if(rerolls<=0||used)return;rerolls--;reroll.disabled=true;drawChoices()};
 drawChoices();
};

const baseStartRoom=startRoom;
startRoom=function(){
 baseStartRoom();burningTrails=[];
 if(routeChoice==='elite'){
  for(let i=0;i<Math.min(2,enemies.length);i++){
   const old=enemies[i],boosted=makeEnemy(old.type,Math.min(5,old.level+1),old.x,old.y);
   boosted.elite=true;boosted.reward+=3;enemies[i]=boosted;
  }
 }
 if(room===MAX_ROOMS){
  const boss=makeEnemy('charmander',4,400,80);
  boss.role='boss';boss.boss=true;boss.maxHp=30;boss.hp=30;boss.defense=2;boss.damage=3;boss.reward=20;boss.fireTimer=2;
  enemies[0]=boss;
 }
 updateHud();
};
const baseCollect=collectDefeated;
collectDefeated=function(){
 for(const e of enemies)if(e.boss&&e.hp<=0&&!e.rewarded)runScore+=1600;
 baseCollect();
};

// Telegraph ranged shots, swift lunges and the boss's radial volley.
const baseMoveEnemy=moveEnemy;
moveEnemy=function(e,dt){
 e.guardActive=e.role==='tank'&&(Math.floor((portalClock+(e.x+e.y)*.01)/3)%2===0);
 if(e.dashing>0){e.dashing-=dt;moveWithCover(e,e.lungeX*280*dt,e.lungeY*280*dt);return}
 if(e.windup>0){
  e.windup-=dt;
  if(e.windup<=0){
   if(e.role==='swift'){e.dashing=.45}
   else{
    const angles=e.boss?Array.from({length:8},(_,i)=>i*Math.PI/4):[e.aim];
    for(const a of angles)enemyShots.push({x:e.x,y:e.y,vx:Math.cos(a)*185,vy:Math.sin(a)*185,damage:e.damage,color:ENEMY_ROLES[e.type].color});
   }
   e.fireTimer=e.boss?2.7:e.role==='swift'?2.8:Math.max(1.2,2.2-e.level*.18);
  }
  return;
 }
 if(e.role==='ranged'||e.role==='swift'||e.role==='boss'){
  e.fireTimer-=dt;
  const distance=Math.hypot(p.x-e.x,p.y-e.y);
  const reach=e.role==='swift'?160:e.boss?450:380;
  const canSee=clearSight(e.x,e.y,p.x,p.y);
  if(e.fireTimer<=0&&distance<reach&&canSee){
   e.aim=Math.atan2(p.y-e.y,p.x-e.x);e.lungeX=Math.cos(e.aim);e.lungeY=Math.sin(e.aim);e.windup=e.boss?.9:.65;return;
  }
  if(e.role==='ranged'||e.boss){
   const speed=e.speed*(e.slowTime>0?.5:1);
   if(!canSee||distance>=reach)moveTowardPlayer(e,dt,speed*.75);
   else if(distance<155){const d=distance||1;moveWithCover(e,(e.x-p.x)/d*speed*.65*dt,(e.y-p.y)/d*speed*.65*dt)}
   return;
  }
 }
 baseMoveEnemy(e,dt);
};

drawEnemy=function(e){
 if(e.windup>0&&e.bossMode!=='eruption'){
  x.save();x.strokeStyle='#ff5d4f';x.lineWidth=3;x.setLineDash([7,5]);x.beginPath();
  if(e.boss)x.arc(e.x,e.y,62,0,Math.PI*2);
  else{x.moveTo(e.x,e.y);x.lineTo(e.x+Math.cos(e.aim)*(e.role==='swift'?145:220),e.y+Math.sin(e.aim)*(e.role==='swift'?145:220))}
  x.stroke();x.restore();
 }
 if(e.guardActive){x.save();x.strokeStyle='#a7ddff';x.lineWidth=4;x.beginPath();x.arc(e.x,e.y,29,0,Math.PI*2);x.stroke();x.restore()}
 if(e.boss){x.save();x.translate(e.x,e.y);x.scale(1.35,1.35);drawPokemon(0,0,'charizard',e.motion);x.restore()}
 else drawPokemon(e.x,e.y,e.type,state==='battle'?e.motion:null);

};
const baseNearest=nearestMeleeTarget;
nearestMeleeTarget=function(){return forceRanged?null:baseNearest()};
window.addEventListener('keydown',e=>{
 if(e.key.toLowerCase()!=='r'||e.repeat||state!=='battle'||(e.target&&['SELECT','BUTTON','INPUT','TEXTAREA'].includes(e.target.tagName)))return;
 forceRanged=!forceRanged;updateHud();
});
const baseAttack=attack;
attack=function(){
 const count=bullets.length;baseAttack();
 if(home.weapon==='scatter'&&bullets.length>count){
  const b=bullets[count],speed=Math.hypot(b.vx,b.vy),angle=Math.atan2(b.vy,b.vx);
  b.damage=Math.max(1,b.damage-1);
  for(const offset of [-.2,.2])bullets.push({...b,vx:Math.cos(angle+offset)*speed,vy:Math.sin(angle+offset)*speed});
 }
};
const baseDrawBattle=drawBattle;
drawBattle=function(){
 baseDrawBattle();
 if(state!=='battle')return;
 for(const trail of burningTrails){x.save();x.globalAlpha=Math.min(.5,trail.life);x.fillStyle='#ff8a36';x.beginPath();x.arc(trail.x,trail.y,22,0,Math.PI*2);x.fill();x.restore()}
 typeNotices=typeNotices.filter(n=>n.until>portalClock);
 for(const n of typeNotices)textAt(n.text,n.x,n.y,n.text==='Weakness!'?'#fff2a3':'#e6e6e6','bold 12px sans-serif');
};
const baseMovePlayer=movePlayer;
movePlayer=function(dt,speed){
 const oldX=p.x,oldY=p.y;
 const wasDashing=state==='battle'&&dashTravel;
 baseMovePlayer(dt,speed);
 if(wasDashing&&perk.burningDash&&Math.hypot(p.x-oldX,p.y-oldY)>0&&burningTrails.length<40){
  const lastTrail=burningTrails[burningTrails.length-1];
  if(!lastTrail||Math.hypot(lastTrail.x-p.x,lastTrail.y-p.y)>18)burningTrails.push({x:p.x,y:p.y,life:1.2,hit:new Set()});
 }
 if(state==='battle'){
  for(const trail of burningTrails){trail.life-=dt;for(const e of enemies)if(e.hp>0&&!trail.hit.has(e)&&Math.hypot(e.x-trail.x,e.y-trail.y)<28){trail.hit.add(e);damageEnemy(e,2,e.x,e.y)}}
  burningTrails=burningTrails.filter(t=>t.life>0);
 }
};

const baseOpenStation=openStation;
openStation=function(id){
 if(state!=='hall')return;
 if(id==='records'){
  let message=translateGame('Wins')+': '+home.wins+' · '+translateGame('Best rank')+': '+(home.bestRank||'—');
  message+='\n'+translateGame(home.wins?'First Victory badge unlocked':'No wins yet');
  if(home.bestRank==='S')message+='\n'+translateGame('S-rank badge unlocked');
  showDialog('Records',message,[['Close',closeStation]],'hallDialog');return;
 }
 if(id==='forge'){
  const equip=weapon=>()=>{home.weapon=weapon;closeStation()};
  const unlock=(weapon,cost)=>()=>{if(!home.unlocks[weapon]){if(home.gems<cost)return;home.gems-=cost;home.unlocks[weapon]=true}home.weapon=weapon;closeStation()};
  const forged=()=>{if(!home.forged){if(home.gems<5)return;home.gems-=5;home.forged=true}home.weapon='forged';closeStation()};
  showDialog('Weapon forge','Scatter: three weaker projectiles. Swift: faster attacks and projectiles.',[
   ['Equip Seed Blaster',equip('basic')],
   [home.forged?'Equip Forged Blaster':'Forge and equip · 5 gems',forged,!home.forged&&home.gems<5],
   [home.unlocks.scatter?'Equip Scatter Blaster':'Unlock Scatter Blaster · 12 gems',unlock('scatter',12),!home.unlocks.scatter&&home.gems<12],
   [home.unlocks.swift?'Equip Swift Blaster':'Unlock Swift Blaster · 12 gems',unlock('swift',12),!home.unlocks.swift&&home.gems<12],
   ['Close',closeStation]
  ],'hallDialog');return;
 }
 if(id==='garden'){
  if(!home.crop){
   const plant=type=>()=>{home.crop={type,ready:false};closeStation()};
   showDialog('Garden','Plant a seed for free. Clear one battle room to grow it.',[['Plant vitality seed',plant('health')],['Plant power seed',plant('power')],['Plant swift seed',plant('swift')],['Plant guard seed',plant('guard')],['Close',closeStation]],'hallDialog');
  }else if(!home.crop.ready)showDialog('Garden','Your plant is growing. Clear one battle room, then return to harvest.',[['Close',closeStation]],'hallDialog');
  else if(home.buff)showDialog('Garden','You already have a buff ready. Use it on a run before harvesting another.',[['Close',closeStation]],'hallDialog');
  else showDialog('Garden','Harvest a buff for your next run.',[['Harvest',()=>{home.buff=home.crop.type;home.crop=null;closeStation()}],['Close',closeStation]],'hallDialog');
  return;
 }
 baseOpenStation(id);
};
const baseDrawHall=drawHall;
drawHall=function(){
 baseDrawHall();
 if(home.wins>0)textAt(home.bestRank==='S'?'★ S RANK':'★ FIRST VICTORY',400,235,'#9a6638','bold 12px sans-serif');
};
updateHud();
