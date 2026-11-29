// Dungeon combat, room rewards, and a run-only coin economy.
Object.assign(gameChinese,{
 'Coins':'金币','Not enough coins':'金币不足',
 'Press E: claim room reward':'按 E 领取房间奖励','Supply chest: +3 coins, +12 energy':'补给箱：金币 +3，能量 +12',
 'Health chest: heal up to 3 HP':'治疗箱：恢复最多 3 点生命','Weapon chest':'武器箱',
 'Room reward claimed':'房间奖励已领取','Unspent coins exchanged for gems':'剩余金币兑换宝石',
 'Auto aim ON':'自动瞄准：开','Auto aim OFF':'自动瞄准：关',
 'T: toggle auto aim':'T：切换自动瞄准','Melee can block projectiles':'近战攻击可以击落弹丸'
});
english.readyDesc+=' Press T to toggle weapon auto aim. Melee strikes can block enemy projectiles. Collect gold coins to buy temporary equipment; remaining coins convert to gems after the run.';
chinese.readyDesc+=' 按 T 切换武器自动瞄准。近战攻击可以击落敌方弹丸。拾取金币购买临时装备，剩余金币在结束时兑换宝石。';
applyLanguage();

let runCoins=0,coinsSettled=false,autoAim=true;
const directions=[['north',0,-1],['east',1,0],['south',0,1],['west',-1,0]];
function shuffled(items){
 const result=items.slice();
 for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]]}
 return result;
}
const fixedDungeonFallback=createDungeon;
createDungeon=function(){
 // A self-avoiding main path and non-overlapping optional rooms, with bounded retries.
 for(let attempt=0;attempt<200;attempt++){
  const positions=[{x:0,y:0}],occupied=new Set(['0,0']),links=[];
  function extend(){
   if(positions.length===MAX_ROOMS)return true;
   const here=positions[positions.length-1];
   for(const [dir,dx,dy] of shuffled(directions)){
    const nx=here.x+dx,ny=here.y+dy,key=nx+','+ny;
    if(occupied.has(key))continue;
    occupied.add(key);positions.push({x:nx,y:ny});links.push(dir);
    if(extend())return true;
    links.pop();positions.pop();occupied.delete(key);
   }
   return false;
  }
  if(!extend())continue;
  const nodes={};
  for(let i=0;i<MAX_ROOMS;i++){
   const point=positions[i];nodes['main'+i]={id:'main'+i,kind:'main',level:i+1,gx:point.x,gy:point.y,doors:{},started:false,cleared:false,visited:false,terrain:[]};
  }
  for(let i=0;i<links.length;i++){const dir=links[i];nodes['main'+i].doors[dir]='main'+(i+1);nodes['main'+(i+1)].doors[oppositeDoor[dir]]='main'+i}
  const kinds=shuffled(['treasure','healing','elite','merchant','treasure']);
  const weapons=FORGE_WEAPONS.filter(w=>w.id!=='basic').map(w=>w.id);
  let complete=true;
  for(let i=0;i<MAX_ROOMS-1;i++){
   const point=positions[i],free=shuffled(directions).filter(([,dx,dy])=>!occupied.has((point.x+dx)+','+(point.y+dy)));
   if(!free.length){complete=false;break}
   const [dir,dx,dy]=free[0],id='side'+i;occupied.add((point.x+dx)+','+(point.y+dy));
   nodes[id]={id,kind:kinds[i],level:i+1,gx:point.x+dx,gy:point.y+dy,doors:{[oppositeDoor[dir]]:'main'+i},started:false,cleared:kinds[i]!=='elite',visited:false,taken:false,terrain:[],loot:weapons[Math.floor(Math.random()*weapons.length)]};
   nodes['main'+i].doors[dir]=id;
  }
  if(complete){dungeonNodes=nodes;currentNode=nodes.main0;return}
 }
 fixedDungeonFallback();
};
drawDungeonMap=function(){
 if(!currentNode)return;
 const nodes=Object.values(dungeonNodes),xs=nodes.map(n=>n.gx),ys=nodes.map(n=>n.gy);
 const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
 const stepX=Math.min(22,128/Math.max(1,maxX-minX)),stepY=Math.min(14,38/Math.max(1,maxY-minY));
 const point=n=>({x:48+(n.gx-minX)*stepX,y:53+(n.gy-minY)*stepY});
 x.save();x.translate(96,0);x.globalAlpha=.86;x.fillStyle='#213c49';x.fillRect(36,34,156,69);x.globalAlpha=1;
 x.font='bold 9px sans-serif';x.textAlign='left';x.fillStyle='#fff9e4';x.fillText(translateGame('MAP'),42,45);
 for(const node of nodes){const a=point(node);for(const id of Object.values(node.doors)){
  const target=dungeonNodes[id];if(node.id>target.id)continue;const b=point(target);
  x.strokeStyle='#98ada0';x.lineWidth=2;x.beginPath();x.moveTo(a.x+5,a.y+4);x.lineTo(b.x+5,b.y+4);x.stroke();
 }}
 for(const node of nodes){
  const pt=point(node);x.fillStyle=node===currentNode?'#ffe57e':node.visited?'#9bd4bc':'#627c79';x.fillRect(pt.x,pt.y,10,8);
  if(node.kind==='main'&&node.level===MAX_ROOMS){x.fillStyle='#e58472';x.fillRect(pt.x+3,pt.y+2,4,4)}
 }
 x.restore();
};
const loopBaseStart=startRun;
startRun=function(){runCoins=0;coinsSettled=false;autoAim=true;loopBaseStart();updateHud()};
const loopBaseCollect=collectDefeated;
collectDefeated=function(){
 if(currentNode){
  if(!currentNode.coinDrops)currentNode.coinDrops=[];
  for(const enemy of enemies)if(enemy.hp<=0&&!enemy.rewarded)currentNode.coinDrops.push({x:enemy.x+12,y:enemy.y,value:enemy.boss?10:Math.max(1,enemy.level)});
 }
 loopBaseCollect();
};
const loopBaseResources=updateGameResources;
updateGameResources=function(dt){
 loopBaseResources(dt);
 if(!currentNode?.coinDrops)return;
 for(const coin of currentNode.coinDrops)if(Math.hypot(p.x-coin.x,p.y-coin.y)<28){runCoins+=coin.value;coin.collected=true;playSfx('coin')}
 currentNode.coinDrops=currentNode.coinDrops.filter(coin=>!coin.collected);
 updateHud();
};
const loopBaseResults=showResults;
showResults=function(won){
 if(won&&!coinsSettled&&currentNode?.coinDrops){runCoins+=currentNode.coinDrops.reduce((sum,coin)=>sum+coin.value,0);currentNode.coinDrops=[]}
 const exchanged=Math.floor(runCoins/2);
 if(!coinsSettled){coinsSettled=true;home.gems+=exchanged;saveHome()}
 loopBaseResults(won);
 const line=document.createElement('p'),caption=document.createElement('span');
 line.className='result-ranks';caption.dataset.gameText='Unspent coins exchanged for gems';caption.textContent=translateGame(caption.dataset.gameText);
 line.appendChild(caption);line.appendChild(document.createTextNode(': '+exchanged));
 overlay.querySelector('.modal').insertBefore(line,overlay.querySelector('.choices'));
};
const loopBaseFinish=finishRoom;
finishRoom=function(){
 if(currentNode&&!currentNode.cleared){
  if(currentNode.kind==='main'&&damageTaken===roomStartDamage)cleanRooms++;
  if(currentNode.kind==='elite')eliteClears++;
 }
 if(currentNode?.kind==='main'&&!currentNode.cleared&&room<MAX_ROOMS){
  const roll=Math.random(),kind=roll<.55?'supply':roll<.8?'potion':'weapon';
  const weapons=FORGE_WEAPONS.filter(w=>w.id!=='basic');
  currentNode.roomReward={kind,taken:false,weapon:weapons[Math.floor(Math.random()*weapons.length)].id};
 }
 loopBaseFinish();
};
const loopBaseObject=useDungeonObject;
useDungeonObject=function(){
 if(state!=='explore'||!currentNode||!p||Math.hypot(p.x-400,p.y-250)>65)return;
 if(currentNode.kind==='merchant'){
  showDungeonMerchant(currentNode);
  return;
 }
 if(currentNode.kind==='main'){
  const reward=currentNode.roomReward;if(!reward)return;
  if(reward.taken){dungeonNotice('Already used');return}
  if(reward.kind==='potion'&&p.hp===p.max){dungeonNotice('Full health');return}
  if(reward.kind==='weapon'){
   showWeaponPickup(reward.weapon,slot=>{
    reward.taken=true;equipRunWeapon(reward.weapon,slot);playSfx('chest');
    closeLootDialog();dungeonNotice('Room reward claimed');
   });
   return;
  }
  reward.taken=true;
  if(reward.kind==='supply'){runCoins+=3;weaponEnergy=Math.min(ENERGY_MAX,weaponEnergy+12)}
  else if(reward.kind==='potion'){const heal=Math.min(3,p.max-p.hp);p.hp+=heal;burst('heal',p.x,p.y);showCombatNumber('+'+heal,p.x,p.y,'heal')}
  playSfx(reward.kind==='potion'?'heal':'chest');
  dungeonNotice('Room reward claimed');updateHud();return;
 }
 loopBaseObject();
};
const loopBaseDraw=drawBattle;
drawBattle=function(){
 loopBaseDraw();
 if(currentNode&&['battle','clearing','explore'].includes(state)){
  for(const coin of currentNode.coinDrops||[]){
   if(drawChamberCoin(coin))continue;
   x.save();x.fillStyle='#96672b';x.fillRect(coin.x-6,coin.y-6,12,12);x.fillStyle='#ffdd66';x.fillRect(coin.x-4,coin.y-4,8,8);x.fillStyle='#fff6c5';x.fillRect(coin.x-2,coin.y-3,2,6);x.restore();
  }
 }
 if(state!=='explore'||currentNode?.kind!=='main'||!currentNode.roomReward)return;
 const reward=currentNode.roomReward;
 if(!drawChamberChest(400,250,reward.taken,reward.kind==='weapon')){
  x.save();x.fillStyle=reward.taken?'#776a58':'#8d5a37';x.fillRect(376,235,48,30);
  x.fillStyle=reward.taken?'#aaa08d':'#edc66c';x.fillRect(376,235,48,8);x.fillRect(396,243,8,12);x.restore();
 }
 if(!reward.taken&&Math.hypot(p.x-400,p.y-250)<65){
  drawArtLabel('Press E: claim room reward',400,210,'#ffe2a1');
  const detail=reward.kind==='supply'?'Supply chest: +3 coins, +12 energy':reward.kind==='potion'?'Health chest: heal up to 3 HP':'Weapon chest';
  drawArtLabel(reward.kind==='weapon'?dungeonWeaponNames[reward.weapon]:detail,400,188);
 }
};

