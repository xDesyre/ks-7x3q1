# Klingensturm XV · v10.01 · Update 84

## Falls du schon Update 83 spielst

1. Speichere deinen laufenden Run in Update 83 und exportiere anschließend deinen Spielstand als **KS1**. Lege den Code oder die Datei außerhalb des Browsers ab.
2. Schließe alle geöffneten Klingensturm-Tabs, Fenster und App-Instanzen. Dadurch kann der Browser auf den neuen Service Worker wechseln.
3. Öffne Klingensturm online über die gewohnte Adresse und lade deinen vorhandenen Spielstand. Die Versionsanzeige nennt **v10.01**, **Update 84** und **Service Worker v49**. Falls das Update noch wartet, schließe die übrigen Klingensturm-Fenster und öffne das Spiel erneut. Lass dabei die Browserdaten bestehen.

Falls du die HTML-Datei lokal in Firefox spielst, schließe vor dem Wechsel auch ältere lokale Spielkopien und Sicherungen, die noch im Browser geöffnet sind. Lokale Kopien können denselben Spielstand und dieselbe Schreibsperre verwenden.

## Was sich ändert

- Das Kampf-HUD passt sich der Bildschirmgröße an. Unter der Minimap stehen Hauptquest, Nebenquestfortschritt und Belohnungen. Die wichtigsten PC-Tasten stehen wieder am unteren Bildschirmrand.
- Unter **Optionen → Oberfläche → HUD anpassen** lassen sich die Anzeigen in einer Live-Vorschau verschieben, skalieren, ausblenden und individuell transparent einstellen. PC und Mobil haben getrennte Layouts. Die Vorschau pausiert einen laufenden Run.
- Das Inventar gruppiert Reserve und Materialien und zeigt ausgerüstete, vorhandene und fehlende Setteile samt ihren Boni. Beim Öffnen stehen im Vergleichsbereich die Werte der aktiven Waffe.
- Der Wechsel ins Hauptmenü speichert den Lauf. Ist ein Lauf noch keinem Platz zugeordnet und der Auto-Slot belegt, wird ein anderer freier Platz verwendet.
- Der Spielstandschutz koordiniert offene Spielkontexte und bewahrt gespeicherten Fortschritt bei Konflikten und unterbrochenen Schreibvorgängen. Die Belohnungen aus Dimensionen und Expedition werden pro berechtigtem Lauf einmal gebucht.
- Absichtlich abgelegte Ausrüstung kann nach erneuter Aufnahme wieder abgelegt werden. Ausstehende Truhenauswahlen und Dungeon-Restbeute bleiben über Speicherzyklen erhalten.
- Die vier Eckbosse erscheinen mit Abstand, kurzer sichtbarer Erscheinungsphase und freier Ausweichsteuerung.

## Unterstützte Veröffentlichung

Die kontrollierte Veröffentlichung gilt für die geprüften Windows-Desktop-Browser Firefox 162, Chrome 159 und Edge 159. Die Offline-Funktion wurde in Browser-Tabs mit aktivem Service Worker geprüft. Die praktische Freigabe für Safari, iPhone und nativ installierte PWAs steht aus. In Umgebungen ohne verfügbare Web Locks bleibt das Speichern gesperrt. Vorhandene konsistente Spielstände lassen sich aus dem angezeigten Hinweis als KS1 sichern.
