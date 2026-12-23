# Chemie-Animationen

Statische Lernplattform (nur HTML, CSS, JavaScript) für interaktive Animationen im Chemieunterricht der Sek I (KLP NRW Gymnasium).

## Aufbau

- `index.html` – Startseite mit Kacheln je Fach
- `chemie/index.html` – Gasbrenner und Inhaltsfelder IF1 bis IF10
- `chemie/gasbrenner/` – erste Animation (Flamme erkunden, Anzünden üben)
- `biologie/index.html` – Platzhalter
- `assets/style.css` – gemeinsames Design (nur Systemschriften)
- `assets/app.js` – Passwortabfrage, Schüler- und Lehrermodus, Vollbild
- `impressum.html` – Impressum und Datenschutz (Lücken noch ausfüllen)
- `manifest.webmanifest`, `assets/icons/` – Symbol für den Home-Bildschirm

## Passwörter

Es gibt ein Passwort für den Schülermodus (öffnet die Website, das Gerät merkt es sich) und eines für den Lehrermodus (blendet Lösungen und Hinweise ein, gilt bis der Browser geschlossen wird). Beide stehen nur als Prüfwert in `assets/app.js`.
Ändern: `node werkzeuge/pruefwerte.mjs` starten, beide Passwörter eingeben und die ausgegebenen Zeilen in `assets/app.js` bei `PRUEFWERTE` einsetzen.
Das ist ein einfacher Sichtschutz im Browser, kein echter Schutz.

## Veröffentlichen

GitHub Pages aus dem Branch `main`, Ordner `/ (root)`. Es gibt keinen Build-Schritt, keine Datenbank und keine externen Abhängigkeiten. Alle Verweise sind relativ, die Seite läuft daher auch in einem Unterordner.
Zum lokalen Testen: im Ordner `python3 -m http.server` starten und `http://localhost:8000` öffnen.

## Design „Laborheft“

Karopapier, Überschriften in Kalam (Handschrift), Fließtext in Source Sans 3, Textmarker-Gelb, Chemie in gedämpftem Tintenblau, Biologie in Moosgrün, Mathematik in kräftigem Tintenblau mit Schwarz wie auf den Arbeitsblättern. Lehrerinhalte erscheinen wie Rotstift-Korrekturen.
Die Schriften liegen in `assets/fonts/` (SIL Open Font License, Lizenztexte daneben), es wird nichts von Google geladen.
