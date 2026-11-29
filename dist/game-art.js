// Shared pixel shapes and labels for the hall, landmarks, and combat.
const stationArt = {
 forge: [
  '...............', '.SSSSSSSSSSSS..', 'SSHHHHHHHHSS...',
  '.SSSHHHHSS.....', '....SHHS.......', '....SHHS.......',
  '...SSHHSS......', '..SSSSSSSS.....'
 ],
 records: [
  '...............', '..SSSSSSSSSSS..', '..SHHHHHHHHHS..',
  '..SHDDDDDDHHS..', '..SHHHHHHHHHS..', '..SHDDDDDHHS...',
  '..SHHHHHHHHS...', '..SSSSSSSSSS...'
 ]
};

let hallFloorCanvas;
function drawHallFloor() {
 if (!hallFloorCanvas) {
  hallFloorCanvas = document.createElement('canvas');
  hallFloorCanvas.width = 800;
  hallFloorCanvas.height = 500;
  const ctx = hallFloorCanvas.getContext('2d');
  ctx.fillStyle = '#77574b';
  ctx.fillRect(0, 0, 800, 500);
  ctx.fillStyle = '#aa7e62';
  ctx.fillRect(6, 6, 788, 488);
  ctx.fillStyle = '#b49373';
  ctx.fillRect(24, 24, 752, 452);
  ctx.save();
  ctx.beginPath();
  ctx.rect(28, 28, 744, 444);
  ctx.clip();
  for (let row = 0; row < 12; row++) {
   for (let col = 0; col < 20; col++) {
    ctx.fillStyle = ['#d8b68e','#dfc09b','#dab890'][(row + col * 2) % 3];
    ctx.fillRect(28 - (row % 2) * 20 + col * 40, 28 + row * 40, 39, 39);
   }
  }
  ctx.restore();
  ctx.fillStyle = '#684d7a';
  ctx.fillRect(351, 42, 98, 102);
  ctx.fillStyle = '#a487ad';
  ctx.fillRect(356, 47, 88, 92);
  ctx.fillStyle = '#765681';
  ctx.fillRect(360, 50, 80, 86);
 }
 x.drawImage(hallFloorCanvas, 0, 0);
}

function drawStationArt(station, active) {
 const {x: cx, y: cy, id} = station;
 x.fillStyle = '#6e48375c';
 x.fillRect(cx - 44, cy + 10, 88, 22);
 x.fillStyle = '#674539';
 x.fillRect(cx - 42, cy - 21, 84, 47);
 x.fillStyle = active ? '#f8db9d' : '#d8a978';
 x.fillRect(cx - 39, cy - 18, 78, 35);
 x.fillStyle = '#9c6547';
 x.fillRect(cx - 39, cy + 17, 78, 6);
 if (id === 'characters') {
  drawPokemon(cx, cy - 5, home.character);
 } else if (id === 'garden') {
  for (const offset of [-22, 0, 22]) {
   x.fillStyle = '#90543b';
   x.fillRect(cx + offset - 9, cy - 12, 18, 23);
   x.fillStyle = '#5f4734';
   x.fillRect(cx + offset - 6, cy - 8, 12, 15);
   if (home.crop || offset !== 0) {
    x.fillStyle = home.crop?.ready ? '#f4db83' : '#86a95d';
    x.fillRect(cx + offset - 2, cy - 9, 4, 13);
    x.fillRect(cx + offset - 6, cy - 7, 5, 4);
    x.fillRect(cx + offset + 2, cy - 5, 5, 4);
   }
  }
 } else {
  const shades = id === 'forge'
   ? {S:'#4c4750', H:'#aeb9bf'}
   : {S:'#6c4538', H:'#ffedbd', D:'#a17156'};
  stationArt[id].forEach((row, rowIndex) => {
   [...row].forEach((pixel, column) => {
    if (!shades[pixel]) return;
    x.fillStyle = shades[pixel];
    x.fillRect(cx - 21 + column * 3, cy - 14 + rowIndex * 3, 3, 3);
   });
  });
 }
}

function drawArtLabel(value, cx, cy, color = '#fff3d7') {
 const label = translateGame(value);
 x.save();
 x.font = 'bold 12px sans-serif';
 const width = Math.ceil(x.measureText(label).width) + 14;
 const left = Math.max(3, Math.min(797 - width, Math.round(cx - width / 2)));
 x.fillStyle = '#1b2027ee';
 x.fillRect(left, cy - 13, width, 19);
 x.textAlign = 'center';
 x.fillStyle = color;
 x.fillText(label, left + width / 2, cy);
 x.restore();
}

function drawPlayerMarker() {
 // The marker stays visible while the player's sprite blinks after a hit.
 x.save();
 x.translate(p.x, p.y + 16);
 x.beginPath();
 x.ellipse(0, 0, 18, 8, 0, 0, Math.PI * 2);
 x.strokeStyle = '#111923';
 x.lineWidth = 5;
 x.stroke();
 x.strokeStyle = '#85f2d5';
 x.lineWidth = 2;
 x.stroke();
 x.restore();
}

