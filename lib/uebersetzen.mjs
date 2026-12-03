// Automatische Übersetzung Deutsch ⇄ Englisch – kostenlos.
// 1. Wenn DEEPL_API_KEY gesetzt ist (z. B. DeepL API Free, 500.000 Zeichen/Monat gratis): DeepL.
// 2. Sonst MyMemory (Translated srl, Italien/EU): ohne Schlüssel, ohne Konto, kostenlos.
//    Mit hinterlegter Kontakt-Mail (UEBERSETZUNG_MAIL) gilt ein Tageskontingent von 50.000 Zeichen.
//    Pro Anfrage höchstens ~500 Zeichen → längere Texte werden an Absätzen/Sätzen geteilt.
// Übersetzt werden nur Website-Texte (keine personenbezogenen Daten).
import { env } from './util.mjs';

export const uebersetzungDienst = () => env('DEEPL_API_KEY') ? 'DeepL' : 'MyMemory (kostenlos)';

async function deepl(text, nach) {
  const key = env('DEEPL_API_KEY');
  const r = await fetch(key.endsWith(':fx') ? 'https://api-free.deepl.com/v2/translate' : 'https://api.deepl.com/v2/translate', {
    method: 'POST', headers: { Authorization: 'DeepL-Auth-Key ' + key, 'content-type': 'application/json' },
    body: JSON.stringify({ text: [text], target_lang: nach === 'de' ? 'DE' : 'EN-GB', source_lang: nach === 'de' ? 'EN' : 'DE' }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error('DeepL: ' + (j.message || r.status));
  return j.translations?.[0]?.text || '';
}

// Text in Stücke ≤ max Zeichen teilen, ohne Sätze zu zerreißen
function stuecke(text, max = 480) {
  const saetze = text.match(/[^.!?…]+[.!?…]+["“”»«)]*\s*|[^.!?…]+$/g) || [text];
  const aus = []; let akt = '';
  for (let s of saetze) {
    while (s.length > max) { // sehr langer Satz ohne Punkt: an Leerzeichen teilen
      const cut = s.lastIndexOf(' ', max) > 50 ? s.lastIndexOf(' ', max) : max;
      if (akt) { aus.push(akt); akt = ''; }
      aus.push(s.slice(0, cut)); s = s.slice(cut);
    }
    if ((akt + s).length > max) { aus.push(akt); akt = ''; }
    akt += s;
  }
  if (akt) aus.push(akt);
  return aus;
}

const decode = s => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

async function mymemory(text, nach) {
  const paar = nach === 'de' ? 'en|de' : 'de|en';
  const mail = env('UEBERSETZUNG_MAIL') || 'office@anam-cara.at';
  const teil = async t => {
    const kern = t.trim(); if (!kern) return t;
    const vorn = t.match(/^\s*/)[0], hinten = t.match(/\s*$/)[0];
    const u = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(kern)}&langpair=${paar}&de=${encodeURIComponent(mail)}`;
    const r = await fetch(u, { headers: { accept: 'application/json' } });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || Number(j.responseStatus) !== 200) throw new Error(j.responseDetails || 'Übersetzungsdienst nicht erreichbar');
    return vorn + decode(j.responseData?.translatedText || kern) + hinten;
  };
  // Absatzweise, Markdown-Überschriften (## …) und Aufzählungszeichen bleiben erhalten
  const zeilen = text.split('\n'); const aus = [];
  for (const z of zeilen) {
    const m = z.match(/^(\s*(?:#{1,6}\s+|[-*•]\s+|\d+\.\s+)?)(.*)$/);
    if (!m[2].trim()) { aus.push(z); continue; }
    let erg = '';
    for (const s of stuecke(m[2])) erg += await teil(s);
    aus.push(m[1] + erg);
  }
  return aus.join('\n');
}

export async function uebersetzen(text, nach = 'en') {
  const t = String(text || '').slice(0, 8000);
  if (!t.trim()) return '';
  if (env('DEEPL_API_KEY')) { try { return await deepl(t, nach); } catch { /* weiter mit dem Gratisdienst */ } }
  return mymemory(t, nach);
}
