// Anmeldung, Sitzungen und Rechteprüfung – ausschließlich serverseitig.
// Rechtematrix:  öffentlich → nur Formulare/Seiten · teilnehmerin → eigener Bereich, eigene Reisen
//                admin → Verwaltung komplett. Jede /api/v/*-Route verlangt admin.
import { signieren, pruefen, cookies, json, env, kennwortOk, id, sha } from './util.mjs';
import { konto, konten, kontoNachKennung, fehlversuch, gesperrt, sperreAufheben, codeSetzen, codePruefen, kontoSpeichern, protokoll } from './daten.mjs';
import { sende, rahmen, absatz, mailBereit } from './mail.mjs';
import { store } from './store.mjs';

const COOKIE = 'ac_s';
const DAUER = { admin: 12 * 3600e3, teilnehmerin: 14 * 864e5 };

export function sitzungsCookie(k) {
  const exp = Date.now() + DAUER[k.rolle];
  const t = signieren({ k: k.id, v: k.sitzungVersion || 1, r: k.rolle, exp });
  const sicher = env('DEV_STORE_DIR') ? '' : '; Secure';
  return `${COOKIE}=${encodeURIComponent(t)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${Math.floor(DAUER[k.rolle] / 1000)}${sicher}`;
}
export const abmeldeCookie = () => `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${env('DEV_STORE_DIR') ? '' : '; Secure'}`;

export async function wer(req) {
  const t = cookies(req)[COOKIE];
  const s = pruefen(t);
  if (!s) return null;
  const k = await konto(s.k);
  if (!k || k.aktiv === false || (k.sitzungVersion || 1) !== s.v || k.rolle !== s.r) return null;
  return k;
}

// Liefert Konto oder fertige Fehlerantwort
// Solange das Startkennwort nicht ersetzt ist, ist nur der Kennwortwechsel erlaubt (opt.frei).
export async function brauche(req, rolle, opt = {}) {
  const k = await wer(req);
  if (!k) return { fehler: json({ fehler: 'Bitte melde dich an.' }, 401) };
  if (k.kennwortAendern && !opt.frei) return { fehler: json({ fehler: 'Bitte lege zuerst dein eigenes Kennwort fest.', kennwortAendern: true }, 403) };
  if (rolle === 'admin' && k.rolle !== 'admin') return { fehler: json({ fehler: 'Kein Zugriff.' }, 403) };
  return { k };
}

// Schritt 1: Kennwort. Schritt 2: Einmalcode per SMS (seven.io) oder E-Mail.
// Verwaltungskonten (Auftrag 03.12.2026): je ein eigener Zugang für Nina, Sabine und Jürgen statt des
// gemeinsamen Kontos „schladming“. Startkennwort für alle: das vereinbarte Erstkennwort (nur der scrypt-Hash
// steht hier). Nach der ersten Anmeldung muss jede ihr/sein eigenes Kennwort festlegen (kennwortAendern).
// Der Anmeldecode geht an die jeweilige E-Mail-Adresse. Läuft genau einmal (Merker in der Ablage).
const VERWALTUNG = [
  { benutzer: 'nina', name: 'Nina', email: 'hallo@ursprung.events', hash: 'scrypt$f313fc909c309a70aab30614ddee476b$a4cb0d46ae3ca5ce0710a10944f3967090f427bc9ccd412885e20c1b23f023747460c6aef5acf13aa85555d979ae5543fe9540b17ecd3d15e9a3b92d13935b1f' },
  { benutzer: 'sabine', name: 'Sabine', email: 'srueland@gmail.com', hash: 'scrypt$c23f914b6a4c46925bb98138206c7d53$ddade6b53e09a3a8cc1ba0f628eb22ce88371e37299d551f32d549cf5e58e7f8031c65962426f515f2c28b8e41c02aa3a4a290f429b5156ca609e81b27f8016b' },
  { benutzer: 'juergen', name: 'Jürgen', email: 'juergen.kruckenfellner@gmail.com', hash: 'scrypt$20332a07c1b3903c552736cb8c8b920f$ddd2ae76ccd617f41c7f1ac6a9875346e5085f6189b0202bbc94611be181db2a1b340b3c8f1fd9f164b09aef4c6ea27f1b6e5d3a00fdb6db24cdd88a227385bb' },
];
export async function verwaltungAnlegen() {
  const s = await store();
  if (await s.getJSON('system/konten-3')) return;
  const alle = await konten();
  const genutzt = new Set();
  for (const v of VERWALTUNG) {
    const da = alle.find(x => !genutzt.has(x) && (x.benutzer === v.benutzer || x.email === v.email));
    const k = da || { id: id(9), telefon: '', angelegt: new Date().toISOString(), sitzungVersion: 0 };
    genutzt.add(k);
    Object.assign(k, { rolle: 'admin', name: v.name, benutzer: v.benutzer, email: v.email, hash: v.hash, aktiv: true, kennwortAendern: true, sitzungVersion: (k.sitzungVersion || 0) + 1 });
    await kontoSpeichern(k);
  }
  // Das bisherige gemeinsame Konto „schladming“ wird gesperrt (nicht gelöscht – jederzeit wieder aktivierbar).
  const alt = alle.find(x => x.benutzer === 'schladming' && !genutzt.has(x));
  if (alt) { alt.aktiv = false; alt.sitzungVersion = (alt.sitzungVersion || 1) + 1; await kontoSpeichern(alt); }
  await s.setJSON('system/konten-3', { zeit: new Date().toISOString(), schladmingGesperrt: !!alt });
  await protokoll('System', 'Verwaltungskonten nina, sabine, juergen angelegt' + (alt ? '; Konto „schladming“ gesperrt' : ''));
}

