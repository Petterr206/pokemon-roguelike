// Forgeable weapons: their unlocks persist in the hall, while dungeon pickups are run-only.
const FORGE_WEAPONS=[
 {id:'basic',name:'Seed Blaster',desc:'A reliable, balanced projectile.',cost:0},
 {id:'forged',name:'Forged Blaster',desc:'All attacks deal +1 damage.',cost:5},
 {id:'scatter',name:'Scatter Blaster',desc:'Fire three weaker projectiles in a spread.',cost:12},
 {id:'swift',name:'Swift Blaster',desc:'Fire and projectile speed increase by 20%.',cost:12},
 {id:'heavy',name:'Heavy Blaster',desc:'Projectiles deal +2 damage, but fire and travel more slowly.',cost:12},
 {id:'blade',name:'Leaf Blade',desc:'A melee weapon with longer reach and +3 melee damage.',cost:10},
 {id:'frost',name:'Frost Blaster',desc:'Projectiles slow enemies for 2 seconds.',cost:14},
 {id:'flame',name:'Ember Blaster',desc:'Projectiles burn enemies for 3 seconds.',cost:14},
 {id:'venom',name:'Venom Blaster',desc:'Projectiles poison enemies for 5 seconds.',cost:16},
 {id:'arc',name:'Thunder Blaster',desc:'Hits arc to a nearby enemy for 2 damage before defense.',cost:18},
 {id:'rail',name:'Piercing Blaster',desc:'Fire more slowly; shots deal +1 damage and pierce up to 3 enemies.',cost:18},
 {id:'twin',name:'Twin Blaster',desc:'Fire two closely grouped shots with each attack.',cost:16}
];
Object.assign(gameChinese,{
 'Leaf Blade':'叶刃','Frost Blaster':'冰霜发射器','Ember Blaster':'火花发射器',
 'Venom Blaster':'剧毒发射器','Thunder Blaster':'雷电发射器','Piercing Blaster':'贯穿发射器','Twin Blaster':'双发发射器',
 'A reliable, balanced projectile.':'均衡可靠的远程攻击。',
 'All attacks deal +1 damage.':'所有攻击伤害 +1。',
 'Fire three weaker projectiles in a spread.':'扇形发射三枚较弱弹丸。',
 'Fire and projectile speed increase by 20%.':'攻击速度与弹丸速度提高 20%。',
 'Projectiles deal +2 damage, but fire and travel more slowly.':'弹丸伤害 +2，但射速和飞行速度降低。',
 'A melee weapon with longer reach and +3 melee damage.':'近战武器，攻击距离更远，近战伤害 +3。',
 'Projectiles slow enemies for 2 seconds.':'弹丸使敌人减速 2 秒。',
 'Projectiles burn enemies for 3 seconds.':'弹丸使敌人灼烧 3 秒。',
 'Projectiles poison enemies for 5 seconds.':'弹丸使敌人中毒 5 秒。',
 'Hits arc to a nearby enemy for 2 damage before defense.':'命中时电击附近另一名敌人，造成 2 点基础伤害（受防御影响）。',
 'Fire more slowly; shots deal +1 damage and pierce up to 3 enemies.':'射速较慢，伤害 +1，可贯穿最多 3 名敌人。',
 'Fire two closely grouped shots with each attack.':'每次攻击发射两枚聚集的弹丸。',
 'Choose a weapon. Forged weapons remain unlocked.':'选择武器。锻造后永久解锁。',
 'Locked':'未解锁',
 'Your gems':'当前宝石','Equipped':'已装备','Equip':'装备','Forge':'锻造','gems':'宝石','MELEE':'近战',
 'Leaf Blade: melee only':'叶刃：仅限近战'
});
for(const weapon of FORGE_WEAPONS)dungeonWeaponNames[weapon.id]=weapon.name;

// Earlier versions only restored the original four weapons. Restore valid new unlocks too.
try{
 const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');
 for(const weapon of FORGE_WEAPONS){
  if(!['basic','forged'].includes(weapon.id))home.unlocks[weapon.id]=saved.unlocks?.[weapon.id]===true;
 }
 const selected=FORGE_WEAPONS.find(w=>w.id===saved.weapon);
 if(selected&&(selected.id==='basic'||selected.id==='forged'&&home.forged||home.unlocks[selected.id]))home.weapon=selected.id;
}catch(_){}

