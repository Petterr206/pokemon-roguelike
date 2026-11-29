// Pixel art drawn directly on the canvas so the game works offline.
const pokemonSprites={
 pikachu:{colors:{K:'#413b33',Y:'#f8d841',G:'#dbaa31',R:'#e35a4c',W:'#fff8dd'},rows:[
  '..KK.......KK...', '..KYK.....KYK...', '..KYYK...KYYK...', '...KYYKKKYYK....',
  '...KYYYYYYYK....', '..KYYYYYYYYYK...', '..KYKYYYYYKYK...', '..KYWYYYYYWYK...',
  '..KRYYYYYYYRK...', '..KYYYYKYYYYK...', '...KYYYYYYYK....', '....KYYYYYK.....',
  '...KGYYYYYGK.KK.', '..KYYYYYYYYYKYK.', '..KYYKYYYKYYKK..', '...KK.....KK....']},
 charmander:{colors:{K:'#4b3b33',O:'#ee8b53',Y:'#f7ce81',R:'#f04f35',W:'#fff8dd'},rows:[
  '......KKKKK.....', '....KKOOOOOKK...', '...KOOOOOOOOOK..', '..KOOOOKOOOKOOK.',
  '..KOOOOWOOOWOOK.', '..KOOOOOOOOOOOK.', '...KOOOKKKOOOK..', '....KKOOOOOKK...',
  '...KOOOYYOOOK...', '..KOOOYYYYOOOK..', '..KOOOYYYYOOOK.R', '..KOOOYYYYOOOKRY',
  '...KOOOYYOOOOKRY', '..KOOOOOOOOOOORK', '..KOOOKKKOOOKKK.', '...KKK...KKK....']},
 bulbasaur:{colors:{K:'#304c43',B:'#65b6a7',D:'#368c78',G:'#5caa62',R:'#dc6559',W:'#fff8dd'},rows:[
  '.....KKKKK......', '....KGDGDGK.....', '...KGGGGGGGK....', '..KGGDGGGDGGK...',
  '...KKGGGGGKK....', '....KKKKKKK.....', '...KBBBBBBBK....', '..KBBBBBBBBBK...',
  '.KBBRBBBBRBBBK..', '.KBBWBBBBWBBBK..', '.KBBBBKBBBBBBK..', '..KBBBBBBBBBK...',
  '..KBBDBBBDBBK...', '..KBBBBBBBBBK...', '..KBBK...KBBK...', '...KK.....KK....']}
,
 squirtle:{colors:{K:'#304756',B:'#79c7dc',D:'#4f93b6',R:'#bc8661',Y:'#efd5aa',W:'#fff9e6'},rows:[
  '.....KKKKKK.....','...KKBBBBBBKK...','..KBBBBBBBBBBK..','..KBKBBBBKBBBK..',
  '..KBWBBBBWBBBK..','..KBBBBBBBBBBK..','...KBBKKKKBBK...','....KBBBBBBK....',
  '...KBBYYYYBBK...','..KBBYYRRYYBBK..','..KBBYRRYYBBK...', '..KBBYYYYYBBK...',
  '...KBBBBBBBBK...', '..KBBBK..KBBBK..','..KBBK....KBBK..','...KK......KK...']},
 gastly:{colors:{K:'#443257',P:'#9c6bb7',D:'#765094',W:'#fff4de',R:'#e87880'},rows:[
  '...P..PP..P.....','..PPPPPPPPPPP...', '.PPDDDDDDDDPPP..','PPDKKKKKKKKDDPP.',
  '.PDKKKKKKKKKDP..','PPDKWWKKWWKKDPP.', 'PDKKWWKKWWKKKDP.', 'PDKKKKKKKKKKKDP.',
  'PDKKKRRRRKKKKDP.', '.PDKKKRRKKKKDP..','..PDKKKKKKKDPP..','...PDDDDDDDP....',
  '..PP.PPPPPP.PP..','.....PP..PP.....','..PP......PP....','................']}
};
// Movement is based on actual displacement: a blocked or stopped character rests.
function updateCharacterMotion(entity,oldX,oldY,dt){
 const dx=entity.x-oldX,dy=entity.y-oldY,distance=Math.hypot(dx,dy);
 if(!entity.motion)entity.motion={moving:false,facing:1,phase:0,time:0};
 const motion=entity.motion;motion.moving=distance>.001;
 if(motion.moving){motion.phase+=distance*.12;motion.time=(motion.time||0)+dt;if(Math.abs(dx)>.01)motion.facing=dx<0?-1:1}
}
function movementFrame(meta,time){
 if(!meta.totalDelay)meta.totalDelay=meta.delays.reduce((a,b)=>a+b,0);
 let centiseconds=(time*100)%meta.totalDelay;
 for(let frame=0;frame<meta.delays.length;frame++){if(centiseconds<meta.delays[frame])return frame;centiseconds-=meta.delays[frame]}
 return 0;
}
function drawPokemon(px,py,species,motion=null){
 const moving=!!(motion&&motion.moving&&!reducedMotion.matches);
 const animated=moving?movingPokemonImage(species):null;
 const animatedReady=animated&&animated.complete&&animated.naturalWidth&&animated.naturalHeight;
 const image=animatedReady?animated:pokemonImages[species];
 x.save();x.translate(Math.round(px),Math.round(py));
 if(motion&&motion.facing===-1)x.scale(-1,1);
 if(moving){const stride=Math.sin(motion.phase);x.translate(0,-Math.abs(stride)*2);x.rotate(stride*.045)}
 x.imageSmoothingEnabled=false;
 if(image&&image.complete&&image.naturalWidth){
  if(animatedReady){const id=species==='gastly'?92:pokemonByKey[species].id,meta=movingAnimationData[id];const frame=movementFrame(meta,motion.time||0);const scale=Math.min(1,74/Math.max(meta.w,meta.h)),w=meta.w*scale,h=meta.h*scale;x.drawImage(image,frame*meta.w,0,meta.w,meta.h,-w/2,-h/2,w,h)}
  else x.drawImage(image,-48,-48,96,96);
 }else{
  const sprite=pokemonSprites[species]||pokemonSprites.pikachu,pixel=3;
  x.translate(-24,-24);x.fillStyle='rgba(35,55,46,.25)';x.fillRect(6,45,36,6);
  sprite.rows.forEach((row,iy)=>{for(let ix=0;ix<row.length;ix++){const color=sprite.colors[row[ix]];if(color){x.fillStyle=color;x.fillRect(ix*pixel,iy*pixel,pixel,pixel)}}});
 }
 x.restore();
}
