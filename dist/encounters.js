// Optional threats and specialists share the same room clear condition.
Object.assign(gameChinese,{
 'Healer encounter':'治疗者遭遇',
 'Hazard room':'危险区域',
 'Hit the healer while it glows to interrupt':'治疗者发光时命中可打断',
 'Healing interrupted':'治疗已打断',
 'Move out of marked circles':'离开标记圆圈',
 'Boss phase 2 · Watch the ground':'首领第二阶段 · 注意地面',
 'Elite · +750 score + weapon':'精英 · 750 分和武器'
});

let arenaThreats=[],hazardClock=0;

function assignEncounters() {
 const [first,second]=shuffled(['support','hazards']);
 dungeonNodes.main1.encounter=first;
 dungeonNodes.main3.encounter=second;
}

function prepareEncounter() {
 arenaThreats=[];
 hazardClock=2.3;
 if(currentNode.encounter!=='support')return;
 const healer=enemies.find(enemy=>enemy.role==='ranged')||enemies[0];
 healer.role='ranged';
 healer.support=true;
 healer.supportTimer=1.8;
 healer.supportPulse=0;
}

function encounterHint() {
 if(enemies.some(enemy=>enemy.boss&&enemy.hp>0&&enemy.hp<=enemy.maxHp/2))return 'Boss phase 2 · Watch the ground';
 if(currentNode?.encounter==='hazards')return 'Move out of marked circles';
 if(enemies.some(enemy=>enemy.support&&enemy.hp>0))return 'Hit the healer while it glows to interrupt';
 return '';
}

function interruptSupport(enemy) {
 enemy.supportPulse=0;
 enemy.supportTimer=4;
 dungeonNotice('Healing interrupted');
}

function updateSupport(enemy,dt) {
 if(!enemy.support)return false;
 const wounded=enemies.filter(ally=>ally!==enemy&&ally.hp>0&&ally.hp<ally.maxHp&&Math.hypot(ally.x-enemy.x,ally.y-enemy.y)<200);
 if(enemy.supportPulse>0){
  enemy.supportPulse=Math.max(0,enemy.supportPulse-dt);
  if(enemy.supportPulse===0){
   enemy.supportTimer=4;
   for(const ally of wounded.slice(0,2)){
    const healed=Math.min(2,ally.maxHp-ally.hp);
    ally.hp+=healed;
    burst('heal',ally.x,ally.y);
    showCombatNumber('+'+healed,ally.x,ally.y,'heal');
   }
  }
  return true;
 }
 enemy.supportTimer=Math.max(0,enemy.supportTimer-dt);
 if(wounded.length&&enemy.supportTimer===0){
  enemy.supportPulse=.95;
  enemy.windup=0;
  enemy.fireTimer=Math.max(1,enemy.fireTimer);
  return true;
 }
 return false;
}

function markBlast(px,py,radius,warning,damage,source=null) {
 arenaThreats.push({
  x:Math.max(52,Math.min(748,px)),y:Math.max(53,Math.min(447,py)),
  radius,warning,time:warning,damage,source
 });
}

function updateEncounter(dt) {
 if(currentNode?.encounter==='hazards'){
  hazardClock-=dt;
  if(hazardClock<=0){
   hazardClock=4.5;
   markBlast(p.x,p.y,36,.95,2);
  }
 }
 for(const threat of arenaThreats){
  if(threat.source&&threat.source.hp<=0)continue;
  const before=threat.time;
  threat.time-=dt;
  if(before>0&&threat.time<=0){
   burst('lightning',threat.x,threat.y);
   if(Math.hypot(p.x-threat.x,p.y-threat.y)<threat.radius)damagePlayer(threat.damage);
  }
 }
 arenaThreats=arenaThreats.filter(threat=>threat.time>-.24&&(!threat.source||threat.source.hp>0));
}

function drawEncounterThreats() {
 if(state!=='battle')return;
 for(const threat of arenaThreats){
  const warning=threat.time>0;
  x.save();
  x.fillStyle=warning?'#9b301d65':'#ffca6699';
  x.strokeStyle=warning?'#ffb188':'#fff2ad';
  x.lineWidth=3;
  x.beginPath();
  x.arc(threat.x,threat.y,threat.radius,0,Math.PI*2);
  x.fill();x.stroke();
  if(warning){
   x.lineWidth=2;
   x.beginPath();
   x.arc(threat.x,threat.y,threat.radius-5,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-threat.time/threat.warning));
   x.stroke();
  }
  x.restore();
 }
}

function drawSupportMarker(enemy) {
 if(!enemy.support)return;
 x.save();
 x.strokeStyle=enemy.supportPulse>0?'#e6ffb0':'#83e7bb';
 x.lineWidth=enemy.supportPulse>0?4:2;
 x.beginPath();x.ellipse(enemy.x,enemy.y+12,23,12,0,0,Math.PI*2);x.stroke();
 x.fillStyle='#d5ffe4';
 x.fillRect(enemy.x-2,enemy.y+30,4,12);
 x.fillRect(enemy.x-6,enemy.y+34,12,4);
 x.restore();
}