const originalForgeStation=openStation;
openStation=function(id){
 if(id!=='forge'){originalForgeStation(id);return}
 if(state!=='hall')return;
 showDialog('Weapon forge','Choose a weapon. Forged weapons remain unlocked.',[['Close',closeStation]],'hallDialog');
 const modal=overlay.querySelector('.modal'),actions=overlay.querySelector('.choices');
 modal.classList.add('forge-modal');
 const wallet=document.createElement('p'),walletLabel=document.createElement('span');
 wallet.className='forge-wallet';walletLabel.dataset.gameText='Your gems';walletLabel.textContent=translateGame('Your gems');
 wallet.appendChild(walletLabel);wallet.appendChild(document.createTextNode(': '+home.gems));modal.insertBefore(wallet,actions);
 const grid=document.createElement('div');grid.className='forge-grid';modal.insertBefore(grid,actions);
 for(const weapon of FORGE_WEAPONS){
  const owned=weapon.id==='basic'||(weapon.id==='forged'?home.forged:home.unlocks[weapon.id]===true);
  const equipped=home.weapon===weapon.id;
  const button=document.createElement('button');button.type='button';button.className='forge-card';
  button.appendChild(makeItemIcon(weaponIcons[weapon.id] || 'ranged'));
  button.disabled=!owned&&home.gems<weapon.cost;
  button.setAttribute('aria-pressed',String(equipped));
  for(const [tag,value,cls] of [['strong',weapon.name,'forge-name'],['span',weapon.desc,'forge-description']]){
   const el=document.createElement(tag);el.className=cls;el.dataset.gameText=value;el.textContent=translateGame(value);button.appendChild(el);
  }
  const status=document.createElement('span');status.className='forge-status';
  const verb=document.createElement('span');verb.dataset.gameText=equipped?'Equipped':owned?'Equip':button.disabled?'Locked':'Forge';verb.textContent=translateGame(verb.dataset.gameText);status.appendChild(verb);
  if(!owned){status.appendChild(document.createTextNode(' · '+weapon.cost+' '));const unit=document.createElement('span');unit.dataset.gameText='gems';unit.textContent=translateGame('gems');status.appendChild(unit)}
  button.appendChild(status);
  button.dataset.sfx=owned?"swap":"purchase";
  button.onclick=()=>{
   if(!owned){if(home.gems<weapon.cost)return;home.gems-=weapon.cost;if(weapon.id==='forged')home.forged=true;else home.unlocks[weapon.id]=true}
   home.weapon=weapon.id;closeStation();
  };
  grid.appendChild(button);
 }
};

const previousWeaponAttack=attack;
attack=function(){
 if(runWeapon==='blade'){
  let target=null,best=115;
  for(const enemy of enemies){
   const distance=Math.hypot(enemy.x-p.x,enemy.y-p.y);
   if(enemy.hp>0&&distance<=best&&clearSight(p.x,p.y,enemy.x,enemy.y)){target=enemy;best=distance}
  }
  const angle=target?Math.atan2(target.y-p.y,target.x-p.x):Math.atan2(mouse.y-p.y,mouse.x-p.x);
  if(meleeSlashes.length>=6)meleeSlashes.shift();
  meleeSlashes.push({x:p.x,y:p.y,angle,reach:target?Math.max(32,Math.min(115,best)):70,age:0});
  playSfx('blade');
  if(target)damageEnemy(target,perk.damage+perk.meleeDamage+4,target.x,target.y);
  shot=.36/perk.rate;return;
 }
 const before=bullets.length;previousWeaponAttack();
 if(bullets.length===before)return;
 const projectile=bullets[before];
 const colors={frost:'#99eaff',flame:'#ff9450',venom:'#c895eb',arc:'#ffeb70',rail:'#e2c6ff',twin:'#9de6b5'};
 if(colors[runWeapon]){projectile.color=colors[runWeapon];projectile.weaponEffect=runWeapon}
 if(runWeapon==='rail'){
  projectile.damage++;projectile.vx*=1.2;projectile.vy*=1.2;
  projectile.remainingHits=3;projectile.hitEnemies=new Set();shot=.48/perk.rate;
 }
 if(runWeapon==='twin'){
  const speed=Math.hypot(projectile.vx,projectile.vy),angle=Math.atan2(projectile.vy,projectile.vx);
  projectile.vx=Math.cos(angle-.07)*speed;projectile.vy=Math.sin(angle-.07)*speed;
  bullets.push({...projectile,vx:Math.cos(angle+.07)*speed,vy:Math.sin(angle+.07)*speed});shot=.34/perk.rate;
 }
};
function applyWeaponBulletHit(projectile,enemy){
 const effect=projectile.weaponEffect;
 if(effect==='arc'){
  const target=enemies.filter(e=>e!==enemy&&e.hp>0&&Math.hypot(e.x-enemy.x,e.y-enemy.y)<=130&&clearSight(enemy.x,enemy.y,e.x,e.y)).sort((a,b)=>Math.hypot(a.x-enemy.x,a.y-enemy.y)-Math.hypot(b.x-enemy.x,b.y-enemy.y))[0];
  if(target){lightningBolts.push({x1:enemy.x,y1:enemy.y,x2:target.x,y2:target.y,age:0});damageEnemy(target,2,target.x,target.y)}
 }
 if(enemy.hp<=0)return;
 if(effect==='frost')enemy.slowTime=Math.max(enemy.slowTime||0,2);
 if(effect==='flame'||effect==='venom'){
  const duration=effect==='flame'?3:5;
  if(!enemy.dot||(enemy.dot.remaining||0)<duration)enemy.dot={remaining:duration,next:1};
 }
}
