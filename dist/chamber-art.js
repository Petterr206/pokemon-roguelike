// Pixel art from the supplied Chamber8x8.zip. Drawing helpers leave room geometry alone.
const chamberFiles = {
 floor: 'Tileset_Floor_GreyPaving_8x8.png',
 wall: 'Tileset_Wall_Stone_8x8.png',
 chest: 'Chest_Brown_8x8.png',
 chestOpen: 'Chest_Brown_Open_8x8.png',
 lootChest: 'Chest_RedBrown_8x8.png',
 lootChestOpen: 'Chest_RedBrown_Open_8x8.png',
 sideDoor: 'DoorSide_Wood_Closed_8x8.png',
 sideDoorOpen: 'DoorSide_Wood_Open_8x8.png',
 frontDoor: 'DoorUp_Wood_Closed_8x8.png',
 frontDoorOpen: 'DoorUp_Wood_Open_8x8.png',
 coin1: 'Gold_1_8x8.png',
 coin2: 'Gold_2_8x8.png',
 coin3: 'Gold_3_8x8.png',
 pillar: 'Pillar_White_8x16.png',
 barrel: 'Barril_8x8.png',
 bones: 'bones_1_8x8.png',
 web: 'SpiderWeb_Hanging_1_16x8.png',
 knight: 'Knight_Idle.png',
 slash: 'fx_SwordSmear_8x8.png'
};
const chamberArt = {};
for (const [name, file] of Object.entries(chamberFiles)) {
 const image = new Image();
 image.src = 'assets/chamber8x8/' + file;
 chamberArt[name] = image;
}

function chamberReady(name) {
 return chamberArt[name].complete && chamberArt[name].naturalWidth > 0;
}

function drawChamberSprite(name, cx, cy, scale, frame = 0) {
 if (!chamberReady(name)) return false;
 const image = chamberArt[name];
 const width = name === 'knight' || name === 'slash' ? 8 : image.naturalWidth;
 const height = image.naturalHeight;
 x.save();
 x.imageSmoothingEnabled = false;
 x.drawImage(image, frame * width, 0, width, height,
  Math.round(cx - width * scale / 2), Math.round(cy - height * scale / 2),
  width * scale, height * scale);
 x.restore();
 return true;
}

let chamberFloorCanvas;
function drawChamberFloor() {
 if (!chamberReady('floor') || !chamberReady('wall')) return false;
 if (!chamberFloorCanvas) {
  const tile = 24;
  const floor = document.createElement('canvas');
  floor.width = 800;
  floor.height = 500;
  const ctx = floor.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#211e24';
  ctx.fillRect(0, 0, floor.width, floor.height);
  const stone = ['#353b45', '#373e48', '#39404a'];
  ctx.fillStyle = '#2e333d';
  ctx.fillRect(30, 30, 740, 440);
  ctx.save();
  ctx.beginPath();
  ctx.rect(30, 30, 740, 440);
  ctx.clip();
  for (let row = 0; row * tile < 440; row++) {
   for (let col = 0; col * 40 < 780; col++) {
    const hash = (Math.imul(col + 1, 374761393) ^ Math.imul(row + 1, 668265263)) >>> 0;
    ctx.fillStyle = stone[hash % stone.length];
    ctx.fillRect(30 + col * 40 - (row % 2) * 20, 30 + row * tile, 39, 23);
   }
  }
  ctx.globalAlpha = .26;
  for (const [px, py] of [[55,113], [220,42], [720,110], [54,340], [248,446], [570,443], [730,407]]) {
   ctx.drawImage(chamberArt.floor, 16, 8, 8, 8, px, py, tile, tile);
  }
  ctx.restore();
  for (let left = 0; left < 800; left += tile) {
   ctx.drawImage(chamberArt.wall, 8, 16, 8, 8, left, 4, tile, tile);
   ctx.drawImage(chamberArt.wall, 16, 24, 8, 8, left, 472, tile, tile);
  }
  for (let top = 30; top < 470; top += 20) {
   ctx.drawImage(chamberArt.wall, 16, 24, 8, 8, 4, top, tile, 20);
   ctx.drawImage(chamberArt.wall, 16, 24, 8, 8, 772, top, tile, 20);
  }
  chamberFloorCanvas = floor;
 }
 x.save();
 x.imageSmoothingEnabled = false;
 x.drawImage(chamberFloorCanvas, 0, 0);
 x.restore();
 drawChamberSprite('web', 232, 24, 2);
 drawChamberSprite('barrel', 684, 17, 3);
 drawChamberSprite('bones', 281, 453, 2);
 return true;
}

