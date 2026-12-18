// Brustruestungen
const ARM=[
 {id:'a_lederwams',n:'Lederwams',r:0,col:'#a87',d:'+25 Max-HP',f:()=>{p.maxHp+=25}},
 {id:'a_reisemantel',n:'Reisemantel',r:0,col:'#998',d:'+8% Lauftempo, +10 Max-HP',f:()=>{S.spd*=1.08;p.maxHp+=10}},
 {id:'a_kettenhemd',n:'Kettenhemd',r:1,col:'#aab',d:'−10% erlittener Schaden, +30 Max-HP',f:()=>{S.dr+=.1;p.maxHp+=30}},
 {id:'a_waldlaeufermantel',n:'Waldläufermantel',r:1,col:'#6a4',d:'+12% Lauftempo, 8% Ausweichen',f:()=>{S.spd*=1.12;S.dodge+=.08}},
 {id:'a_dornenweste',n:'Dornenweste',r:1,col:'#7a5',d:'Angreifer erleiden Dornenschaden, +20 Max-HP',f:()=>{S.thorns+=1;p.maxHp+=20}},
 {id:'a_plattenpanzer',n:'Plattenpanzer',r:2,col:'#ccd',d:'−22% erlittener Schaden, +70 Max-HP, −6% Tempo',f:()=>{S.dr+=.22;p.maxHp+=70;S.spd*=.94}},
 {id:'a_vampirgewand',n:'Vampirgewand',r:2,col:'#a13',d:'+4% Lebensraub, +3 HP/s',f:()=>{S.ls+=.04;S.regen+=3}},
 {id:'a_magierrobe',n:'Magierrobe',r:2,col:'#74f',d:'Ulti lädt 40% schneller, +15% XP',f:()=>{S.ultGain*=1.4;S.xpMul*=1.15}},
 {id:'a_schattenumhang',n:'Schattenumhang',r:2,col:'#445',d:'18% Ausweichen, +10% Schaden',f:()=>{S.dodge+=.18;S.dmg*=1.1}},
 {id:'a_drachenschuppen',n:'Drachenschuppen',r:3,col:'#d52',d:'−28% erlittener Schaden, +120 Max-HP, +2 HP/s',f:()=>{S.dr+=.28;p.maxHp+=120;S.regen+=2}},
 {id:'a_sturmharnisch',n:'Sturmharnisch',r:3,col:'#9bf',d:'+20% Angriffstempo, Dornen ×2, 10% Ausweichen',f:()=>{S.atk/=1.2;S.thorns+=2;S.dodge+=.1}},
 {id:'a_phoenixgewand',n:'Phönixgewand',r:3,col:'#f93',d:'+1 Wiederbelebung (nicht Hardcore), +60 Max-HP',f:()=>{if(mode!=='hardcore')S.revive+=1;p.maxHp+=60}},
 {id:'a_goetterharnisch',n:'Götterharnisch',r:4,col:'#fff7a0',d:'−35% erlittener Schaden, +250 Max-HP, +6 HP/s',f:()=>{S.dr+=.35;p.maxHp+=250;S.regen+=6}},
 {id:'a_ruestung_der_leere',n:'Rüstung der Leere',r:4,col:'#c6f',d:'25% Ausweichen, +30% Schaden, +15% Tempo',f:()=>{S.dodge+=.25;S.dmg*=1.3;S.spd*=1.15}},
 {id:'a_kaiserliche_ornat',n:'Kaiserliche Ornat',r:4,col:'#fc3',d:'+30% Glück, +30% XP, +1 Schild-Ladung, +100 Max-HP',f:()=>{S.luck+=.3;S.xpMul*=1.3;S.shield+=1;p.maxHp+=100}}];
