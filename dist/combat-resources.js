// Run-only weapon slots, weapon energy, and recoverable armor.
Object.assign(gameChinese,{
 'Unarmed':'徒手','Unarmed: melee only':'徒手：仅限近战','Energy':'能量','Armor':'护甲','Z: swap':'Z：切换',
 'Not enough energy':'能量不足','Energy pickup':'能量补给',
 'Energy per shot':'每次射击能量','Melee attacks cost no energy.':'近战攻击不消耗能量。',
 'Blue drops restore energy. Armor recharges after avoiding hits.':'蓝色掉落物恢复能量；一段时间未受击后护甲自动恢复。'
});
dungeonWeaponNames.unarmed='Unarmed';
english.readyDesc+=' Press Z to switch weapons. You can choose which slot to replace at pickups. Blue drops restore energy. Armor recharges after avoiding hits.';
chinese.readyDesc+=' 按 Z 切换武器，拾取时可选择替换的槽位。蓝色掉落物恢复能量，一段时间未受击后护甲会自动恢复。';
gameChinese.DAMAGE='生命损失';
applyLanguage();

const ENERGY_MAX=60,ARMOR_MAX=2;
const weaponEnergyCost={basic:0,forged:1,scatter:2,swift:1,heavy:2,blade:0,frost:1,flame:1,venom:1,arc:2,rail:2,twin:2,unarmed:0};
let weaponSlots=['basic','unarmed'],activeWeaponSlot=0,weaponEnergy=ENERGY_MAX,armor=ARMOR_MAX,armorDelay=0,armorProgress=0,resourceNotice='',resourceNoticeTime=0;
const resourcesBaseStartRun=startRun;
startRun=function(){
 weaponSlots=[home.weapon,'unarmed'];activeWeaponSlot=0;weaponEnergy=ENERGY_MAX;
 armor=ARMOR_MAX;armorDelay=0;armorProgress=0;resourceNotice='';resourceNoticeTime=0;
 resourcesBaseStartRun();updateHud();
};
const resourcesBaseEquip=equipRunWeapon;
equipRunWeapon=function(weapon,slot=activeWeaponSlot){
 if(!dungeonWeaponNames[weapon])return;
 weaponSlots[slot]=weapon;
 if(slot===activeWeaponSlot)resourcesBaseEquip(weapon);
 else updateHud();
};
function switchRunWeapon(){
 if(!['battle','explore'].includes(state))return;
 activeWeaponSlot=1-activeWeaponSlot;
 resourcesBaseEquip(weaponSlots[activeWeaponSlot]);shot=0;playSfx('swap');updateHud();
}
window.addEventListener('keydown',event=>{
 if(event.key.toLowerCase()!=='z'||event.repeat||!['battle','explore'].includes(state)||(event.target&&['SELECT','BUTTON','INPUT','TEXTAREA'].includes(event.target.tagName)))return;
 event.preventDefault();switchRunWeapon();
});

const resourcesBaseAttack=attack;
attack=function(){
 if(runWeapon==='unarmed'){
  let target=null,best=MELEE_RANGE;
  for(const enemy of enemies){
   const distance=Math.hypot(enemy.x-p.x,enemy.y-p.y);
   if(enemy.hp>0&&distance<=best&&clearSight(p.x,p.y,enemy.x,enemy.y)){target=enemy;best=distance}
  }
  const angle=target?Math.atan2(target.y-p.y,target.x-p.x):Math.atan2(mouse.y-p.y,mouse.x-p.x);
  if(meleeSlashes.length>=6)meleeSlashes.shift();
  meleeSlashes.push({x:p.x,y:p.y,angle,reach:target?Math.max(32,Math.min(70,best)):55,age:0});
  playSfx('melee');
  if(target)damageEnemy(target,perk.damage+perk.meleeDamage+1,target.x,target.y);
  shot=.36/perk.rate;return;
 }
 const melee=runWeapon==='blade'||!!nearestMeleeTarget();
 const cost=melee?0:(weaponEnergyCost[runWeapon]||0),before=bullets.length;
 if(cost>weaponEnergy){resourceNotice='Not enough energy';resourceNoticeTime=1.3;shot=.25;updateHud();return}
 resourcesBaseAttack();
 if(bullets.length>before){weaponEnergy-=cost;updateHud()}
};

