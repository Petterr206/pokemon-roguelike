const playSfx = (() => {
 const clips = {
  menu: ['button_tick.wav', .23, 55],
  shoot: ['8_bit_beep.wav', .10, 85],
  swap: ['select_2.wav', .22, 100],
  fire: ['fireball_spell_burst.wav', .20, 110],
  skill: ['spell_2.wav', .32, 100],
  heal: ['magical_heal_chime.wav', .29, 100],
  melee: ['fast_cloth_swish.wav', .25, 100],
  dash: ['quick_air_whoosh.wav', .28, 120],
  blade: ['sword_slash.wav', .21, 150],
  guard: ['short_metallic_impact_hit.wav', .22, 160],
  impact: ['8_bit_punch.wav', .32, 95],
  hurt: ['cartoon_punch.wav', .41, 120],
  coin: ['bright_coin_pickup.wav', .15, 85],
  energy: ['16_bit_pickup_4.wav', .18, 110],
  portal: ['electric_teleport.wav', .34, 200],
  purchase: ['money_22.wav', .28, 130],
  door: ['key_lock_and_door_23.wav', .23, 160],
  chest: ['key_lock_and_door_36.wav', .27, 160],
  clear: ['level_clear.wav', .34, 200],
  victory: ['achievement_sparkle.wav', .40, 200],
  defeat: ['error_wrong_action.wav', .36, 200],
  upgrade: ['level_up_chime.wav', .31, 160]
 };
 const sounds = new Map();
 const toggle = document.querySelector('#soundToggle');
 const preferenceKey = 'pigeon-sfx-muted';
 let muted = false;
 try { muted = localStorage.getItem(preferenceKey) === '1'; } catch (_) {}

 Object.assign(gameChinese, {
  'Sound effects': '游戏音效',
  'Sound on': '音效开启',
  'Sound off': '音效关闭'
 });
 function updateToggle() {
  toggle.textContent = translateGame(muted ? 'Sound off' : 'Sound on');
  toggle.setAttribute('aria-label', translateGame('Sound effects'));
  toggle.setAttribute('aria-pressed', String(!muted));
 }

 function play(cue) {
  if (muted || document.hidden || !Object.hasOwn(clips, cue)) return;
  const [file, volume, interval] = clips[cue];
  const now = performance.now();
  let sound = sounds.get(cue);
  if (!sound) {
   sound = { voices: [], last: -Infinity };
   sounds.set(cue, sound);
  }
  if (now - sound.last < interval) return;
  let voice = sound.voices.find(audio => audio.paused || audio.ended);
  if (!voice && sound.voices.length < 2) {
   voice = new Audio('assets/soundza/' + file);
   voice.volume = volume;
   sound.voices.push(voice);
  }
  if (!voice) return;
  sound.last = now;
  voice.currentTime = 0;
  // Playback may be blocked until the browser receives a user gesture.
  voice.play().catch(() => {});
 }

 function stopSounds() {
  for (const sound of sounds.values()) {
   for (const voice of sound.voices) voice.pause();
  }
 }

 toggle.addEventListener('click', event => {
  muted = !muted;
  try { localStorage.setItem(preferenceKey, muted ? '1' : '0'); } catch (_) {}
  updateToggle();
  if (muted) stopSounds();
  else play('menu');
  if (event.detail > 0) toggle.blur();
 });
 document.querySelector('#language').addEventListener('change', updateToggle);
 document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopSounds();
 });
 document.addEventListener('click', event => {
  const button = event.target.closest?.('button');
  if (!button || button === toggle || button.disabled) return;
  if (button.id === 'play' || button.closest('#game')) play(button.dataset.sfx || 'menu');
 }, true);
 updateToggle();
 return play;
})();
