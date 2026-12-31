# Coffee Champion · Grafikübergabe 31.12.2026

Nur [PR #3](https://github.com/Trees4sure/Coffee-Champion-app/pull/3), Branch `chatgpt/spielgrafik`. Vor Push Remote neu prüfen, kein Force, Merge oder Release. Keine Live-Daten, Auth-, DB-, Supabase-, SQL- oder g20.geojson-Änderungen.

## Umgesetzt und geprüft

- Ausgangspunkt `03a2309` gegen `e06e077` mit 16 grünen Tests. Keine frühere Übergabe im Branch. 22 Porträts in enemies.webp, sechs Café-Szenen, 15 Erkundungsgebäude und Baustelle, Forschungspfade, vier Großschiffe, Werftpanorama und Flugwinkel erhalten.
- `01e10a1` · guards.webp (5×4) in Reihenfolge von art.js für acht Spezialisten, sechs Garnisonsgegner, Mauerwächter, Burgherr und vier Zitadellenherrscher. sites.webp (4×6) für acht Burgen und zit01–16. Karte, Burghof, Sperrhinweise und Kampf nutzen dieselben IDs. Torbogen bedeutet Durchbruch, Haken bedeutet Sieg. Sonderziel bleibt beim jeweiligen Kampf, damit Abbruch keinen späteren Sieg falsch zuordnet. Keine Änderung an Werten, Freischaltungen oder Datenformat.
- 18 Tests bestanden, node --check der geänderten Skripte. Lokales Chromium mit Spielskripten und Testdaten (Seed 81), 320/390/1280 px. Karte, Hex-Tipp, Abbrechen, Spezialist, Bastion und eroberte Zitadelle ohne horizontalen Überlauf. Keine Live-Kämpfe oder physischen Geräte. Zwei WebP zusammen 528 088 Bytes.
- `4200b5e` · Die 115 Gegenstände haben 115 verschiedene Bildausschnitte. knights.webp, sun.webp, steppe.webp und sea.webp zeigen je zwei Kulturen mit drei Rängen. relics.webp enthält acht Waffen IV. Vier Nebenwaffen III, drei Sichtgeräte und vier Belagerungsgeräte nutzen tools/vestments. 553 122 Bytes zusätzlich. Sechs antippbare Plätze zeigen nur Besitz und verwenden den bestehenden Ausrüsten-Handler. Shop, Schnellwahl, Inventar und Automatikbericht verwenden die Motive.
- 18 Tests grün inklusive verschärfter Zuordnungsprüfung. Chromium bei allen drei Breiten mit vollem und leerem Inventar, 115 Karten und Inventarzeilen, allen sechs Auswahlen, Wechsel auf Zweihänder IV über lokale Speicherattrappe. Automatikbericht nur Syntaxprüfung. Kein Kauf gegen echte Daten.
- `c1a0f18` · Drei Hafenstufen, neutrales Dock, Werft I–III, Station, Raffinerie und Kristallreaktor in assets/space. Dazu wt_f3–wt_f10 in assets/weltraum. 18 PNG von zusammen 5 543 355 auf 799 914 Bytes. Bestehende Pfade, Panorama und Fluglogik erhalten. Scrollbare Großansichten und eigene Symbole. 19 Tests grün. Chromium bei allen drei Breiten mit 42 Technikeinträgen und je 12 auf Bildladung und Schließen getesteten Großansichten.
- `d272166` · trade.webp (4×6) für Länder, Handel, Frieden, Schutz und Kaffeemobil. WORLD_ART ordnet 39×4 Gebäude nach Typ zu, je Land vier verschiedene Bilder. Typen werden länderübergreifend und aus bestehenden Bildgruppen wiederverwendet. Sechs Anbauwege für 18 Länder. interior.webp (4×5) für 13 Gerätestufen und sieben Möbel-/Personalmotive samt Ausbauvorschau. Beide WebP zusammen 328 286 Bytes.
- 21 Tests grün. Chromium bei allen drei Breiten mit allen Länder- und Anbaudialogen, drei Bündnisangeboten, Café-Laden und Reiseziel Hamburg–Berlin einschließlich Abbrechen. Keine echten Käufe, Anträge oder Reisen. Leaflet fehlte im isolierten Browser, der Kartenmarker ist noch nicht auf der laufenden Karte geprüft.

## Weiter am 31.12. um 08:00

1. PR-Kopf und Übergabe neu lesen. Automatikbericht mit Testdaten und vollständige Kampffolge vom Tor bis zum Sieg prüfen. Restliche Emojis in Hinweisen und Untermenüs ersetzen.
2. Weltraum mit Erzraffinerie, Generatoren, übrigen 34 Technikmotiven, Geschützen und kleinen Symbolen fortsetzen. Vorhandene gute Motive und Hin- und Rückflug bewahren.
3. Kaffeemobil mit lokalem Leaflet, belegte Bauplätze, eingehende Bündnisse, Lager und Verkauf testen. Quiz, Erfolge, Kasse und Chat-Bedienung priorisieren. Avatare und Chattexte erhalten.
4. Mobil und breit testen, node --test tests/*.test.js, node --check und PR-Diff prüfen. Diese Übergabe pro Paket aktualisieren.
