const c=document.querySelector('#canvas'),x=c.getContext('2d'),overlay=document.querySelector('#overlay'),hud=document.querySelector('#hud'),skillDisplay=document.querySelector('#skillDisplay'),scoreDisplay=document.querySelector('#scoreDisplay');
let keys={},mouse={x:650,y:250,down:false},state='menu',p=null,bullets=[],enemies=[],room=1,last=0,shot=0,dash=0,inv=0,perk={damage:1,rate:1,speed:1},effects=[],clearTimer=0;
const vfxAtlas=new Image(),vfxSparkles=new Image();vfxAtlas.src='assets/Basic1.png';vfxSparkles.src='assets/Sparkles1.png';
const impactAtlas=new Image();impactAtlas.src='assets/Object1.png';
const MELEE_RANGE=90,MELEE_ARC=.78,MAX_ROOMS=6;let meleeSlashes=[];
const DASH_DURATION=.16,DASH_DISTANCE=76;
let dashTravel=null;
let lightningBolts=[];
const S_RANK_SCORE=15000,CLEAN_ROOM_SCORE=350,ELITE_CLEAR_SCORE=750;
let runScore=0,battleSeconds=0,damageTaken=0,cleanRooms=0,eliteClears=0,roomStartDamage=0;
function scoreRank(score){return score>=S_RANK_SCORE?'S':score>=7500?'A':score>=4000?'B':score>=1500?'C':'D'}
function formatBattleTime(seconds){const n=Math.ceil(Math.max(0,seconds));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function evaluateRun(won,enemyPoints,seconds,damage,cleanCount=0,eliteCount=0){
 const timeBonus=won?Math.max(0,1800-Math.floor(seconds/10)*50):0;
 const healthBonus=won?Math.max(0,900-damage*100):0;
 const cleanBonus=cleanCount*CLEAN_ROOM_SCORE,eliteBonus=eliteCount*ELITE_CLEAR_SCORE;
 const total=enemyPoints+timeBonus+healthBonus+cleanBonus+eliteBonus;
 const missed=[];
 if(!won)missed.push('Win the run');
 if(seconds>300)missed.push('Finish combat within 5:00');
 if(damage>3)missed.push('Lose at most 3 HP');
 if(total<S_RANK_SCORE)missed.push('Earn 15,000 points');
 let rank=scoreRank(total);
 if(rank==='S'&&missed.length)rank='A';
 return {enemyPoints,timeBonus,healthBonus,cleanBonus,eliteBonus,total,rank,seconds,damage,missed};
}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
// The pack's bitmap glyphs render real in-game values, not its baked sample numbers.
const popupFonts={};
for(const name of ['damage','heal']){const image=new Image();image.src='assets/pixel-floating-text/'+name+'.png';popupFonts[name]=image}
let combatPopups=[];
function showCombatNumber(value,px,py,kind){
 if(!value)return;
 if(combatPopups.length>=24)combatPopups.shift();
 combatPopups.push({text:String(value),kind,x:Math.max(28,Math.min(772,px+(Math.random()-.5)*14)),y:Math.max(35,Math.min(462,py+(kind==='damage'?10:-25))),age:0,life:.8});
}
function drawCombatNumbers(dt){
 for(const popup of combatPopups){
  popup.age+=dt;const t=Math.min(1,popup.age/popup.life);
  const image=popupFonts[popup.kind],glyphs=floatingFontData[popup.kind];
  const items=[...popup.text].map(char=>glyphs[char]).filter(Boolean);
  const width=items.reduce((sum,g)=>sum+g.xadvance,0);
  const top=Math.round(popup.y-(reducedMotion.matches?0:22*t));
  x.save();x.globalAlpha=t<.65?1:Math.max(0,(1-t)/.35);x.imageSmoothingEnabled=false;
  if(image.complete&&image.naturalWidth&&items.length===popup.text.length){
   let left=Math.round(popup.x-width/2);
   for(const g of items){x.drawImage(image,g.x,g.y,g.w,g.h,left+g.xoffset,top+g.yoffset,g.w,g.h);left+=g.xadvance}
  }else{x.fillStyle=popup.kind==='heal'?'#77ef9c':'#fff4ce';x.font='bold 18px sans-serif';x.textAlign='center';x.fillText(popup.text,popup.x,top);}
  x.restore();
 }
 combatPopups=combatPopups.filter(popup=>popup.age<popup.life);
}

// Original 12 fps spritesheets from Mira Forge's Free Pixel Portals & Runes.
const miraEffects={};
for(const [name,file] of Object.entries({portal:'portal.png',partners:'rune-arcane.png',forge:'rune-ember.png',garden:'rune-verdant.png',teleport:'teleport.png'})){const image=new Image();image.src='assets/mira-forge/'+file;miraEffects[name]=image}
let portalClock=0,teleportTime=0;
function drawMiraFrame(image,frame,px,py,size,opacity=1){
 if(!image.complete||!image.naturalWidth)return false;
 x.save();x.imageSmoothingEnabled=false;x.globalAlpha=opacity;
 x.drawImage(image,frame*64,0,64,64,Math.round(px-size/2),Math.round(py-size/2),size,size);
 x.restore();return true;
}
function miraFrame(count){return reducedMotion.matches?0:Math.floor(portalClock*12)%count}

const stations=[{id:'characters',x:140,y:190,label:'PARTNERS'},{id:'forge',x:660,y:190,label:'FORGE'},{id:'garden',x:140,y:370,label:'GARDEN'}];
const storageKey='pokemon-roguelike-hall-v1';
let home={character:'pikachu',gems:6,forged:false,weapon:'basic',crop:null,buff:null};
try{const saved=JSON.parse(localStorage.getItem(storageKey));if(saved&&typeof saved==='object')home={character:Object.hasOwn(pokemonByKey,saved.character)?saved.character:'pikachu',gems:Number.isFinite(saved.gems)?Math.max(0,Math.floor(saved.gems)):6,forged:saved.forged===true,weapon:saved.weapon==='forged'&&saved.forged===true?'forged':'basic',crop:saved.crop&&['health','power'].includes(saved.crop.type)?{type:saved.crop.type,ready:saved.crop.ready===true}:null,buff:['health','power'].includes(saved.buff)?saved.buff:null};}catch(_){}
function saveHome(){try{localStorage.setItem(storageKey,JSON.stringify(home))}catch(_){}}
// Each hit chooses a visual treatment using textures from the supplied Effekseer pack.
const impactStyles=[
 {name:'spark',image:'basic',crop:[64,192,32,32],size:28,travel:8},
 {name:'flame',image:'objects',crop:[48,416,48,48],size:30,travel:5},
 {name:'crystal',image:'objects',crop:[256,0,32,48],size:28,travel:6},
 {name:'slash',image:'objects',crop:[96,0,32,48],size:30,travel:4}
];
function burst(type,px,py){
 const style=type==='hit'?impactStyles[Math.floor(Math.random()*impactStyles.length)]:null;
 const count=style?0:reducedMotion.matches?3:type==='clear'?13:7;
 if(effects.length>=40)effects.shift();
 effects.push({type,style,x:px,y:py,age:0,life:style?.2:type==='clear'?.65:.42,
  particles:Array.from({length:count},(_,i)=>({angle:i/count*Math.PI*2+Math.random()*.3,speed:20+Math.random()*40,size:8+Math.random()*8}))});
}
function drawEffects(dt){
 for(const e of effects){
  e.age+=dt;let t=Math.min(1,e.age/e.life);x.save();x.globalAlpha=Math.max(0,1-t);x.imageSmoothingEnabled=false;
  if(e.style){
   const source=e.style.image==='objects'?impactAtlas:vfxAtlas;
   if(source.complete&&source.naturalWidth){
    const [sx,sy,sw,sh]=e.style.crop;
    const size=e.style.size*(reducedMotion.matches?1:(.8+.35*t));
    const lift=reducedMotion.matches?0:e.style.travel*t;
    x.drawImage(source,sx,sy,sw,sh,e.x-size/2,e.y-size/2-lift,size,size);
   }
  }else if(vfxAtlas.complete&&vfxAtlas.naturalWidth){
   let size=22+t*(e.type==='clear'?55:24);
   x.drawImage(vfxAtlas,64,880,48,48,e.x-size/2,e.y-size/2,size,size);
  }
  if(vfxSparkles.complete&&vfxSparkles.naturalWidth){
   for(const part of e.particles){
    let d=reducedMotion.matches?5:part.speed*t;
    let px=e.x+Math.cos(part.angle)*d,py=e.y+Math.sin(part.angle)*d-(e.type==='heal'?t*15:0);
    x.drawImage(vfxSparkles,0,0,16,16,px-part.size/2,py-part.size/2,part.size,part.size);
   }
  }
  x.restore();
 }
 effects=effects.filter(e=>e.age<e.life);
}
const runHud = document.getElementById('runHud');
const hudFields = Object.fromEntries([
 'healthLabel', 'healthValue', 'healthMeter', 'armorLabel', 'armorValue', 'armorMeter',
 'energyLabel', 'energyValue', 'energyMeter', 'weaponDisplay', 'skillStatus',
 'locationDisplay', 'coinDisplay', 'rankDisplay', 'combatMode', 'dashStatus', 'encounterDisplay'
].map(id => [id, document.getElementById(id)]));

function setHudText(element, value) {
 if (element.textContent !== value) element.textContent = value;
}

function updateHud() {
 const inHall = ['menu', 'hall', 'hallDialog', 'teleport'].includes(state);
 hud.hidden = !inHall;
 runHud.hidden = inHall;
 if (inHall) {
  setHudText(hud, translateGame('HALL') + '  ·  ' + translateGame('GEMS') + ' ' + home.gems);
  return;
 }
 const meters = [
  ['health', language === 'zh-CN' ? '生命' : 'HP', Math.max(0, p.hp), p.max],
  ['armor', translateGame('Armor'), armor, ARMOR_MAX],
  ['energy', translateGame('Energy'), weaponEnergy, ENERGY_MAX]
 ];
 for (const [id, label, value, max] of meters) {
  setHudText(hudFields[id + 'Label'], label);
  setHudText(hudFields[id + 'Value'], value + '/' + max);
  const meter = hudFields[id + 'Meter'];
  if (meter.max !== max) meter.max = max;
  if (meter.value !== value) meter.value = value;
 }
 const skill = SKILLS[home.character];
 const ready = skillCooldown <= 0 && skillNotice <= 0;
 setHudText(skillDisplay, language === 'zh-CN' ? skill.zh : skill.name);
 if (hudFields.skillStatus.dataset.ready !== String(ready)) hudFields.skillStatus.dataset.ready = String(ready);
 const cooldown = ready ? translateGame('READY') : Math.ceil(skillCooldown) + 's';
 setHudText(hudFields.skillStatus, skillNotice > 0 ? translateGame('No valid target') : cooldown);
 setHudText(hudFields.weaponDisplay, translateGame(dungeonWeaponNames[runWeapon]) + ' · ' + (activeWeaponSlot + 1) + '/2');
 const roomNumber = String(room).padStart(2, '0') + '/' + String(MAX_ROOMS).padStart(2, '0');
 setHudText(hudFields.locationDisplay, (language === 'zh-CN' ? '房间 ' : 'Room ') + roomNumber);
 const wallet = [translateGame('Coins') + ' ' + runCoins, translateGame('GEMS') + ' ' + home.gems];
 if (shieldCharges > 0) wallet.push(translateGame('SHIELD') + ' +' + shieldCharges);
 setHudText(hudFields.coinDisplay, wallet.join(' · '));
 const earnedScore=runScore+cleanRooms*CLEAN_ROOM_SCORE+eliteClears*ELITE_CLEAR_SCORE;
 const score = [translateGame('SCORE') + ' ' + earnedScore, formatBattleTime(battleSeconds),
  translateGame('DAMAGE') + ' ' + damageTaken];
 setHudText(scoreDisplay, score.join(' · '));
 const rank = damageTaken > 3 ? 'S lost: too much damage' : battleSeconds > 300 ? 'S lost: too slow' : 'S target 15,000';
 setHudText(hudFields.rankDisplay, translateGame(rank));
 const dashText=dash<=0?translateGame('READY'):(Math.ceil(dash*10)/10).toFixed(1)+'s';
 setHudText(hudFields.dashStatus,translateGame('Dash')+' '+dashText);
 const dashReady=String(dash<=0);
 if(hudFields.dashStatus.dataset.ready!==dashReady)hudFields.dashStatus.dataset.ready=dashReady;
 setHudText(hudFields.encounterDisplay,state==='battle'?translateGame(encounterHint()):'');
 const meleeOnly = runWeapon === 'blade' || runWeapon === 'unarmed';
 const mode = meleeOnly ? translateGame('MELEE') : forceRanged ? translateGame('RANGED ONLY') : translateGame('AUTO');
 const controls = meleeOnly ? mode : 'R ' + mode + ' · T ' + translateGame(autoAim ? 'Auto aim ON' : 'Auto aim OFF');
 setHudText(hudFields.combatMode, controls);
}
function showDialog(title,desc,buttons,mode='pause'){state=mode;keys={};mouse.down=false;overlay.innerHTML='<div class="modal"><h2></h2><p></p><div class="choices"></div></div>';let h=overlay.querySelector('h2'),d=overlay.querySelector('p');h.dataset.gameText=title;h.textContent=translateGame(title);d.dataset.gameText=desc;d.textContent=translateGame(desc);let box=overlay.querySelector('.choices');for(const [label,fn,disabled] of buttons){let b=document.createElement('button');b.dataset.gameText=label;b.textContent=translateGame(label);b.disabled=!!disabled;b.onclick=fn;box.appendChild(b)}overlay.hidden=false;updateHud()}
// Combat time excludes hall travel, upgrade menus and hidden-tab pauses.
function showResults(won){
 playSfx(won?'victory':'defeat');
 const result=evaluateRun(won,runScore,battleSeconds,damageTaken,cleanRooms,eliteClears);
 showDialog('Battle results',won?'Dungeon cleared!':'Run ended. Prepare and try again.',[['Return to hall',returnHall]]);
 overlay.querySelector('.modal').classList.add('results-modal');
 const panel=document.createElement('div');panel.className='result-stats';
 for(const [label,value] of [['TOTAL',result.total],['RANK',result.rank],['TIME',formatBattleTime(result.seconds)],['DAMAGE',result.damage]]){
  const item=document.createElement('div'),caption=document.createElement('span'),number=document.createElement('strong');
  caption.dataset.gameText=label;caption.textContent=translateGame(label);number.textContent=String(value);
  item.appendChild(caption);item.appendChild(number);panel.appendChild(item);
 }
 const breakdown=document.createElement('p');breakdown.className='result-ranks';
 for(const [label,value] of [['Enemy points',result.enemyPoints],['Clean rooms',result.cleanBonus],['Elite clears',result.eliteBonus],['Time bonus',result.timeBonus],['Health bonus',result.healthBonus]]){
  if(breakdown.children.length)breakdown.appendChild(document.createTextNode(' · '));
  const part=document.createElement('span');part.dataset.gameText=label;part.textContent=translateGame(label);
  breakdown.append(part,document.createTextNode(' '+value));
 }
 const thresholds=document.createElement('p');thresholds.className='result-ranks';
 thresholds.dataset.gameText='D 0 · C 1,500 · B 4,000 · A 7,500 · S 15,000';thresholds.textContent=translateGame(thresholds.dataset.gameText);
 const requirements=document.createElement('ul');requirements.className='rank-checks';
 for(const label of ['Win the run','Finish combat within 5:00','Lose at most 3 HP','Earn 15,000 points']){
  const item=document.createElement('li'),text=document.createElement('span');
  const passed=!result.missed.includes(label);
  item.dataset.passed=String(passed);
  const status=document.createElement('span');status.dataset.gameText=passed?'Met':'Missed';status.textContent=translateGame(status.dataset.gameText);
  text.dataset.gameText=label;text.textContent=translateGame(label);
  item.append(status,text);requirements.append(item);
 }
 const modal=overlay.querySelector('.modal'),choices=overlay.querySelector('.choices');
 for(const el of [panel,breakdown,thresholds,requirements])modal.insertBefore(el,choices);
}
function releaseButtonFocus(){if(document.activeElement&&document.activeElement.tagName==='BUTTON')document.activeElement.blur()}
function returnHall(){releaseButtonFocus();combatPopups=[];meleeSlashes=[];lightningBolts=[];resetSkillState();state='hall';p={x:400,y:350,hp:5,max:5};bullets=[];enemies=[];effects=[];keys={};mouse.down=false;overlay.hidden=true;saveHome();updateHud()}
function closeStation(){releaseButtonFocus();rosterInput=null;rosterGrid=null;state='hall';keys={};overlay.hidden=true;saveHome();updateHud()}
let rosterInput=null,rosterGrid=null;
function renderRoster(){
 if(!rosterGrid||!rosterInput)return;
 const query=rosterInput.value.trim().toLocaleLowerCase();
 rosterGrid.replaceChildren();
 const matches=pokemonList.filter(mon=>[mon.name,mon.zh,mon.key,String(mon.id),String(mon.id).padStart(3,'0')].some(value=>value.toLocaleLowerCase().includes(query))).sort((a,b)=>(a.key==='pikachu'?-1:b.key==='pikachu'?1:0));
 for(const mon of matches){
  const button=document.createElement('button');button.type='button';button.className='roster-card';
  button.setAttribute('aria-pressed',String(home.character===mon.key));
  const image=document.createElement('img');image.src='assets/pokemon/'+mon.id+'.png';image.alt='';image.loading='lazy';
  const name=document.createElement('span');name.textContent='#'+String(mon.id).padStart(3,'0')+' '+(language==='zh-CN'?mon.zh:mon.name);
  const bonus=document.createElement('small');bonus.textContent=translateGame(pokemonProfiles[mon.profile].label);
  const skill=SKILLS[mon.key],skillName=document.createElement('span'),skillDesc=document.createElement('small');
  skillName.className='roster-skill';skillName.textContent='Q · '+(language==='zh-CN'?skill.zh:skill.name)+' · '+skill.cooldown+'s';
  skillDesc.className='roster-skill-desc';skillDesc.textContent=language==='zh-CN'?skill.zhDesc:skill.desc;
  button.appendChild(image);button.appendChild(name);button.appendChild(bonus);button.appendChild(skillName);button.appendChild(skillDesc);
  button.onclick=()=>{home.character=mon.key;rosterInput=null;rosterGrid=null;closeStation()};
  rosterGrid.appendChild(button);
 }
 if(!matches.length){const empty=document.createElement('p');empty.className='roster-empty';empty.textContent=translateGame('No Pokémon found.');rosterGrid.appendChild(empty)}
}
function refreshRosterLanguage(){
 if(state!=='hallDialog'||!rosterInput||!rosterGrid)return;
 rosterInput.placeholder=translateGame('Search by name or number');
 rosterInput.setAttribute('aria-label',translateGame('Search by name or number'));
 renderRoster();
}
function openRoster(){
 showDialog('Choose a Pokémon','Select a partner. Search by name or number.',[['Close',closeStation]],'hallDialog');
 const modal=overlay.querySelector('.modal'),choices=overlay.querySelector('.choices');modal.classList.add('roster-modal');
 const label=document.createElement('label');label.className='roster-search';
 const caption=document.createElement('span');caption.dataset.gameText='Search by name or number';caption.textContent=translateGame(caption.dataset.gameText);
 rosterInput=document.createElement('input');rosterInput.type='search';rosterInput.autocomplete='off';rosterInput.addEventListener('input',renderRoster);
 label.appendChild(caption);label.appendChild(rosterInput);
 rosterGrid=document.createElement('div');rosterGrid.className='roster-grid';
 modal.insertBefore(label,choices);modal.insertBefore(rosterGrid,choices);refreshRosterLanguage();
}
function openStation(id){if(state!=='hall')return;if(id==='characters'){openRoster()}
else if(id==='forge'){const description=home.forged?'Forged Blaster unlocked. Choose a weapon for your next run.':'Forge a Blaster for 5 gems. Enemies drop gems; rooms grant a bonus.';showDialog('Weapon forge',description,[['Equip Seed Blaster',()=>{home.weapon='basic';closeStation()}],[home.forged?'Equip Forged Blaster':'Forge and equip · 5 gems',()=>{if(!home.forged){if(home.gems<5)return;home.gems-=5;home.forged=true}home.weapon='forged';closeStation()},!home.forged&&home.gems<5],['Close',closeStation]],'hallDialog')}
else{if(!home.crop){showDialog('Garden','Plant a seed for free. Clear one battle room to grow it.',[['Plant vitality seed',()=>{home.crop={type:'health',ready:false};closeStation()}],['Plant power seed',()=>{home.crop={type:'power',ready:false};closeStation()}],['Close',closeStation]],'hallDialog')}else if(!home.crop.ready){showDialog('Garden','Your plant is growing. Clear one battle room, then return to harvest.',[['Close',closeStation]],'hallDialog')}else if(home.buff){showDialog('Garden','You already have a buff ready. Use it on a run before harvesting another.',[['Close',closeStation]],'hallDialog')}else{showDialog('Garden',home.crop.type==='health'?'Vitality plant ready: harvest +2 max HP for your next run.':'Power plant ready: harvest +1 damage for your next run.',[['Harvest',()=>{home.buff=home.crop.type;home.crop=null;closeStation()}],['Close',closeStation]],'hallDialog')}}}
function startRun(){lightningBolts=[];resetSkillState();runScore=0;battleSeconds=0;damageTaken=0;cleanRooms=0;eliteClears=0;effects=[];clearTimer=0;room=1;const profile=pokemonProfiles[pokemonByKey[home.character].profile];let max=7+profile.hp+(home.buff==='health'?2:0);p={x:400,y:250,hp:max,max};perk={damage:1+profile.damage+(home.weapon==='forged'?1:0)+(home.buff==='power'?1:0),rate:profile.rate,speed:profile.speed,meleeDamage:0,rangedDamage:0,skillPower:0,skillCooldownFactor:1,projectileSpeed:400,dashCooldown:1.2};home.buff=null;saveHome();startRoom()}
function startRoom(){
 releaseButtonFocus();combatPopups=[];meleeSlashes=[];lightningBolts=[];shot=0;inv=0;dash=0;bullets=[];enemyShots=[];enemies=[];
 dashTravel=null;roomStartDamage=damageTaken;
 p.x=400;p.y=250;p.motion={moving:false,facing:1,phase:0,time:0};chooseTerrain();
 const available=Object.keys(ENEMY_ROLES).filter(type=>type!==home.character);
 // Shuffle so each run presents a mixture of enemy roles.
 for(let i=available.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[available[i],available[j]]=[available[j],available[i]]}
 const count=Math.min(SPAWN_POINTS.length,room+3);
 for(let i=0;i<count;i++){const [px,py]=SPAWN_POINTS[i];const level=Math.min(4,room+(Math.random()<.3?1:0));enemies.push(makeEnemy(available[i%available.length],level,px,py))}
 state='battle';keys={};overlay.hidden=true;updateHud();
}
function finishRoom(){home.gems+=2;if(home.crop)home.crop.ready=true;saveHome();if(room===MAX_ROOMS){showResults(true);return}showUpgradeChoices()}
function drawFloor(hall){x.fillStyle=hall?'#dfc89b':'#a6c39f';x.fillRect(0,0,800,500);for(let i=0;i<10;i++)for(let j=0;j<7;j++){x.fillStyle=hall?((i+j)%2?'#e5d2ad':'#dcc59c'):((i+j)%2?'#aac7a3':'#a4c19d');x.fillRect(i*80,j*80,79,79)}x.fillStyle=hall?'#9e8062':'#729b83';x.fillRect(0,0,800,30);x.fillRect(0,470,800,30);x.fillRect(0,0,30,500);x.fillRect(770,0,30,500)}
function textAt(text,px,py,color='#344d5e',font='bold 14px sans-serif'){x.fillStyle=color;x.font=font;x.textAlign='center';x.fillText(translateGame(text),px,py);x.textAlign='start'}
function drawHall() {
 drawHallFloor();
 if (!drawMiraFrame(miraEffects.portal, miraFrame(12), 400, 85, 128)) {
  x.fillStyle = '#7969b4'; x.fillRect(362, 54, 76, 58);
  x.fillStyle = '#e3d2fa'; x.fillRect(383, 69, 34, 26);
 }
 drawChamberSprite('pillar', 335, 103, 3);
 drawChamberSprite('pillar', 465, 103, 3);
 drawArtLabel('PORTAL', 400, 151);
 textAt('Walk into the portal to begin', 400, 187, '#49434b', 'bold 13px sans-serif');
 const nearby = state === 'hall' && p ? stations.find(st => Math.hypot(st.x - p.x, st.y - p.y) < 78) : null;
 for (const station of stations) {
  drawStationArt(station, station === nearby);
  drawArtLabel(station.label, station.x, station.y + 43);
 }
 if (p) {
  if (state === 'hall') drawPlayerMarker();
  drawPokemon(p.x, p.y, home.character, state === 'hall' ? p.motion : null);
  if (state === 'teleport') {
   const frame = reducedMotion.matches ? 3 : Math.min(9, Math.floor(teleportTime * 12));
   drawMiraFrame(miraEffects.teleport, frame, p.x, p.y, 128, reducedMotion.matches ? .5 : 1);
  }
  if (nearby) drawArtLabel('Press E', p.x, p.y - 35, '#ffdb86');
 }
 if (!nearby) textAt('E: interact near a station', 400, 453, '#49434b', 'bold 13px sans-serif');
 const buffLabels = {health:'Buff ready: +2 HP', power:'Buff ready: +1 damage', swift:'Buff ready: speed', guard:'Buff ready: shield'};
 if (home.buff) textAt(buffLabels[home.buff], 660, 388, '#3a513b', 'bold 12px sans-serif');
 const weaponLabel = language === 'zh-CN' ? '武器：' : 'Weapon: ';
 textAt(weaponLabel + translateGame(dungeonWeaponNames[home.weapon] || 'Seed Blaster'), 660, 414, '#3a513b', 'bold 12px sans-serif');
}
function drawBattle(){
 if(!drawChamberFloor())drawFloor(false);
 drawChamberLandmark();
 if(!drawChamberCover())drawTerrain();
 drawEncounterThreats();
 drawDungeonDoors();
 if(currentNode&&['battle','clearing','explore','pause'].includes(state))drawDungeonMap();
 enemies.forEach(drawEnemy);
 bullets.forEach(b=>{x.fillStyle=b.color||(b.electric?'#fff17a':'#c8fff4');x.fillRect(b.x-4,b.y-3,8,6);if(b.electric){x.fillStyle='#fffbe0';x.fillRect(b.x-7,b.y-2,14,4)}});
 if (p) drawPlayerMarker();
 if(p&&(inv<=0||Math.floor(inv*12)%2===0))drawPokemon(p.x,p.y,home.character,state==='battle'?p.motion:null);
}
// Hold attack: strike the nearest enemy in reach; otherwise fire toward the cursor.
function nearestMeleeTarget(){
 if(!p)return null;
 let closest=null,best=MELEE_RANGE;
 for(const enemy of enemies){if(enemy.hp<=0)continue;const distance=Math.hypot(enemy.x-p.x,enemy.y-p.y);if(distance<=best&&clearSight(p.x,p.y,enemy.x,enemy.y)){closest=enemy;best=distance}}
 return closest;
}
function attack(){
 const target=nearestMeleeTarget();
 if(target){
  const angle=Math.atan2(target.y-p.y,target.x-p.x),damage=perk.damage+perk.meleeDamage+1;
  if(meleeSlashes.length>=6)meleeSlashes.shift();
  meleeSlashes.push({x:p.x,y:p.y,angle,reach:Math.max(32,Math.min(70,Math.hypot(target.x-p.x,target.y-p.y))),age:0});
  playSfx('melee');
  damageEnemy(target,damage,target.x,target.y);
  shot=.36/perk.rate;
 }else{
  const angle=Math.atan2(mouse.y-p.y,mouse.x-p.x);
  bullets.push({x:p.x,y:p.y,vx:Math.cos(angle)*perk.projectileSpeed,vy:Math.sin(angle)*perk.projectileSpeed,damage:perk.damage+perk.rangedDamage,electric:home.character==='pikachu'});
  playSfx(runWeapon==='flame'?'fire':'shoot');
  shot=.28/perk.rate;
 }
}
function drawLightning(dt){
 for(const bolt of lightningBolts){
  bolt.age+=dt;const progress=Math.min(1,bolt.age/.3),dx=bolt.x2-bolt.x1,dy=bolt.y2-bolt.y1,distance=Math.hypot(dx,dy)||1;
  x.save();x.globalAlpha=reducedMotion.matches?.7:1-progress;x.lineJoin='round';x.lineCap='round';
  const trace=()=>{x.beginPath();x.moveTo(bolt.x1,bolt.y1);for(let i=1;i<7;i++){const ratio=i/7,offset=reducedMotion.matches?0:(i%2?7:-7);x.lineTo(bolt.x1+dx*ratio-dy/distance*offset,bolt.y1+dy*ratio+dx/distance*offset)}x.lineTo(bolt.x2,bolt.y2)};
  x.strokeStyle='#e6b430';x.lineWidth=8;trace();x.stroke();x.strokeStyle='#fffbd0';x.lineWidth=3;trace();x.stroke();x.restore();
 }
 lightningBolts=lightningBolts.filter(bolt=>bolt.age<.3);
}
function drawMeleeSlashes(dt){
 for(const slash of meleeSlashes){
  slash.age+=dt;const progress=Math.min(1,slash.age/.2);
  x.save();x.translate(slash.x,slash.y);x.rotate(slash.angle);x.globalAlpha=1-progress;x.imageSmoothingEnabled=false;
  if(!slash.duelyst&&!drawChamberMelee(slash,progress)&&impactAtlas.complete&&impactAtlas.naturalWidth)x.drawImage(impactAtlas,96,0,32,48,slash.reach-20,-30,40,60);
  // A short bright edge keeps the strike legible even if the texture is loading.
  x.strokeStyle='#fff8d5';x.lineWidth=3;x.beginPath();x.arc(0,0,slash.reach,-MELEE_ARC,MELEE_ARC);x.stroke();x.restore();
 }
 meleeSlashes=meleeSlashes.filter(slash=>slash.age<.2);
}
function moveInput(){
 const dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
 const dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
 const length=Math.hypot(dx,dy)||1;
 return {x:dx/length,y:dy/length};
}
function beginDash(){
 if(dash>0||dashTravel)return;
 let direction=moveInput();
 if(!direction.x&&!direction.y){
  const angle=Math.atan2(mouse.y-p.y,mouse.x-p.x);
  direction={x:Math.cos(angle),y:Math.sin(angle)};
 }
 dashTravel={...direction,time:DASH_DURATION};
 dash=perk.dashCooldown;
 inv=Math.max(inv,DASH_DURATION+.04);
 burst('dash',p.x,p.y);
 playSfx('dash');
}
function moveDash(dt){
 const elapsed=Math.min(dt,dashTravel.time);
 if(elapsed<=0)return;
 const distance=DASH_DISTANCE*elapsed/DASH_DURATION;
 const steps=Math.ceil(distance/4);
 const dx=dashTravel.x*distance/steps,dy=dashTravel.y*distance/steps;
 for(let i=0;i<steps;i++){
  const nextX=p.x+dx,nextY=p.y+dy;
  if(nextX<47||nextX>753||nextY<48||nextY>452||hitTerrain(nextX,nextY,14)){
   dashTravel=null;
   return;
  }
  p.x=nextX;p.y=nextY;
 }
 dashTravel.time-=elapsed;
 if(dashTravel.time<=1e-6)dashTravel=null;
}
function movePlayer(dt,speed){
 const direction=moveInput(),dx=direction.x*speed*dt,dy=direction.y*speed*dt;
 const oldX=p.x,oldY=p.y;
 if(state==='battle'&&dashTravel)moveDash(dt);
 else if(state==='battle'||state==='explore')moveWithCover(p,dx,dy);
 else{p.x=Math.max(47,Math.min(753,p.x+dx));p.y=Math.max(48,Math.min(452,p.y+dy))}
 updateCharacterMotion(p,oldX,oldY,dt);
}
function tick(t){
 if(document.hidden){last=0;requestAnimationFrame(tick);return}
 let elapsed=last?Math.max(0,(t-last)/1000):0;let dt=Math.min(elapsed,.04);last=t;portalClock+=dt;
 if(state==='hall'){
  movePlayer(dt,155);
  if(Math.hypot(p.x-400,p.y-85)<36){state='teleport';teleportTime=0;keys={};mouse.down=false;playSfx('portal')}
 }else if(state==='explore'){
  skillCooldown=Math.max(0,skillCooldown-dt);dash=Math.max(0,dash-dt);movePlayer(dt,155*perk.speed);updateDungeonExploration(dt);
 }else if(state==='teleport'){
  teleportTime+=dt;if(teleportTime>=(reducedMotion.matches?.15:10/12))startRun();
 }else if(state==='battle'){
  battleSeconds+=elapsed;skillCooldown=Math.max(0,skillCooldown-dt);skillNotice=Math.max(0,skillNotice-dt);
  dash=Math.max(0,dash-dt);inv=Math.max(0,inv-dt);
  movePlayer(dt,155*perk.speed);shot-=dt;if(mouse.down&&shot<=0)attack();
  bullets.forEach(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt});
  bullets=bullets.filter(b=>b.x>25&&b.x<775&&b.y>25&&b.y<475&&!hitTerrain(b.x,b.y,3));
  for(const e of enemies){
   if(e.hp<=0)continue;
   updateEnemyEffects(e,dt);if(e.hp<=0)continue;
   const oldX=e.x,oldY=e.y;if(!e.stunTime)moveEnemy(e,dt);updateCharacterMotion(e,oldX,oldY,dt);
   for(const b of bullets){if(e.hp<=0)break;if((!b.hitEnemies||!b.hitEnemies.has(e))&&Math.hypot(e.x-b.x,e.y-b.y)<22){damageEnemy(e,b.damage??perk.damage,b.x,b.y);applyWeaponBulletHit(b,e);if(b.hitEnemies)b.hitEnemies.add(e);if(!b.remainingHits||--b.remainingHits<=0)b.x=-100}}
   if(e.hp<=0)continue;
   if(Math.hypot(e.x-p.x,e.y-p.y)<26)damagePlayer(e.damage);
   if(state!=='battle')break;
  }
  collectDefeated();
  if(state==='battle'){
   for(const b of enemyShots){b.x+=b.vx*dt;b.y+=b.vy*dt;if(hitTerrain(b.x,b.y,4)||b.x<30||b.x>770||b.y<30||b.y>470){b.dead=true;continue}if(deflectEnemyProjectile(b)){b.dead=true;continue}if(Math.hypot(b.x-p.x,b.y-p.y)<20){b.dead=true;damagePlayer(b.damage);if(state!=='battle')break}}
   enemyShots=enemyShots.filter(b=>!b.dead);
  }
  if(state==='battle'&&enemies.length)updateEncounter(dt);
  if(state==='defeated')showResults(false);
  if(state==='battle')updateHud();
  if(state==='battle'&&!enemies.length){
   state='clearing';dashTravel=null;clearTimer=.55;burst('clear',p.x,p.y);
   if(room!==MAX_ROOMS||currentNode?.kind==='elite')playSfx('clear');
  }
 }else if(state==='clearing'){clearTimer-=dt;if(clearTimer<=0)finishRoom()}
 if(state==='battle'||state==='explore')updateGameResources(dt);
 if(state==='hall'||state==='hallDialog'||state==='teleport'||state==='menu')drawHall();else{drawBattle();drawMeleeSlashes(dt);drawLightning(dt);drawSkillEffects(dt)}
 drawEffects(dt);
 if (state === 'battle') drawEnemyDetails();
 drawCombatNumbers(dt);
 if (state === 'battle') drawHostileProjectiles();
 requestAnimationFrame(tick);
}
document.addEventListener('visibilitychange',()=>{last=0});
window.addEventListener('keydown',event=>{
 if(event.target&&['SELECT','BUTTON','INPUT','TEXTAREA'].includes(event.target.tagName))return;
 const key=event.key.toLowerCase();
 if(['hall','battle','explore'].includes(state)&&[' ','arrowup','arrowdown','arrowleft','arrowright'].includes(key))event.preventDefault();
 if(!event.repeat&&state==='hall'&&key==='e'){
  const station=stations.find(item=>Math.hypot(item.x-p.x,item.y-p.y)<78);
  if(station){playSfx('menu');openStation(station.id)}
 }
 if(!event.repeat&&state==='battle'){
  if(key==='q')useSkill();
  if(key===' ')beginDash();
 }
 keys[key]=true;
});
window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);window.addEventListener('blur',()=>{keys={};mouse.down=false});function point(e){let r=c.getBoundingClientRect();mouse.x=(e.clientX-r.left)*800/r.width;mouse.y=(e.clientY-r.top)*500/r.height}c.addEventListener('pointermove',point);c.addEventListener('pointerdown',e=>{point(e);if(state==='battle')mouse.down=true;c.setPointerCapture(e.pointerId)});c.addEventListener('pointerup',()=>mouse.down=false);c.addEventListener('pointercancel',()=>mouse.down=false);

// The render loop uses modules loaded by the remaining scripts.
document.addEventListener('DOMContentLoaded',()=>{
 document.querySelector('#start').onclick=returnHall;
 document.querySelector('#play').onclick=()=>{
  document.querySelector('#game').scrollIntoView({behavior:'smooth',block:'center'});
  if(state==='menu')returnHall();
 };
 updateHud();
 requestAnimationFrame(tick);
},{once:true});
