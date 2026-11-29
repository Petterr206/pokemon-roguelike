// Three connected room layouts. Cover blocks characters and projectiles.
const ROOM_LAYOUTS=[
 [{x:190,y:100,w:80,h:40},{x:530,y:100,w:80,h:40},{x:190,y:360,w:80,h:40},{x:530,y:360,w:80,h:40},{x:305,y:185,w:40,h:40},{x:455,y:275,w:40,h:40}],
 [{x:155,y:190,w:40,h:120},{x:605,y:190,w:40,h:120},{x:270,y:75,w:80,h:40},{x:450,y:385,w:80,h:40},{x:275,y:315,w:40,h:40},{x:485,y:145,w:40,h:40}],
 [{x:170,y:100,w:120,h:40},{x:510,y:360,w:120,h:40},{x:170,y:360,w:80,h:40},{x:550,y:100,w:80,h:40},{x:300,y:155,w:40,h:40},{x:460,y:305,w:40,h:40}]
];
const ENEMY_ROLES={pikachu:{role:'swift',hp:0,speed:16,color:'#f4cd51'},charmander:{role:'chaser',hp:0,speed:0,color:'#ef8c50'},bulbasaur:{role:'tank',hp:2,speed:-12,color:'#70b79a'},squirtle:{role:'ranged',hp:0,speed:-4,color:'#7ebfda'},gastly:{role:'ranged',hp:-1,speed:4,color:'#ba8ed7'}};
const SPAWN_POINTS=[[75,75],[725,75],[75,425],[725,425],[400,65],[400,435]];
let terrain=[],enemyShots=[],lastLayout=-1;
function hitTerrain(px,py,radius=0){return terrain.some(o=>{const nx=Math.max(o.x,Math.min(px,o.x+o.w)),ny=Math.max(o.y,Math.min(py,o.y+o.h));return (px-nx)**2+(py-ny)**2<radius*radius || (radius===0&&px>=o.x&&px<=o.x+o.w&&py>=o.y&&py<=o.y+o.h)})}
function clearSight(ax,ay,bx,by,radius=2){const steps=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/8));for(let i=1;i<steps;i++)if(hitTerrain(ax+(bx-ax)*i/steps,ay+(by-ay)*i/steps,radius))return false;return true}
function moveWithCover(entity,dx,dy,radius=14){const nextX=Math.max(47,Math.min(753,entity.x+dx));if(!hitTerrain(nextX,entity.y,radius))entity.x=nextX;const nextY=Math.max(48,Math.min(452,entity.y+dy));if(!hitTerrain(entity.x,nextY,radius))entity.y=nextY}
function chooseTerrain(){let n=Math.floor(Math.random()*ROOM_LAYOUTS.length);if(n===lastLayout)n=(n+1)%ROOM_LAYOUTS.length;lastLayout=n;terrain=ROOM_LAYOUTS[n].map(o=>({...o}));}
function enemyStats(type,level){const role=ENEMY_ROLES[type];return {level,maxHp:Math.max(2,2+level+role.hp),defense:level-1,damage:level,speed:48+level*8+role.speed,reward:1+level*2,role:role.role}}
function makeEnemy(type,level,x,y){const stats=enemyStats(type,level);return {...stats,type,x,y,hp:stats.maxHp,fireTimer:1+Math.random(),pathTimer:0,path:[]}}
let navigationTerrain=null,navigationGrid=[];
function getNavigationGrid(){
 if(navigationTerrain===terrain)return navigationGrid;
 navigationTerrain=terrain;
 const columns=36,rows=21,spacing=20;
 navigationGrid=Array.from({length:columns*rows},(_,index)=>{
  const x=50+index%columns*spacing,y=50+Math.floor(index/columns)*spacing;
  return hitTerrain(x,y,14)?null:{x,y,neighbors:[]};
 });
 for(let index=0;index<navigationGrid.length;index++){
  const point=navigationGrid[index];
  if(!point)continue;
  for(const next of [index%columns<columns-1?index+1:-1,index+columns]){
   const neighbor=navigationGrid[next];
   if(!neighbor||!clearSight(point.x,point.y,neighbor.x,neighbor.y,14))continue;
   point.neighbors.push(next);
   neighbor.neighbors.push(index);
  }
 }
 return navigationGrid;
}

function closestPathPoint(grid,x,y){
 let nearest=-1,best=50**2;
 for(let index=0;index<grid.length;index++){
  const point=grid[index];
  if(!point)continue;
  const distance=(x-point.x)**2+(y-point.y)**2;
  if(distance<best&&clearSight(x,y,point.x,point.y,14)){
   best=distance;nearest=index;
  }
 }
 return nearest;
}

