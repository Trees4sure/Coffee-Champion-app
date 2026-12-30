# Coffee Champion · Grafikübergabe 31.12.2026

Nur [PR #3](https://github.com/Trees4sure/Coffee-Champion-app/pull/3), Branch `chatgpt/spielgrafik`. Vor Push Remote neu prüfen, kein Force, Merge oder Release. Keine Live-Daten, Auth-, DB-, Supabase-, SQL- oder g20.geojson-Änderungen.

## Umgesetzt und geprüft

- Ausgangspunkt `03a2309` gegen `e06e077` mit 16 grünen Tests. Keine frühere Übergabe im Branch. 22 Porträts in enemies.webp, sechs Café-Szenen, 15 Erkundungsgebäude und Baustelle, Forschungspfade, vier Großschiffe, Werftpanorama und Flugwinkel erhalten.
- `01e10a1` · guards.webp (5×4) in Reihenfolge von art.js für acht Spezialisten, sechs Garnisonsgegner, Mauerwächter, Burgherr und vier Zitadellenherrscher. sites.webp (4×6) für acht Burgen und zit01–16. Karte, Burghof, Sperrhinweise und Kampf nutzen dieselben IDs. Torbogen bedeutet Durchbruch, Haken bedeutet Sieg. Sonderziel bleibt beim jeweiligen Kampf, damit Abbruch keinen späteren Sieg falsch zuordnet. Keine Änderung an Werten, Freischaltungen oder Datenformat.
- 18 Tests bestanden, node --check der geänderten Skripte. Lokales Chromium mit Spielskripten und Testdaten (Seed 81), 320/390/1280 px. Karte, Hex-Tipp, Abbrechen, Spezialist, Bastion und eroberte Zitadelle ohne horizontalen Überlauf. Keine Live-Kämpfe oder physischen Geräte. Zwei WebP zusammen 528 088 Bytes.

## Weiter am 31.12. um 08:00

1. Ausrüstung im Shop, Inventar und bei der Auswahl auf alle 115 IDs abgleichen. Gesichter auf Schmuck ausschließen.
2. Weltraum-Großanlagen, Stationen und Technik an shipyard.webp ausrichten. Hin- und Rückflug bewahren.
3. Ländergebäude, Handel und Diplomatie, Kaffeemobil, Café-Ausstattung und Personal, Forschung, Quiz, Erfolge, Kasse und Chat auf fehlende Motive und Bedien-Emojis prüfen. Avatare und Chattexte erhalten.
4. Mobil und breit testen, node --test tests/*.test.js, node --check und PR-Diff prüfen. Diese Übergabe pro Paket aktualisieren.
