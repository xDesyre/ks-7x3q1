// Ausrüstungsunikate
const GUNQ={
 sturmauge:{s:'ring',n:'Auge des Sturms',ico:'g_dring',d:'+8% Krit-Chance, +1 Kettenblitz',f:()=>{S.crit+=.08;S.bolt+=1}},
 phoenix:{s:'ring',n:'Phönixfeder',ico:'r18f',d:'+1 Wiederbelebung (nicht Hardcore), +1 HP/s',f:()=>{if(mode!=='hardcore')S.revive+=1;S.regen+=1}},
 gier:{s:'ring',n:'Gier des Drachen',ico:'r19a',d:'+25% Glück, +10% XP',f:()=>{S.luck+=.25;S.xpMul*=1.1}},
 drachenherz:{s:'amulet',n:'Herz des Drachen',ico:'am2',d:'+60 Max-HP, +20% Schaden gegen Bosse',f:()=>{p.maxHp+=60;S.bossDmg*=1.2}},
 zeitsplitter:{s:'amulet',n:'Zeitsplitter',ico:'am17e',d:'Ulti lädt 40% schneller, Dash 20% schneller bereit',f:()=>{S.ultGain*=1.4;S.dcd*=.8}},
 totenkrone:{s:'head',n:'Krone des Totenkönigs',ico:'hd_crown',hat:'crown',d:'+30% Verbündeten-Schaden, Kills heilen 1%',f:()=>{S.allyDmg*=1.3;S.killHeal+=.01}},
 dornenkrone:{s:'head',n:'Dornenkrone',ico:'hd_horns',hat:'horns',d:'Starke Dornen, −5% erlittener Schaden',f:()=>{S.thorns+=2;S.dr+=.05}},
 meilen:{s:'feet',n:'Siebenmeilenstiefel',ico:'feet_blue',d:'+20% Lauftempo, Dash 30% schneller bereit',f:()=>{S.spd*=1.2;S.dcd*=.7}},
 titan:{s:'belt',n:'Gurt des Titanen',ico:'g_belt',d:'+100 Max-HP, −6% erlittener Schaden',f:()=>{p.maxHp+=100;S.dr+=.06}},
 wanderer:{s:'legs',n:'Beinkleid des Wanderers',ico:'g_trousers',d:'+60% Sammelradius, +15% XP',f:()=>{S.mag*=1.6;S.xpMul*=1.15}}};
