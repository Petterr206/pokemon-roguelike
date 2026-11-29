// Connected dungeon rooms and run-only loot. Persistent hall equipment is never replaced.
Object.assign(gameChinese,{
 'DUNGEON':'地牢','MAP':'地图','Cleared':'已清理','Locked':'未解锁',
 'Walk into an open door':'走进打开的门','Clear enemies to open doors':'击败敌人后开门',
 'Treasure':'宝藏','Healing':'治疗','Elite':'精英','Merchant':'商人','Boss':'首领',
 'Press E: open chest':'按 E 打开宝箱','Press E: heal 3 HP':'按 E 恢复 3 生命',
 'Chest opened':'宝箱已打开','Already used':'已使用','Full health':'生命已满',
 'Weapon':'武器','Seed Blaster':'种子发射器','Forged Blaster':'锻造发射器',
 'Scatter Blaster':'散射发射器','Swift Blaster':'疾速发射器','Heavy Blaster':'重型发射器',
 'Equipped':'已装备','Heavy: +2 damage; slower fire.':'重型：伤害 +2，射速较慢。',
 'Scatter: three weaker shots.':'散射：发射三枚较弱的弹丸。',
 'Swift: faster fire and shots.':'疾速：攻击和弹丸速度提高。',
 'Explore side rooms for treasure, healing, an elite battle, or a merchant.':'探索支路，发现宝藏、治疗、精英战或商人。'
});
english.readyDesc+=' Clear a room, choose a buff, then walk through an open door. Press E near chests, healing stations, and merchants. Dungeon weapons last for this run.';
chinese.readyDesc+=' 清理房间并选择强化后，走进打开的门。靠近宝箱、治疗设施或商人时按 E。地牢武器仅在本次挑战中有效。';
applyLanguage();

