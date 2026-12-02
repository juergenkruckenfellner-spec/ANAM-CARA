// Öffentliche Seiten, Bilder, Sitemap und llms.txt
import { inhalt, retreats, bilder, stimmen, datei } from '../../lib/daten.mjs';
import * as S from '../../lib/seiten.mjs';
import { impressum, datenschutz } from '../../lib/recht.mjs';
import { seitenUrl, esc, zeitraum, SICHERHEIT } from '../../lib/util.mjs';
import { musikVon } from '../../lib/inhalt-standard.mjs';
import { fotosEigeneTauschen, datenNachpflegen, impressionenUndBogen, sabinePortraet, neueBildplaetze } from '../../lib/fotowechsel.mjs';
const musikCache = new Map();

const KOPF = {
  ...SICHERHEIT,
  'content-type': 'text/html; charset=utf-8',
  'cache-control': 'public, max-age=0, must-revalidate',
  'netlify-cdn-cache-control': 'public, durable, s-maxage=3600, stale-while-revalidate=86400',
  'netlify-cache-tag': 'seiten',
  'netlify-vary': 'query=_',
};

export default async (req) => {
  const u = new URL(req.url);
  let pfad = u.pathname.replace(/\/+$/, '') || '/';
  if (pfad === '/en') pfad = '/en/';

  // Bilder aus dem Speicher (Originale; Netlify Image CDN verkleinert)
  if (pfad.startsWith('/bild/')) {
    const fid = pfad.slice(6).replace(/[^\w-]/g, '');
    const bl = await bilder();
    if (!bl.find(b => b.id === fid)) return new Response('Nicht gefunden', { status: 404 });
    const { buf, meta } = await datei('bild', fid);
    if (!buf) return new Response('Nicht gefunden', { status: 404 });
    return new Response(buf, { headers: { ...SICHERHEIT, 'content-type': meta?.typ || 'image/jpeg', 'cache-control': 'public, max-age=31536000, immutable' } });
  }

  // Eigene Ritual-Musik: Teile zusammensetzen, Bereichsanfragen (Range) für Safari/iPhone beantworten
  if (pfad.startsWith('/musik/')) {
    const mid = pfad.slice(7).replace(/[^\w-]/g, '');
    const M = musikVon((await inhalt()).einstellungen);
    if (!M.datei || M.datei !== mid) return new Response('Nicht gefunden', { status: 404 });
    let ganz = musikCache.get(mid);
    if (!ganz) {
      const teile = [];
      for (let n = 0; n < M.teile; n++) { const { buf } = await datei('musik', `${mid}-${n}`); if (!buf) return new Response('Nicht gefunden', { status: 404 }); teile.push(Buffer.from(buf)); }
      ganz = Buffer.concat(teile); musikCache.clear(); musikCache.set(mid, ganz);
    }
    const kopf = { ...SICHERHEIT, 'content-type': M.typ || 'audio/mpeg', 'accept-ranges': 'bytes', 'cache-control': 'public, max-age=31536000, immutable' };
    const rg = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
    if (rg) {
      let a = rg[1] === '' ? Math.max(0, ganz.length - Number(rg[2])) : Number(rg[1]);
      let e = rg[1] !== '' && rg[2] !== '' ? Math.min(Number(rg[2]), ganz.length - 1) : ganz.length - 1;
      if (a >= ganz.length || a > e) return new Response(null, { status: 416, headers: { ...kopf, 'content-range': `bytes */${ganz.length}` } });
      return new Response(ganz.subarray(a, e + 1), { status: 206, headers: { ...kopf, 'content-range': `bytes ${a}-${e}/${ganz.length}`, 'content-length': String(e - a + 1) } });
    }
    return new Response(ganz, { headers: { ...kopf, 'content-length': String(ganz.length) } });
  }

  try { await fotosEigeneTauschen([seitenUrl(req), u.origin, process.env.URL]); } catch (e) { console.error('Eigene Fotos', e.message); }
  try { await datenNachpflegen(); await impressionenUndBogen(); await sabinePortraet([seitenUrl(req), u.origin, process.env.URL]); await neueBildplaetze(); } catch (e) { console.error('Nachpflegen', e.message); }
  const [i, rs, bl, st] = await Promise.all([inhalt(), retreats(), bilder(), stimmen()]);
  const url = seitenUrl(req);
  const l = pfad === '/en/' || pfad.startsWith('/en/') ? 'en' : 'de';
  const ctx = { l, i, rs, url, bilder: bl, stimmen: st, bildNach: bid => bid ? bl.find(b => b.id === bid) : null };
  const R = S.ROUTEN;
  const ok = html => new Response(html, { headers: KOPF });

  if (pfad === '/sitemap.xml') return sitemap(ctx);
  if (pfad === '/llms.txt') return llms(ctx);
  if (pfad === '/infocall.ics') {
    const c = { ...ctx, l: u.searchParams.get('lang') === 'en' ? 'en' : 'de' };
    if (!S.infocallDaten(c).start) return new Response('Kein Termin', { status: 404 });
    return new Response(S.infocallIcs(c), { headers: { ...KOPF, 'content-type': 'text/calendar; charset=utf-8', 'content-disposition': 'attachment; filename="anam-cara-infocall.ics"', 'netlify-cache-tag': 'seiten' } });
  }

  const treffer = Object.entries(R).find(([, v]) => v[l] === pfad || (v[l] === '/en/' && pfad === '/en/'));
  if (treffer) {
    const k = treffer[0];
    if (k === 'start') return ok(S.startseite(ctx));
    if (k === 'retreats') return ok(S.retreatsSeite(ctx));
    if (k === 'ueber') return ok(S.ueberSeite(ctx));
    // Kennenlernen ist jetzt ein Abschnitt auf „Über uns“ – alte Adresse dauerhaft umleiten
    if (k === 'kennen') return new Response(null, { status: 301, headers: { ...KOPF, location: S.kennenPfad(l) } });
    if (k === 'irland') return ok(S.irlandSeite(ctx));
    if (k === 'infocall') return ok(S.infocallSeite(ctx));
    if (k === 'kontakt' || k === 'warte') return ok(S.formularSeite(ctx, k));
    if (k === 'galerie' && i.einstellungen.abschnitte.galerie) return ok(S.galerieSeite(ctx));
    if (k === 'impressionen' && S.impressionenBilder(ctx).length) return ok(S.impressionenSeite(ctx));
    if (k === 'impressum') return ok(S.rechtsSeite(ctx, 'impressum', impressum(i, l, S.fotografen(ctx))));
    if (k === 'datenschutz') return ok(S.rechtsSeite(ctx, 'datenschutz', datenschutz(i, l)));
    if (k === 'nlBest' || k === 'nlAb') return new Response(S.nlSeite(ctx, k === 'nlBest' ? 'best' : 'ab', u.searchParams.get('t') || ''), { headers: { ...KOPF, 'netlify-cdn-cache-control': 'no-store' } });
  }
  const m = pfad.match(/^\/(?:en\/)?retreats\/([\w-]+)$/);
  if (m) {
    const r = rs.find(x => x.slug === m[1] && x.veroeffentlicht);
    if (r) return ok(S.retreatSeite(ctx, r));
  }
  return new Response(S.nichtGefunden(ctx), { status: 404, headers: { ...KOPF, 'netlify-cdn-cache-control': 'public, s-maxage=300' } });
};