export async function anmelden(email, kennwort, ip, seite) {
  const mail = String(email || '').toLowerCase().trim();
  const sperrMail = 'm:' + mail, sperrIp = 'i:' + ip;
  const bis = Math.max(await gesperrt(sperrMail), await gesperrt(sperrIp));
  if (bis) return json({ fehler: `Zu viele Versuche. Bitte warte ${Math.ceil((bis - Date.now()) / 60000)} Minuten.` }, 429);
  await verwaltungAnlegen();
  const k = await kontoNachKennung(mail);
  // Immer gleich lange rechnen, damit nicht erkennbar ist, ob es die Adresse gibt
  const ok = kennwortOk(String(kennwort || ''), k?.hash || 'scrypt$00$' + '0'.repeat(128));
  if (!k || !ok || k.aktiv === false) {
    await fehlversuch(sperrMail); await fehlversuch(sperrIp);
    return json({ fehler: 'Anmeldename oder Kennwort stimmen nicht.' }, 403);
  }
  await sperreAufheben(sperrMail);
  // Ohne hinterlegte E-Mail oder Handynummer kann kein Code zugestellt werden → direkt anmelden.
  // Sobald in den Einstellungen eine E-Mail-Adresse steht, ist der Anmeldecode automatisch aktiv.
  // Code nur verlangen, wenn er auch zugestellt werden kann (E-Mail-Dienst eingerichtet oder SMS mit Nummer).
  const smsMoeglich = !!(k.telefon && env('SEVEN_API_KEY'));
  const mailMoeglich = !!(k.email && mailBereit());
  if (env('ZF_AUS') === '1' || k.codeAus || (!smsMoeglich && !mailMoeglich)) return json({ ok: true, rolle: k.rolle, kennwortAendern: !!k.kennwortAendern }, 200, { 'set-cookie': sitzungsCookie(k) });
  const code = String(Math.floor(100000 + Math.random() * 900000));
  await codeSetzen(k.id, code);
  const weg = await codeSenden(k, code, seite);
  if (!weg.ok) return json({ fehler: k.email ? 'Der Anmeldecode konnte nicht verschickt werden. ' + (weg.fehler || '') : 'Für dieses Konto ist keine E-Mail-Adresse für den Anmeldecode hinterlegt.' }, 503);
  const ticket = signieren({ k: k.id, z: 'code', exp: Date.now() + 10 * 60e3 });
  return json({ schritt: 'code', ticket, weg: weg.weg });
}

export async function codeBestaetigen(ticket, code, ip) {
  const t = pruefen(ticket);
  if (!t || t.z !== 'code') return json({ fehler: 'Die Anmeldung ist abgelaufen. Bitte noch einmal beginnen.' }, 403);
  if (await gesperrt('i:' + ip)) return json({ fehler: 'Zu viele Versuche. Bitte später erneut.' }, 429);
  const ok = await codePruefen(t.k, code);
  if (!ok) { await fehlversuch('i:' + ip); return json({ fehler: 'Der Code stimmt nicht oder ist abgelaufen.' }, 403); }
  const k = await konto(t.k);
  if (!k || k.aktiv === false) return json({ fehler: 'Kein Zugriff.' }, 403);
  k.letzteAnmeldung = new Date().toISOString(); await kontoSpeichern(k);
  await protokoll(k.email, 'Anmeldung (' + k.rolle + ')');
  return json({ ok: true, rolle: k.rolle, kennwortAendern: !!k.kennwortAendern }, 200, { 'set-cookie': sitzungsCookie(k) });
}

async function codeSenden(k, code, seite) {
  if (!k.email && !(k.telefon && env('SEVEN_API_KEY'))) return { ok: false, weg: 'keiner' };
  const nummer = (k.telefon || '').replace(/[^\d+]/g, '');
  if (nummer && env('SMS_ANBIETER') === 'seven' && env('SEVEN_API_KEY')) {
    try {
      const r = await fetch('https://gateway.seven.io/api/sms', {
        method: 'POST', headers: { 'X-Api-Key': env('SEVEN_API_KEY'), 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ to: nummer, text: `Ihr Anam-Cara-Anmeldecode: ${code} (10 Minuten gültig)`, from: (env('SMS_ABSENDER') || 'AnamCara').slice(0, 11) }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok && String(j.success) === '100') return { ok: true, weg: 'sms' };
    } catch {}
    // Ersatzweg E-Mail
  }
  const html = rahmen(absatz(`Hallo ${k.name || ''},`) + absatz('dein Anmeldecode für Anam Cara lautet:') +
    `<p style="font-size:30px;letter-spacing:6px;font-family:Georgia,serif;color:#2F4A3A;margin:8px 0 18px">${code}</p>` +
    absatz('Der Code gilt 10 Minuten. Wenn du dich nicht anmelden wolltest, kannst du diese Nachricht ignorieren.'), seite);
  const r = await sende({ an: k.email, betreff: `Anmeldecode ${code}`, html, text: `Dein Anmeldecode: ${code} (10 Minuten gültig)` });
  return { ok: r.ok, weg: 'mail', fehler: r.fehler };
}

export function neueEinladung(k) {
  const tok = id(18);
  k.einladung = sha(tok);              // nur der Hash wird gespeichert
  k.einladungBis = Date.now() + 14 * 864e5;
  return tok;
}
