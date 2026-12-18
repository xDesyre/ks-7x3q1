const ET={
 archer:{r:10,hp:20,spd:95,dmg:7,col:'#b85',xp:1,ranged:1},
 slime:{r:13,hp:22,spd:75,dmg:8,col:'#5c5',xp:1},bat:{r:9,hp:12,spd:150,dmg:5,col:'#b6f',xp:1},
 spider:{r:10,hp:18,spd:165,dmg:7,col:'#543',xp:1,zig:1},imp:{r:11,hp:35,spd:115,dmg:10,col:'#f44',xp:2},
 brute:{r:20,hp:90,spd:52,dmg:16,col:'#d73',xp:4},treant:{r:24,hp:300,spd:40,dmg:22,col:'#6b4a2b',xp:6},
 shaman:{r:12,hp:40,spd:85,dmg:9,col:'#3cf',xp:3,ranged:1},salamander:{r:12,hp:70,spd:120,dmg:16,col:'#f72',xp:4,ranged:2},
 bomber:{r:12,hp:30,spd:140,dmg:30,col:'#333',xp:2,bomb:1},golem:{r:22,hp:260,spd:45,dmg:26,col:'#7ac',xp:7},
 yeti:{r:19,hp:180,spd:95,dmg:24,col:'#eef',xp:5},wraith:{r:12,hp:55,spd:175,dmg:14,col:'#aaf',xp:3,alpha:.7},
 necro:{r:13,hp:80,spd:70,dmg:12,col:'#425',xp:5,ranged:3},skeleton:{r:10,hp:25,spd:120,dmg:10,col:'#ddd',xp:1},
 voidspawn:{r:15,hp:90,spd:110,dmg:20,col:'#62c',xp:3,split:2},knight:{r:17,hp:200,spd:100,dmg:22,col:'#aab',xp:6},
 reaper:{r:16,hp:280,spd:155,dmg:38,col:'#2a2235',xp:10},mimic:{r:16,hp:400,spd:190,dmg:30,col:'#c8901e',xp:15,mimic:1},
 goblin:{r:12,hp:150,spd:250,dmg:0,col:'#6b3',xp:40,flee:1}};
// Zusätzliche Gegnertypen direkt nach der Grundtabelle registrieren.
Object.assign(ET,{
 beschwoerer:{r:14,hp:110,spd:60,dmg:12,col:'#3a2a50',xp:5,beh:'raise',ranged:3,noRS:1},frostgeist:{r:14,hp:90,spd:85,dmg:12,col:'#bdf',xp:4,beh:'chill',alpha:.8},
 kriegstotem:{r:18,hp:240,spd:0,dmg:0,col:'#8a5',xp:6,beh:'totem'},irrlicht:{r:9,hp:30,spd:190,dmg:26,col:'#ffa',xp:2,beh:'wisp',zig:1},
 keiler:{r:15,hp:70,spd:95,dmg:14,col:'#8a5a3a',xp:2,sh:'dash'},
 brutmutter:{r:20,hp:160,spd:55,dmg:12,col:'#6a3a6a',xp:5,beh:'brood'},
 druide:{r:12,hp:60,spd:80,dmg:8,col:'#3a8',xp:4,beh:'heal',ranged:1,noRS:1},
 scharfschuetze:{r:11,hp:45,spd:85,dmg:18,col:'#a86',xp:4,ranged:1,noRS:1,sh:'snipe'},
 sandwurm:{r:18,hp:150,spd:110,dmg:22,col:'#c9a45a',xp:5,beh:'burrow'},
 sturmmagier:{r:12,hp:70,spd:80,dmg:20,col:'#59f',xp:5,ranged:1,noRS:1,beh:'storm'},
 phantom:{r:12,hp:75,spd:140,dmg:18,col:'#ccf',xp:4,alpha:.75,beh:'blink'},
 magmabrocken:{r:19,hp:220,spd:60,dmg:26,col:'#d43',xp:6,beh:'magma'},
 crystal:{r:18,hp:120,spd:0,dmg:0,col:'#8ff',xp:3}});
// Danach Angriffe vorhandener Typen ergänzen.
Object.assign(ET.imp,{sh:'fire'});Object.assign(ET.wraith,{sh:'ghost'});Object.assign(ET.golem,{sh:'rock'});Object.assign(ET.yeti,{sh:'ice'});Object.assign(ET.voidspawn,{sh:'void'});Object.assign(ET.reaper,{sh:'scythe'});Object.assign(ET.knight,{sh:'dash'});
