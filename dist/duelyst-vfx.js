// OpenDuelyst CC0 sprite atlases.
const duelystImages={};
for(const data of Object.values(DUELYST_FRAMES)){
 if(!duelystImages[data.file]){
  const image=new Image();image.src='assets/duelyst/'+data.file;duelystImages[data.file]=image;
 }
}
const duelystStyles={
 'impact-blue':{fps:30,size:32},'impact-green':{fps:30,size:32},
 'impact-red':{fps:30,size:32},'impact-orange':{fps:30,size:32},
 heal:{fps:24,size:72},slash:{fps:30,size:78},cast:{fps:30,size:68}
};
let duelystEffects=[];
function addDuelystEffect(name,px,py,angle=0){
 const data=DUELYST_FRAMES[name],style=duelystStyles[name];
 if(!data||!style)return;
 if(duelystEffects.length>=20)duelystEffects.shift();
 duelystEffects.push({name,x:px,y:py,angle,age:0,life:reducedMotion.matches?.16:data.frames.length/style.fps});
}
const duelystBaseBurst=burst;
burst=function(type,px,py){
 if(type==='hit'&&Math.random()<.5){
  const hits=['impact-blue','impact-green','impact-red','impact-orange'];
  const selected=hits[Math.floor(Math.random()*hits.length)];
  if(duelystImages[DUELYST_FRAMES[selected].file].naturalWidth){
   addDuelystEffect(selected,px,py);
   return;
  }
 }
 duelystBaseBurst(type,px,py);
 if(type==='heal')addDuelystEffect('heal',px,py);
};
const duelystBaseAttack=attack;
attack=function(){
 const previous=meleeSlashes[meleeSlashes.length-1];
 duelystBaseAttack();
 const slash=meleeSlashes[meleeSlashes.length-1];
 if(runWeapon==='blade'&&slash&&slash!==previous&&duelystImages[DUELYST_FRAMES.slash.file].naturalWidth){
  slash.duelyst=true;
  const distance=Math.max(25,slash.reach-8);
  addDuelystEffect('slash',slash.x+Math.cos(slash.angle)*distance,slash.y+Math.sin(slash.angle)*distance,slash.angle);
 }
};
const duelystBaseSkill=useSkill;
useSkill=function(){
 const cooldownBefore=skillCooldown,hpBefore=p?.hp,px=p?.x,py=p?.y;
 duelystBaseSkill();
 if(state==='battle'&&cooldownBefore<=0&&skillCooldown>0){
  addDuelystEffect('cast',px,py);
  if(p.hp>hpBefore)addDuelystEffect('heal',p.x,p.y);
 }
};
// Player damage can be absorbed by armor, so HP alone is not a reliable hit signal.
const duelystBaseDamagePlayer=damagePlayer;
damagePlayer=function(amount){
 const hpBefore=p?.hp,armorBefore=armor;
 duelystBaseDamagePlayer(amount);
 if(p&&(p.hp<hpBefore||armor<armorBefore))addDuelystEffect('impact-red',p.x,p.y);
};
const duelystBaseDrawEffects=drawEffects;
drawEffects=function(dt){
 duelystBaseDrawEffects(dt);
 for(const effect of duelystEffects){
  const data=DUELYST_FRAMES[effect.name],style=duelystStyles[effect.name],image=duelystImages[data.file];
  if(image.complete&&image.naturalWidth){
   const index=reducedMotion.matches?Math.floor(data.frames.length/2):Math.min(data.frames.length-1,Math.floor(effect.age*style.fps));
   const [sx,sy,sw,sh]=data.frames[index],width=style.size,height=style.size*sh/sw;
   x.save();x.imageSmoothingEnabled=false;
   x.globalAlpha=reducedMotion.matches?.65:Math.min(1,Math.max(0,(effect.life-effect.age)*12));
   x.translate(effect.x,effect.y);if(effect.name==='slash')x.rotate(effect.angle);
   x.drawImage(image,sx,sy,sw,sh,-width/2,-height/2,width,height);x.restore();
  }
  effect.age+=dt;
 }
 duelystEffects=duelystEffects.filter(effect=>effect.age<effect.life);
};
const duelystBaseStartRoom=startRoom;
startRoom=function(){duelystEffects=[];duelystBaseStartRoom()};
const duelystBaseReturnHall=returnHall;
returnHall=function(){duelystEffects=[];duelystBaseReturnHall()};
// Entering an already-cleared or noncombat room does not call startRoom.
const duelystBaseEnterNode=enterDungeonNode;
enterDungeonNode=function(id,throughDoor){
 const previousNode=currentNode;
 duelystBaseEnterNode(id,throughDoor);
 if(currentNode!==previousNode)duelystEffects=[];
};
