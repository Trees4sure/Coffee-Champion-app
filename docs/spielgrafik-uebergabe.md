# Coffee Champion · Grafikübergabe 31.12.2026

Nur [PR #3](https://github.com/Trees4sure/Coffee-Champion-app/pull/3), Branch `chatgpt/spielgrafik`. Vor jedem Push Remote neu prüfen, fremde Änderungen erhalten. Kein Force, Merge, Release oder Schreiben auf main. Nur lokale Testdaten. Auth, Datenbankkorrekturen, Supabase, SQL, g20.geojson, Avatare und Chattexte unverändert lassen.

## JPs Stilkorrektur · auch für die 08:00-Runde

**Dungeon und All gehören zur gemütlichen Welt des Cafés.** Vor neuen Bildern `app/assets/art/landscapes.webp`, `characters.webp` und die 22 unveränderten Porträts in `enemies.webp` nebeneinander ansehen. Warm gemaltes, verspieltes Abenteuer mit weichen Konturen, Honiglicht, Creme, Kupfer und Petrol. Rivalen sind selbstbewusst und verschmitzt. Festungen wirken bewohnt, mit leuchtenden Fenstern, Holz, Fähnchen und Kaffeepflanzen. Schwere Lava- und Schreckensmotive vermeiden.

**JPs Präzisierung für das All** · Leicht stilisierte, handgemalte Science-Fiction mit klaren Silhouetten und vereinfachter Technik. Wärme durch beleuchtete Decks, cremefarbene Metallpaneele, Kupferleitungen, Petrol und weiches Sonnenlicht. **Kein Kaffeeanbau, keine Pflanzen, Blüten, Tassen oder floralen Verzierungen auf Raumstationen und Maschinen.** Das Werftpanorama bleibt unverändert und ist Maßstab für Größe und Tiefe. Keine hyperrealistischen Oberflächen. Flugrichtung erhalten. Die Bilder bei Markergröße und im geöffneten Dialog prüfen. JP hat die klarere Fassung aus cremefarbenen Paneelen, Orange und dunkelblauer Tragstruktur bestätigt. Die erste Serie mit Pflanzen im All ist verworfen.

## Stand und Zuordnung

Der Lauf begann bei `03a2309` mit 16 grünen Tests und ohne Übergabedatei. Alle folgenden Pakete sind auf GitHub geprüft. Erhalten sind 22 Porträts in enemies.webp, sechs Café-Szenen, 15 Erkundungsgebäude und Baustelle, Forschungspfade, vier Großschiffe, JPs shipyard.webp und der Flugkurs. Keine Änderung an Werten, Freischaltungen oder Datenformat.

- `01e10a1` · guards.webp (5×4) für acht Spezialisten, sechs Garnisonsgegner, Mauerwächter, Burgherr und vier Zitadellenherrscher. sites.webp (4×6) für acht Burgen und zit01–16. Karte, Burghof, Sperrhinweise und Kampf nutzen die IDs aus art.js. Torbogen bedeutet Durchbruch, Haken bedeutet Sieg. Das Sonderziel gehört zum einzelnen Kampf, damit Abbruch keinen späteren Sieg falsch zuordnet. Beide WebP zusammen 528 088 Bytes.
- `4200b5e` · 115 verschiedene Ausrüstungsbilder. knights, sun, steppe und sea zeigen jeweils zwei Kulturen mit drei Rängen. relics enthält acht Waffen IV. Vier Nebenwaffen III, drei Sichtgeräte und vier Belagerungsgeräte nutzen tools/vestments. 553 122 Bytes zusätzlich. Sechs antippbare Plätze zeigen den eigenen Besitz und verwenden die vorhandene Ausrüstungsfunktion. Gleiche Motive in Shop, Schnellwahl, Inventar und Automatikbericht.
- `c1a0f18` · Drei Hafenstufen, neutrales Dock, Werft I–III, Station, Raffinerie und Kristallreaktor in assets/space. Dazu wt_f3–wt_f10 in assets/weltraum. 18 PNG von zusammen 5 543 355 auf 799 914 Bytes. Bestehende Pfade, scrollbare Großansichten und eigene Symbole.
- `d272166` · trade.webp (4×6) für Länder, Handel, Frieden, Schutz und Kaffeemobil. WORLD_ART ordnet 39×4 Gebäude nach Typ zu. Je Land vier verschiedene Bilder, länderübergreifend werden Typen wiederverwendet. Sechs Anbauwege für 18 Länder. interior.webp (4×5) für 13 Gerätestufen und sieben Möbel-/Personalmotive samt Ausbauvorschau. Beide WebP zusammen 328 286 Bytes.
- `a6a135a` · Ergebnis bleibt bis zum Tipp auf „Zum Burghof“, „Zum Zitadellenherrn“ oder „Schließen“ stehen. Der 900-ms-Wechsel entfällt. Eroberte Orte werden namentlich bestätigt. Automatikbericht mit Ausrüstungsbildern, umbrechenden Zeilen und größeren Schließflächen.

- `5520c3b` · Stilüberarbeitung · Die 20 neuen Rivalen und 24 Festungen wurden bei gleicher Zuordnung neu gezeichnet. Der Burghof nutzt jetzt die petrolfarbene Karte mit Goldrand, die Dialoge wärmeres Licht. 22/22 Tests und Syntaxprüfung. Lokales Chromium mit Seed 81 bei 320/390/1280 px für Burghof, Wache, Abbruch, Spezialist, Bastion, eroberte Zitadelle und Karte.
- `52e9cb9` · Raumhafen und Werft · 18 freigestellte PNG (868 017 Bytes) in der von JP bestätigten klaren Fassung ersetzen die bisherigen Anlagen und wt_f3–wt_f10. Ruhigere Petrolflächen mit warmen Akzenten, größere Forschungssymbole als echte Buttons. Chromium bei allen drei Breiten mit je zwölf geöffneten und geschlossenen Großansichten. Flugkurs, Panorama und Schiffsmotive unberührt.
- `f967a46` · Alle übrigen 34 Technikmotive, drei Generatoren und Erzraffinerie erneuert. Diese 38 PNG belegen 988 049 statt 5 685 090 Bytes. Alle 42 Technologien, sechs Geschütze, drei Generatoren und vier Äste in je 55 Großansichten bei allen drei Breiten auf Bildpfad, Laden und Überlauf geprüft. 23/23 Tests.

- `1e32736` · Die zuvor ausgeblendete Werteübersicht ist aufklappbar und zeigt Reittier, Begleiter und Sichtgerät. Elf Talentbilder, Kampfprotokoll und Automatikbedienung ergänzt. Hinweis zum Talentpunkt an die geltende Regel alle fünf Stufen angepasst. 24/24 Tests.

- `64afbff` · Quiz, Erfolge und Gruppenkasse · badges.webp (20 Motive) und orbitmedals.webp (16 Miniaturen der Spielgrafiken) belegen zusammen 306 020 Bytes. 85 Erfolge nach Motivgruppe in Profil und Popup, Bedingungen antippbar. Fünf Kassenstufen und zehn Ziele, Chat- und News-Schalter. Erfolgsmeldungen pausieren während des Quiz und laufen danach in Reihenfolge weiter. Rückmeldung mit Symbol, Text und Lösung. 26/26 Tests.

- `88c951e` · Handels- und Mobilansichten · Zwei getrennte, umbrechende Verkaufsflächen für Öko und Standard. Lager, Versorgung, Ränge, Garde, Anträge und Reisearten illustriert. Ranghinweis zeigt Mindestinvestition. Nach Antippen von Karte oder Liste scrollt die Bestätigung ins Bild. Ortsnamen versetzt. Keine Änderung an Ertrag, Kosten oder Reisedauer. 28/28 Tests.

- `da80b71` · Zwölf freigestellte Kennzeichen in assets/space/ic_*.png, 45 058 statt 1 045 994 Bytes. Alle 14 Schiffstypen mit Bildknöpfen, Angriff, Abbau, Zeit und Schild. Werftkorb und Flottenwahl mit 44-px-Mengentasten. Bestandsleiste mit vier bis sechs Symbolen, große Werte auf kleinen Displays gekürzt, exakte Zahlen auf Tipp. 29/29 Tests.

- `b352be2` · Sechs Rezepte über `recipe-` plus Katalog-ID aus recipes.webp (66 368 Bytes) direkt im Café. Fehlbetrag neben dem Preis, Kühlungs- und Besitzstatus. Gästeliste auf dem Handy unter die Szene gerückt, langer Text darf umbrechen. Alle sechs bestehenden Szenen und Vorschaubilder beibehalten. 30/30 Tests.

- 31.12. · Flotten und Handel · Die angefangenen Reisekarten, Kennzeichen und Angebote sind integriert. Rückkehr und Abwehr verwenden denselben Dialog mit getrennt scrollendem Bericht, Beutetabelle und festem Weiterknopf. Mehrere Meldungen warten auf Bestätigung, auch wenn sie in derselben Abrechnung eintreffen. Bestehende Grafiken in assets/space, ui.svg und nebula.webp, keine zusätzlichen Bilddateien. Abrechnung und Gruppenchat unverändert.

## Geprüft und offen

31/31 mit `node --test tests/*.test.js`, `node --check` für alle geänderten JS-Dateien. PR-Dateiliste stimmt mit lokalem Diff gegen `e06e077` überein. Spielskripte in lokalem Chromium mit Testdaten und Touch bei 320, 390 und 1280 px, ohne festgestellten horizontalen Überlauf in den geprüften Ansichten.

- Seed 81, Karte und Abbruch. Simulierte Kampfergebnisse für Siegel, Niederlage am Tor, Durchbruch, alle sechs Waben der Eisenfeste, Burgherr, Bastion und Herr der Aschewacht. Eroberungsdaten in lokaler Speicherattrappe geprüft. Langer Automatikbericht gescrollt und geschlossen. Volles und leeres Inventar, 115 Karten und Inventarzeilen, sechs Auswahlen, Wechsel auf Zweihänder IV.
- Alle 14 Schiffsfenster, Bauauswahl und Verwerfen, Hafen, Flotten, Technik und die schmale Bestandsleiste einschließlich 1.298.765 Erz bei drei Breiten geprüft. Alle 39 Länder- und 18 Anbaudialoge, drei Bündnisangebote, Café-Laden und Reiseziel Hamburg–Berlin einschließlich Abbrechen geöffnet.
- Lokale Runde mit zehn Fragen, richtigen und falschen Antworten, Quizprofil, Saisonlösungen, Nachrichtenwechsel, Freischaltmeldungen und allen fünf Kassenstufen je Breite. Zeitablauf und automatisches Weiter nach 15 + 3,5 Sekunden zusätzlich bei 320 px geprüft.
- Kein Test an physischen Geräten, mit echten Serverantworten oder produktiven Spielständen. Lokales Leaflet 1.6.0 statt 1.9.4, ohne externe Kacheln. Bei allen Breiten Hamburg/Berlin zentriert, Zoom 4/5, Heimat, Karten- und Listenwahl, Abbruch, Fahrt und Ankunft geprüft. Ebenfalls geprüft sind belegte Bauplätze, eingehende und aktive Bündnisse, Verkauf mit vierstelligen Mengen und Café mit vier Baristas auf Höchststufe. Automatik mit fünf verbleibenden Schritten, einem Kampf, lokalem Speichern und Abschlussbericht bei allen drei Breiten geprüft.

- Aufbau, Eröffnungsschaltfläche, Betrieb, Stilauswahl bei niedriger und hoher Stufe, sechs Szenen mit Gästen und sechs Rezeptkarten bei allen drei Breiten. Auswahl des Cold Brew mit lokaler Funktionsattrappe (2.400 CC). Keine Buchung.

- Neu mit lokalem Chromium und Touch bei 320/390/1280 px geprüft. Handelsangebote mit langem Namen und vier Rohstoffen, vier Flottenkarten und Details, zehn einzelne Berichte (u. a. Rückruf, verlorenes Rennen, Erstattung, Abwehr) und sechs direkt aufeinanderfolgende Meldungen. Wechsel per Tipp und Escape, Scrollposition, Breiten und sichtbare Schaltfläche geprüft. 31/31 Tests. Keine echten Käufe oder Buchungen.

## Nächster Schritt am 31.12.

1. Flottenwahl auf der Sternkarte mit mehreren Verbänden und bei Zoom prüfen. Reisephase, Rückruf, Vorschau für Abbau mit Kutter und Tipp auf die kompakte Leiste mit den Details abgleichen.
2. Danach die noch offenen Bedienbilder und schmalen Ansichten bei Garnison, Routen, Kolonien und Hilferufen prüfen. Die sechs Geschütze nutzen ihre Technikbilder über `wrTurretImg`. Die veralteten turret_*.png und die vier Rohstoffbilder bewahren.
3. Pro Paket 320/390/1280 px, Tests, Syntax, Ladegröße und PR-Diff prüfen. Früh sichern und Übergabe aktualisieren. Bei weiteren Dungeon-Änderungen den Test mit Seed 81 wiederholen.
