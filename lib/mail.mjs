// Mailversand über Resend (EU-Region wählbar, AVV im Dienste-Register).
import { env, id, esc } from './util.mjs';
import { store } from './store.mjs';

export function mailBereit() { return !!env('RESEND_API_KEY') || env('MAIL_TESTMODUS') === '1'; }

export async function sende({ an, betreff, html, text, antwortAn, kopf = {}, idem }) {
  const absender = env('MAIL_ABSENDER') || 'Anam Cara <post@anam-cara.at>';
  if (env('MAIL_TESTMODUS') === '1') {
    const fehler = env('MAIL_TEST_FEHLER');
    if (fehler === '429quota') return { ok: false, status: 429, fehler: 'You have reached your daily quota', stopp: true };
    if (fehler === '401') return { ok: false, status: 401, fehler: 'API key is invalid', stopp: true };
    const s = await store();
    const tid = 'test-' + Date.now() + '-' + id(4);
    await s.setJSON('testpost/' + tid.slice(5), { an, betreff, html, text, kopf, idem, absender, antwortAn });
    return { ok: true, status: 200, id: tid };
  }
  const key = env('RESEND_API_KEY');
  if (!key) return { ok: false, status: 0, fehler: 'Kein Versanddienst eingerichtet (RESEND_API_KEY fehlt).' };
  const headers = { Authorization: 'Bearer ' + key, 'content-type': 'application/json' };
  if (idem) headers['Idempotency-Key'] = idem;
  const body = { from: absender, to: [an], subject: betreff, html, text, headers: kopf };
  if (antwortAn) body.reply_to = antwortAn;
  for (let versuch = 0; versuch < 3; versuch++) {
    let r;
    try { r = await fetch('https://api.resend.com/emails', { method: 'POST', headers, body: JSON.stringify(body) }); }
    catch (e) { if (versuch === 2) return { ok: false, status: 0, fehler: 'Netzwerkfehler: ' + e.message }; await warte(800 * (versuch + 1)); continue; }
    if (r.ok) { const j = await r.json().catch(() => ({})); return { ok: true, status: r.status, id: j.id || '' }; }
    const t = await r.text();
    const quota = /quota|limit/i.test(t) && r.status === 429;
    if ((r.status === 429 && !quota) || r.status >= 500) { if (versuch < 2) { await warte(1000 * (versuch + 1)); continue; } }
    return { ok: false, status: r.status, fehler: t.slice(0, 300), stopp: [401, 403].includes(r.status) || quota };
  }
  return { ok: false, status: 0, fehler: 'Unbekannter Fehler' };
}
// Zustellstand einer verschickten Mail (delivered, bounced, sent …) beim Versanddienst abfragen
export async function zustellstand(mid) {
  if (!mid) return null;
  if (env('MAIL_TESTMODUS') === '1') return env('MAIL_TEST_ZUSTAND') || 'delivered';
  if (!env('RESEND_API_KEY')) return null;
  const r = await fetch('https://api.resend.com/emails/' + encodeURIComponent(mid), { headers: { Authorization: 'Bearer ' + env('RESEND_API_KEY') } });
  if (!r.ok) return null;
  return (await r.json()).last_event || null;
}
const warte = ms => new Promise(r => setTimeout(r, ms));

// ---------- Mailgestaltung wie die Website: Mondnacht über den Klippen, Pergament, Glut ----------
// Nur Tabellen und Inline-Stile (Outlook, Gmail, Apple Mail); Schriften mit sicheren Ersatzschriften.
const F_ANZ = "Cormorant,'Cormorant Garamond',Georgia,'Times New Roman',serif";
const F_TXT = "'Alegreya Sans','Gill Sans','Segoe UI',Helvetica,Arial,sans-serif";
const C = { nacht: '#121C17', gruen: '#1D2E24', sand: '#F8F3EA', sandTief: '#E9E1D3', linie: '#D6C6AD', tinte: '#231F1B', weich: '#5A5047', glut: '#E8A066', kupfer: '#A4501A', mond: '#EFE4CF' };