function drawHostileProjectiles() {
 x.save();
 for (const bullet of enemyShots) {
  x.beginPath();
  x.moveTo(bullet.x, bullet.y - 8);
  x.lineTo(bullet.x + 8, bullet.y);
  x.lineTo(bullet.x, bullet.y + 8);
  x.lineTo(bullet.x - 8, bullet.y);
  x.closePath();
  x.fillStyle = '#ed6960';
  x.fill();
  x.strokeStyle = '#17171d';
  x.lineWidth = 3;
  x.stroke();
  x.fillStyle = '#fff1b0';
  x.fillRect(bullet.x - 2, bullet.y - 2, 4, 4);
 }
 x.restore();
}

function drawEnemyDetails() {
 let target = null;
 let closest = 25;
 for (const enemy of enemies) {
  if (enemy.hp <= 0) continue;
  const width = enemy.boss ? 70 : 30;
  const left = Math.round(enemy.x - width / 2);
  const top = Math.max(9, Math.round(enemy.y - (enemy.boss ? 53 : 28)));
  x.fillStyle = '#171923';
  x.fillRect(left - 2, top - 2, width + 4, 7);
  x.fillStyle = enemy.boss || enemy.elite ? '#f5c876' : '#f48575';
  x.fillRect(left, top, Math.ceil(width * enemy.hp / enemy.maxHp), 3);
  let offset = 0;
  for (const [active, color] of [[enemy.dot, '#c999ee'], [enemy.slowTime, '#8ed8f5'],
   [enemy.stunTime, '#f9de74'], [enemy.armorTime, '#f0926e']]) {
   if (active) {
    x.fillStyle = color;
    x.fillRect(left + offset, top + 7, 4, 3);
    offset += 6;
   }
  }
  const distance = Math.hypot(mouse.x - enemy.x, mouse.y - enemy.y);
  if (distance < closest) {
   closest = distance;
   target = enemy;
  }
 }
 if (!target) return;
 const designation = target.boss ? translateGame('BOSS') : target.elite ? translateGame('ELITE') : '';
 const level = language === 'zh-CN' ? '等级 ' : 'Lv. ';
 const detail = [designation, level + target.level, translateGame(pokemonType(target.type).toUpperCase())].filter(Boolean).join(' · ');
 const offset = target.boss ? 66 : 41;
 const baseline = target.y - offset > 21 ? target.y - offset : target.y + 35;
 drawArtLabel(detail, target.x, baseline);
}

const itemIconPixels = {
 attack: ['......SS', '.....SHS', '....SHS.', '...SHS..', '.SSHS...', '..SS....', '.S.S....', 'S.......'],
 health: ['.SS..SS.', 'SHHSSHHS', 'SHHHHHHS', 'SHHHHHHS', '.SHHHHS.', '..SHHS..', '...SS...', '........'],
 guard: ['SSSSSSSS', 'SHHHHHHS', 'SHHSSHHS', 'SHHSSHHS', '.SHSSHS.', '.SHHHHS.', '..SHHS..', '...SS...'],
 speed: ['...SSSS.', '..SHHS..', '.SHHS...', 'SHHHSSS.', '.SSHHHS.', '...SHS..', '..SHS...', '..SS....'],
 ranged: ['........', '......S.', '..SSSSHS', '.SHHHHHS', '..SSSSHS', '......S.', '........', '........'],
 skill: ['...SS...', '...HS...', '...HS...', 'SSHHHHSS', 'SHHHHHHS', '...HS...', '...HS...', '...SS...']
};
const itemIconColors = {attack:'#f5ae8a',health:'#ffa5a2',guard:'#a5d2ef',speed:'#b8e5a9',ranged:'#f2cf8f',skill:'#d9b8fa'};

function makeItemIcon(kind) {
 const icon = document.createElement('canvas');
 icon.className = 'item-icon';
 icon.width = icon.height = 8;
 icon.setAttribute('aria-hidden', 'true');
 const ctx = icon.getContext('2d');
 itemIconPixels[kind].forEach((row, y) => {
  [...row].forEach((pixel, col) => {
   if (pixel === '.') return;
   ctx.fillStyle = pixel === 'H' ? itemIconColors[kind] : '#27313c';
   ctx.fillRect(col, y, 1, 1);
  });
 });
 return icon;
}

const upgradeIcons = {
 power:'attack', melee:'attack', rapid:'ranged', velocity:'ranged', ranged:'ranged',
 vitality:'health', 'first-aid':'health', recovery:'health', shield:'guard', fortify:'guard',
 'last-stand':'guard', fleet:'speed', dash:'speed', agility:'speed', 'burning-dash':'speed'
};
const weaponIcons = {blade:'attack', frost:'skill', flame:'skill', venom:'skill', arc:'skill', swift:'speed'};