const loopBaseAttack=attack;
attack=function(){
 const ox=mouse.x,oy=mouse.y;
 if(autoAim&&runWeapon!=='blade'&&runWeapon!=='unarmed'){
  const target=enemies.filter(e=>e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<=450&&clearSight(p.x,p.y,e.x,e.y)).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
  if(target){mouse.x=target.x;mouse.y=target.y}
 }
 try{loopBaseAttack()}finally{mouse.x=ox;mouse.y=oy}
};
window.addEventListener('keydown',event=>{
 if(event.key.toLowerCase()!=='t'||event.repeat||!['battle','explore'].includes(state)||(event.target&&['SELECT','BUTTON','INPUT','TEXTAREA'].includes(event.target.tagName)))return;
 autoAim=!autoAim;updateHud();
});
function deflectEnemyProjectile(bullet){
 for(const slash of meleeSlashes){
  if(slash.age>.2)continue;
  const dx=bullet.x-slash.x,dy=bullet.y-slash.y,distance=Math.hypot(dx,dy);
  if(distance>slash.reach+14||!clearSight(slash.x,slash.y,bullet.x,bullet.y))continue;
  const diff=Math.atan2(Math.sin(Math.atan2(dy,dx)-slash.angle),Math.cos(Math.atan2(dy,dx)-slash.angle));
  if(distance<14||Math.abs(diff)<=MELEE_ARC){
   burst('hit',bullet.x,bullet.y);playSfx('guard');
   if(perk.deflectorGuard&&shieldCharges<3&&++perk.deflections>=3){
    perk.deflections=0;shieldCharges++;
    showCombatNumber('+1',p.x,p.y,'heal');
   }
   return true;
  }
 }
 return false;
}