let dungeonNodes={},currentNode=null,runWeapon='basic',doorCooldown=0,dungeonMessage='',dungeonMessageTime=0;
const dungeonWeaponNames={basic:'Seed Blaster',forged:'Forged Blaster',scatter:'Scatter Blaster',swift:'Swift Blaster',heavy:'Heavy Blaster'};
const doorPositions={west:{x:47,y:250},east:{x:753,y:250},north:{x:400,y:48},south:{x:400,y:452}};
const oppositeDoor={west:'east',east:'west',north:'south',south:'north'};
const sideNames={treasure:'Treasure',healing:'Healing',elite:'Elite',merchant:'Merchant'};
function createDungeon(){
 const nodes={};
 for(let i=0;i<MAX_ROOMS;i++)nodes['main'+i]={id:'main'+i,kind:'main',level:i+1,gx:i,gy:0,doors:{},started:false,cleared:false,visited:false,terrain:[]};
 for(let i=0;i<MAX_ROOMS-1;i++){nodes['main'+i].doors.east='main'+(i+1);nodes['main'+(i+1)].doors.west='main'+i}
 const kinds=['treasure','healing','elite','merchant','treasure'];
 for(let i=kinds.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[kinds[i],kinds[j]]=[kinds[j],kinds[i]]}
 const weapons=FORGE_WEAPONS.filter(weapon=>weapon.id!=='basic').map(weapon=>weapon.id);
 for(let i=0;i<MAX_ROOMS-1;i++){
  const dir=i%2===0?'north':'south',id='side'+i;
  nodes[id]={id,kind:kinds[i],level:i+1,gx:i,gy:dir==='north'?-1:1,doors:{[oppositeDoor[dir]]:'main'+i},started:false,cleared:kinds[i]!=='elite',visited:false,taken:false,terrain:[],loot:weapons[Math.floor(Math.random()*weapons.length)]};
  nodes['main'+i].doors[dir]=id;
 }
 dungeonNodes=nodes;currentNode=nodes.main0;
}
function dungeonNotice(message){dungeonMessage=message;dungeonMessageTime=2}
const explorationBaseStartRoom=startRoom;
startRoom=function(){
 explorationBaseStartRoom();
 if(currentNode){currentNode.started=true;currentNode.visited=true;currentNode.terrain=terrain.map(o=>({...o}))}
 prepareEncounter();
};
const explorationBaseStartRun=startRun;
startRun=function(){
 createDungeon();assignEncounters();runWeapon=home.weapon;doorCooldown=.35;dungeonMessage='';dungeonMessageTime=0;
 explorationBaseStartRun();
};
const explorationBaseFinish=finishRoom;
finishRoom=function(){
 if(!currentNode){explorationBaseFinish();return}
 if(currentNode.kind==='elite'){
  if(currentNode.cleared)return;
  currentNode.cleared=true;home.gems+=4;saveHome();state='explore';keys={};mouse.down=false;bullets=[];enemyShots=[];doorCooldown=.35;
  dungeonNotice('Press E: open chest');updateHud();return;
 }
 currentNode.cleared=true;explorationBaseFinish();
};
// The upgrade still occurs once per cleared main room; choosing it opens the doors.
function completeRoomUpgrade(){
 state='explore';overlay.hidden=true;keys={};mouse.down=false;bullets=[];enemyShots=[];doorCooldown=.35;updateHud();
}
function enterDungeonNode(id,throughDoor){
 const next=dungeonNodes[id];if(!next||state!=='explore'||!currentNode.cleared)return;
 playSfx('door');
 const entrance=doorPositions[oppositeDoor[throughDoor]];
 currentNode=next;room=next.level;doorCooldown=.5;
 if(!next.started&&(next.kind==='main'||next.kind==='elite')){
  routeChoice=next.kind==='elite'?'elite':(room===MAX_ROOMS?'boss':'battle');
  startRoom();
  inv=Math.max(inv,1);
 }else{
  next.started=true;next.visited=true;terrain=next.terrain.map(o=>({...o}));
  bullets=[];enemyShots=[];enemies=[];effects=[];meleeSlashes=[];lightningBolts=[];
  state='explore';keys={};mouse.down=false;overlay.hidden=true;updateHud();
 }
 p.x=entrance.x+(entrance.x===47?28:entrance.x===753?-28:0);
 p.y=entrance.y+(entrance.y===48?28:entrance.y===452?-28:0);
 p.motion={moving:false,facing:1,phase:0,time:0};
 // Keep arrival corridors clear regardless of the chosen random cover layout.
 terrain=terrain.filter(o=>!(p.x+20>o.x&&p.x-20<o.x+o.w&&p.y+20>o.y&&p.y-20<o.y+o.h));
 next.terrain=terrain.map(o=>({...o}));
 updateHud();
}
function updateDungeonExploration(dt){
 doorCooldown=Math.max(0,doorCooldown-dt);
 dungeonMessageTime=Math.max(0,dungeonMessageTime-dt);
 if(!currentNode||doorCooldown>0)return;
 for(const [dir,id] of Object.entries(currentNode.doors)){
  const pt=doorPositions[dir],pressed=dir==='west'?(keys.a||keys.arrowleft):dir==='east'?(keys.d||keys.arrowright):dir==='north'?(keys.w||keys.arrowup):(keys.s||keys.arrowdown);
  if(pressed&&Math.hypot(p.x-pt.x,p.y-pt.y)<30){enterDungeonNode(id,dir);return}
 }
}
function equipRunWeapon(weapon){
 if(!dungeonWeaponNames[weapon])return;
 if(runWeapon==='swift'){perk.rate/=1.2;perk.projectileSpeed/=1.2}
 if(runWeapon==='forged')perk.damage--;
 runWeapon=weapon;
 if(runWeapon==='swift'){perk.rate*=1.2;perk.projectileSpeed*=1.2}
 if(runWeapon==='forged')perk.damage++;
 dungeonNotice('Equipped');updateHud();
}
function useDungeonObject(){
 if(state!=='explore'||!currentNode?.cleared||currentNode.kind==='main'||Math.hypot(p.x-400,p.y-250)>65)return;
 const node=currentNode;
 if(node.taken){dungeonNotice('Already used');return}
 if(node.kind==='healing'){
  if(p.hp>=p.max){dungeonNotice('Full health');return}
  const heal=Math.min(3,p.max-p.hp);p.hp+=heal;node.taken=true;playSfx('heal');burst('heal',p.x,p.y);showCombatNumber('+'+heal,p.x,p.y,'heal');
  updateHud();
  return;
 }
 showWeaponPickup(node.loot,slot=>{
  node.taken=true;equipRunWeapon(node.loot,slot);playSfx('chest');
  closeLootDialog();
  if(slot!==activeWeaponSlot)dungeonNotice('Weapon stored');
 });
}
window.addEventListener('keydown',event=>{
 if(event.key.toLowerCase()!=='e'||event.repeat||state!=='explore'||(event.target&&['SELECT','BUTTON','INPUT','TEXTAREA'].includes(event.target.tagName)))return;
 useDungeonObject();
});
const explorationBaseAttack=attack;
attack=function(){
 const stored=home.weapon,before=bullets.length;
 home.weapon=runWeapon==='heavy'?'basic':runWeapon;
 try{explorationBaseAttack()}finally{home.weapon=stored}
 if(runWeapon==='heavy'&&bullets.length>before){
  const b=bullets[before];b.damage+=2;b.vx*=.75;b.vy*=.75;shot=.5/perk.rate;
 }
};

