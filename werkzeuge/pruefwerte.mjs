/* Berechnet die Prüfwerte für assets/app.js. Aufruf: node werkzeuge/pruefwerte.mjs
   Die Passwörter werden nur eingelesen und nirgends gespeichert. */
import { createInterface } from 'node:readline/promises';
import { pbkdf2Sync } from 'node:crypto';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../assets/app.js', import.meta.url), 'utf8');
const salz = app.match(/PRUEF_SALZ = '([^']+)'/)[1], runden = Number(app.match(/PRUEF_RUNDEN = (\d+)/)[1]);
const einheitlich = pw => pw.normalize('NFC').replace(/\s+/g, '').toLowerCase();   // wie in app.js
const wert = pw => pbkdf2Sync(einheitlich(pw), salz, runden, 32, 'sha256').toString('hex');

const rl = createInterface({ input: process.stdin, output: process.stderr });
const zeilen = rl[Symbol.asyncIterator]();
const frage = async text => { process.stderr.write(text); return (await zeilen.next()).value ?? ''; };
const schueler = await frage('Passwort Schülermodus: '), lehrer = await frage('Passwort Lehrermodus: ');
rl.close();
if (!einheitlich(schueler) || !einheitlich(lehrer) || einheitlich(schueler) === einheitlich(lehrer)) {
  console.error('Bitte zwei verschiedene Passwörter eingeben.'); process.exit(1);
}
console.log(`  schueler: '${wert(schueler)}',\n  lehrer: '${wert(lehrer)}'`);
