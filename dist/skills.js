// Each entry is a playable, character-specific Q ability. All damage uses enemy defense.
const SKILLS={
 bulbasaur:{name:'Vine Lash',zh:'藤鞭',desc:'Strike up to 2 nearby foes and slow them.',zhDesc:'攻击附近最多 2 名敌人并减速。',kind:'target',range:210,count:2,power:1,slow:2,cooldown:6,color:'#76d68b'},
 ivysaur:{name:'Razor Leaf',zh:'飞叶快刀',desc:'Cut up to 3 foes in the aiming direction and weaken their armor.',zhDesc:'攻击瞄准方向最多 3 名敌人并削弱护甲。',kind:'cone',range:220,count:3,power:1,armor:3,cooldown:7,color:'#a2e968'},
 venusaur:{name:'Solar Bloom',zh:'阳光盛放',desc:'Damage nearby foes and restore 1 HP.',zhDesc:'攻击附近敌人并恢复 1 点生命。',kind:'area',range:175,power:2,heal:1,cooldown:10,color:'#e7df70'},
 charmander:{name:'Ember',zh:'火花',desc:'Burn the nearest foe over 3 seconds.',zhDesc:'攻击最近的敌人并灼烧 3 秒。',kind:'target',range:240,count:1,power:1,dot:3,cooldown:5,color:'#ff9b58'},
 charmeleon:{name:'Flame Sweep',zh:'烈焰横扫',desc:'Burn foes in the aiming direction for 3 seconds.',zhDesc:'灼烧瞄准方向的敌人 3 秒。',kind:'cone',range:200,power:2,dot:3,cooldown:8,color:'#ff7549'},
 charizard:{name:'Firestorm',zh:'火焰风暴',desc:'Blast nearby foes and burn them for 4 seconds.',zhDesc:'轰击附近敌人并灼烧 4 秒。',kind:'area',range:200,power:3,dot:4,cooldown:12,color:'#ff6d3b'},
 squirtle:{name:'Water Pulse',zh:'水之波动',desc:'Strike and slow up to 2 nearby foes.',zhDesc:'攻击附近最多 2 名敌人并减速。',kind:'target',range:240,count:2,power:1,slow:3,cooldown:6,color:'#7dd8ff'},
 wartortle:{name:'Bubble Guard',zh:'泡泡守护',desc:'Gain a shield and remove nearby enemy shots.',zhDesc:'获得 1 层护盾并清除附近敌方弹丸。',kind:'self',shield:1,clearShots:150,cooldown:9,color:'#a9ebff'},
 blastoise:{name:'Hydro Cannon',zh:'水炮',desc:'Blast foes in the aiming direction and push them back.',zhDesc:'攻击瞄准方向的敌人并将其击退。',kind:'cone',range:250,power:4,knock:35,cooldown:11,color:'#58beff'},
 caterpie:{name:'String Shot',zh:'吐丝',desc:'Hit and slow up to 2 nearby foes for 4 seconds.',zhDesc:'攻击附近最多 2 名敌人并减速 4 秒。',kind:'target',range:200,count:2,power:0,slow:4,cooldown:6,color:'#e6f1ae'},
 metapod:{name:'Harden',zh:'变硬',desc:'Gain 2 shields that each block one hit.',zhDesc:'获得 2 层护盾，每层抵挡一次伤害。',kind:'self',shield:2,cooldown:12,color:'#b7da7d'},
 butterfree:{name:'Sleep Powder',zh:'催眠粉',desc:'Damage and stun nearby foes for 2 seconds.',zhDesc:'攻击附近敌人并使其眩晕 2 秒。',kind:'area',range:180,power:0,stun:2,cooldown:10,color:'#dfb5f4'},
 weedle:{name:'Poison Sting',zh:'毒针',desc:'Poison the nearest foe for 4 seconds.',zhDesc:'攻击最近的敌人并使其中毒 4 秒。',kind:'target',range:220,count:1,power:1,dot:4,cooldown:5,color:'#c896e1'},
 kakuna:{name:'Cocoon Ward',zh:'蛹壳守护',desc:'Gain 1 shield and restore up to 2 HP.',zhDesc:'获得 1 层护盾并恢复最多 2 点生命。',kind:'self',shield:1,heal:2,cooldown:12,color:'#e5cb75'},
 beedrill:{name:'Twin Needle',zh:'双针',desc:'Strike the nearest foe twice.',zhDesc:'连续攻击最近的敌人两次。',kind:'target',range:200,count:1,power:1,hits:2,cooldown:6,color:'#ffd76d'},
 pidgey:{name:'Gust',zh:'起风',desc:'Damage and push foes in the aiming direction.',zhDesc:'攻击并击退瞄准方向的敌人。',kind:'cone',range:190,power:0,knock:65,cooldown:6,color:'#d9e9ed'},
 pidgeotto:{name:'Air Cutter',zh:'空气利刃',desc:'Cut foes in a wide forward arc.',zhDesc:'攻击前方大范围内的敌人。',kind:'cone',range:240,power:2,cooldown:7,color:'#ccefff'},
 pidgeot:{name:'Hurricane',zh:'暴风',desc:'Damage, slow, and push nearby foes.',zhDesc:'攻击、减速并击退附近敌人。',kind:'area',range:220,power:2,slow:2,knock:45,cooldown:11,color:'#b9ddf5'},
 rattata:{name:'Quick Attack',zh:'电光一闪',desc:'Dash toward the cursor and strike enemies in the path.',zhDesc:'向光标方向冲刺并攻击路径上的敌人。',kind:'dash',travel:150,power:1,cooldown:5,color:'#e2d0f2'},
 raticate:{name:'Hyper Fang',zh:'必杀门牙',desc:'Deal heavy damage to the nearest foe.',zhDesc:'对最近的敌人造成高额伤害。',kind:'target',range:150,count:1,power:4,cooldown:7,color:'#e3b584'},
 spearow:{name:'Peck Rush',zh:'啄击冲刺',desc:'Dash forward, striking foes and moving farther.',zhDesc:'向前长距离冲刺，攻击路径上的敌人。',kind:'dash',travel:180,power:2,cooldown:7,color:'#f0b0a5'},
 fearow:{name:'Drill Peck',zh:'啄钻',desc:'Dash forward with a stronger piercing strike.',zhDesc:'向前冲刺，对路径上的敌人造成更高伤害。',kind:'dash',travel:160,power:4,cooldown:9,color:'#e88b79'},
 ekans:{name:'Poison Coil',zh:'毒缠绕',desc:'Poison nearby foes for 3 seconds.',zhDesc:'攻击附近敌人并使其中毒 3 秒。',kind:'area',range:155,power:1,dot:3,cooldown:8,color:'#bba0e6'},
 arbok:{name:'Glare',zh:'大蛇瞪眼',desc:'Stun foes in the aiming direction for 2.4 seconds.',zhDesc:'使瞄准方向的敌人眩晕 2.4 秒。',kind:'cone',range:220,power:1,stun:2.4,cooldown:10,color:'#b697df'},
 pikachu:{name:'Thunderbolt',zh:'十万伏特',desc:'Shock up to 3 nearby foes with lightning.',zhDesc:'用闪电攻击附近最多 3 名敌人。',kind:'target',range:230,count:3,power:2,cooldown:8,color:'#ffe77b',lightning:true},
 raichu:{name:'Volt Surge',zh:'伏特爆发',desc:'Shock and briefly stun nearby foes.',zhDesc:'电击附近敌人并短暂眩晕。',kind:'area',range:190,power:2,stun:.8,cooldown:9,color:'#ffdc68',lightning:true},
 sandshrew:{name:'Defense Curl',zh:'防卫卷',desc:'Gain 1 shield and immediately refresh your dash.',zhDesc:'获得 1 层护盾并立即刷新冲刺。',kind:'self',shield:1,resetDash:true,cooldown:8,color:'#ecd397'},
 sandslash:{name:'Sandstorm',zh:'沙暴',desc:'Damage and slow nearby foes for 2 seconds.',zhDesc:'攻击附近敌人并减速 2 秒。',kind:'area',range:175,power:2,slow:2,cooldown:9,color:'#e1c17c'},
 'nidoran-f':{name:'Poison Tail',zh:'毒尾',desc:'Poison up to 2 nearby foes for 3 seconds.',zhDesc:'使附近最多 2 名敌人中毒 3 秒。',kind:'target',range:200,count:2,power:1,dot:3,cooldown:7,color:'#b2a8ea'},
 nidorina:{name:'Toxic Haze',zh:'毒雾',desc:'Poison and briefly slow nearby foes.',zhDesc:'使附近敌人中毒并短暂减速。',kind:'area',range:165,power:0,dot:5,slow:1,cooldown:10,color:'#bc9be6'},
 nidoqueen:{name:'Earth Power',zh:'大地之力',desc:'Damage nearby foes and stun them for 1.2 seconds.',zhDesc:'攻击附近敌人并眩晕 1.2 秒。',kind:'area',range:190,power:3,stun:1.2,cooldown:11,color:'#d0ab79'}
};
let skillCooldown=0,skillNotice=0,shieldCharges=0,skillEffects=[];
function resetSkillState(){skillCooldown=0;skillNotice=0;shieldCharges=0;skillEffects=[]}
function skillTargets(skill){
 const aim=Math.atan2(mouse.y-p.y,mouse.x-p.x);
 let found=enemies.filter(e=>{
  const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy);
  if(e.hp<=0||d>skill.range||!clearSight(p.x,p.y,e.x,e.y))return false;
  return skill.kind!=='cone'||d<1||(dx*Math.cos(aim)+dy*Math.sin(aim))/d>=Math.cos(.7);
 }).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));
 return found.slice(0,skill.count||found.length);
}
function displaceEnemy(enemy,distance){
 const angle=Math.atan2(enemy.y-p.y,enemy.x-p.x),steps=Math.ceil(distance/8);
 for(let i=0;i<steps;i++)moveWithCover(enemy,Math.cos(angle)*distance/steps,Math.sin(angle)*distance/steps);
}
function applySkillToEnemy(skill,enemy){
 const hits=skill.hits||1;
 for(let i=0;i<hits&&enemy.hp>0;i++)damageEnemy(enemy,perk.damage+(perk.skillPower||0)+(skill.power||0),enemy.x,enemy.y);
 if(enemy.hp<=0)return;
 if(skill.dot)enemy.dot={remaining:skill.dot,next:1};
 if(skill.slow)enemy.slowTime=Math.max(enemy.slowTime||0,skill.slow);
 if(skill.stun)enemy.stunTime=Math.max(enemy.stunTime||0,skill.stun);
 if(skill.armor)enemy.armorTime=Math.max(enemy.armorTime||0,skill.armor);
 if(skill.knock)displaceEnemy(enemy,skill.knock);
}
function dashSkillTargets(skill){
 const angle=Math.atan2(mouse.y-p.y,mouse.x-p.x),steps=Math.ceil(skill.travel/8),hit=new Set();
 inv=Math.max(inv,.4);
 for(let i=0;i<steps;i++){
  const oldX=p.x,oldY=p.y;moveWithCover(p,Math.cos(angle)*skill.travel/steps,Math.sin(angle)*skill.travel/steps);
  if(Math.hypot(p.x-oldX,p.y-oldY)<.01)break;
  for(const e of enemies)if(e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<42&&clearSight(p.x,p.y,e.x,e.y))hit.add(e);
 }
 return [...hit];
}
function useSkill(){
 if(state!=='battle'||skillCooldown>0)return;
 const skill=SKILLS[home.character];if(!skill)return;
 const originalX=p.x,originalY=p.y;
 const targets=skill.kind==='self'?[]:skill.kind==='dash'?dashSkillTargets(skill):skillTargets(skill);
 if(!targets.length&&!['self','dash'].includes(skill.kind)&&!skill.heal&&!skill.shield){skillNotice=1.5;updateHud();return}
 skillNotice=0;skillCooldown=skill.cooldown*(perk.skillCooldownFactor??1);
 playSfx(pokemonType(home.character)==='fire'?'fire':'skill');
 if(skill.shield)shieldCharges=Math.min(3,shieldCharges+skill.shield);
 if(skill.resetDash)dash=0;
 if(skill.heal){const restored=Math.min(skill.heal,p.max-p.hp);p.hp+=restored;if(restored)showCombatNumber('+'+restored,p.x,p.y,'heal')}
 if(skill.clearShots)enemyShots=enemyShots.filter(b=>Math.hypot(b.x-p.x,b.y-p.y)>skill.clearShots);
 skillEffects.push({kind:'ring',x:originalX,y:originalY,color:skill.color,radius:skill.kind==='area'?Math.min(skill.range,110):55,age:0});
 for(const enemy of targets){
  if(skill.lightning)lightningBolts.push({x1:originalX,y1:originalY,x2:enemy.x,y2:enemy.y,age:0});
  else skillEffects.push({kind:'line',x:originalX,y:originalY,x2:enemy.x,y2:enemy.y,color:skill.color,age:0});
  applySkillToEnemy(skill,enemy);
 }
 if(skill.kind==='dash')updateCharacterMotion(p,originalX,originalY,.04);
 updateHud();
}
function updateEnemyEffects(enemy,dt){
 if(enemy.dot){const dot=enemy.dot;dot.remaining-=dt;dot.next-=dt;while(dot.next<=0&&dot.remaining>=-.0001&&enemy.hp>0){damageEnemy(enemy,1,enemy.x,enemy.y);dot.next+=1}if(dot.remaining<=0)enemy.dot=null}
 enemy.slowTime=Math.max(0,(enemy.slowTime||0)-dt);
 enemy.armorTime=Math.max(0,(enemy.armorTime||0)-dt);
 enemy.stunTime=Math.max(0,(enemy.stunTime||0)-dt);
}
function drawSkillEffects(dt){
 for(const effect of skillEffects){effect.age+=dt;const t=Math.min(1,effect.age/.4);x.save();x.globalAlpha=reducedMotion.matches?.55:1-t;x.strokeStyle=effect.color;x.lineWidth=4;x.beginPath();
  if(effect.kind==='ring')x.arc(effect.x,effect.y,reducedMotion.matches?effect.radius*.75:effect.radius*(.35+.65*t),0,Math.PI*2);
  else{x.moveTo(effect.x,effect.y);x.lineTo(effect.x2,effect.y2)}
  x.stroke();x.restore();
 }
 skillEffects=skillEffects.filter(e=>e.age<.4);
}