const loopBaseMoveEnemy=moveEnemy;
moveEnemy=function(enemy,dt){
 if(!enemy.boss){
  if(!updateSupport(enemy,dt))loopBaseMoveEnemy(enemy,dt);
  return;
 }
 const phaseTwo=enemy.hp<=enemy.maxHp/2;
 if(enemy.windup>0){
  enemy.windup-=dt;
  if(enemy.windup<=0){
   let angles=[];
   if(enemy.bossMode==='aimed')angles=[-.22,0,.22].map(offset=>enemy.aim+offset);
   if(enemy.bossMode==='radial')angles=Array.from({length:8},(_,i)=>i*Math.PI/4);
   for(const angle of angles)enemyShots.push({x:enemy.x,y:enemy.y,vx:Math.cos(angle)*185,vy:Math.sin(angle)*185,damage:enemy.damage,color:ENEMY_ROLES[enemy.type].color});
   enemy.bossSequence=(enemy.bossSequence||0)+1;enemy.fireTimer=phaseTwo?1.6:2.4;
  }
  return;
 }
 enemy.fireTimer-=dt;
 const distance=Math.hypot(p.x-enemy.x,p.y-enemy.y);
 const canSee=clearSight(enemy.x,enemy.y,p.x,p.y);
 if(enemy.fireTimer<=0&&distance<450&&canSee){
  if(phaseTwo){
   enemy.bossMode=enemy.bossNextEruption===false?'aimed':'eruption';
   enemy.bossNextEruption=enemy.bossMode!=='eruption';
  }else enemy.bossMode=(enemy.bossSequence||0)%2?'aimed':'radial';
  enemy.aim=Math.atan2(p.y-enemy.y,p.x-enemy.x);
  enemy.windup=.9;
  if(enemy.bossMode==='eruption'){
   for(const offset of [-62,0,62]){
    markBlast(p.x-Math.sin(enemy.aim)*offset,p.y+Math.cos(enemy.aim)*offset,32,enemy.windup,3,enemy);
   }
  }
  return;
 }
 if(!canSee||distance>230){
  const speed=enemy.speed*(canSee?.55:.9)*(enemy.slowTime>0?.5:1);
  moveTowardPlayer(enemy,dt,speed);
 }
};
const loopBaseDrawEnemy=drawEnemy;
drawEnemy=function(enemy){
 loopBaseDrawEnemy(enemy);
 drawSupportMarker(enemy);
 if(enemy.boss&&enemy.windup>0&&enemy.bossMode==='aimed'){
  x.save();x.strokeStyle='#ff5d4f';x.lineWidth=3;x.setLineDash([7,5]);x.beginPath();
  x.moveTo(enemy.x,enemy.y);x.lineTo(enemy.x+Math.cos(enemy.aim)*240,enemy.y+Math.sin(enemy.aim)*240);x.stroke();x.restore();
 }
};