const resourcesBaseDamage=damagePlayer;
damagePlayer=function(amount){
 if(state!=='battle'||inv>0)return;
 armorDelay=pokemonByKey[home.character].profile==='sturdy'?3:4;armorProgress=0;
 if(shieldCharges>0){resourcesBaseDamage(amount);return}
 if(armor>0){
  const absorbed=Math.min(armor,amount);armor-=absorbed;
  const remaining=amount-absorbed;
  if(remaining>0)resourcesBaseDamage(remaining);
  else{inv=.6;playSfx('guard');burst('heal',p.x,p.y);showCombatNumber('0',p.x,p.y,'heal');updateHud()}
  return;
 }
 resourcesBaseDamage(amount);
};

const resourcesBaseCollect=collectDefeated;
collectDefeated=function(){
 if(currentNode){
  if(!currentNode.energyDrops)currentNode.energyDrops=[];
  for(const e of enemies)if(e.hp<=0&&!e.rewarded)currentNode.energyDrops.push({x:e.x,y:e.y,value:e.boss?15:6});
 }
 resourcesBaseCollect();
};
function updateGameResources(dt){
 resourceNoticeTime=Math.max(0,resourceNoticeTime-dt);
 if(state==='battle')dungeonMessageTime=Math.max(0,dungeonMessageTime-dt);
 if(armorDelay>0)armorDelay=Math.max(0,armorDelay-dt);
 else if(armor<ARMOR_MAX){
  armorProgress+=dt;
  while(armorProgress>=2&&armor<ARMOR_MAX){armor++;armorProgress-=2}
  if(armor===ARMOR_MAX)armorProgress=0;
 }
 if(currentNode?.energyDrops){
  for(const drop of currentNode.energyDrops){
   if(weaponEnergy<ENERGY_MAX&&Math.hypot(p.x-drop.x,p.y-drop.y)<28){
    const recovered=Math.min(drop.value,ENERGY_MAX-weaponEnergy);weaponEnergy+=recovered;drop.collected=true;playSfx('energy');
    showCombatNumber('+'+recovered,p.x,p.y,'heal');
   }
  }
  currentNode.energyDrops=currentNode.energyDrops.filter(drop=>!drop.collected);
 }
 updateHud();
}

const resourcesBaseDraw=drawBattle;
drawBattle=function(){
 resourcesBaseDraw();
 if(!currentNode||!['battle','clearing','explore','pause'].includes(state))return;
 for(const drop of currentNode.energyDrops||[]){
  x.save();x.fillStyle='#285b83';x.fillRect(drop.x-8,drop.y-8,16,16);
  x.fillStyle='#8be9ff';x.fillRect(drop.x-5,drop.y-5,10,10);
  x.fillStyle='#ffffff';x.fillRect(drop.x-1,drop.y-4,2,8);x.fillRect(drop.x-4,drop.y-1,8,2);x.restore();
 }
 if(resourceNoticeTime>0)textAt(resourceNotice,p.x,p.y-55,'#fff3b5','bold 12px sans-serif');
};

const resourcesBaseStation=openStation;
openStation=function(id){
 resourcesBaseStation(id);
 if(id!=='forge'||state!=='hallDialog')return;
 const cards=[...overlay.querySelectorAll('.forge-card')];
 cards.forEach((card,index)=>{
  const weapon=FORGE_WEAPONS[index];if(!weapon)return;
  const cost=document.createElement('span'),label=document.createElement('span');
  cost.className='forge-energy';label.dataset.gameText='Energy per shot';label.textContent=translateGame(label.dataset.gameText);
  cost.appendChild(label);cost.appendChild(document.createTextNode(': '+weaponEnergyCost[weapon.id]));
  card.insertBefore(cost,card.querySelector('.forge-status'));
 });
};
