// A larger pool; three eligible, distinct upgrades are sampled after each non-final room.
const UPGRADE_POOL=[
 {id:'power',name:'Power Boost',desc:'All attacks deal +1 damage.',zh:'力量强化',zhDesc:'所有攻击伤害 +1。',apply:()=>{perk.damage++}},
 {id:'rapid',name:'Rapid Fire',desc:'Attack speed increases by 25%.',zh:'快速攻击',zhDesc:'攻击速度提高 25%。',apply:()=>{perk.rate*=1.25}},
 {id:'vitality',name:'Vitality',desc:'Gain 2 maximum HP and restore 2 HP.',zh:'生命强化',zhDesc:'生命上限 +2，并恢复 2 点生命。',apply:()=>{p.max+=2;p.hp+=2}},
 {id:'first-aid',name:'First Aid',desc:'Restore up to 3 HP.',zh:'急救',zhDesc:'恢复最多 3 点生命。',eligible:()=>p.hp<p.max,apply:()=>{p.hp=Math.min(p.max,p.hp+3)}},
 {id:'fleet',name:'Fleet Feet',desc:'Movement speed increases by 12%.',zh:'轻盈步伐',zhDesc:'移动速度提高 12%。',apply:()=>{perk.speed*=1.12}},
 {id:'melee',name:'Sharp Edge',desc:'Melee attacks deal +1 damage.',zh:'锋利手刃',zhDesc:'近战攻击伤害 +1。',apply:()=>{perk.meleeDamage++}},
 {id:'skill-power',name:'Skill Mastery',desc:'Your Q skill deals +1 direct damage.',zh:'技能精通',zhDesc:'Q 技能的直接伤害 +1。',eligible:()=>SKILLS[home.character].kind!=='self',apply:()=>{perk.skillPower++}},
 {id:'skill-cooldown',name:'Quick Charge',desc:'Q cooldown drops by 20%, to at least 40% of base.',zh:'快速充能',zhDesc:'Q 冷却减少 20%，最低为初始值的 40%。',eligible:()=>perk.skillCooldownFactor>.4,apply:()=>{perk.skillCooldownFactor=Math.max(.4,perk.skillCooldownFactor*.8)}},
 {id:'shield',name:'Guard Charge',desc:'Gain a shield that blocks one hit.',zh:'护盾充能',zhDesc:'获得 1 层护盾，抵挡一次伤害。',eligible:()=>shieldCharges<3,apply:()=>{shieldCharges=Math.min(3,shieldCharges+1)}},
 {id:'dash',name:'Quick Dash',desc:'Dash cooldown drops by 20%, to at least 0.4s.',zh:'迅捷冲刺',zhDesc:'冲刺冷却减少 20%，最低为 0.4 秒。',eligible:()=>perk.dashCooldown>.4,apply:()=>{perk.dashCooldown=Math.max(.4,perk.dashCooldown*.8)}},
 {id:'velocity',name:'Swift Shots',desc:'Projectile speed increases by 25%.',zh:'疾速弹丸',zhDesc:'弹丸飞行速度提高 25%。',apply:()=>{perk.projectileSpeed*=1.25}},
 {id:'ranged',name:'Heavy Rounds',desc:'Ranged attacks deal +1 damage.',zh:'重型弹丸',zhDesc:'远程攻击伤害 +1。',apply:()=>{perk.rangedDamage++}},
 {id:'fortify',name:'Fortify',desc:'Gain 1 maximum HP, heal 1 HP, and gain a shield.',zh:'坚固防线',zhDesc:'生命上限 +1、恢复 1 点生命并获得 1 层护盾。',apply:()=>{p.max++;p.hp++;shieldCharges=Math.min(3,shieldCharges+1)}},
 {id:'agility',name:'Agile Training',desc:'Movement and attack speed each increase by 10%.',zh:'敏捷训练',zhDesc:'移动和攻击速度各提高 10%。',apply:()=>{perk.speed*=1.1;perk.rate*=1.1}},
 {id:'recovery',name:'Field Recovery',desc:'Restore up to 2 HP; dash cooldown drops 10% (minimum 0.4s).',zh:'战地恢复',zhDesc:'恢复最多 2 点生命；冲刺冷却减少 10%，最低 0.4 秒。',eligible:()=>p.hp<p.max||perk.dashCooldown>.4,apply:()=>{p.hp=Math.min(p.max,p.hp+2);perk.dashCooldown=Math.max(.4,perk.dashCooldown*.9)}}
];
Object.assign(gameChinese,Object.fromEntries(UPGRADE_POOL.flatMap(u=>[[u.name,u.zh],[u.desc,u.zhDesc]])),{
 'You earned 2 gems. Pick one of three random buffs.':'获得 2 宝石。请从随机出现的三项强化中选择一项。'
});
function randomUpgradeChoices(){
 const available=UPGRADE_POOL.filter(u=>!u.eligible||u.eligible()).slice();
 for(let i=available.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[available[i],available[j]]=[available[j],available[i]]}
 return available.slice(0,3);
}
function showUpgradeChoices(){
 const choices=randomUpgradeChoices();
 showDialog('Room cleared!','You earned 2 gems. Pick one of three random buffs.',[]);
 const box=overlay.querySelector('.choices');box.classList.add('upgrade-choices');let selected=false;
 for(const upgrade of choices){
  const button=document.createElement('button');button.className='upgrade-choice';button.type='button';
  const title=document.createElement('strong'),description=document.createElement('span');
  title.dataset.gameText=upgrade.name;title.textContent=translateGame(upgrade.name);
  description.dataset.gameText=upgrade.desc;description.textContent=translateGame(upgrade.desc);
  button.appendChild(title);button.appendChild(description);
  button.onclick=()=>{if(selected||state!=='pause')return;selected=true;const previousHp=p.hp;upgrade.apply();const healed=p.hp-previousHp;room++;startRoom();if(healed>0){burst('heal',p.x,p.y);showCombatNumber('+'+healed,p.x,p.y,'heal')}};
  box.appendChild(button);
 }
}
