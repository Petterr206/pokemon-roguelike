Object.assign(gameChinese,{
 'Choose a weapon slot':'选择武器槽位',
 'Review the weapon and choose which slot to replace.':'比较武器后选择要替换的槽位。',
 'Incoming weapon':'待领取武器',
 'Active':'当前使用',
 'Replace slot 1':'替换槽位 1',
 'Replace slot 2':'替换槽位 2',
 'Fists can deflect projectiles at close range.':'徒手可在近距离击落弹丸。',
 'Keep both weapons':'保留两把武器',
 'Weapon stored':'武器已放入槽位',
 'Dungeon merchant':'地牢商人',
 'Spend coins on one of each offer.':'每种商品可用金币购买一次。',
 'Press E: browse the merchant':'按 E 查看商店',
 'Buy weapon':'购买武器',
 'Heal up to 3 HP':'最多恢复 3 点生命',
 'Refill up to 18 energy':'最多恢复 18 点能量',
 'Full energy':'能量已满',
 'Sold':'已售出',
 'Back to merchant':'返回商店',
 'Leave merchant':'离开商店'
});

const merchantOffers={weapon:5,health:3,energy:2};
let lootBack=null;

function lootLabel(tag,text,className){
 const element=document.createElement(tag);
 element.dataset.gameText=text;
 element.textContent=translateGame(text);
 if(className)element.className=className;
 return element;
}

function openLootDialog(title,description,backLabel,back){
 showDialog(title,description,[]);
 const modal=overlay.querySelector('.modal');
 modal.classList.add('loot-modal');
 modal.setAttribute('role','dialog');
 modal.setAttribute('aria-modal','true');
 modal.setAttribute('aria-labelledby','lootTitle');
 const heading=modal.querySelector('h2');
 heading.id='lootTitle';
 heading.tabIndex=-1;
 lootBack=back;
 const actions=modal.querySelector('.choices');
 const list=document.createElement('div');
 list.className='loot-grid';
 modal.insertBefore(list,actions);
 const close=lootLabel('button',backLabel);
 close.type='button';
 close.onclick=back;
 actions.append(close);
 heading.focus({preventScroll:true});
 return list;
}

function closeLootDialog(){
 lootBack=null;
 releaseButtonFocus();
 state='explore';keys={};mouse.down=false;overlay.hidden=true;
 updateHud();
}

function weaponSummary(weapon){
 const details=FORGE_WEAPONS.find(entry=>entry.id===weapon);
 const summary=document.createElement('span');
 summary.className='loot-weapon';
 const name=lootLabel('strong',dungeonWeaponNames[weapon]);
 const description=lootLabel('span',details?.desc||'Fists can deflect projectiles at close range.');
 const stat=document.createElement('span');
 stat.className='loot-stat';
 if(weapon==='blade'||weapon==='unarmed')stat.append(lootLabel('span','MELEE'));
 else{
  stat.append(lootLabel('span','Energy per shot'),document.createTextNode(' '+weaponEnergyCost[weapon]));
 }
 summary.append(name,description,stat);
 return summary;
}

function showWeaponPickup(weapon,accept,back=closeLootDialog,backLabel='Keep both weapons',cost=0){
 const choices=openLootDialog('Choose a weapon slot','Review the weapon and choose which slot to replace.',backLabel,back);
 choices.classList.add('loot-compare');
 const incoming=document.createElement('section');
 incoming.className='loot-card loot-incoming';
 incoming.append(lootLabel('h3','Incoming weapon'),weaponSummary(weapon));
 if(cost)incoming.append(coinPrice(cost));
 choices.append(incoming);
 weaponSlots.forEach((current,slot)=>{
  const button=document.createElement('button');
  button.className='loot-card loot-slot';
  const label=document.createElement('span');
  label.className='loot-slot-label';
  label.append(lootLabel('strong',slot===0?'Replace slot 1':'Replace slot 2'));
  button.type='button';
  if(slot===activeWeaponSlot)label.append(document.createTextNode(' · '),lootLabel('span','Active'));
  button.append(label,weaponSummary(current));
  let selected=false;
  button.onclick=()=>{
   if(selected||state!=='pause'||choices!==overlay.querySelector('.loot-grid'))return;
   selected=true;
   accept(slot);
  };
  choices.append(button);
 });
}

function coinPrice(cost){
 const price=document.createElement('span');
 price.className='loot-stat';
 price.append(document.createTextNode(cost+' '),lootLabel('span','Coins'));
 return price;
}

function showDungeonMerchant(node){
 const list=openLootDialog('Dungeon merchant','Spend coins on one of each offer.','Leave merchant',closeLootDialog);
 list.classList.add('loot-shop');
 node.purchases??={};
 const wallet=document.createElement('p');
 wallet.className='loot-wallet';
 wallet.append(lootLabel('strong','Coins'),document.createTextNode(' '+runCoins));
 list.before(wallet);
 const labels={weapon:'Buy weapon',health:'Heal up to 3 HP',energy:'Refill up to 18 energy'};
 const unavailable={weapon:'',health:p.hp>=p.max?'Full health':'',energy:weaponEnergy>=ENERGY_MAX?'Full energy':''};
 for(const [offer,cost] of Object.entries(merchantOffers)){
  const button=document.createElement('button');
  button.type='button';
  button.className='loot-card';
  button.append(lootLabel('strong',labels[offer]));
  if(offer==='weapon')button.append(weaponSummary(node.loot));
  const reason=node.purchases[offer]?'Sold':unavailable[offer]||(runCoins<cost?'Not enough coins':'');
  button.append(coinPrice(cost));
  if(reason){
   button.disabled=true;
   button.append(lootLabel('span',reason,'loot-status'));
  }
  button.onclick=()=>{
   if(button.disabled||state!=='pause'||node!==currentNode||list!==overlay.querySelector('.loot-grid'))return;
   if(offer==='weapon'){
    showWeaponPickup(node.loot,slot=>{
     runCoins-=cost;node.purchases.weapon=true;
     equipRunWeapon(node.loot,slot);playSfx('purchase');showDungeonMerchant(node);
    },()=>showDungeonMerchant(node),'Back to merchant',cost);
    return;
   }
   runCoins-=cost;node.purchases[offer]=true;
   if(offer==='health')p.hp=Math.min(p.max,p.hp+3);
   else weaponEnergy=Math.min(ENERGY_MAX,weaponEnergy+18);
   playSfx('purchase');showDungeonMerchant(node);
  };
  list.append(button);
 }
}

overlay.addEventListener('keydown',event=>{
 const modal=event.target.closest('.loot-modal');
 if(!modal||overlay.hidden||!lootBack)return;
 if(event.key==='Escape'){
  event.preventDefault();lootBack();
 }
 if(event.key==='Tab'){
  const buttons=[...modal.querySelectorAll('button:not(:disabled)')];
  const first=buttons[0],last=buttons[buttons.length-1];
  if(event.shiftKey&&[first,modal.querySelector('h2')].includes(event.target)){
   event.preventDefault();last.focus();
  }else if(!event.shiftKey&&event.target===last){
   event.preventDefault();first.focus();
  }
 }
});
