// Alle Schnittstellen unter /api/*. Rechte werden hier serverseitig geprüft (siehe lib/auth.mjs).
import * as D from '../../lib/daten.mjs';
import { SICHERHEIT, json, esc, id, sha, jetzt, emailOk, kurz, herkunftOk, seitenUrl, signieren, pruefen, geheimnisBereit, hashKennwort, kennwortOk, kennwortRegel, env, zeitraum } from '../../lib/util.mjs';
import { brauche, anmelden, codeBestaetigen, sitzungsCookie, abmeldeCookie, neueEinladung, wer, verwaltungAnlegen } from '../../lib/auth.mjs';
import { sende, rahmen, absatz, knopf, mailBereit, kontaktKarte } from '../../lib/mail.mjs';
import { portion, briefHtml, abmeldeLink, signatur } from '../../lib/nl.mjs';
import { FELDER, musikVon, laufbandVon, tempoVon, infocallVon } from '../../lib/inhalt-standard.mjs';
import { ROUTEN, retreatPfad, STANDARD_BILDER, PLATZ_STANDARD, IMPRESSIONEN_STANDARD, BOGEN_STANDARD, infocallDaten } from '../../lib/seiten.mjs';
import crypto from 'node:crypto';
import * as B from '../../lib/buchhaltung.mjs';
import { fotosEigeneTauschen, datenNachpflegen, impressionenUndBogen, sabinePortraet, neueBildplaetze } from '../../lib/fotowechsel.mjs';
import { mailPruefen, wacheLesen, sofortWarnen, empfaenger, kopieAdressen, nachmeldenEinmal } from '../../lib/mailwache.mjs';
import { uebersetzen, uebersetzungDienst } from '../../lib/uebersetzen.mjs';

// Wortlaute der Einwilligungen im Teilnehmerinnen-Bereich (werden als Nachweis gespeichert)
const FOTO_WORTLAUT = 'Während des Retreats werden Fotos gemacht. Ich bin einverstanden, dass Fotos, auf denen ich zu sehen bin, von Anam Cara für Werbezwecke verwendet werden (Website, Social Media, Newsletter, Drucksorten). Diese Einwilligung ist freiwillig und kann jederzeit mit Wirkung für die Zukunft widerrufen werden.';
const UNV_WORTLAUT = 'Ich willige ein, dass Anam Cara meine Angaben zu Unverträglichkeiten speichert und für die Verpflegung an die Unterkunft weitergibt. Ich kann diese Einwilligung jederzeit widerrufen, indem ich das Feld leere.';
// Kontaktkarte (Anrufen, Frage stellen, Info-Call) für Mails an Interessentinnen und Teilnehmerinnen
const karteFuer = (i, seite, en, mitInfocall = true) => kontaktKarte({ E: i.einstellungen, seite, en, infocall: mitInfocall ? infocallDaten({ i, l: en ? 'en' : 'de' }) : null });
const ip = req => req.headers.get('x-nf-client-connection-ip') || req.headers.get('x-forwarded-for')?.split(',')[0] || 'lokal';
const body = async req => { try { return await req.json(); } catch { return {}; } };
const BOT = /bot|crawl|spider|slurp|preview|lighthouse|headless/i;

