const pokemonList=[
 ['bulbasaur','Bulbasaur','妙蛙种子','sturdy'],['ivysaur','Ivysaur','妙蛙草','sturdy'],['venusaur','Venusaur','妙蛙花','sturdy'],
 ['charmander','Charmander','小火龙','power'],['charmeleon','Charmeleon','火恐龙','power'],['charizard','Charizard','喷火龙','power'],
 ['squirtle','Squirtle','杰尼龟','sturdy'],['wartortle','Wartortle','卡咪龟','sturdy'],['blastoise','Blastoise','水箭龟','sturdy'],
 ['caterpie','Caterpie','绿毛虫','balanced'],['metapod','Metapod','铁甲蛹','sturdy'],['butterfree','Butterfree','巴大蝶','swift'],
 ['weedle','Weedle','独角虫','balanced'],['kakuna','Kakuna','铁壳蛹','sturdy'],['beedrill','Beedrill','大针蜂','swift'],
 ['pidgey','Pidgey','波波','swift'],['pidgeotto','Pidgeotto','比比鸟','swift'],['pidgeot','Pidgeot','大比鸟','swift'],
 ['rattata','Rattata','小拉达','swift'],['raticate','Raticate','拉达','power'],['spearow','Spearow','烈雀','swift'],['fearow','Fearow','大嘴雀','swift'],
 ['ekans','Ekans','阿柏蛇','balanced'],['arbok','Arbok','阿柏怪','power'],['pikachu','Pikachu','皮卡丘','electric'],['raichu','Raichu','雷丘','swift'],
 ['sandshrew','Sandshrew','穿山鼠','sturdy'],['sandslash','Sandslash','穿山王','power'],['nidoran-f','Nidoran ♀','尼多兰','balanced'],['nidorina','Nidorina','尼多娜','sturdy'],['nidoqueen','Nidoqueen','尼多后','sturdy']
].map(([key,name,zh,profile],index)=>({id:index+1,key,name,zh,profile}));
const pokemonByKey=Object.fromEntries(pokemonList.map(mon=>[mon.key,mon]));
const pokemonProfiles={
 electric:{hp:3,damage:2,rate:1.4,speed:1.1,label:'Electric · high stats'},
 balanced:{hp:0,damage:0,rate:1,speed:1,label:'Balanced · standard stats'},
 swift:{hp:0,damage:0,rate:1.2,speed:1,label:'Swift · faster attacks'},
 power:{hp:0,damage:1,rate:1,speed:1,label:'Power · +1 damage'},
 sturdy:{hp:2,damage:0,rate:1,speed:1,label:'Sturdy · +2 max HP'}
};
const pokemonImages={};
for(const mon of pokemonList){const image=new Image();image.src='assets/pokemon/'+mon.id+'.png';pokemonImages[mon.key]=image}
const gastlyImage=new Image();gastlyImage.src='assets/pokemon/92.png';pokemonImages.gastly=gastlyImage;
// Load animated sprites only when a species first moves.
const movingPokemonImages={};
function movingPokemonImage(species){
 const id=species==='gastly'?92:pokemonByKey[species]?.id;
 if(!id)return null;
 if(!movingPokemonImages[species]){const image=new Image();image.src='assets/pokemon/animated/'+id+'-sheet.png';movingPokemonImages[species]=image}
 return movingPokemonImages[species];
}
// Used by labels rendered on the canvas and by the language-aware roster.
Object.assign(gameChinese,Object.fromEntries(pokemonList.map(mon=>[mon.name.toUpperCase(),mon.zh])),{
 'Electric · high stats':'电系 · 强化能力',
 'Balanced · standard stats':'均衡 · 标准能力','Swift · faster attacks':'敏捷 · 攻击更快',
 'Power · +1 damage':'力量 · 伤害 +1','Sturdy · +2 max HP':'坚韧 · 生命上限 +2',
 'Select a partner. Search by name or number.':'选择伙伴，可按名称或编号搜索。',
 'Search by name or number':'按名称或编号搜索','No Pokémon found.':'没有找到宝可梦。'
});