function sitemap(ctx) {
  const { url, rs, i } = ctx; const R = S.ROUTEN;
  const keys = ['start', 'retreats', 'irland', 'impressionen', 'ueber', ...(S.infocallDaten(ctx).aktiv ? ['infocall'] : []), 'warte', 'kontakt', 'impressum', 'datenschutz', ...(i.einstellungen.abschnitte.galerie ? ['galerie'] : [])];
  const eintrag = (de, en) => ['de', 'en'].map(l => `<url><loc>${url}${l === 'de' ? de : en}</loc><xhtml:link rel="alternate" hreflang="de-AT" href="${url}${de}"/><xhtml:link rel="alternate" hreflang="en" href="${url}${en}"/></url>`).join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${keys.map(k => eintrag(R[k].de, R[k].en)).join('\n')}
${rs.filter(r => r.veroeffentlicht).map(r => eintrag(S.retreatPfad(r.slug, 'de'), S.retreatPfad(r.slug, 'en'))).join('\n')}
</urlset>`;
  return new Response(xml, { headers: { ...KOPF, 'content-type': 'application/xml; charset=utf-8' } });
}

// llms.txt: kompakte, zitierfähige Zusammenfassung für KI-Assistenten (GEO)
function llms(ctx) {
  const { url, rs, i } = ctx; const T = i.texte.de; const E = i.einstellungen;
  const k = S.kommende(rs);
  const txt = `# Anam Cara – Retreats für Frauen

> ${T['seo.start.beschreibung']}

Anam Cara (gälisch für „Seelenfreundin") veranstaltet Retreats für Frauen. Gastgeberinnen: ${E.personen}. Sitz: ${(E.adressen || []).join('; ')} (Steiermark, Österreich). Reiseveranstalter und Buchung: ${E.veranstalter}.

## Zielgruppe
- ${T['fuerwen.1']}
- ${T['fuerwen.2']}
- ${T['fuerwen.3']}

## Termine
${k.map(r => `- [${r.titel.de}${r.untertitel?.de ? ' – ' + r.untertitel.de : ''}](${url}${S.retreatPfad(r.slug, 'de')}): ${zeitraum(r.von, r.bis, 'de')}, ${r.ort.de}. Status: ${r.status}. Gruppe: ${r.plaetze || 'begrenzt'} Frauen. ${r.kurz.de}${S.preisStufen(r).length ? ' Preise: ' + S.preisStufen(r).map(x => `${x.name} ${x.betrag} €${x.bis ? ' (bis ' + x.bis + ')' : ''}${x.vorbei ? ' – abgelaufen' : ''}`).join('; ') + '.' : ' Preis: ' + r.preis.de + '.'} Enthalten: ${String(r.leistungen?.de || '').split(/\n\s*\n/)[0].split('\n').filter(Boolean).join(', ')}.`).join('\n') || '- Neue Termine in Planung.'}
${(() => { const C = S.infocallDaten(ctx); return C.aktiv ? `\n## Kostenloser Info-Zoom-Call\n- ${C.tag}, ${C.uhr} (Wiener Zeit), ${C.dauer} Minuten. ${C.text.de} Anmeldung: ${url}/infocall\n` : ''; })()}
## Warum Irland
${T['irland.lead']}

## Häufige Fragen
${Array.from({ length: 14 }, (_, n) => n + 1).filter(n => T[`faq.${n}.f`] && T[`faq.${n}.a`]).map(n => `- ${T[`faq.${n}.f`]} ${T[`faq.${n}.a`]}`).join('\n')}

## Seiten
- [Retreats & Termine](${url}/retreats)
- [Warum Irland](${url}/irland)
- [Über Sabine & Nina, kostenloses Kennenlerngespräch](${url}/ueber-uns)
- [Info-Zoom-Call](${url}/infocall)
- [Vormerkung für neue Reisen](${url}/vormerken)
- [Kontakt](${url}/kontakt)
- [English version](${url}/en/)
`;
  return new Response(txt, { headers: { ...KOPF, 'content-type': 'text/plain; charset=utf-8' } });
}

export const config = {
  path: ['/', '/en', '/en/*', '/retreats', '/retreats/*', '/ueber-uns', '/kennenlernen', '/irland', '/infocall', '/infocall.ics', '/vormerken', '/kontakt', '/galerie', '/impressionen',
    '/impressum', '/datenschutz', '/newsletter/*', '/bild/*', '/musik/*', '/sitemap.xml', '/llms.txt'],
};