async function seitenNeu() {
  if (env('DEV_STORE_DIR')) return;
  try { const { purgeCache } = await import('@netlify/cache'); await purgeCache({ tags: ['seiten'] }); } catch (e) { console.error('Cache leeren fehlgeschlagen', e.message); }
}
export default async (req) => {
  await geheimnisBereit();
  const u = new URL(req.url);
  const p = u.pathname.replace(/^\/api/, '').replace(/\/+$/, '');
  const m = req.method;
  const seite = seitenUrl(req);
  await nachmeldenEinmal(seite).catch(e => console.error('Nachmeldung', e.message));
  if (m !== 'GET' && !herkunftOk(req) && p !== '/newsletter/abmelden-direkt') return json({ fehler: 'Ungültige Herkunft.' }, 403);

  try {
    // ================= öffentlich =================
    if (p === '/z' && m === 'POST') {
      if (BOT.test(req.headers.get('user-agent') || '')) return new Response(null, { status: 204 });
      const b = await body(req);
      const pfad = String(b.p || '/').slice(0, 120).replace(/[^\w\-/.]/g, '');
      const quelle = String(b.r || '').slice(0, 80).replace(/[^\w.-]/g, '');
      await D.zaehlen(new Date().toISOString().slice(0, 10), pfad, quelle);
      return new Response(null, { status: 204 });
    }

    if (p === '/anfrage' && m === 'POST') {
      const b = await body(req);
      if (b.webseite || (b.dauer && b.dauer < 2500)) return json({ ok: true }); // Spamfalle: freundlich ignorieren
      const art = ['anfrage', 'retreat', 'kennen', 'warte', 'infocall'].includes(b.anfrageart) ? b.anfrageart : 'anfrage';
      const en = b.lang === 'en';
      if (!kurz(b.name, 120) || !emailOk(b.email)) return json({ fehler: en ? 'Please enter your name and a valid email address.' : 'Bitte Name und eine gültige E-Mail-Adresse angeben.' }, 400);
      if (art === 'anfrage' && !kurz(b.nachricht)) return json({ fehler: en ? 'Please write a short message.' : 'Bitte schreib uns eine kurze Nachricht.' }, 400);
      if (art === 'kennen' && !kurz(b.telefon, 40)) return json({ fehler: en ? 'Please give a phone number for the call.' : 'Bitte gib eine Telefonnummer für das Gespräch an.' }, 400);
      if (await D.gesperrt('form:' + ip(req))) return json({ fehler: en ? 'Too many messages. Please try again later.' : 'Zu viele Nachrichten. Bitte später erneut versuchen.' }, 429);
      await D.fehlversuch('form:' + ip(req)); // max. 5 Anfragen je 15 Minuten und Adresse
      const iIc = art === 'infocall' ? await D.inhalt() : null;
      const IC = iIc ? infocallDaten({ i: iIc, l: en ? 'en' : 'de' }) : null;
      if (IC && !IC.aktiv) return json({ fehler: en ? 'Registration for this info call is closed.' : 'Die Anmeldung zu diesem Info-Call ist geschlossen.' }, 400);
      const rs = await D.retreats();
      const r = art === 'retreat' ? rs.find(x => x.slug === b.retreat) : null;
      const a = await D.anfrageSpeichern({ art, name: kurz(b.name, 120), email: b.email.trim().toLowerCase(), telefon: kurz(b.telefon, 40), retreat: r ? r.titel.de + ' · ' + zeitraum(r.von, r.bis) : '', retreatId: r ? r.id : '', ...(IC ? { infocall: IC.datum } : {}), wann: kurz(b.wann, 200), nachricht: kurz(b.nachricht, 4000), sprache: en ? 'en' : 'de', newsletter: b.newsletter === 'ja' });
      const i = await D.inhalt();
      const ARTEN = { anfrage: 'Allgemeine Anfrage', retreat: 'Anfrage zu einer Reise', kennen: 'Kennenlerngespräch', warte: 'Vormerkung', infocall: 'Anmeldung Info-Call' };
      const an = empfaenger(i);
      const meldung = { antwortAn: a.email, betreff: `${ARTEN[art]}: ${a.name}`, html: rahmen(
        `<p style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#A9521B;margin:0 0 10px">${ARTEN[art]}</p>` +
        [['Name', a.name], ['E-Mail', a.email], ['Telefon', a.telefon], ['Reise', a.retreat], ['Info-Call', IC ? `${IC.tag}, ${IC.uhr}` : ''], ['Gesprächszeit', a.wann], ['Nachricht', a.nachricht], ['Newsletter gewünscht', a.newsletter ? 'ja (Bestätigungsmail ist unterwegs)' : '']]
          .filter(x => x[1]).map(([k, v]) => `<p style="margin:0 0 10px"><strong>${k}</strong><br>${esc(v).replace(/\n/g, '<br>')}</p>`).join('') +
        knopf(seite + '/verwaltung#' + (art === 'infocall' ? 'infocall' : 'anfragen'), 'Im Dashboard öffnen'), seite), text: `${ARTEN[art]} von ${a.name} <${a.email}>\n\n${a.nachricht}` };
      const gemeldet = await sende({ an, ...meldung });
      const kopien = await kopieAdressen(an).catch(() => []);
      const kopieErg = await Promise.all(kopien.map(k => sende({ an: k, ...meldung }).then(r => ({ an: k, ok: r.ok })).catch(() => ({ an: k, ok: false }))));
      a.meldung = { an, ok: gemeldet.ok, id: gemeldet.id || '', status: gemeldet.ok ? 'sent' : 'fehler', fehler: gemeldet.ok ? '' : String(gemeldet.fehler || gemeldet.status).slice(0, 200), kopien: kopieErg };
      await D.anfrageSpeichern(a);
      if (!gemeldet.ok && !kopieErg.some(x => x.ok)) await sofortWarnen(`Die Anfrage von ${a.name} (${a.email}) konnte nicht per Mail an ${an} gemeldet werden. Sie liegt unter „Anfragen“ – bitte direkt beantworten und den Mailversand prüfen.`).catch(() => {});
      if (IC) await infocallBestaetigen(a, IC, en, an, seite, i);
      else await sende({ an: a.email, antwortAn: an, betreff: en ? 'Your message to Anam Cara' : 'Deine Nachricht an Anam Cara', html: rahmen(
        absatz(en ? `Dear ${a.name.split(' ')[0]},` : `Liebe ${a.name.split(' ')[0]},`) + absatz(i.texte[en ? 'en' : 'de']['kontakt.danke']) + `<p style="margin:0 0 14px">${en ? 'Warm regards,<br>Sabine &amp; Nina' : 'Herzlich,<br>Sabine &amp; Nina'}</p>`, seite, '', { en, karte: karteFuer(i, seite, en) }),
        text: i.texte[en ? 'en' : 'de']['kontakt.danke'] });
      if (a.newsletter) await doiStarten(a.email, a.name, en ? 'en' : 'de', 'formular-' + art, i, seite);
      return json({ ok: true });
    }

    if (p === '/newsletter/anmelden' && m === 'POST') {
      const b = await body(req);
      if (b.webseite || (b.dauer && b.dauer < 1500)) return json({ ok: true });
      if (!emailOk(b.email) || b.einwilligung !== true) return json({ fehler: 'Bitte E-Mail-Adresse und Einwilligung prüfen.' }, 400);
      if (await D.gesperrt('nl:' + ip(req))) return json({ fehler: 'Zu viele Versuche. Bitte später erneut.' }, 429);
      await D.fehlversuch('nl:' + ip(req));
      const i = await D.inhalt();
      await doiStarten(b.email, kurz(b.name, 80), b.lang === 'en' ? 'en' : 'de', kurz(b.quelle, 40) || 'webseite', i, seite);
      return json({ ok: true });
    }
    if (p === '/newsletter/bestaetigen' && m === 'POST') {
      const t = pruefen((await body(req)).t);
      if (!t || t.z !== 'doi') return json({ fehler: 'Der Bestätigungslink ist ungültig oder abgelaufen. Bitte melde dich erneut an.' }, 400);
      const k = await D.kontakt(t.m);
      if (!k) return json({ fehler: 'Diese Anmeldung gibt es nicht mehr. Bitte melde dich erneut an.' }, 404);
      if (k.status !== 'aktiv') {
        k.status = 'aktiv'; k.bestaetigt = jetzt();
        k.nachweise = [...(k.nachweise || []), { zeit: jetzt(), weg: 'Double-Opt-in bestätigt', wortlaut: k.wortlaut, quelle: k.quelle }];
        await D.kontaktSpeichern(k);
      }
      return json({ ok: true });
    }
    if ((p === '/newsletter/abmelden' || p === '/newsletter/abmelden-direkt') && m === 'POST') {
      const tok = p.endsWith('direkt') ? u.searchParams.get('t') : (await body(req)).t;
      const t = pruefen(tok);
      if (!t || t.z !== 'ab') return json({ fehler: 'Der Link ist ungültig.' }, 400);
      const k = (await D.kontakt(t.m)) || { email: t.m, angelegt: jetzt() };
      k.status = 'abgemeldet'; k.abgemeldet = jetzt();
      k.nachweise = [...(k.nachweise || []), { zeit: jetzt(), weg: p.endsWith('direkt') ? 'Abmeldung über Mailprogramm (One-Click)' : 'Abmeldung über Abbestellseite (zwei Bestätigungen)' }];
      await D.kontaktSpeichern(k);
      return json({ ok: true });
    }

    // ================= Anmeldung =================
    if (p === '/version' && m === 'GET') { const { store } = await import('../../lib/store.mjs'); return json({ fassung: 'anmeldung-5', konten: !!(await (await store()).getJSON('system/konten-3')) }); }
    if (p === '/anmelden' && m === 'POST') { const b = await body(req); return anmelden(b.email, b.kennwort, ip(req), seite); }
    if (p === '/anmelden/code' && m === 'POST') { const b = await body(req); return codeBestaetigen(b.ticket, b.code, ip(req)); }
    if (p === '/abmelden' && m === 'POST') return json({ ok: true }, 200, { 'set-cookie': abmeldeCookie() });
    if (p === '/ich' && m === 'GET') {
      await verwaltungAnlegen();
      const k = await wer(req);
      const einrichtungOffen = !(await D.konten()).some(x => x.rolle === 'admin');
      return json(k ? { angemeldet: true, rolle: k.rolle, name: k.name, email: k.email, benutzer: k.benutzer || '', kennwortAendern: !!k.kennwortAendern } : { angemeldet: false, einrichtungOffen });
    }
    if (p === '/einrichten' && m === 'POST') {
      const b = await body(req);
      if ((await D.konten()).some(x => x.rolle === 'admin')) return json({ fehler: 'Die Einrichtung ist bereits abgeschlossen.' }, 403);
      const soll = env('EINRICHTUNGS_CODE');
      if (!soll || soll.length < 12) return json({ fehler: 'Im Hosting ist noch kein Einrichtungscode hinterlegt. In Netlify die Umgebungsvariable EINRICHTUNGS_CODE anlegen und danach neu veröffentlichen (Deploys → Trigger deploy).' }, 503);
      const ok = soll && soll.length >= 12 && b.code && crypto.timingSafeEqual(Buffer.from(sha(String(b.code).trim())), Buffer.from(sha(soll.trim())));
      if (!ok) { await D.fehlversuch('i:' + ip(req)); return json({ fehler: 'Der Einrichtungscode stimmt nicht. Bitte ohne Leerzeichen davor oder danach eingeben.' }, 403); }
      const fehl = kennwortRegel(b.kennwort); if (fehl) return json({ fehler: fehl }, 400);
      const benutzer = String(b.benutzer || '').toLowerCase().trim();
      if (!/^[a-z0-9äöüß._-]{3,40}$/.test(benutzer) && !emailOk(b.email)) return json({ fehler: 'Bitte einen Benutzernamen (mind. 3 Zeichen) oder eine E-Mail-Adresse angeben.' }, 400);
      if (b.email && !emailOk(b.email)) return json({ fehler: 'Die E-Mail-Adresse ist ungültig.' }, 400);
      const k = { id: id(9), rolle: 'admin', name: kurz(b.name, 80) || b.benutzer || 'Verwaltung', benutzer: benutzer || undefined, email: b.email ? b.email.toLowerCase().trim() : '', telefon: kurz(b.telefon, 40), hash: hashKennwort(b.kennwort), sitzungVersion: 1, aktiv: true, angelegt: jetzt() };
      await D.kontoSpeichern(k); await D.protokoll(k.benutzer || k.email, 'Erstes Verwaltungskonto angelegt');
      return json({ ok: true, rolle: 'admin' }, 200, { 'set-cookie': sitzungsCookie(k) });
    }
    if (p === '/einladung' && m === 'POST') {
      const b = await body(req);
      const k = (await D.konten()).find(x => x.einladung && x.einladung === sha(b.t || ''));
      if (!k || k.einladungBis < Date.now()) return json({ fehler: 'Diese Einladung ist ungültig oder abgelaufen. Bitte Sabine oder Nina um eine neue.' }, 404);
      if (!b.kennwort) return json({ name: k.name, email: k.email, rolle: k.rolle });
      const fehl = kennwortRegel(b.kennwort); if (fehl) return json({ fehler: fehl }, 400);
      k.hash = hashKennwort(b.kennwort); delete k.einladung; delete k.einladungBis; k.aktiv = true;
      k.sitzungVersion = (k.sitzungVersion || 1) + 1; k.datenschutzGelesen = b.datenschutz === true ? jetzt() : k.datenschutzGelesen;
      await D.kontoSpeichern(k); await D.protokoll(k.email, 'Einladung angenommen');
      return json({ ok: true, rolle: k.rolle }, 200, { 'set-cookie': sitzungsCookie(k) });
    }
    if (p === '/kennwort/vergessen' && m === 'POST') {
      const b = await body(req);
      if (await D.gesperrt('pw:' + ip(req))) return json({ ok: true });
      await D.fehlversuch('pw:' + ip(req));
      const k = await D.kontoNachKennung(b.email || '');
      if (k && k.hash && k.email) {
        const t = signieren({ k: k.id, v: k.sitzungVersion || 1, z: 'neu', exp: Date.now() + 3600e3 });
        await sende({ an: k.email, betreff: 'Neues Kennwort für Anam Cara', html: rahmen(absatz(`Hallo ${k.name},`) + absatz('über den folgenden Knopf kannst du ein neues Kennwort festlegen. Der Link gilt eine Stunde.') + knopf(`${seite}/anmelden?neu=${encodeURIComponent(t)}`, 'Neues Kennwort festlegen') + absatz('Wenn du das nicht angefordert hast, ignoriere diese Nachricht einfach.'), seite), text: `${seite}/anmelden?neu=${t}` });
      }
      return json({ ok: true }); // gleiche Antwort, ob es die Adresse gibt oder nicht
    }
    if (p === '/kennwort/neu' && m === 'POST') {
      const b = await body(req); const t = pruefen(b.t);
      const k = t?.z === 'neu' ? await D.konto(t.k) : null;
      if (!k || (k.sitzungVersion || 1) !== t.v) return json({ fehler: 'Der Link ist ungültig oder bereits verwendet.' }, 400);
      const fehl = kennwortRegel(b.kennwort); if (fehl) return json({ fehler: fehl }, 400);
      k.hash = hashKennwort(b.kennwort); delete k.kennwortAendern; k.sitzungVersion = (k.sitzungVersion || 1) + 1;
      await D.kontoSpeichern(k); await D.protokoll(k.email, 'Kennwort über Link erneuert');
      return json({ ok: true });
    }
    if (p === '/konto/kennwort' && m === 'POST') {
      const { k, fehler } = await brauche(req, undefined, { frei: true }); if (fehler) return fehler;
      const b = await body(req);
      if (!kennwortOk(b.alt || '', k.hash)) return json({ fehler: 'Das bisherige Kennwort stimmt nicht.' }, 403);
      const fehl = kennwortRegel(b.neu); if (fehl) return json({ fehler: fehl }, 400);
      if (b.neu === b.alt || kennwortOk(b.neu, k.hash)) return json({ fehler: 'Bitte ein anderes Kennwort als das bisherige wählen.' }, 400);
      k.hash = hashKennwort(b.neu); delete k.kennwortAendern; k.sitzungVersion = (k.sitzungVersion || 1) + 1;
      await D.kontoSpeichern(k); await D.protokoll(k.email, 'Kennwort geändert');
      return json({ ok: true }, 200, { 'set-cookie': sitzungsCookie(k) });
    }

    // ================= Teilnehmerinnen-Bereich =================
    if (p.startsWith('/bereich')) {
      const { k, fehler } = await brauche(req); if (fehler) return fehler;
      const rs = await D.retreats();
      const meine = k.rolle === 'admin' ? rs : rs.filter(r => (k.retreats || []).includes(r.id));
      if (p === '/bereich' && m === 'GET') {
        const heute = new Date().toISOString().slice(0, 10);
        const st = await D.stimmen();
        const E = await B.reEinstellungen();
        const meineRe = (await B.rechnungen()).filter(r => r.email === k.email && !r.beispiel && r.versandt).map(r => B.auswerten(r, E))
          .map(r => ({ nr: r.nr, titel: r.positionen[0]?.text || '', summe: r.summe, offen: r.offen, status: r.status, frist: r.frist, link: `/api/rechnung/ansehen?id=${r.id}` }));
        return json({
          rechnungen: meineRe, bank: E.iban ? { inhaber: E.aussteller, iban: E.iban, bic: E.bic } : null,
          konto: { id: k.id, name: k.name, email: k.email, telefon: k.telefon || '', rolle: k.rolle, profilbild: !!k.profilbild, angaben: k.angaben || {}, reiseangaben: k.reiseangaben || {} },
          fotoWortlaut: FOTO_WORTLAUT, unvWortlaut: UNV_WORTLAUT,
          reisen: meine.map(r => ({
            id: r.id, titel: r.titel.de, ort: r.ort.de, von: r.von, bis: r.bis, zeitraum: zeitraum(r.von, r.bis), pfad: retreatPfad(r.slug, 'de'),
            bild: r.bild, infos: r.infos || '', packliste: r.packliste || [], abgehakt: (k.packliste || {})[r.id] || [],
            dokumente: (r.dokumente || []).map(d => ({ id: d.id, name: d.name })),
            fotos: r.fotosFrei || k.rolle === 'admin' ? (r.fotos || []).map(f => ({ id: f.id, name: f.name, b: f.b, h: f.h })) : [], fotosFrei: !!r.fotosFrei, galerieLink: r.fotosFrei ? (r.galerieLink || '') : '',
            nachrichten: (r.nachrichten || []).slice().reverse(),
            vorbei: (r.bis || r.von) < heute,
            rueckmeldung: !!st.find(s => s.konto === k.id && s.rid === r.id),
          })),
        });
      }
      if (p === '/bereich/packliste' && m === 'POST') {
        const b = await body(req); if (!meine.find(r => r.id === b.rid)) return json({ fehler: 'Kein Zugriff.' }, 403);
        k.packliste = k.packliste || {}; const set = new Set(k.packliste[b.rid] || []);
        b.an ? set.add(Number(b.index)) : set.delete(Number(b.index)); k.packliste[b.rid] = [...set];
        await D.kontoSpeichern(k); return json({ ok: true });
      }
      if (p === '/bereich/profil' && m === 'POST') {
        const b = await body(req); k.name = kurz(b.name, 80) || k.name; k.telefon = kurz(b.telefon, 40);
        await D.kontoSpeichern(k); return json({ ok: true });
      }
      // Reiseangaben: persönliche Daten, Ernährung, Zimmerwunsch, Flüge, Foto-Einwilligung
      if (p === '/bereich/angaben' && m === 'POST') {
        const b = await body(req);
        const A = { ...(k.angaben || {}) };
        if (typeof b.name === 'string' && kurz(b.name, 80)) k.name = kurz(b.name, 80);
        if (typeof b.telefon === 'string') k.telefon = kurz(b.telefon, 40);
        if (typeof b.adresse === 'string') A.adresse = kurz(b.adresse, 300);
        if (['', 'vegan', 'vegetarisch', 'klassisch'].includes(b.ernaehrung)) A.ernaehrung = b.ernaehrung;
        if (typeof b.unvertraeglichkeiten === 'string') {
          const u = kurz(b.unvertraeglichkeiten, 300);
          // Unverträglichkeiten sind Gesundheitsdaten (Art. 9 DSGVO): nur mit ausdrücklicher Einwilligung speichern
          if (u && b.unvEinwilligung !== true) return json({ fehler: 'Bitte bestätige die Einwilligung, damit wir deine Unverträglichkeiten speichern und an die Küche weitergeben dürfen.' }, 400);
          A.unvertraeglichkeiten = u;
          A.unvEinwilligung = u ? (A.unvEinwilligung && A.unvertraeglichkeiten === u ? A.unvEinwilligung : { zeit: jetzt(), wortlaut: UNV_WORTLAUT }) : null;
        }
        A.geaendert = jetzt(); k.angaben = A;
        if (b.rid) {
          if (!meine.find(r => r.id === b.rid)) return json({ fehler: 'Kein Zugriff.' }, 403);
          const R = { ...((k.reiseangaben || {})[b.rid] || {}) };
          if (typeof b.zimmer === 'string') R.zimmer = kurz(b.zimmer, 120);
          for (const w of ['ankunft', 'abreise']) if (b[w] && typeof b[w] === 'object') R[w] = { datum: /^\d{4}-\d{2}-\d{2}$/.test(b[w].datum || '') ? b[w].datum : '', zeit: /^\d{2}:\d{2}$/.test(b[w].zeit || '') ? b[w].zeit : '', flug: kurz(b[w].flug, 20).toUpperCase(), notiz: kurz(b[w].notiz, 200) };
          if (typeof b.fotoOk === 'boolean' && b.fotoOk !== !!R.fotoOk?.ja) R.fotoOk = { ja: b.fotoOk, zeit: jetzt(), wortlaut: FOTO_WORTLAUT };
          R.geaendert = jetzt();
          k.reiseangaben = { ...(k.reiseangaben || {}), [b.rid]: R };
        }
        await D.kontoSpeichern(k); return json({ ok: true });
      }
      if (p === '/bereich/profilbild' && m === 'POST') {
        const typ = req.headers.get('content-type') || '';
        if (!/^image\/(jpeg|png|webp)$/.test(typ)) return json({ fehler: 'Bitte ein Foto (JPG, PNG oder WebP) wählen.' }, 400);
        const buf = Buffer.from(await req.arrayBuffer());
        if (!buf.length || buf.length > 1024 * 1024) return json({ fehler: 'Das Foto ist zu groß.' }, 400);
        await D.dateiSpeichern('profilbild', k.id, buf, { typ }); k.profilbild = jetzt(); await D.kontoSpeichern(k);
        return json({ ok: true });
      }
      if (p === '/bereich/profilbild/loeschen' && m === 'POST') {
        await D.dateiLoeschen('profilbild', k.id).catch(() => {}); delete k.profilbild; await D.kontoSpeichern(k); return json({ ok: true });
      }
      if (p === '/bereich/frage' && m === 'POST') {
        const b = await body(req); if (!kurz(b.text)) return json({ fehler: 'Bitte schreib deine Frage.' }, 400);
        const r = meine.find(x => x.id === b.rid);
        await D.anfrageSpeichern({ art: 'teilnehmerin', name: k.name, email: k.email, telefon: k.telefon || '', retreat: r ? r.titel.de : '', nachricht: kurz(b.text, 4000), sprache: 'de' });
        const i = await D.inhalt(); const an = empfaenger(i);
        const fr = { antwortAn: k.email, betreff: `Frage von ${k.name} (Teilnehmerin)`, html: rahmen(absatz(kurz(b.text, 4000)) + knopf(seite + '/verwaltung#anfragen', 'Im Dashboard öffnen'), seite), text: kurz(b.text, 4000) };
        for (const ziel of [an, ...(await kopieAdressen(an).catch(() => []))].filter(Boolean)) await sende({ an: ziel, ...fr }).catch(() => {});
        return json({ ok: true });
      }
      if (p === '/bereich/rueckmeldung' && m === 'POST') {
        const b = await body(req); const r = meine.find(x => x.id === b.rid);
        if (!r || !kurz(b.text)) return json({ fehler: 'Bitte schreib ein paar Zeilen.' }, 400);
        await D.stimmeSpeichern({ konto: k.id, rid: r.id, retreat: r.titel.de + ' ' + (r.von || '').slice(0, 4), text: kurz(b.text, 2000), name: kurz(b.name, 60) || k.name.split(' ')[0], einwilligung: b.veroeffentlichen === true ? jetzt() : null, freigegeben: false });
        return json({ ok: true });
      }
      if (p === '/bereich/daten' && m === 'GET') {
        const st = (await D.stimmen()).filter(s => s.konto === k.id);
        const { hash, einladung, ...ohne } = k;
        return new Response(JSON.stringify({ konto: ohne, rueckmeldungen: st }, null, 2), { headers: { ...SICHERHEIT, 'content-type': 'application/json', 'content-disposition': 'attachment; filename="meine-daten-anam-cara.json"', 'cache-control': 'no-store' } });
      }
      if (p === '/bereich/loeschen' && m === 'POST') {
        if (k.rolle === 'admin') return json({ fehler: 'Verwaltungskonten werden im Dashboard verwaltet.' }, 400);
        const b = await body(req); if (b.bestaetigt !== true) return json({ fehler: 'Bitte bestätigen.' }, 400);
        for (const s of (await D.stimmen()).filter(s => s.konto === k.id)) await D.stimmeLoeschen(s.id);
        await D.dateiLoeschen('profilbild', k.id).catch(() => {});
        await D.kontoLoeschen(k.id); await D.protokoll('System', 'Teilnehmerinnenkonto selbst gelöscht');
        return json({ ok: true }, 200, { 'set-cookie': abmeldeCookie() });
      }
    }
    const dok = p.match(/^\/dokument\/([\w-]+)\/([\w-]+)$/);
    if (dok && m === 'GET') {
      const { k, fehler } = await brauche(req); if (fehler) return fehler;
      if (k.rolle !== 'admin' && !(k.retreats || []).includes(dok[1])) return json({ fehler: 'Kein Zugriff.' }, 403);
      const r = (await D.retreats()).find(x => x.id === dok[1]); const d = r?.dokumente?.find(x => x.id === dok[2]);
      if (!d) return json({ fehler: 'Nicht gefunden.' }, 404);
      const { buf } = await D.datei('dok', d.id);
      return new Response(buf, { headers: { ...SICHERHEIT, 'content-type': 'application/pdf', 'content-disposition': `inline; filename="${d.name.replace(/[^\w.\- äöüÄÖÜß]/g, '')}"`, 'cache-control': 'private, no-store' } });
    }

    const pb = p.match(/^\/profilbild\/([\w-]+)$/);
    if (pb && m === 'GET') {
      const { k, fehler } = await brauche(req); if (fehler) return fehler;
      if (k.rolle !== 'admin' && k.id !== pb[1]) return json({ fehler: 'Kein Zugriff.' }, 403);
      const { buf, meta } = await D.datei('profilbild', pb[1]); if (!buf) return json({ fehler: 'Nicht gefunden.' }, 404);
      return new Response(buf, { headers: { ...SICHERHEIT, 'content-type': meta?.typ || 'image/jpeg', 'cache-control': 'private, no-store' } });
    }
    const rf = p.match(/^\/reisefoto\/([\w-]+)\/([\w-]+)$/);
    if (rf && m === 'GET') {
      const { k, fehler } = await brauche(req); if (fehler) return fehler;
      const r = (await D.retreats()).find(x => x.id === rf[1]);
      if (!r || (k.rolle !== 'admin' && (!(k.retreats || []).includes(r.id) || !r.fotosFrei))) return json({ fehler: 'Kein Zugriff.' }, 403);
      const f = (r.fotos || []).find(x => x.id === rf[2]); if (!f) return json({ fehler: 'Nicht gefunden.' }, 404);
      const klein = u.searchParams.get('klein') === '1';
      const { buf } = await D.datei('reisefoto', f.id + (klein ? '-k' : '')); if (!buf) return json({ fehler: 'Nicht gefunden.' }, 404);
      return new Response(buf, { headers: { ...SICHERHEIT, 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=86400', ...(klein ? {} : { 'content-disposition': `${u.searchParams.get('laden') ? 'attachment' : 'inline'}; filename="${f.name.replace(/[^\w.\- ]/g, '')}"` }) } });
    }

    if (p === '/rechnung/ansehen' && m === 'GET') {
      const rid = u.searchParams.get('id') || '';
      const r = await B.rechnung(rid); if (!r) return json({ fehler: 'Nicht gefunden.' }, 404);
      const ich = await wer(req);
      const admin = ich?.rolle === 'admin' && !ich.kennwortAendern;
      if (!admin && !B.linkPruefen(rid, u.searchParams.get('t')) && !(ich && ich.email === r.email)) return json({ fehler: 'Kein Zugriff.' }, 403);
      const E = await B.reEinstellungen(); const ret = (await D.retreats()).find(x => x.id === r.retreatId);
      return new Response(B.rechnungHtml(r, E, ret, { admin }), { headers: { ...SICHERHEIT, 'content-type': 'text/html; charset=utf-8', 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' } });
    }

    // ================= Verwaltung (nur admin) =================
    if (p.startsWith('/v/')) {
      const { k: admin, fehler } = await brauche(req, 'admin'); if (fehler) return fehler;
      return await verwaltung(req, p.slice(2), m, admin, seite, u);
    }
    return json({ fehler: 'Nicht gefunden.' }, 404);
  } catch (err) {
    console.error('API-Fehler', p, err.message); // keine Personendaten im Log
    return json({ fehler: 'Interner Fehler. Bitte später erneut versuchen.' }, 500);
  }
};

// Bestätigung der Info-Call-Anmeldung (mit Kalenderlink; Zoom-Link, sobald er hinterlegt ist)
async function infocallBestaetigen(a, IC, en, antwortAn, seite, i) {
  const vor = a.name.split(' ')[0];
  const zoom = IC.zoom ? absatz(en ? 'Here is the Zoom link for the call:' : 'Hier ist der Zoom-Link für den Call:') + knopf(IC.zoom, en ? 'Join on Zoom' : 'Zum Zoom-Call') : absatz(en ? 'We will send you the Zoom link by email in good time before the call.' : 'Den Zoom-Link schicken wir dir rechtzeitig vor dem Call per E-Mail.');
  return sende({ an: a.email, antwortAn, betreff: en ? `You’re in: info call on ${IC.tag}` : `Du bist dabei: Info-Call am ${IC.tag}`,
    html: rahmen(absatz(en ? `Dear ${vor},` : `Liebe ${vor},`) + absatz(en ? `lovely that you are joining our free info call about “Rooted & Wild”.` : `schön, dass du bei unserem kostenlosen Info-Call zu „Rooted & Wild“ dabei bist.`)
      + `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:22px 0;border-top:1px solid #D6C6AD;border-bottom:1px solid #D6C6AD"><tr><td style="padding:18px 0"><p style="margin:0;font-family:Cormorant,Georgia,serif;font-size:26px;line-height:1.25;color:#1D2E24">${esc(IC.tag)}</p><p style="margin:6px 0 0;font-size:12px;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:#A4501A">${esc(IC.uhr)} · ${Number(IC.dauer) || 60} ${en ? 'minutes' : 'Minuten'} · Zoom</p></td></tr></table>`
      + zoom + `<p style="margin:0 0 18px"><a href="${seite}/infocall.ics${en ? '?lang=en' : ''}" style="color:#A4501A;font-weight:700">${en ? 'Add the date to your calendar' : 'Termin in den Kalender eintragen'}</a></p>`
      + absatz(en ? 'Bring your questions – we look forward to meeting you.' : 'Bring gerne deine Fragen mit – wir freuen uns auf dich.') + `<p style="margin:0 0 14px">${en ? 'Warm regards,<br>Nina &amp; Sabine' : 'Herzlich,<br>Nina &amp; Sabine'}</p>`, seite, '', { en, karte: karteFuer(i, seite, en, false) }),
    text: `${IC.tag}, ${IC.uhr}${IC.zoom ? '\nZoom: ' + IC.zoom : ''}` });
}

async function doiStarten(email, name, lang, quelle, i, seite) {
  const mail = email.toLowerCase().trim();
  let k = await D.kontakt(mail);
  if (k?.status === 'aktiv') return; // schon dabei – keine erneute Mail
  const wortlaut = i.texte[lang]['nl.einwilligung'];
  k = { ...(k || {}), email: mail, name: name || k?.name || '', sprache: lang, status: 'unbestaetigt', angelegt: k?.angelegt || jetzt(), quelle, wortlaut,
    nachweise: [...(k?.nachweise || []), { zeit: jetzt(), weg: 'Anmeldung, Bestätigung ausständig', wortlaut, quelle }] };
  await D.kontaktSpeichern(k);
  const t = signieren({ m: mail, z: 'doi', exp: Date.now() + 7 * 864e5 });
  const link = `${seite}${ROUTEN.nlBest[lang]}?t=${encodeURIComponent(t)}`;
  const en = lang === 'en';
  await sende({ an: mail, betreff: en ? 'Please confirm: Anam Cara newsletter' : 'Bitte bestätigen: Newsletter von Anam Cara',
    html: rahmen(absatz(en ? 'Thank you for your interest.' : 'Danke für dein Interesse.') + absatz(en ? 'Please confirm with the button below that you would like to receive our newsletter.' : 'Bitte bestätige mit dem Knopf, dass du unseren Newsletter erhalten möchtest.') + knopf(link, en ? 'Confirm subscription' : 'Anmeldung bestätigen') + absatz(en ? 'If you did not sign up, simply ignore this email. Nothing will happen.' : 'Wenn du dich nicht angemeldet hast, ignoriere diese Nachricht. Dann passiert nichts.'), seite),
    text: link });
}

// Mitgelieferte Fotos einmalig in die Bildverwaltung übernehmen, damit Sabine und Nina sie
// wie eigene Fotos tauschen, beschriften, sortieren oder löschen können.
async function fotosImportieren(quellen) {
  const i = await D.inhalt(); if (i.einstellungen.fotosImportiert) return;
  const l = await D.bilder(); const neu = {}; const E = i.einstellungen;
  const schluessel = [...new Set([...IMPRESSIONEN_STANDARD, ...Object.values(PLATZ_STANDARD)])];
  for (const k of schluessel) {
    const S = STANDARD_BILDER[k]; const w = S.breiten[S.breiten.length - 1];
    let r = null; // eigene Adresse; falls die Domain noch nicht verbunden ist, die Netlify-Adresse
    for (const q of [...new Set(quellen.filter(Boolean))]) { try { r = await fetch(`${q}${S.statisch}-${w}.webp`); if (r.ok) break; } catch { r = null; } }
    if (!r?.ok) throw new Error('Foto nicht erreichbar: ' + k);
    const bid = id(8); await D.dateiSpeichern('bild', bid, Buffer.from(await r.arrayBuffer()), { typ: 'image/webp' });
    neu[k] = { id: bid, name: k + '.webp', titel: S.titel || '', b: S.b, h: S.h, alt: { ...S.alt }, galerie: false, impression: IMPRESSIONEN_STANDARD.includes(k), credit: S.credit || '', zeit: jetzt() };
  }
  const reihe = [...IMPRESSIONEN_STANDARD, ...schluessel.filter(k => !IMPRESSIONEN_STANDARD.includes(k))].map(k => neu[k]);
  await D.bilderSpeichern([...reihe, ...l]);
  const frisch = await D.inhalt(); // erneut lesen, damit nichts Zwischenzeitliches verloren geht
  for (const [platz, k] of Object.entries(PLATZ_STANDARD)) if (!frisch.einstellungen.bildplaetze[platz]) frisch.einstellungen.bildplaetze[platz] = neu[k].id;
  frisch.einstellungen.fotosImportiert = true; await D.inhaltSpeichern(frisch);
  const rs = await D.retreats(); const r = rs.find(x => !x.bild);
  if (r && rs.length === 1) { r.bild = neu['morgenweg']?.id || ''; await D.retreatsSpeichern?.(rs); }
  await D.protokoll('System', 'Mitgelieferte Fotos in die Bildverwaltung übernommen'); await seitenNeu();
}

// Einmalig: Bildbogen der Reise mit den Irland-Fotos füllen, Schreibweise des Fotonachweises angleichen
async function fotosNachpflegen() {
  const s = await (await import('../../lib/store.mjs')).store?.(); if (!s || await s.getJSON('system/fotos-2')) return;
  const bl = await D.bilder(); let geaendert = false;
  for (const b of bl) if (b.credit === 'MoMent Photographie') { b.credit = 'MoMent Photography'; geaendert = true; }
  if (geaendert) await D.bilderSpeichern(bl);
  const id = k => bl.find(b => b.name === k + '.webp')?.id;
  const rs = await D.retreats();
  if (rs.length === 1 && !(rs[0].bilder || []).length) { const ids = BOGEN_STANDARD.map(id).filter(x => x && x !== rs[0].bild); if (ids.length) { rs[0].bilder = ids; await D.retreatsSpeichern(rs); } }
  await s.setJSON('system/fotos-2', { zeit: jetzt() }); await seitenNeu();
}

const wername0 = a => a.name || a.email || 'Verwaltung';
async function verwaltung(req, p, m, admin, seite, u) {
  const b = m === 'GET' ? {} : (req.headers.get('content-type') || '').startsWith('application/json') ? await body(req) : null;

  if (p === '/status' && m === 'GET') {
    try { await B.beispieleAnlegen(); } catch (e) { console.error('Beispiele', e.message); }
    try { await fotosImportieren([seite, u.origin, env('URL')]); } catch (e) { console.error('Fotos übernehmen', e.message); }
    try { await fotosNachpflegen(); } catch (e) { console.error('Fotos nachpflegen', e.message); }
    try { await fotosEigeneTauschen([seite, u.origin, env('URL')]); } catch (e) { console.error('Eigene Fotos', e.message); }
    try { await datenNachpflegen(); await impressionenUndBogen(); await sabinePortraet([seite, u.origin, env('URL')]); await neueBildplaetze(); } catch (e) { console.error('Nachpflegen', e.message); }
    const i = await D.inhalt();
    return json({ mail: mailBereit(), sms: !!(env('SEVEN_API_KEY') && env('SMS_ANBIETER') === 'seven'), deepl: true, uebersetzung: uebersetzungDienst(), zfAus: env('ZF_AUS') === '1', entwurf: i.entwurf, ich: { id: admin.id, name: admin.name, email: admin.email, benutzer: admin.benutzer || '', telefon: admin.telefon || '', codeAus: !!admin.codeAus }, felder: FELDER });
  }
  if (p === '/uebersicht' && m === 'GET') {
    const [an, ko, kt, st, rs, stat] = await Promise.all([D.anfragen(), D.konten(), D.kontakte(), D.stimmen(), D.retreats(), D.statistik(30)]);
    return json({
      anfragenNeu: an.filter(a => a.status === 'neu').length, anfragen: an.slice(0, 5).map(a => ({ id: a.id, art: a.art, name: a.name, zeit: a.zeit, status: a.status })),
      teilnehmerinnen: ko.filter(x => x.rolle === 'teilnehmerin').length,
      kontakteAktiv: kt.filter(x => x.status === 'aktiv').length, stimmenOffen: st.filter(s => !s.freigegeben).length,
      reisen: rs.map(r => ({ id: r.id, titel: r.titel.de, zeitraum: zeitraum(r.von, r.bis), status: r.status, von: r.von, angemeldet: ko.filter(x => (x.retreats || []).includes(r.id)).length })),
      besuche30: stat.reduce((s, t) => s + t.summe, 0), besucheTage: stat.map(t => ({ tag: t.tag, n: t.summe })),
      zahlungen: await (async () => { const E = await B.reEinstellungen(); const l = (await B.rechnungen()).map(r => B.auswerten(r, E)).filter(r => !r.storniert && r.status !== 'entwurf');
        return { offen: l.filter(r => r.offen > 0).reduce((s, r) => s + r.offen, 0), ueberfaellig: l.filter(r => r.status === 'ueberfaellig').length, mahnbar: l.filter(r => r.naechste?.jetzt).length }; })(),
    });
  }

  // ---- Inhalte ----
  if (p === '/inhalt' && m === 'GET') return json(await D.inhalt());
  if (p === '/inhalt' && m === 'POST') {
    const i = await D.inhalt();
    if (b.texte) for (const l of ['de', 'en']) for (const [key] of FELDER) if (typeof b.texte[l]?.[key] === 'string') i.texte[l][key] = b.texte[l][key].slice(0, 4000);
    // Automatisch: fehlende englische Texte aus dem Deutschen übersetzen (Zeitbudget, Rest beim nächsten Speichern)
    let autoUeb = 0, autoOffen = 0;
    if (b.texte && b.autoUebersetzen !== false) {
      const start = Date.now();
      for (const [key] of FELDER) {
        const de = (i.texte.de[key] || '').trim(), en = (i.texte.en[key] || '').trim();
        if (!de || en) continue;
        if (Date.now() - start > 7000) { autoOffen++; continue; }
        try { i.texte.en[key] = (await uebersetzen(de, 'en')).slice(0, 4000); autoUeb++; } catch { autoOffen++; }
      }
    }
    if (b.einstellungen) {
      const e = b.einstellungen, E = i.einstellungen;
      for (const f of ['wortlaut', 'rechtsform', 'personen', 'email', 'telefon', 'uid', 'firmenbuch', 'kammer', 'veranstalter', 'gscToken']) if (typeof e[f] === 'string') E[f] = e[f].trim().slice(0, 300);
      if (Array.isArray(e.adressen)) E.adressen = e.adressen.map(x => String(x).trim().slice(0, 200)).filter(Boolean).slice(0, 4);
      if (e.social) for (const s of ['instagram', 'facebook']) if (typeof e.social[s] === 'string') E.social[s] = /^https:\/\//.test(e.social[s]) ? e.social[s].slice(0, 300) : '';
      if (e.abschnitte) for (const s of ['stimmen', 'galerie']) if (typeof e.abschnitte[s] === 'boolean') E.abschnitte[s] = e.abschnitte[s];
      if (e.bildplaetze) for (const s of Object.keys(E.bildplaetze)) if (typeof e.bildplaetze[s] === 'string') E.bildplaetze[s] = e.bildplaetze[s];
      if (e.fristen) for (const s of Object.keys(E.fristen)) { const n = Number(e.fristen[s]); if (n >= 1 && n <= 120) E.fristen[s] = n; }
      if (e.laufband) {
        const L = E.laufband = laufbandVon(E); const n = e.laufband;
        if (typeof n.sichtbar === 'boolean') L.sichtbar = n.sichtbar;
        if (['links', 'rechts'].includes(n.richtung)) L.richtung = n.richtung;
        const t = Number(n.tempo); if (t >= 1 && t <= 10) L.tempo = t;
        if (typeof n.link === 'string') { const k = n.link.trim(); L.link = !k || k.startsWith('/') || /^https:\/\//.test(k) ? kurz(k, 300) : L.link; }
        if (n.text) for (const sp of ['de', 'en']) if (typeof n.text[sp] === 'string') L.text[sp] = kurz(n.text[sp], 1200);
      }
      if (e.infocall) {
        const C = E.infocall = infocallVon(E); const n = e.infocall;
        if (typeof n.sichtbar === 'boolean') C.sichtbar = n.sichtbar;
        if (/^\d{4}-\d{2}-\d{2}$/.test(n.datum || '')) C.datum = n.datum;
        if (/^\d{2}:\d{2}$/.test(n.zeit || '')) C.zeit = n.zeit;
        const d = Number(n.dauer); if (d >= 15 && d <= 240) C.dauer = d;
        if (typeof n.zoom === 'string') { const z = n.zoom.trim(); if (z && !/^https:\/\//.test(z)) return json({ fehler: 'Der Zoom-Link muss mit https:// beginnen.' }, 400); C.zoom = kurz(z, 400); }
        for (const f of ['titel', 'text']) if (n[f]) for (const sp of ['de', 'en']) if (typeof n[f][sp] === 'string') C[f][sp] = kurz(n[f][sp], f === 'titel' ? 120 : 600);
      }
      if (e.tempo) {
        const T = E.tempo = tempoVon(E);
        for (const k of ['impressionen', 'bogen']) { const t = Number(e.tempo[k]); if (t >= 3 && t <= 30) T[k] = t; }
      }
      if (e.musik) {
        const M = E.musik = musikVon(E);
        if (['harfe', 'aus'].includes(e.musik.quelle) || (e.musik.quelle === 'datei' && M.datei)) M.quelle = e.musik.quelle;
        const n = Math.round(Number(e.musik.lautstaerke)); if (n >= 5 && n <= 100) M.lautstaerke = n;
      }
    }
    if (typeof b.entwurf === 'boolean') i.entwurf = b.entwurf;
    await D.inhaltSpeichern(i); await D.protokoll(admin.email, 'Inhalte gespeichert' + (autoUeb ? ` (${autoUeb} Texte automatisch ins Englische übersetzt)` : '')); await seitenNeu();
    return json({ ok: true, autoUeb, autoOffen, texte: autoUeb ? i.texte : undefined });
  }
  if (p === '/uebersetzen' && m === 'POST') {
    try { return json({ text: await uebersetzen(b.text, b.nach === 'de' ? 'de' : 'en') }); }
    catch (er) { return json({ fehler: 'Übersetzung gerade nicht möglich: ' + er.message }, 502); }
  }

  // ---- Info-Call: Anmeldungen und Zoom-Link an alle schicken ----
  if (p === '/infocall' && m === 'GET') {
    const i = await D.inhalt(); const C = infocallDaten({ i, l: 'de' });
    const liste = (await D.anfragen()).filter(a => a.art === 'infocall' && a.infocall === C.datum).map(a => ({ id: a.id, name: a.name, email: a.email, zeit: a.zeit, sprache: a.sprache, nachricht: a.nachricht, linkGesendet: a.linkGesendet || '' }));
    return json({ infocall: { ...C, start: C.start?.toISOString() || '', ende: C.ende?.toISOString() || '' }, anmeldungen: liste, mail: mailBereit() });
  }
  if (p === '/infocall/rundmail' && m === 'POST') {
    const i = await D.inhalt(); const de = infocallDaten({ i, l: 'de' }), en = infocallDaten({ i, l: 'en' });
    if (!de.zoom) return json({ fehler: 'Bitte zuerst den Zoom-Link eintragen und speichern.' }, 400);
    const an = (await D.anfragen()).filter(a => a.art === 'infocall' && a.infocall === de.datum && (b.alle || !a.linkGesendet));
    let ok = 0, fehl = 0;
    for (const a of an) {
      const E2 = a.sprache === 'en'; const C = E2 ? en : de; const vor = a.name.split(' ')[0];
      const r = await sende({ an: a.email, antwortAn: empfaenger(i), betreff: E2 ? `Zoom link: info call on ${C.tag}` : `Zoom-Link: Info-Call am ${C.tag}`,
        html: rahmen(absatz(E2 ? `Dear ${vor},` : `Liebe ${vor},`) + absatz(E2 ? `here is the link for our info call on ${C.tag} at ${C.uhr}.` : `hier ist der Link für unseren Info-Call am ${C.tag} um ${C.uhr}.`) + knopf(C.zoom, E2 ? 'Join on Zoom' : 'Zum Zoom-Call') + (kurz(b.text, 2000) ? absatz(esc(kurz(b.text, 2000)).replace(/\n/g, '<br>')) : '') + `<p style="margin:0 0 14px">${E2 ? 'We look forward to seeing you.<br>Nina &amp; Sabine' : 'Wir freuen uns auf dich.<br>Nina &amp; Sabine'}</p>`, seite, '', { en: E2, karte: karteFuer(i, seite, E2, false) }),
        text: `${C.tag}, ${C.uhr}\nZoom: ${C.zoom}` });
      if (r.ok) { ok++; a.linkGesendet = jetzt(); await D.anfrageSpeichern(a); } else fehl++;
    }
    await D.protokoll(wername0(admin), `Zoom-Link an ${ok} Angemeldete geschickt`);
    return json({ ok: true, gesendet: ok, fehler: fehl });
  }

  // ---- Retreats ----
  if (p === '/retreats' && m === 'GET') return json(await D.retreats());
  if (p === '/retreats' && m === 'POST') {
    const alt = await D.retreats();
    const neu = (Array.isArray(b.liste) ? b.liste : []).slice(0, 50).map(r => {
      const vorher = alt.find(x => x.id === r.id) || {};
      const zw = o => ({ de: kurz(o?.de, 6000), en: kurz(o?.en, 6000) });
      const slug = String(r.slug || r.titel?.de || 'reise').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || id(4);
      return {
        id: vorher.id || r.id || id(6), slug, veroeffentlicht: !!r.veroeffentlicht, status: ['geplant', 'buchbar', 'ausgebucht', 'vorbei'].includes(r.status) ? r.status : 'geplant',
        von: /^\d{4}-\d{2}-\d{2}$/.test(r.von) ? r.von : '', bis: /^\d{4}-\d{2}-\d{2}$/.test(r.bis) ? r.bis : '', plaetze: kurz(r.plaetze, 40), bild: kurz(r.bild, 40), bilder: (Array.isArray(r.bilder) ? r.bilder : []).filter(x => typeof x === 'string' && x).slice(0, 12).map(x => kurz(x, 40)),
        titel: zw(r.titel), untertitel: zw(r.untertitel), ort: zw(r.ort), kurz: zw(r.kurz), text: zw(r.text), ablauf: zw(r.ablauf), leistungen: zw(r.leistungen), mitbringen: zw(r.mitbringen), aufruf: zw(r.aufruf), preis: zw(r.preis), buchung: zw(r.buchung), schluss: zw(r.schluss),
        preisstufen: (Array.isArray(r.preisstufen) ? r.preisstufen : []).slice(0, 6).map(x => ({ name: kurz(x?.name, 80), betrag: Math.max(0, Math.round(Number(String(x?.betrag ?? '').replace(/\./g, '').replace(',', '.')) || 0)), bis: /^\d{4}-\d{2}-\d{2}$/.test(x?.bis || '') ? x.bis : '', text: zw(x?.text) })).filter(x => x.name || x.betrag),
        infos: kurz(r.infos, 8000), packliste: (r.packliste || []).map(x => kurz(x, 200)).filter(Boolean).slice(0, 80),
        galerieLink: /^https:\/\//.test(String(r.galerieLink || '').trim()) ? kurz(String(r.galerieLink).trim(), 500) : '', fotosFrei: !!r.fotosFrei,
        dokumente: vorher.dokumente || [], nachrichten: vorher.nachrichten || [], fotos: vorher.fotos || [],
      };
    });
    const slugs = new Set(); for (const r of neu) { while (slugs.has(r.slug)) r.slug += '-2'; slugs.add(r.slug); }
    await D.retreatsSpeichern(neu); await D.protokoll(admin.email, 'Reisen gespeichert'); await seitenNeu();
    return json({ ok: true, liste: neu });
  }
  if (p === '/nachricht' && m === 'POST') {
    const rs = await D.retreats(); const r = rs.find(x => x.id === b.rid);
    if (!r || !kurz(b.text)) return json({ fehler: 'Reise und Text angeben.' }, 400);
    const n = { id: id(6), zeit: jetzt(), von: admin.name, text: kurz(b.text, 4000) };
    r.nachrichten = [...(r.nachrichten || []), n]; await D.retreatsSpeichern(rs);
    let gemailt = 0;
    if (b.mailen) for (const t of (await D.konten()).filter(x => x.rolle === 'teilnehmerin' && (x.retreats || []).includes(r.id) && x.hash)) {
      const rr = await sende({ an: t.email, betreff: `Neuigkeit zu ${r.titel.de}`, html: rahmen(absatz(`Liebe ${t.name.split(' ')[0]},`) + absatz(n.text) + knopf(seite + '/mein-bereich', 'Zu deinem Bereich') + absatz('Herzlich, Sabine & Nina'), seite, '', { karte: karteFuer(await D.inhalt(), seite, false, false) }), text: n.text });
      if (rr.ok) gemailt++;
    }
    await D.protokoll(admin.email, 'Nachricht an Reise ' + r.titel.de);
    return json({ ok: true, gemailt });
  }
  if (p === '/nachricht/loeschen' && m === 'POST') {
    const rs = await D.retreats(); const r = rs.find(x => x.id === b.rid); if (!r) return json({ fehler: 'Nicht gefunden.' }, 404);
    r.nachrichten = (r.nachrichten || []).filter(n => n.id !== b.id); await D.retreatsSpeichern(rs); return json({ ok: true });
  }

  // ---- Musik für das Atem-Ritual (eigene Datei, in Teilen hochgeladen) ----
  if (p === '/musik' && m === 'POST') {
    const TYPEN = /^audio\/(mpeg|mp3|mp4|x-m4a|m4a|aac|ogg|wav|x-wav|webm)$/;
    const typ = (req.headers.get('x-typ') || '').toLowerCase();
    if (!TYPEN.test(typ)) return json({ fehler: 'Bitte eine Musikdatei hochladen (MP3, M4A, OGG oder WAV).' }, 400);
    const teil = Number(req.headers.get('x-teil')), teile = Number(req.headers.get('x-teile'));
    if (!(teile >= 1 && teile <= 10 && teil >= 0 && teil < teile)) return json({ fehler: 'Die Datei ist zu groß (höchstens 30 MB).' }, 400);
    const mid = teil === 0 ? id(10) : String(req.headers.get('x-mid') || '').replace(/[^\w-]/g, '').slice(0, 20);
    if (!mid) return json({ fehler: 'Upload unvollständig. Bitte noch einmal versuchen.' }, 400);
    const buf = Buffer.from(await req.arrayBuffer());
    if (!buf.length || buf.length > 4 * 1024 * 1024) return json({ fehler: 'Teil der Datei ist zu groß.' }, 400);
    await D.dateiSpeichern('musik', `${mid}-${teil}`, buf, { typ });
    if (teil < teile - 1) return json({ ok: true, mid });
    let groesse = 0;
    for (let n = 0; n < teile; n++) { const { buf: t } = await D.datei('musik', `${mid}-${n}`); if (!t) return json({ fehler: 'Upload unvollständig. Bitte noch einmal versuchen.' }, 400); groesse += t.byteLength; }
    const i = await D.inhalt(); const alt = musikVon(i.einstellungen);
    i.einstellungen.musik = { ...alt, quelle: 'datei', datei: mid, name: kurz(decodeURIComponent(req.headers.get('x-name') || 'Musik'), 120), typ, teile, groesse };
    await D.inhaltSpeichern(i);
    if (alt.datei && alt.datei !== mid) for (let n = 0; n < (alt.teile || 0); n++) await D.dateiLoeschen('musik', `${alt.datei}-${n}`);
    await D.protokoll(admin.email, 'Musik für das Ritual hochgeladen'); await seitenNeu();
    return json({ ok: true, mid, musik: i.einstellungen.musik });
  }
  if (p === '/musik/loeschen' && m === 'POST') {
    const i = await D.inhalt(); const alt = musikVon(i.einstellungen);
    for (let n = 0; n < (alt.teile || 0); n++) await D.dateiLoeschen('musik', `${alt.datei}-${n}`);
    i.einstellungen.musik = { ...alt, quelle: alt.quelle === 'datei' ? 'harfe' : alt.quelle, datei: '', name: '', typ: '', teile: 0, groesse: 0 };
    await D.inhaltSpeichern(i); await D.protokoll(admin.email, 'Eigene Ritual-Musik entfernt'); await seitenNeu();
    return json({ ok: true, musik: i.einstellungen.musik });
  }

  // ---- Bilder & Dokumente (Rohdaten-Upload) ----
  if (p === '/bild' && m === 'POST') {
    const typ = req.headers.get('content-type') || '';
    if (!/^image\/(jpeg|png|webp)$/.test(typ)) return json({ fehler: 'Bitte JPG, PNG oder WebP hochladen.' }, 400);
    const buf = Buffer.from(await req.arrayBuffer());
    if (buf.length > 5 * 1024 * 1024) return json({ fehler: 'Das Bild ist größer als 5 MB.' }, 400);
    const bid = id(8);
    await D.dateiSpeichern('bild', bid, buf, { typ });
    const l = await D.bilder();
    const name0 = kurz(decodeURIComponent(req.headers.get('x-name') || 'bild'), 120);
    const eintrag = { id: bid, name: name0, titel: name0.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').trim(), b: Number(req.headers.get('x-b')) || 0, h: Number(req.headers.get('x-h')) || 0, alt: { de: kurz(decodeURIComponent(req.headers.get('x-alt') || ''), 200), en: '' }, galerie: false, impression: true, zeit: jetzt(), groesse: buf.length };
    l.unshift(eintrag); await D.bilderSpeichern(l); await D.protokoll(admin.email, 'Bild hochgeladen');
    return json({ ok: true, bild: eintrag });
  }
  if (p === '/bilder' && m === 'GET') return json(await D.bilder());
  if (p === '/bild/aendern' && m === 'POST') {
    const l = await D.bilder(); const x = l.find(y => y.id === b.id); if (!x) return json({ fehler: 'Nicht gefunden.' }, 404);
    if (b.alt) x.alt = { de: kurz(b.alt.de, 200), en: kurz(b.alt.en, 200) };
    if (typeof b.galerie === 'boolean') x.galerie = b.galerie;
    if (typeof b.impression === 'boolean') x.impression = b.impression;
    if (typeof b.credit === 'string') x.credit = kurz(b.credit, 80);
    if (typeof b.titel === 'string') x.titel = kurz(b.titel, 80);
    await D.bilderSpeichern(l); await seitenNeu(); return json({ ok: true });
  }
  if (p === '/bild/verschieben' && m === 'POST') { // Reihenfolge (auch der Impressionen) ändern
    const l = await D.bilder(); const n = l.findIndex(y => y.id === b.id); const z = n + (b.richtung === 'vor' ? -1 : 1);
    if (n < 0 || z < 0 || z >= l.length) return json({ ok: true });
    [l[n], l[z]] = [l[z], l[n]]; await D.bilderSpeichern(l); await seitenNeu(); return json({ ok: true });
  }
  if (p === '/bild/loeschen' && m === 'POST') {
    const l = await D.bilder(); await D.bilderSpeichern(l.filter(y => y.id !== b.id)); await D.dateiLoeschen('bild', b.id);
    const i = await D.inhalt(); for (const s in i.einstellungen.bildplaetze) if (i.einstellungen.bildplaetze[s] === b.id) i.einstellungen.bildplaetze[s] = '';
    await D.inhaltSpeichern(i);
    const rs = await D.retreats(); rs.forEach(r => { if (r.bild === b.id) r.bild = ''; if (r.bilder) r.bilder = r.bilder.filter(x => x !== b.id); }); await D.retreatsSpeichern(rs);
    await D.protokoll(admin.email, 'Bild gelöscht'); await seitenNeu(); return json({ ok: true });
  }
  if (p === '/dokument' && m === 'POST') {
    const rid = u.searchParams.get('rid'); const rs = await D.retreats(); const r = rs.find(x => x.id === rid);
    if (!r) return json({ fehler: 'Reise nicht gefunden.' }, 404);
    const buf = Buffer.from(await req.arrayBuffer());
    if (buf.length > 4 * 1024 * 1024) return json({ fehler: 'Das PDF ist größer als 4 MB.' }, 400);
    if (buf.subarray(0, 5).toString() !== '%PDF-') return json({ fehler: 'Das ist keine PDF-Datei.' }, 400);
    const did = id(8); await D.dateiSpeichern('dok', did, buf, { typ: 'application/pdf' });
    r.dokumente = [...(r.dokumente || []), { id: did, name: kurz(decodeURIComponent(req.headers.get('x-name') || 'Unterlage.pdf'), 120), zeit: jetzt() }];
    await D.retreatsSpeichern(rs); await D.protokoll(admin.email, 'Unterlage hochgeladen'); return json({ ok: true, dokumente: r.dokumente });
  }
  // Fotos nach der Reise: Original (verkleinert im Browser) + Vorschaubild, nur für Teilnehmerinnen der Reise
  if (p === '/reisefoto' && m === 'POST') {
    const rid = u.searchParams.get('rid'); const rs = await D.retreats(); const r = rs.find(x => x.id === rid);
    if (!r) return json({ fehler: 'Reise nicht gefunden.' }, 404);
    if ((req.headers.get('content-type') || '') !== 'image/jpeg') return json({ fehler: 'Bitte Fotos als JPG hochladen.' }, 400);
    const buf = Buffer.from(await req.arrayBuffer());
    if (!buf.length || buf.length > 5.5 * 1024 * 1024) return json({ fehler: 'Ein Foto ist zu groß (höchstens 5 MB nach dem Verkleinern).' }, 400);
    const klein = String(req.headers.get('x-klein') || '').replace(/[^\w-]/g, '');
    if (klein) { if (!(r.fotos || []).find(f => f.id === klein)) return json({ fehler: 'Foto nicht gefunden.' }, 404); await D.dateiSpeichern('reisefoto', klein + '-k', buf, { typ: 'image/jpeg' }); return json({ ok: true }); }
    if ((r.fotos || []).length >= 600) return json({ fehler: 'Höchstens 600 Fotos je Reise.' }, 400);
    const fid = id(10); await D.dateiSpeichern('reisefoto', fid, buf, { typ: 'image/jpeg' });
    const f = { id: fid, name: kurz(decodeURIComponent(req.headers.get('x-name') || 'foto.jpg'), 120).replace(/\.[a-z0-9]+$/i, '') + '.jpg', b: Number(req.headers.get('x-b')) || 0, h: Number(req.headers.get('x-h')) || 0, groesse: buf.length, zeit: jetzt() };
    const frisch = await D.retreats(); const rr = frisch.find(x => x.id === rid); rr.fotos = [...(rr.fotos || []), f]; await D.retreatsSpeichern(frisch);
    return json({ ok: true, foto: f });
  }
  if (p === '/reisefoto/loeschen' && m === 'POST') {
    const rs = await D.retreats(); const r = rs.find(x => x.id === b.rid); if (!r) return json({ fehler: 'Nicht gefunden.' }, 404);
    const ids = new Set(Array.isArray(b.ids) ? b.ids : [b.id]);
    for (const f of (r.fotos || []).filter(f => ids.has(f.id))) { await D.dateiLoeschen('reisefoto', f.id).catch(() => {}); await D.dateiLoeschen('reisefoto', f.id + '-k').catch(() => {}); }
    r.fotos = (r.fotos || []).filter(f => !ids.has(f.id)); await D.retreatsSpeichern(rs); await D.protokoll(admin.email, `${ids.size} Reisefoto(s) gelöscht`);
    return json({ ok: true, fotos: r.fotos });
  }
  if (p === '/dokument/loeschen' && m === 'POST') {
    const rs = await D.retreats(); const r = rs.find(x => x.id === b.rid); if (!r) return json({ fehler: 'Nicht gefunden.' }, 404);
    r.dokumente = (r.dokumente || []).filter(d => d.id !== b.id); await D.dateiLoeschen('dok', b.id); await D.retreatsSpeichern(rs);
    return json({ ok: true, dokumente: r.dokumente });
  }

  // ---- Anfragen ----
  if (p === '/anfragen' && m === 'GET') return json(await D.anfragen());
  if (p === '/anfrage' && m === 'POST') {
    const a = await D.anfrage(b.id); if (!a) return json({ fehler: 'Nicht gefunden.' }, 404);
    if (['neu', 'in-arbeit', 'angenommen', 'warteliste', 'abgelehnt', 'gebucht', 'erledigt'].includes(b.status)) { if (a.status !== b.status) a.verlauf = [...(a.verlauf || []), { zeit: jetzt(), was: 'Status: ' + b.status, wer: admin.name || admin.email }]; a.status = b.status; }
    if (typeof b.notiz === 'string') a.notiz = b.notiz.slice(0, 2000);
    if (typeof b.adresse === 'string') a.adresse = b.adresse.slice(0, 400);
    await D.anfrageSpeichern(a); return json({ ok: true });
  }
  // ---- Abwicklung: Entscheidung, Rechnungen, Zahlungen, Mahnwesen ----
  const wername = admin.name || admin.email || 'Verwaltung';
  if (p === '/anfrage/entscheiden' && m === 'POST') {
    const a = await D.anfrage(b.id); if (!a) return json({ fehler: 'Nicht gefunden.' }, 404);
    const e = b.entscheidung; if (!['annehmen', 'ablehnen', 'warteliste'].includes(e)) return json({ fehler: 'Unbekannte Entscheidung.' }, 400);
    const rs = await D.retreats(); const ret = rs.find(x => x.id === (b.retreatId || a.retreatId));
    if (typeof b.adresse === 'string') a.adresse = b.adresse.slice(0, 400);
    a.status = { annehmen: 'angenommen', ablehnen: 'abgelehnt', warteliste: 'warteliste' }[e];
    if (ret) { a.retreatId = ret.id; a.retreat = a.retreat || ret.titel.de; }
    a.verlauf = [...(a.verlauf || []), { zeit: jetzt(), was: { annehmen: 'Angenommen', ablehnen: 'Abgelehnt', warteliste: 'Auf die Warteliste gesetzt' }[e], wer: wername }];
    await D.anfrageSpeichern(a);
    let rechnungId = '', einladung = '';
    if (e === 'annehmen' && b.rechnung && ret) rechnungId = (await B.rechnungErstellen({ anfrage: a, retreat: ret, art: 'anzahlung', preis: Number(b.preis) || 0, beispiel: a.beispiel }, wername)).id;
    if (e === 'annehmen' && b.zugang && !a.beispiel && emailOk(a.email)) {
      let k = await D.kontoNachMail(a.email);
      k = k || { id: id(9), email: a.email, angelegt: jetzt(), sitzungVersion: 1, aktiv: true, rolle: 'teilnehmerin', name: a.name };
      k.retreats = [...new Set([...(k.retreats || []), ...(ret ? [ret.id] : [])])];
      if (!k.hash) { einladung = `${seite}/einladung?t=${neueEinladung(k)}`; }
      await D.kontoSpeichern(k);
    }
    await D.protokoll(wername, `Anfrage ${a.status}`);
    return json({ ok: true, rechnungId, einladung, zugangSchonDa: e === 'annehmen' && b.zugang && !einladung && !a.beispiel });
  }
  if (p === '/buchungen' && m === 'GET') {
    const E = await B.reEinstellungen(); const rs = await D.retreats();
    return json({ einstellungen: E, mail: mailBereit(), retreats: rs.map(r => ({ id: r.id, titel: r.titel.de, preis: r.preis?.de || '', preisBetrag: B.preisAusText(r.preis?.de) })),
      rechnungen: (await B.rechnungen()).map(r => ({ ...B.auswerten(r, E), link: B.rechnungsLink(r, seite) })) });
  }
  if (p === '/buchungen/einstellungen' && m === 'POST') { await B.reEinstellungenSpeichern(b); await D.protokoll(wername, 'Rechnungseinstellungen gespeichert'); return json({ ok: true }); }
  if (p === '/rechnung/neu' && m === 'POST') {
    const a = b.anfrageId ? await D.anfrage(b.anfrageId) : null;
    const ret = (await D.retreats()).find(x => x.id === (b.retreatId || a?.retreatId));
    if (!kurz(b.name || a?.name)) return json({ fehler: 'Bitte einen Namen angeben.' }, 400);
    const r = await B.rechnungErstellen({ anfrage: a, name: b.name, email: b.email, adresse: b.adresse, retreat: ret, art: b.art, preis: Number(b.preis) || 0, positionen: b.positionen, beispiel: a?.beispiel }, wername);
    return json({ ok: true, id: r.id });
  }
  if (p.startsWith('/rechnung/') && m === 'POST') {
    const r = await B.rechnung(b.id); if (!r) return json({ fehler: 'Rechnung nicht gefunden.' }, 404);
    const E = await B.reEinstellungen();
    if (p === '/rechnung/aendern') {
      for (const f of ['name', 'email', 'adresse', 'notiz']) if (typeof b[f] === 'string') r[f] = b[f].slice(0, f === 'adresse' || f === 'notiz' ? 600 : 200);
      if (/^\d{4}-\d{2}-\d{2}$/.test(b.faellig || '')) r.faellig = b.faellig;
      if (Array.isArray(b.positionen) && !r.versandt) r.positionen = b.positionen.map(x => ({ text: kurz(x.text, 300), betrag: Math.round(Number(x.betrag) * 100) / 100 || 0 })).filter(x => x.text);
      r.verlauf = [...(r.verlauf || []), { zeit: jetzt(), was: 'Rechnung bearbeitet', wer: wername }];
    } else if (p === '/rechnung/zahlung') {
      const betrag = Math.round(Number(String(b.betrag).replace(',', '.')) * 100) / 100;
      if (!(betrag > 0)) return json({ fehler: 'Bitte einen Betrag größer 0 eingeben.' }, 400);
      r.zahlungen = [...(r.zahlungen || []), { id: id(5), datum: /^\d{4}-\d{2}-\d{2}$/.test(b.datum || '') ? b.datum : B.heute(), betrag, notiz: kurz(b.notiz, 120) }];
      r.verlauf = [...(r.verlauf || []), { zeit: jetzt(), was: `Zahlung ${B.euro(betrag)} erfasst`, wer: wername }];
      if (B.auswerten(r, E).offen <= 0 && r.anfrageId) { const a = await D.anfrage(r.anfrageId); if (a && a.status === 'angenommen' && r.art !== 'anzahlung') { a.status = 'gebucht'; await D.anfrageSpeichern(a); } }
    } else if (p === '/rechnung/zahlung/loeschen') {
      r.zahlungen = (r.zahlungen || []).filter(z => z.id !== b.zid);
      r.verlauf = [...(r.verlauf || []), { zeit: jetzt(), was: 'Zahlung entfernt', wer: wername }];
    } else if (p === '/rechnung/storno') {
      r.storniert = jetzt(); r.verlauf = [...(r.verlauf || []), { zeit: jetzt(), was: 'Storniert', wer: wername }];
    } else if (p === '/rechnung/versandt') {
      r.versandt = r.versandt || jetzt(); r.verlauf = [...(r.verlauf || []), { zeit: jetzt(), was: 'Als versendet markiert', wer: wername }];
    } else if (p === '/rechnung/loeschen') {
      if (!r.beispiel) return json({ fehler: 'Echte Rechnungen müssen aufbewahrt werden (7 Jahre). Bitte stornieren statt löschen.' }, 400);
      await (await import('../../lib/store.mjs')).store().then(s => s.del('rechnung/' + r.id)); return json({ ok: true });
    } else return json({ fehler: 'Nicht gefunden.' }, 404);
    await B.rechnungSpeichern(r); await D.protokoll(wername, `Rechnung ${r.nr}: ${p.split('/').pop()}`);
    return json({ ok: true });
  }
  if ((p === '/mail/vorschau' || p === '/mail/senden') && m === 'POST') {
    if (!B.NAMEN[b.art]) return json({ fehler: 'Unbekannte Vorlage.' }, 400);
    const a = b.anfrageId ? await D.anfrage(b.anfrageId) : null;
    const r = b.rechnungId ? await B.rechnung(b.rechnungId) : null;
    const rs = await D.retreats(); const ret = rs.find(x => x.id === (r?.retreatId || a?.retreatId));
    const E = await B.reEinstellungen();
    if (p === '/mail/vorschau') return json({ ...(await B.mailVorlage(b.art, { anfrage: a, rechnung: r, retreat: ret, einladung: kurz(b.einladung, 400), seite, E })), mail: mailBereit(), beispiel: !!(a?.beispiel || r?.beispiel) });
    if (!emailOk(b.an)) return json({ fehler: 'Bitte eine gültige Empfängeradresse angeben.' }, 400);
    const e = await B.mailAbschicken({ art: b.art, anfrage: a, rechnung: r, an: b.an.trim(), betreff: kurz(b.betreff, 200), text: kurz(b.text, 8000), manuell: !!b.manuell, wer: wername, seite });
    if (!e.ok) return json({ fehler: e.fehler }, 400);
    return json({ ok: true, weg: e.weg });
  }
  if (p === '/beispiele/entfernen' && m === 'POST') { const n = await B.beispieleEntfernen(); await D.protokoll(wername, `${n} Beispieldatensätze entfernt`); return json({ ok: true, n }); }
  if (p === '/anfrage/loeschen' && m === 'POST') { await D.anfrageLoeschen(b.id); await D.protokoll(admin.email, 'Anfrage gelöscht'); return json({ ok: true }); }

  // ---- Konten ----
  if (p === '/konten' && m === 'GET') return json((await D.konten()).map(({ hash, einladung, ...k }) => ({ ...k, eingeladen: !!einladung && !hash, kennwortGesetzt: !!hash })));
  if (p === '/konto/einladen' && m === 'POST') {
    if (!emailOk(b.email) || !kurz(b.name, 80)) return json({ fehler: 'Bitte Name und gültige E-Mail angeben.' }, 400);
    const mail = b.email.toLowerCase().trim();
    let k = await D.kontoNachMail(mail);
    if (k && k.hash && !b.erneut) return json({ fehler: 'Für diese Adresse gibt es schon ein Konto.' }, 409);
    k = k || { id: id(9), email: mail, angelegt: jetzt(), sitzungVersion: 1, aktiv: true };
    k.name = kurz(b.name, 80); k.rolle = b.rolle === 'admin' ? 'admin' : 'teilnehmerin';
    k.retreats = Array.isArray(b.retreats) ? b.retreats.slice(0, 20) : (k.retreats || []);
    const tok = neueEinladung(k); await D.kontoSpeichern(k);
    const link = `${seite}/einladung?t=${tok}`;
    const rs = await D.retreats(); const reise = rs.filter(r => k.retreats.includes(r.id)).map(r => r.titel.de).join(', ');
    const r = await sende({ an: k.email, betreff: k.rolle === 'admin' ? 'Dein Zugang zur Verwaltung von Anam Cara' : 'Dein persönlicher Bereich bei Anam Cara',
      html: rahmen(absatz(`Liebe ${k.name.split(' ')[0]},`) + absatz(k.rolle === 'admin' ? 'für dich wurde ein Zugang zum Dashboard von anam-cara.at angelegt.' : `schön, dass du dabei bist${reise ? ' – ' + reise : ''}. In deinem persönlichen Bereich findest du ab jetzt Reiseinfos, Packliste und Unterlagen.`) + knopf(link, 'Kennwort festlegen') + absatz('Der Link gilt 14 Tage.') + absatz('Herzlich, Sabine & Nina'), seite, '', { karte: k.rolle === 'admin' ? '' : karteFuer(await D.inhalt(), seite, false, false) }), text: link });
    await D.protokoll(admin.email, `Einladung (${k.rolle}) erstellt`);
    return json({ ok: true, link, gemailt: r.ok, mailFehler: r.ok ? '' : r.fehler });
  }
  if (p === '/konto/aendern' && m === 'POST') {
    const k = await D.konto(b.id); if (!k) return json({ fehler: 'Nicht gefunden.' }, 404);
    if (Array.isArray(b.retreats)) k.retreats = b.retreats.slice(0, 20);
    if (typeof b.name === 'string' && b.name.trim()) k.name = kurz(b.name, 80);
    if (typeof b.telefon === 'string') k.telefon = kurz(b.telefon, 40);
    if (typeof b.kopieAus === 'boolean') k.kopieAus = b.kopieAus;
    if (typeof b.aktiv === 'boolean' && k.id !== admin.id) { k.aktiv = b.aktiv; if (!b.aktiv) k.sitzungVersion = (k.sitzungVersion || 1) + 1; }
    await D.kontoSpeichern(k); await D.protokoll(admin.email, 'Konto geändert'); return json({ ok: true });
  }
  if (p === '/konto/loeschen' && m === 'POST') {
    if (b.id === admin.id) return json({ fehler: 'Das eigene Konto kann hier nicht gelöscht werden.' }, 400);
    const admins = (await D.konten()).filter(x => x.rolle === 'admin');
    const k = await D.konto(b.id); if (!k) return json({ fehler: 'Nicht gefunden.' }, 404);
    if (k.rolle === 'admin' && admins.length <= 1) return json({ fehler: 'Das letzte Verwaltungskonto bleibt bestehen.' }, 400);
    await D.dateiLoeschen('profilbild', b.id).catch(() => {});
    await D.kontoLoeschen(b.id); await D.protokoll(admin.email, 'Konto gelöscht'); return json({ ok: true });
  }
  if (p === '/ich' && m === 'POST') {
    admin.name = kurz(b.name, 80) || admin.name; admin.telefon = kurz(b.telefon, 40);
    if (typeof b.email === 'string') { if (b.email && !emailOk(b.email)) return json({ fehler: 'Die E-Mail-Adresse ist ungültig.' }, 400); const andere = b.email && (await D.kontoNachMail(b.email)); if (andere && andere.id !== admin.id) return json({ fehler: 'Diese E-Mail-Adresse gehört schon zu einem anderen Konto.' }, 409); admin.email = b.email.toLowerCase().trim(); }
    await D.kontoSpeichern(admin); return json({ ok: true });
  }

  // Anmeldecode per E-Mail für das eigene Konto aus-/einschalten (Ausschalten nur mit Kennwort-Bestätigung)
  if (p === '/ich/code' && m === 'POST') {
    const aus = b.aus === true;
    if (aus && !kennwortOk(String(b.kennwort || ''), admin.hash)) return json({ fehler: 'Das Kennwort stimmt nicht.' }, 403);
    if (aus) admin.codeAus = true; else delete admin.codeAus;
    await D.kontoSpeichern(admin); await D.protokoll(admin.benutzer || admin.email, aus ? 'Anmeldecode per E-Mail deaktiviert' : 'Anmeldecode per E-Mail aktiviert');
    return json({ ok: true, codeAus: aus });
  }

  // ---- Stimmen ----
  if (p === '/stimmen' && m === 'GET') return json(await D.stimmen());
  if (p === '/stimme' && m === 'POST') {
    const s = (await D.stimmen()).find(x => x.id === b.id); if (!s) return json({ fehler: 'Nicht gefunden.' }, 404);
    if (typeof b.freigegeben === 'boolean') { if (b.freigegeben && !s.einwilligung) return json({ fehler: 'Ohne Einwilligung der Teilnehmerin darf diese Rückmeldung nicht veröffentlicht werden.' }, 400); s.freigegeben = b.freigegeben; }
    if (typeof b.text === 'string' && b.text.trim()) s.text = kurz(b.text, 2000);
    if (typeof b.name === 'string' && b.name.trim()) s.name = kurz(b.name, 60);
    await D.stimmeSpeichern(s); await seitenNeu(); return json({ ok: true });
  }
  if (p === '/stimme/loeschen' && m === 'POST') { await D.stimmeLoeschen(b.id); await seitenNeu(); return json({ ok: true }); }

  // ---- Newsletter ----
  if (p === '/nl' && m === 'GET') {
    const kt = await D.kontakte();
    return json({
      zaehler: { aktiv: kt.filter(k => k.status === 'aktiv').length, unbestaetigt: kt.filter(k => k.status === 'unbestaetigt').length, abgemeldet: kt.filter(k => k.status === 'abgemeldet').length },
      kontakte: kt.map(k => ({ email: k.email, name: k.name, status: k.status, angelegt: k.angelegt, quelle: k.quelle, nachweise: k.nachweise })).sort((a, b) => (b.angelegt || '').localeCompare(a.angelegt || '')),
      entwurf: (await D.nlEntwurf()) || null,
      laeufe: (await D.nlLaeufe()).slice(0, 20),
    });
  }
  if (p === '/nl/entwurf' && m === 'POST') {
    const alt = await D.nlEntwurf();
    const e = {
      laufId: b.neu || !alt?.laufId ? 'l' + Date.now().toString(36) + id(3) : alt.laufId,
      betreff: kurz(b.betreff, 200), anrede: ['liebe', 'hallo', 'keine', 'frei'].includes(b.anrede) ? b.anrede : 'liebe', anredeFrei: kurz(b.anredeFrei, 120),
      bloecke: (Array.isArray(b.bloecke) ? b.bloecke : []).slice(0, 30).map(x => ({ typ: x.typ, text: kurz(x.text, 6000), id: kurz(x.id, 40), rid: kurz(x.rid, 40), url: /^https?:\/\//.test(x.url || '') ? kurz(x.url, 500) : '' })).filter(x => ['text', 'bild', 'reise', 'knopf'].includes(x.typ)),
      geaendert: jetzt(),
    };
    const gleich = alt && signatur(alt) === signatur(e) && alt.laufId === e.laufId;
    e.ok = gleich ? !!alt.ok : false;               // jede Änderung nimmt das OK zurück
    if (b.ok === true) e.ok = true;
    await D.nlEntwurfSpeichern(e);
    return json({ ok: true, entwurf: e });
  }
  if (p === '/nl/vorschau' && m === 'GET') {
    const e = await D.nlEntwurf(); if (!e) return new Response('Noch kein Entwurf.', { status: 404 });
    const html = await briefHtml(e, { name: admin.name }, seite, '#abbestellen-vorschau');
    return new Response(html, { headers: { ...SICHERHEIT, 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'content-security-policy': "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; font-src 'self'; frame-ancestors 'self'" , 'x-frame-options': 'SAMEORIGIN' } });
  }
  if (p === '/nl/senden' && m === 'POST') {
    const r = await portion({ laufId: b.laufId, geraet: kurz(b.geraet, 40), n: Number(b.n) || 15, seite });
    if (r.status !== 200) return json({ fehler: r.fehler }, r.status);
    if (r.fertig) await D.protokoll(admin.email, 'Newsletter versendet');
    return json(r);
  }
  if (p === '/nl/lauf/ausblenden' && m === 'POST') {
    const l = await D.nlLauf(b.id); if (!l) return json({ fehler: 'Nicht gefunden.' }, 404);
    l.ausgeblendet = true; await D.nlLaufSpeichern(l); return json({ ok: true });
  }
  if (p === '/nl/kontakt' && m === 'POST') {
    // Wiederaufnahme oder händische Aufnahme – nur mit nachweisbarer Zustimmung der Person
    if (!emailOk(b.email)) return json({ fehler: 'Bitte gültige E-Mail angeben.' }, 400);
    if (b.zustimmung !== true) return json({ fehler: 'Nur mit Zustimmung der Person möglich.' }, 400);
    const k = (await D.kontakt(b.email)) || { email: b.email.toLowerCase().trim(), angelegt: jetzt() };
    k.status = 'aktiv'; k.name = kurz(b.name, 80) || k.name || '';
    k.nachweise = [...(k.nachweise || []), { zeit: jetzt(), weg: b.wiederaufnehmen ? 'Wiederaufnahme im Dashboard' : 'Händisch im Dashboard eingetragen', wortlaut: kurz(b.wortlaut, 500) || 'Zustimmung liegt laut Verwaltung vor', durch: admin.name }];
    delete k.abgemeldet; await D.kontaktSpeichern(k); await D.protokoll(admin.email, b.wiederaufnehmen ? 'Newsletter-Kontakt wieder aufgenommen' : 'Newsletter-Kontakt eingetragen');
    return json({ ok: true });
  }
  if (p === '/nl/kontakt/loeschen' && m === 'POST') { await D.kontaktLoeschen(b.email); await D.protokoll(admin.email, 'Newsletter-Kontakt gelöscht'); return json({ ok: true }); }

  // ---- Statistik & Sichtbarkeit ----
  if (p === '/statistik' && m === 'GET') {
    const tage = await D.statistik(Math.min(90, Number(u.searchParams.get('tage')) || 30));
    const seiten = {}, quellen = {};
    tage.forEach(t => { for (const [k, v] of Object.entries(t.seiten)) seiten[k] = (seiten[k] || 0) + v; for (const [k, v] of Object.entries(t.quellen)) quellen[k] = (quellen[k] || 0) + v; });
    const an = await D.anfragen(); const seit = Date.now() - tage.length * 864e5;
    const arten = {}; an.filter(a => Date.parse(a.zeit) > seit).forEach(a => arten[a.art] = (arten[a.art] || 0) + 1);
    return json({ tage: tage.map(t => ({ tag: t.tag, n: t.summe })), seiten: Object.entries(seiten).sort((a, b) => b[1] - a[1]).slice(0, 15), quellen: Object.entries(quellen).sort((a, b) => b[1] - a[1]).slice(0, 10), anfragenNachArt: arten });
  }
  if (p === '/check' && m === 'GET') return json(await sichtbarkeitsCheck());

  // ---- Sicherung ----
  if (p === '/sicherung' && m === 'GET') {
    const s = await D.sicherungErstellen(); await D.protokoll(admin.email, 'Sicherung heruntergeladen');
    return new Response(JSON.stringify(s), { headers: { ...SICHERHEIT, 'content-type': 'application/json', 'content-disposition': `attachment; filename="anam-cara-sicherung-${s.erstellt.slice(0, 10)}.json"`, 'cache-control': 'no-store' } });
  }
  if (p === '/sicherungen' && m === 'GET') return json(await D.sicherungenListe());
  if (p === '/sicherung/jetzt' && m === 'POST') { const t = await D.sicherungAblegen(); return json({ ok: true, tag: t }); }
  if (p === '/sicherung/einspielen' && m === 'POST') {
    let s = b.sicherung;
    if (b.tag) s = await D.sicherungLaden(b.tag);
    if (b.bestaetigt !== true) return json({ fehler: 'Bitte bestätigen.' }, 400);
    await D.sicherungAblegen(); // vorher den aktuellen Stand sichern
    await D.sicherungEinspielen(s); await D.protokoll(admin.email, 'Sicherung eingespielt'); await seitenNeu();
    return json({ ok: true });
  }
  if (p === '/protokoll' && m === 'GET') return json(await D.protokollLesen());
  if (p === '/mailwache' && m === 'GET') return json({ wache: await wacheLesen(), an: empfaenger(await D.inhalt()) });
  if (p === '/mailwache' && m === 'POST') { const w = await mailPruefen(seite, { anlass: 'von Hand' }); await D.protokoll(admin.email, 'Mail-Test von Hand'); return json({ wache: w }); }
  if (p === '/aufraeumen' && m === 'POST') { const n = await D.aufraeumen(); return json({ ok: true, geloescht: n }); }

  return json({ fehler: 'Nicht gefunden.' }, 404);
}

// Prüft Inhalte auf SEO-/GEO-Lücken und Pflichtangaben – Grundlage für die laufende Optimierung
async function sichtbarkeitsCheck() {
  const [i, rs, bl] = await Promise.all([D.inhalt(), D.retreats(), D.bilder()]);
  const E = i.einstellungen; const befunde = [];
  const add = (stufe, bereich, text, wo) => befunde.push({ stufe, bereich, text, wo });
  if (!E.email) add('rot', 'Recht', 'Im Impressum fehlt eine E-Mail-Adresse (Pflicht nach § 5 ECG).', 'einstellungen');
  if (!E.rechtsform) add('gelb', 'Recht', 'Rechtsform ist nicht angegeben (Einzelunternehmen, GesbR, GmbH …).', 'einstellungen');
  if (!E.uid) add('gelb', 'Recht', 'UID-Nummer oder Hinweis „Kleinunternehmerin" fehlt im Impressum.', 'einstellungen');
  if (i.entwurf) add('gelb', 'Texte', 'Es sind noch Entwurfstexte aktiv. Bitte durch eigene Texte ersetzen und den Entwurfs-Hinweis ausschalten.', 'texte');
  for (const l of ['de', 'en']) for (const [k, , , g] of FELDER) {
    const v = i.texte[l][k] || '';
    if (!v.trim() && !/^faq\.(1[1-4])\./.test(k)) add('gelb', 'Texte', `${l.toUpperCase()}: Feld „${k}" (${g}) ist leer.`, 'texte');
    if (/\[.*folgt.*\]/i.test(v)) add('gelb', 'Texte', `${l.toUpperCase()}: Platzhalter in „${k}" ersetzen.`, 'texte');
    if (k.endsWith('.titel') && k.startsWith('seo.') && v.length > 62) add('gelb', 'Google', `${l.toUpperCase()}: Seitentitel „${k}" ist ${v.length} Zeichen lang (Google kürzt ab ca. 60).`, 'texte');
    if (k.endsWith('.beschreibung') && (v.length < 110 || v.length > 165)) add('gelb', 'Google', `${l.toUpperCase()}: Beschreibung „${k}" hat ${v.length} Zeichen (ideal 120–160).`, 'texte');
  }
  for (const [s, v] of Object.entries(E.bildplaetze)) if (!v) add('gelb', 'Bilder', `Bildplatz „${s}" hat noch kein Foto.`, 'bilder');
  for (const b of bl) { if (!b.alt?.de) add('gelb', 'Barrierefreiheit', `Bild „${b.name}" hat keinen Alternativtext (DE).`, 'bilder'); if (!b.alt?.en) add('hinweis', 'Barrierefreiheit', `Bild „${b.name}" hat keinen englischen Alternativtext.`, 'bilder'); }
  for (const r of rs.filter(x => x.veroeffentlicht)) {
    if (!r.bild) add('gelb', 'Reisen', `„${r.titel.de}" hat kein Foto.`, 'reisen');
    if ((r.text?.de || '').length < 400) add('gelb', 'Google/KI', `„${r.titel.de}": Beschreibung ist kurz (${(r.text?.de || '').length} Zeichen). Ab ca. 600 Zeichen mit Ort, Unterkunft und Tagesablauf wird die Seite von Google und KI-Assistenten besser verstanden.`, 'reisen');
    if (!r.ablauf?.de) add('gelb', 'Google/KI', `„${r.titel.de}": Tagesablauf fehlt.`, 'reisen');
    if (!r.leistungen?.de) add('gelb', 'Google/KI', `„${r.titel.de}": Enthaltene Leistungen fehlen.`, 'reisen');
    if (!r.text?.en || r.text.en === r.text.de) add('hinweis', 'Englisch', `„${r.titel.de}": englischer Text fehlt oder ist gleich wie der deutsche.`, 'reisen');
  }
  if (!E.gscToken) add('gelb', 'Google', 'Google Search Console ist noch nicht verbunden (Bestätigungscode unter Einstellungen eintragen).', 'einstellungen');
  if (!E.abschnitte.stimmen) add('hinweis', 'Vertrauen', 'Stimmen von Teilnehmerinnen sind ausgeblendet. Nach der ersten Reise Rückmeldungen freigeben und einschalten.', 'stimmen');
  { const w = await wacheLesen(); if (w) for (const pr of (w.probleme || [])) add(pr.stufe, 'Mail', pr.text, 'technik'); else add('gelb', 'Mail', 'Die tägliche Mail-Prüfung ist noch nicht gelaufen.', 'technik'); }
  if (!env('RESEND_API_KEY') && env('MAIL_TESTMODUS') !== '1') add('rot', 'Technik', 'Kein Mailversand eingerichtet (RESEND_API_KEY). Formulare werden gespeichert, aber nicht per Mail gemeldet; Anmeldecodes können nicht zugestellt werden.', 'technik');
  return { befunde, stand: jetzt() };
}

export const config = { path: '/api/*' };