// Knopf als Tabelle, damit er überall als Knopf erscheint (auch in Outlook)
function pille(href, t, art = 'glut') {
  const st = { glut: [C.kupfer, '#FFFFFF', C.kupfer], hell: ['transparent', C.mond, C.glut], gruen: [C.gruen, C.mond, C.gruen] }[art];
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="display:inline-table;margin:6px 4px"><tr><td style="border-radius:999px;background:${st[0]};border:1px solid ${st[2]}"><a href="${esc(href)}" style="display:inline-block;padding:13px 26px;font-family:${F_TXT};font-size:12px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:${st[1]};text-decoration:none;border-radius:999px">${esc(t)}</a></td></tr></table>`;
}

// Kontaktkarte unter Mails an Interessentinnen und Teilnehmerinnen: Anrufen, Frage stellen, Info-Call
export function kontaktKarte({ E = {}, seite, en = false, infocall = null, betreffFrage = '' }) {
  const tel = String(E.telefon || '').trim();
  const mail = String(E.email || 'office@anam-cara.at').trim();
  const frage = `mailto:${mail}?subject=${encodeURIComponent(betreffFrage || (en ? 'A question about Rooted & Wild' : 'Frage zu Rooted & Wild'))}`;
  const knoepfe = [
    tel ? pille('tel:' + tel.replace(/[^+\d]/g, ''), en ? 'Call us' : 'Anrufen', 'glut') : pille(seite + (en ? '/en/about#kennenlernen' : '/ueber-uns#kennenlernen'), en ? 'Request a call' : 'Rückruf vereinbaren', 'glut'),
    pille(frage, en ? 'Ask a question' : 'Frage stellen', 'hell'),
    infocall?.aktiv ? pille(seite + (en ? '/en/info-call' : '/infocall') + '#anmelden', en ? 'Free info call' : 'Zum Info-Call', 'hell') : '',
  ].join('');
  return `<tr><td style="background:${C.gruen};padding:38px 32px 34px;text-align:center">
  <table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:0 auto 18px"><tr>
    <td style="padding:0 6px"><img src="${seite}/assets/mail/sabine-rueland.png" width="76" height="76" alt="Sabine Rueland" style="display:block;border:0;width:76px;height:76px"></td>
    <td style="padding:0 6px"><img src="${seite}/assets/mail/nina-walcher.png" width="76" height="76" alt="Nina Walcher" style="display:block;border:0;width:76px;height:76px"></td>
  </tr></table>
  <p style="margin:0 0 8px;font-family:${F_TXT};font-size:11px;font-weight:700;letter-spacing:.3em;text-transform:uppercase;color:${C.glut}">${en ? 'Questions? We are here for you' : 'Fragen? Wir sind für dich da'}</p>
  <p style="margin:0 0 10px;font-family:${F_ANZ};font-size:28px;line-height:1.2;font-weight:300;color:${C.mond}">${en ? 'Sabine &amp; Nina' : 'Sabine &amp; Nina'}</p>
  <p style="margin:0 auto 20px;max-width:420px;font-family:${F_TXT};font-size:15px;line-height:1.6;color:rgba(239,228,207,.78);color:#CFC6B4">${infocall?.aktiv ? (en ? 'Call us, write to us or join our free info call on Zoom – whatever suits you best.' : 'Ruf uns an, schreib uns oder komm zu unserem kostenlosen Info-Call auf Zoom – ganz wie es dir lieber ist.') : (en ? 'Call us or write to us – whatever suits you best. We are happy to help.' : 'Ruf uns an oder schreib uns – ganz wie es dir lieber ist. Wir sind gerne für dich da.')}</p>
  <div>${knoepfe}</div>
  ${tel ? `<p style="margin:18px 0 0;font-family:${F_TXT};font-size:14px;color:#CFC6B4"><a href="tel:${esc(tel.replace(/[^+\d]/g, ''))}" style="color:${C.glut};text-decoration:none">${esc(tel)}</a> · <a href="mailto:${esc(mail)}" style="color:${C.glut};text-decoration:none">${esc(mail)}</a></p>` : `<p style="margin:18px 0 0;font-family:${F_TXT};font-size:14px"><a href="mailto:${esc(mail)}" style="color:${C.glut};text-decoration:none">${esc(mail)}</a></p>`}
</td></tr>`;
}

export function rahmen(inhaltHtml, seite, fuss = '', { karte = '', en = false } = {}) {
  // Anrede („Liebe …,“) als Zeile in der Anzeigeschrift
  const inhalt = inhaltHtml.replace(/^<p style="margin:0 0 14px">((?:Liebe|Lieber|Liebe\/r|Hallo|Dear|Hello)[^<]{0,60},)<\/p>/, `<p style="margin:0 0 18px;font-family:${F_ANZ};font-size:26px;line-height:1.25;font-weight:300;color:${C.gruen}">$1</p>`);
  const mitGruss = inhalt.replace(/<p style="margin:0 0 14px">((?:Herzlich|Herzliche Grüße|Alles Liebe|Warm wishes|Warm regards|Bring gerne[^<]*?|Wir freuen uns auf dich\.)[^<]{0,80}(?:<br>[^<]{0,60})?)<\/p>(?![^]*<p)/, `<p style="margin:22px 0 6px;font-family:${F_ANZ};font-size:21px;line-height:1.4;font-style:italic;font-weight:300;color:${C.gruen}">$1</p>`);
  return `<!doctype html><html lang="${en ? 'en' : 'de'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"><title>Anam Cara</title><style>
@font-face{font-family:Cormorant;src:url(${seite}/assets/fonts/cormorant-latin-300-normal.woff2) format('woff2');font-weight:300}
@font-face{font-family:'Alegreya Sans';src:url(${seite}/assets/fonts/alegreya-sans-latin-400-normal.woff2) format('woff2');font-weight:400}
@font-face{font-family:'Alegreya Sans';src:url(${seite}/assets/fonts/alegreya-sans-latin-700-normal.woff2) format('woff2');font-weight:700}
:root{color-scheme:light only}
a{color:${C.kupfer}}
@media (max-width:620px){.ac-innen{padding:30px 22px 8px!important}}
</style></head><body style="margin:0;padding:0;background:${C.sandTief};-webkit-text-size-adjust:100%">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.sandTief}"><tr><td align="center" style="padding:24px 10px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:${C.sand};border-collapse:collapse">
<tr><td style="background:${C.nacht};padding:0;line-height:0"><a href="${seite}${en ? '/en/' : '/'}" style="text-decoration:none"><img src="${seite}/assets/mail/kopf.jpg" width="600" height="280" alt="Anam Cara · Soul Sisters Gatherings" style="display:block;width:100%;max-width:600px;height:auto;border:0;background:${C.nacht};color:${C.mond};font-family:${F_ANZ};font-size:28px;text-align:center"></a></td></tr>
<tr><td style="background:${C.nacht};height:3px;line-height:3px;font-size:0;padding:0"><div style="height:1px;margin:0 32px;background:${C.glut};opacity:.6;font-size:0;line-height:0">&nbsp;</div></td></tr>
<tr><td class="ac-innen" style="padding:40px 44px 14px;font-family:${F_TXT};font-size:17px;line-height:1.65;color:${C.tinte}">${mitGruss}</td></tr>
<tr><td align="center" style="padding:6px 0 34px"><img src="${seite}/assets/mail/mond.png" width="28" height="28" alt="" style="display:block;border:0;width:28px;height:28px;margin:0 auto"></td></tr>
${karte}
<tr><td style="background:${C.nacht};padding:28px 32px 30px;text-align:center">
  <p style="margin:0 0 10px;font-family:${F_TXT};font-size:10px;font-weight:700;letter-spacing:.32em;text-transform:uppercase;color:${C.glut}">Sabine Rueland &amp; Nina Walcher · Anam Cara</p>
  <p style="margin:0;font-family:${F_TXT};font-size:13px;line-height:1.8;color:#A9A08F">
    <a href="${seite}${en ? '/en/retreats/irland-2027' : '/retreats/irland-2027'}" style="color:${C.mond};text-decoration:none">Rooted &amp; Wild 2027</a> &nbsp;·&nbsp;
    <a href="${seite}${en ? '/en/ireland' : '/irland'}" style="color:${C.mond};text-decoration:none">${en ? 'Why Ireland' : 'Warum Irland'}</a> &nbsp;·&nbsp;
    <a href="${seite}${en ? '/en/' : '/'}" style="color:${C.mond};text-decoration:none">anam-cara.at</a> &nbsp;·&nbsp;
    <a href="${seite}${en ? '/en/imprint' : '/impressum'}" style="color:#A9A08F;text-decoration:none">${en ? 'Imprint' : 'Impressum'}</a></p>
</td></tr>
</table>${fuss}</td></tr></table></body></html>`;
}
export const absatz = t => `<p style="margin:0 0 14px">${esc(t)}</p>`;
export const knopf = (href, t) => `<p style="margin:24px 0">${pille(href, t, 'glut')}</p>`;