function drawChamberCover() {
 if (!chamberReady('wall')) return false;
 x.save();
 x.imageSmoothingEnabled = false;
 for (const block of terrain) {
  x.fillStyle = '#151b24aa';
  x.fillRect(block.x + 4, block.y + 5, block.w, block.h);
  x.fillStyle = '#7c7d74';
  x.fillRect(block.x, block.y, block.w, block.h);
  for (let row = 0; row < block.h; row += 20) {
   for (let col = 0; col < block.w; col += 20) {
    const width = Math.min(20, block.w - col);
    const height = Math.min(20, block.h - row);
    x.drawImage(chamberArt.wall, 16, 24, width * .4, height * .4,
     block.x + col, block.y + row, width, height);
   }
  }
  x.fillStyle = '#c4b49a';
  x.fillRect(block.x, block.y, block.w, 4);
  x.fillStyle = '#30313b';
  x.fillRect(block.x, block.y + block.h - 7, block.w, 7);
 }
 x.restore();
 return true;
}

function drawChamberLandmark() {
 if (!currentNode) return;
 const bossRoom = currentNode.kind === 'main' && currentNode.level === MAX_ROOMS;
 const markings = {treasure:'#a99161', merchant:'#b18bab', healing:'#7fbba9', elite:'#b38479'};
 const accent = bossRoom ? '#b47f82' : markings[currentNode.kind];
 if (!accent) return;
 x.save();
 x.translate(400, 250);
 x.globalAlpha = .25;
 x.fillStyle = accent;
 if (bossRoom) {
  x.strokeStyle = accent;
  x.lineWidth = 4;
  for (const radius of [72, 113]) {
   x.beginPath();
   x.arc(0, 0, radius, 0, 2 * Math.PI);
   x.stroke();
  }
 } else {
  const width = currentNode.kind === 'merchant' ? 152 : 116;
  x.fillRect(-width / 2, -32, width, 64);
  x.globalAlpha = .85;
  x.fillRect(-width / 2, -32, width, 3);
  x.fillRect(-width / 2, 29, width, 3);
  x.fillRect(-width / 2, -32, 3, 64);
  x.fillRect(width / 2 - 3, -32, 3, 64);
 }
 x.restore();
}

function drawChamberDoor(dir, position, open, bossGate = false) {
 const front = dir === 'north' || dir === 'south';
 const sprite = front ? (open ? 'frontDoorOpen' : 'frontDoor') : (open ? 'sideDoorOpen' : 'sideDoor');
 if (!chamberReady(sprite)) return false;
 x.save();
 x.translate(position.x, position.y);
 x.fillStyle = '#1b171d';
 x.fillRect(front ? -25 : -16, front ? -16 : -25, front ? 50 : 32, front ? 32 : 50);
 if (bossGate) {
  x.fillStyle = '#c08080';
  x.fillRect(-22, -27, 7, 7);
  x.fillRect(15, -27, 7, 7);
 }
 x.fillStyle = open ? '#a3e1c7' : '#ce9479';
 if (front) x.fillRect(-22, dir === 'north' ? 16 : -19, 44, 3);
 else x.fillRect(dir === 'east' ? -19 : 16, -22, 3, 44);
 if (dir === 'east') x.scale(-1, 1);
 drawChamberSprite(sprite, 0, 0, 6);
 x.restore();
 return true;
}

function drawChamberChest(cx, cy, open, special = false) {
 const sprite = special ? (open ? 'lootChestOpen' : 'lootChest') : (open ? 'chestOpen' : 'chest');
 if (!chamberReady(sprite)) return false;
 x.save();
 x.fillStyle = '#17141c85';
 x.fillRect(cx - 22, cy + 12, 44, 8);
 drawChamberSprite(sprite, cx, cy, 6);
 x.restore();
 return true;
}

function drawChamberMerchant(cx, cy) {
 if (!chamberReady('knight')) return false;
 x.save();
 x.fillStyle = '#2a2732';
 x.fillRect(cx - 46, cy + 1, 92, 24);
 x.fillStyle = '#95667a';
 x.fillRect(cx - 42, cy + 4, 84, 12);
 x.fillStyle = '#cb9b85';
 x.fillRect(cx - 42, cy + 3, 84, 3);
 x.restore();
 const frame = reducedMotion.matches ? 0 : Math.floor(portalClock * 4) % 4;
 return drawChamberSprite('knight', cx, cy - 10, 5, frame);
}

function drawChamberCoin(coin) {
 const stack = coin.value >= 4 ? 3 : coin.value >= 2 ? 2 : 1;
 return drawChamberSprite('coin' + stack, coin.x, coin.y, 3);
}

function drawChamberMelee(slash, progress) {
 const frame = reducedMotion.matches ? 0 : Math.min(2, Math.floor(progress * 3));
 return drawChamberSprite('slash', slash.reach - 8, 0, 5, frame);
}