// Waypoints and connecting moves both leave enough room for the collision radius.
function findPath(ax,ay,bx,by){
 const grid=getNavigationGrid(),start=closestPathPoint(grid,ax,ay),goal=closestPathPoint(grid,bx,by);
 if(start<0||goal<0)return [];
 const queue=[start],previous=new Int16Array(grid.length).fill(-1);
 previous[start]=start;
 for(let i=0;i<queue.length&&previous[goal]===-1;i++){
  const current=queue[i];
  for(const next of grid[current].neighbors){
   if(previous[next]!==-1)continue;
   previous[next]=current;
   queue.push(next);
  }
 }
 if(previous[goal]===-1)return [];
 const path=[];
 for(let point=goal;point!==start;point=previous[point])path.push(grid[point]);
 path.push(grid[start]);
 path.reverse();
 const waypoints=[];
 let origin={x:ax,y:ay};
 for(let first=0;first<path.length;){
  let next=path.length-1;
  while(next>first&&!clearSight(origin.x,origin.y,path[next].x,path[next].y,16))next--;
  origin=path[next];
  waypoints.push(origin);
  first=next+1;
 }
 return waypoints;
}
function moveEnemy(enemy,dt){
 const dx=p.x-enemy.x,dy=p.y-enemy.y,distance=Math.hypot(dx,dy)||1,speed=enemy.speed*((enemy.slowTime||0)>0?.5:1);
 if(enemy.role==='ranged'){
  enemy.fireTimer-=dt;
  if(distance<380&&enemy.fireTimer<=0&&clearSight(enemy.x,enemy.y,p.x,p.y)){enemyShots.push({x:enemy.x,y:enemy.y,vx:dx/distance*185,vy:dy/distance*185,damage:enemy.damage,color:ENEMY_ROLES[enemy.type].color});enemy.fireTimer=Math.max(.8,2.2-enemy.level*.18)}
  if(distance<155&&clearSight(enemy.x,enemy.y,p.x,p.y)){moveWithCover(enemy,-dx/distance*speed*.65*dt,-dy/distance*speed*.65*dt);return}
  if(distance<245&&clearSight(enemy.x,enemy.y,p.x,p.y))return;
 }
 moveTowardPlayer(enemy,dt,speed);
}
function moveTowardPlayer(enemy,dt,speed){
 enemy.pathTimer-=dt;
 let target=p;
 if(!clearSight(enemy.x,enemy.y,p.x,p.y,14)){
  const destination=enemy.pathTarget;
  if(enemy.pathTimer<=0&&(!enemy.path.length||!destination||Math.hypot(destination.x-p.x,destination.y-p.y)>24)){
   enemy.path=findPath(enemy.x,enemy.y,p.x,p.y);
   enemy.pathTarget={x:p.x,y:p.y};enemy.pathTimer=.4;
  }
  const waypoint=enemy.path[0];
  if(waypoint&&Math.hypot(waypoint.x-enemy.x,waypoint.y-enemy.y)<.05)enemy.path.shift();
  target=enemy.path[0]||p;
 }else if(enemy.path.length){
  enemy.path=[];enemy.pathTimer=0;
 }
 const dx=target.x-enemy.x,dy=target.y-enemy.y,distance=Math.hypot(dx,dy);
 if(distance===0)return;
 const step=Math.min(1,speed*dt/distance);
 moveWithCover(enemy,dx*step,dy*step);
}
function damageEnemy(enemy,raw,px,py){
 const defense=Math.max(0,enemy.defense+(enemy.guardActive?1:0)-(enemy.armorTime>0?1:0));
 const actual=Math.max(1,Math.round(raw*5/(5+defense)));
 enemy.hp-=actual;
 if(enemy.supportPulse>0)interruptSupport(enemy);
 playSfx('impact');burst('hit',px,py);showCombatNumber(actual,enemy.x,enemy.y,'damage');
}
function damagePlayer(amount){if(inv>0||state!=='battle')return;if(shieldCharges>0){shieldCharges--;inv=.35;playSfx('guard');showCombatNumber('0',p.x,p.y,'heal');burst('heal',p.x,p.y);updateHud();return}const actual=Math.min(p.hp,amount);p.hp-=actual;damageTaken+=actual;if(actual>0)playSfx('hurt');showCombatNumber('-'+actual,p.x,p.y,'damage');inv=1;updateHud();if(p.hp<=0){state='defeated';keys={};mouse.down=false}}
function collectDefeated(){for(const enemy of enemies){if(enemy.hp<=0&&!enemy.rewarded){enemy.rewarded=true;runScore+=enemy.level*100;home.gems+=enemy.reward;showCombatNumber('+'+enemy.reward,enemy.x,enemy.y-30,'heal');saveHome()}}enemies=enemies.filter(e=>e.hp>0)}
function drawTerrain(){for(const o of terrain){x.fillStyle='#5c695d';x.fillRect(o.x+3,o.y+5,o.w,o.h);x.fillStyle='#869582';x.fillRect(o.x,o.y,o.w,o.h);x.fillStyle='#b0bca5';x.fillRect(o.x+4,o.y+4,o.w-8,7);x.fillStyle='#687a6a';for(let i=12;i<o.w-5;i+=28)x.fillRect(o.x+i,o.y+20,8,3)}}
function drawEnemy(enemy){drawPokemon(enemy.x,enemy.y,enemy.type,state==='battle'?enemy.motion:null);const label=(language==='zh-CN'?'等级 ':'Lv.')+enemy.level+'  ♦'+enemy.reward;textAt(label,enemy.x,enemy.y-36,'#fff7db','bold 12px sans-serif');x.fillStyle='#253a3a';x.fillRect(enemy.x-21,enemy.y-30,42,5);x.fillStyle=enemy.level>=3?'#e88862':'#8fe3a0';x.fillRect(enemy.x-20,enemy.y-29,40*Math.max(0,enemy.hp)/enemy.maxHp,3);let offset=0;for(const [active,color] of [[enemy.dot,'#c999ee'],[(enemy.slowTime||0)>0,'#8ed8f5'],[(enemy.stunTime||0)>0,'#f9de74'],[(enemy.armorTime||0)>0,'#f0926e']]){if(active){x.fillStyle=color;x.fillRect(enemy.x-15+offset,enemy.y-24,6,4);offset+=8}}}
