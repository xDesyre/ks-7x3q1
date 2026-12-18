// ===== LOOT (Update 77): ALLE Loot-/Seltenheitswerte zentral. Stufen r: 0 Gewöhnlich · 1 Selten · 2 Legendär · 3 Mythisch · 4 Göttlich (Namen/Farben: WRN/WCOL, Booster-Stufen: RN/RCOL)
// Glück (S.luck) kommt von Meta-Upgrade, Shop, Erfolgen, Boostern, Pets usw. – hier steht nur, WIE es wirkt.
const LOOT={
 // Waffen & Rüstungen (rollWeapon/rollArmor): Start bei Stufe a, je step-Chance eine Stufe höher bis b
 step:.4,
 wUqKeep:.2,wUqTries:6,       // einzigartige Waffen: nur zu 20% behalten, sonst neu würfeln (max. 6×)
 // Ausrüstung (gR): Start bei m, pro Stufe Chance gStep + Glück×gStepLuck, höchstens gMax
 gStep:.3,gStepLuck:.1,gMax:4,
 unq:.14,unqMin:3,             // Chance ×(1+Glück), dass ein Teil ab Mythisch zum Unikat wird
 set:.16,setMin:2,             // Chance ×(1+Glück), dass ein Teil ab Legendär (Set-Slot) zum Set-Teil wird
 pity:{need:30,elite:1,boss:4,r:3}, // Pech-Schutz: Punkte je Elite/Boss, bei need garantiertes Teil der Stufe r
 // Booster-Karten (rollRarity): Gewichte je Quelle für Stufe 0–4; Gewicht_i × (1 + min(luckCap, Glück) × luckPer × i)
 RW:{start:[0,40,55,5,0],lvl:[70,25,4.5,.45,.05],bronze:[80,18,2,.05,0],chest:[50,38,11,1,.02],boss:[0,45,45,9,1],ultra:[0,0,50,38,12],divine:[0,0,0,40,60],relic:[0,0,0,40,60]},
 cap:{start:2,lvl:3,bronze:2,chest:3,boss:4,ultra:6,divine:8,relic:8}, // höchste Stufe bereits gelernter Booster je Quelle
 luckCap:2,luckPer:.35,
 // Waffen-/Rüstungsdrops je Quelle: w/a = Chance, wr/ar = Stufenbereich [a,b]
 drop:{
  normal:{ch:.0004,r:[1,2]},                                    // normale Gegner (dropGear, Waffe und Rüstung je ch)
  gold:{ch:.3,r:[2,4],bossCh:.6,bossR:[3,4],bossAr:[3,4]},       // goldene Gegner / goldene Bosse
  boss:{w:.25,wr:[1,2],a:.2,ar:[1,3]},
  ultra:{w:.5,wr:[2,3],a:.35,ar:[2,4],divine:.05},              // divine = Chance auf göttliche Truhe
  end:{wr:[3,4],ar:[3,4]},                                     // Endbosse (immer beides)
  wboss:{ar:[3,4],w:.5,wr:[3,4]},                               // Weltenwanderer (Rüstung immer)
  tguard:{a:.3,w:.3,chest:.12,r:[2,4]},                         // Schatzwächter: Rüstung / Waffe / Gold-Truhe (nacheinander)
  hidden:{wr:[4,4],ar:[4,4]},                                   // versteckte Truhe
  smith:3},                                                    // Omen „Schmied“: × auf Ausrüstungsdrops
 // Ausrüstung (Helm, Ringe …) je Kill, Index = Elite-Stufe 0/1/2, × (1+Glück)
 gear:{ch:[.003,.1,.35],cons:[.012,.12,.3],spl:.35,boss:.5},   // cons = Gürtel-Verbrauchsgegenstand, spl = Splitter, boss = Bossdrop-Chance
 // Truhen von Gegnern
 chest:{e2:.15,e2Silver:.3,e2Ultra:.006,e1:.025,normBronze:.0008,normUltra:.00085,impossible:.3},
 // feste Mindeststufen (Startwert für gR bzw. feste Stufe). Achtung: Shop-/Kisten-Texte („mindestens selten“) bei Änderung mit anpassen
 min:{base:0,crate:0,bossGear:2,bossGearUltra:1,shopBox:1,hunter:1,trophy:2,trophyMin:3,expTreasure:2,expCurse:3,merchant:3,
  arena:[1,3],arenaW:.4}};                                     // Arena: Waffen-Stufenbereich, arenaW = Chance auf Waffe beim Arena-Ende