function drawDungeonMap(){
 if(!currentNode)return;
 x.save();x.globalAlpha=.86;x.fillStyle='#213c49';x.fillRect(36,34,156,69);x.globalAlpha=1;
 x.font='bold 9px sans-serif';x.textAlign='left';x.fillStyle='#fff9e4';x.fillText(translateGame('MAP'),42,45);
 for(const node of Object.values(dungeonNodes)){
  const mx=47+node.gx*23,my=70+node.gy*16;
  for(const id of Object.values(node.doors)){
   const target=dungeonNodes[id];if(node.id>target.id)continue;
   x.strokeStyle='#98ada0';x.lineWidth=2;x.beginPath();x.moveTo(mx+7,my+5);x.lineTo(54+target.gx*23,75+target.gy*16);x.stroke();
  }
 }
 for(const node of Object.values(dungeonNodes)){
  const mx=47+node.gx*23,my=70+node.gy*16;
  x.fillStyle=node===currentNode?'#ffe57e':node.visited?'#9bd4bc':'#627c79';
  x.fillRect(mx,my,14,10);
  if(node.kind==='main'&&node.level===MAX_ROOMS){x.fillStyle='#e58472';x.fillRect(mx+5,my+3,4,4)}
 }
 x.restore();
}
function drawDungeonDoors(){
 if(!currentNode||!['battle','clearing','explore','pause'].includes(state))return;
 const open=currentNode.cleared&&state==='explore';
 for(const [dir,id] of Object.entries(currentNode.doors)){
  const pt=doorPositions[dir],vertical=dir==='north'||dir==='south';
  const target=dungeonNodes[id];
  const bossGate=target.kind==='main'&&target.level===MAX_ROOMS;
  if(!drawChamberDoor(dir,pt,open,bossGate)){
   x.save();x.fillStyle=open?'#e6d18a':'#5d4b4d';
   x.fillRect(pt.x-(vertical?31:12),pt.y-(vertical?12:31),vertical?62:24,vertical?24:62);
   x.fillStyle=open?'#8bd5bc':'#ad665c';
   x.fillRect(pt.x-(vertical?22:6),pt.y-(vertical?6:22),vertical?44:12,vertical?12:44);
   x.restore();
  }
  if(!open)continue;
  let label=target.kind==='main'?(bossGate?'Boss':'DUNGEON'):sideNames[target.kind];
  if(!target.cleared){
   if(target.kind==='elite')label='Elite · +750 score + weapon';
   if(target.encounter==='support')label='Healer encounter';
   if(target.encounter==='hazards')label='Hazard room';
  }
  const tx=dir==='west'?111:dir==='east'?689:400,ty=dir==='north'?94:dir==='south'?412:254;
  drawArtLabel(label,tx,ty,bossGate?'#f2a69e':'#d3eddb');
 }
}
function drawDungeonObject(){
 if(!currentNode||currentNode.kind==='main'||!currentNode.cleared)return;
 const node=currentNode,near=p&&Math.hypot(p.x-400,p.y-250)<65;
 x.save();
 if(node.kind==='healing'){
  x.fillStyle='#22363e';x.fillRect(365,225,70,50);
  x.fillStyle='#839f9c';x.fillRect(369,227,62,39);
  x.fillStyle=node.taken?'#476368':'#56b5ac';x.fillRect(373,231,54,31);
  if(!node.taken){
   x.fillStyle='#e3fff2';x.fillRect(396,235,8,23);x.fillRect(389,242,22,8);
  }
 }else{
  const drawn=node.kind==='merchant'?drawChamberMerchant(400,250):drawChamberChest(400,250,node.taken,node.kind==='elite');
  if(!drawn){
   x.fillStyle=node.taken?'#776a58':'#8d5a37';x.fillRect(376,235,48,30);x.fillStyle=node.taken?'#aaa08d':'#edc66c';x.fillRect(376,235,48,8);x.fillRect(396,243,8,12);
  }
 }
 x.restore();
 if(near){
  const prompt=node.taken?'Already used':node.kind==='healing'?'Press E: heal 3 HP':node.kind==='merchant'?'Press E: browse the merchant':'Press E: open chest';
  drawArtLabel(prompt,400,210,'#ffe2a1');
  if(node.kind!=='healing'&&node.kind!=='merchant'&&!node.taken){
   drawArtLabel(dungeonWeaponNames[node.loot],400,188);
   const weapon=FORGE_WEAPONS.find(weapon=>weapon.id===node.loot);
   if(weapon)drawArtLabel(weapon.desc,400,166);
  }
 }
}
const explorationBaseDrawBattle=drawBattle;
drawBattle=function(){
 explorationBaseDrawBattle();
 if(!currentNode||!['battle','clearing','explore','pause'].includes(state))return;
 if(state==='explore')textAt('Walk into an open door',400,491,'#fff8cf','bold 12px sans-serif');
 drawDungeonObject();
 if(dungeonMessageTime>0){
  const suffix=dungeonMessage==='Equipped'?' · '+translateGame(dungeonWeaponNames[runWeapon]):'';
  drawArtLabel(translateGame(dungeonMessage)+suffix,400,122,'#ffe2a1');
 }
};
