/* Persönlicher Bereich der Teilnehmerinnen */
(() => {
  const { esc, api, meldung, zeit, $, $$, abmelden } = A;
  const main = $('#inhalt');
  const absaetze = s => String(s || '').split(/\n\s*\n/).filter(x => x.trim()).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
  const tageBis = iso => Math.ceil((new Date(iso + 'T00:00:00') - new Date(new Date().toDateString())) / 864e5);

  async function laden() {
    const d = await api('/bereich');
    $('#wer').textContent = d.konto.name;
    $('#kopf-aktionen').innerHTML = `${d.konto.rolle === 'admin' ? '<a class="knopf knopf--leise knopf--klein" href="/verwaltung">Verwaltung</a>' : ''}<button class="knopf knopf--leise knopf--klein" id="ab">Abmelden</button>`;
    $('#ab').onclick = abmelden;
    const vor = d.konto.name.split(' ')[0];
    D = d;
    main.innerHTML = `<div class="begruessung">${avatar(d.konto, 'gross')}<div><p class="vorzeile">Dein Bereich</p><h1 class="h1">Hallo ${esc(vor)}</h1></div></div>
      ${d.reisen.length ? '' : '<div class="karte"><p>Hier erscheinen deine Reiseinfos, sobald Sabine oder Nina dich einer Reise zugeordnet haben.</p></div>'}
      ${d.reisen.map(reise).join('')}
      ${profil(d.konto)}`;
    binden(d);
  }

  let D = null;
  const avatar = (k, cls = '') => k.profilbild ? `<img class="avatar ${cls}" src="/api/profilbild/${encodeURIComponent(D?.konto?.id || 'ich')}?v=${Date.now()}" alt="Dein Profilbild" width="96" height="96">` : `<span class="avatar avatar--leer ${cls}" aria-hidden="true">${esc((k.name || '?').trim()[0] || '?')}</span>`;
  const ERN = [['klassisch', 'Klassisch'], ['vegetarisch', 'Vegetarisch'], ['vegan', 'Vegan']];

  function angaben(r) {
    const k = D.konto, A = k.angaben || {}, R = (k.reiseangaben || {})[r.id] || {};
    const flug = (w, t) => { const F = R[w] || {}; return `<fieldset class="flug"><legend>${t}</legend><div class="raster3">
      <div class="feld"><label for="${w}-d-${esc(r.id)}">Datum</label><input id="${w}-d-${esc(r.id)}" name="${w}.datum" type="date" value="${esc(F.datum || '')}"></div>
      <div class="feld"><label for="${w}-z-${esc(r.id)}">Uhrzeit</label><input id="${w}-z-${esc(r.id)}" name="${w}.zeit" type="time" value="${esc(F.zeit || '')}"></div>
      <div class="feld"><label for="${w}-f-${esc(r.id)}">Flugnummer</label><input id="${w}-f-${esc(r.id)}" name="${w}.flug" value="${esc(F.flug || '')}" placeholder="z. B. EI 661" maxlength="20" autocapitalize="characters"></div></div>
      <div class="feld"><label for="${w}-n-${esc(r.id)}">Anmerkung <span class="feld__hinweis">freiwillig, z. B. „reise schon einen Tag früher an“</span></label><input id="${w}-n-${esc(r.id)}" name="${w}.notiz" value="${esc(F.notiz || '')}" maxlength="200"></div></fieldset>`; };
    const vollstaendig = k.name && A.adresse && k.telefon && A.ernaehrung && R.ankunft?.datum && R.abreise?.datum && R.fotoOk;
    return `<details class="karte angaben" ${vollstaendig ? '' : 'open'}><summary class="h3">Deine Reiseangaben ${vollstaendig ? '<span class="etikett etikett--gruen">vollständig</span>' : '<span class="etikett etikett--neu">bitte ausfüllen</span>'}</summary>
      <p class="klein">Diese Angaben sehen nur Sabine und Nina. Sie brauchen sie für Shuttle, Zimmer und Küche.</p>
      <form class="angaben__form" novalidate>
        <div class="profilbild"><div data-avatar>${avatar(k, 'mittel')}</div><div><p><strong>Profilbild</strong> <span class="feld__hinweis">freiwillig</span></p><p class="klein">Damit Sabine und Nina dich schon vor der Reise erkennen.</p>
          <p class="reihe"><label class="knopf knopf--leise knopf--klein">Foto wählen<input type="file" accept="image/jpeg,image/png,image/webp" data-profilbild hidden></label>${k.profilbild ? '<button type="button" class="knopf knopf--leise knopf--klein" data-profilbild-weg>Entfernen</button>' : ''}</p></div></div>
        <h3 class="h4">Persönliche Details</h3>
        <div class="raster2">
          <div class="feld"><label for="an-n-${esc(r.id)}">Vor- und Nachname</label><input id="an-n-${esc(r.id)}" name="name" value="${esc(k.name)}" autocomplete="name" required></div>
          <div class="feld"><label for="an-t-${esc(r.id)}">Telefonnummer</label><input id="an-t-${esc(r.id)}" name="telefon" type="tel" value="${esc(k.telefon)}" autocomplete="tel" placeholder="+43 …"></div>
          <div class="feld"><label for="an-a-${esc(r.id)}">Adresse</label><textarea id="an-a-${esc(r.id)}" name="adresse" rows="2" autocomplete="street-address">${esc(A.adresse || '')}</textarea></div>
          <div class="feld"><label for="an-m-${esc(r.id)}">E-Mail</label><input id="an-m-${esc(r.id)}" value="${esc(k.email)}" readonly aria-describedby="an-mh-${esc(r.id)}"><span class="feld__hinweis" id="an-mh-${esc(r.id)}">Mit dieser Adresse meldest du dich an. Für eine Änderung schreib uns kurz.</span></div>
        </div>
        <h3 class="h4">Ernährung</h3>
        <fieldset class="modi"><legend class="sr">Ernährung</legend>${ERN.map(([v, t]) => `<label class="modus"><input type="radio" name="ernaehrung" value="${v}" ${A.ernaehrung === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>
        <div class="feld"><label for="an-u-${esc(r.id)}">Unverträglichkeiten <span class="feld__hinweis">freiwillig, z. B. Laktose, Nüsse</span></label><input id="an-u-${esc(r.id)}" name="unvertraeglichkeiten" value="${esc(A.unvertraeglichkeiten || '')}" maxlength="300"></div>
        <label class="haken" data-unv ${A.unvertraeglichkeiten ? '' : 'hidden'}><input type="checkbox" name="unvEinwilligung" ${A.unvEinwilligung ? 'checked' : ''}><span>${esc(D.unvWortlaut)}</span></label>
        <h3 class="h4">Zimmer</h3>
        <div class="feld"><label for="an-z-${esc(r.id)}">Bevorzugte Zimmerkollegin <span class="feld__hinweis">freiwillig</span></label><input id="an-z-${esc(r.id)}" name="zimmer" value="${esc(R.zimmer || '')}" maxlength="120" placeholder="Name der Freundin, mit der du gerne ein Zimmer teilen möchtest"></div>
        <h3 class="h4">Flugdetails</h3>
        ${flug('ankunft', 'Ankunft in Dublin')}${flug('abreise', 'Abreise von Dublin')}
        <h3 class="h4">Fotos während des Retreats</h3>
        <p>Während des Retreats ist eine Fotografin dabei. Nach der Reise kannst du alle Fotos hier herunterladen.</p>
        <fieldset class="modi foto-wahl"><legend class="sr">Einverständnis Fotos</legend>
          <label class="modus"><input type="radio" name="fotoOk" value="ja" ${R.fotoOk?.ja === true ? 'checked' : ''}><span>Ja, ich bin einverstanden</span></label>
          <label class="modus"><input type="radio" name="fotoOk" value="nein" ${R.fotoOk && R.fotoOk.ja === false ? 'checked' : ''}><span>Nein, bitte keine Werbung mit Fotos von mir</span></label></fieldset>
        <p class="klein">${esc(D.fotoWortlaut)}</p>
        <p class="formular__fehler" role="alert" hidden></p>
        <div class="leiste"><button class="knopf" type="submit">Angaben speichern</button></div>
      </form></details>`;
  }

  function fotos(r) {
    if (!r.fotosFrei) return '';
    return `<div class="karte reisefotos"><h3 class="h3">Fotos der Reise</h3>
      ${r.fotos.length ? `<p class="klein">${r.fotos.length} Fotos. Tippe auf ein Foto für die volle Größe.</p><div class="fotoraster">${r.fotos.map(f => `<a href="/api/reisefoto/${esc(r.id)}/${esc(f.id)}" target="_blank" rel="noopener"><img src="/api/reisefoto/${esc(r.id)}/${esc(f.id)}?klein=1" alt="${esc(f.name)}" loading="lazy" width="${f.b && f.h ? 300 : 300}" height="${f.b && f.h ? Math.round(300 * f.h / f.b) : 200}"></a>`).join('')}</div>
      <p class="reihe"><button class="knopf knopf--hell" type="button" data-zip>Alle Fotos herunterladen (ZIP)</button><span class="klein" data-zip-stand></span></p>` : ''}
      ${r.galerieLink ? `<p><a class="pfeil" href="${esc(r.galerieLink)}" target="_blank" rel="noopener">Zur Online-Galerie der Fotografin</a></p>` : ''}
      ${!r.fotos.length && !r.galerieLink ? '<p class="leer">Die Fotos erscheinen hier, sobald die Fotografin sie geliefert hat.</p>' : ''}</div>`;
  }

  // ZIP ohne Kompression im Browser bauen (Fotos sind bereits komprimiert)
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = u8 => { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(dateien) {
    const teile = [], zentral = []; let pos = 0; const enc = new TextEncoder();
    for (const d of dateien) {
      const name = enc.encode(d.name), crc = crc32(d.daten), n = d.daten.length;
      const kopf = new DataView(new ArrayBuffer(30)); kopf.setUint32(0, 0x04034b50, true); kopf.setUint16(4, 20, true); kopf.setUint16(6, 0x0800, true); kopf.setUint32(14, crc, true); kopf.setUint32(18, n, true); kopf.setUint32(22, n, true); kopf.setUint16(26, name.length, true);
      teile.push(kopf.buffer, name, d.daten);
      const z = new DataView(new ArrayBuffer(46)); z.setUint32(0, 0x02014b50, true); z.setUint16(4, 20, true); z.setUint16(6, 20, true); z.setUint16(8, 0x0800, true); z.setUint32(16, crc, true); z.setUint32(20, n, true); z.setUint32(24, n, true); z.setUint16(28, name.length, true); z.setUint32(42, pos, true);
      zentral.push(z.buffer, name); pos += 30 + name.length + n;
    }
    const groesse = zentral.reduce((s, x) => s + x.byteLength, 0);
    const ende = new DataView(new ArrayBuffer(22)); ende.setUint32(0, 0x06054b50, true); ende.setUint16(8, dateien.length, true); ende.setUint16(10, dateien.length, true); ende.setUint32(12, groesse, true); ende.setUint32(16, pos, true);
    return new Blob([...teile, ...zentral, ende.buffer], { type: 'application/zip' });
  }

  function reise(r) {
    const t = tageBis(r.von);
    const zaehler = t > 1 ? `<span class="zahl">${t}</span><span class="zahl-beschr">Tage bis zur Abreise</span>` : t >= -7 && !r.vorbei ? `<span class="zahl">✦</span><span class="zahl-beschr">Gute Reise</span>` : `<span class="zahl-beschr">Danke, dass du dabei warst</span>`;
    return `<section class="reise-block" data-rid="${esc(r.id)}">
    <div class="reisekopf"><div><p class="vorzeile vorzeile--hell">${esc(r.zeitraum)} · ${esc(r.ort)}</p><h2 class="h2">${esc(r.titel)}</h2><p><a class="pfeil pfeil--hell" href="${esc(r.pfad)}">Zur Reiseseite</a></p></div><div class="reisekopf__zaehler">${zaehler}</div></div>
    <div class="raster2">
      <div>
        <div class="karte"><h3 class="h3">Reiseinfos</h3>${r.infos ? absaetze(r.infos) : '<p class="leer">Hier findest du bald alles für die Reise: Treffpunkt am Flughafen Dublin, Shuttle, Adresse des Temple House, Programm der Woche und Notfallnummern.</p>'}</div>
        <div class="karte"><h3 class="h3">Neuigkeiten</h3>${r.nachrichten.length ? r.nachrichten.map(n => `<div class="nachricht"><small>${esc(zeit(n.zeit))} · ${esc(n.von)}</small>${absaetze(n.text)}</div>`).join('') : '<p class="leer">Noch keine Neuigkeiten.</p>'}</div>
        <div class="karte"><h3 class="h3">Frage an Sabine & Nina</h3><form class="frage" novalidate><div class="feld"><label for="fr-${esc(r.id)}" class="sr">Deine Frage</label><textarea id="fr-${esc(r.id)}" name="text" rows="4" placeholder="Was möchtest du wissen?" required></textarea></div><button class="knopf knopf--hell" type="submit">Frage senden</button></form></div>
      </div>
      <div>
        <div class="karte"><h3 class="h3">Packliste</h3>${r.packliste.length ? `<ul class="packliste">${r.packliste.map((p, i) => `<li><label><input type="checkbox" data-i="${i}" ${r.abgehakt.includes(i) ? 'checked' : ''}><span>${esc(p)}</span></label></li>`).join('')}</ul><p class="klein">${r.abgehakt.length} von ${r.packliste.length} eingepackt</p>` : '<p class="leer">Die Packliste folgt.</p>'}</div>
        <div class="karte dokumente"><h3 class="h3">Reiseunterlagen</h3>${r.dokumente.length ? r.dokumente.map(d => `<a href="/api/dokument/${esc(r.id)}/${esc(d.id)}" target="_blank" rel="noopener"><svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2h7l4 4v12H5z M12 2v4h4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>${esc(d.name)}</a>`).join('') : '<p class="leer">Programm, Anreiseinfos und Packliste als PDF erscheinen hier, sobald sie bereitstehen.</p>'}<p class="klein">Buchungsbestätigung und Rechnung bekommst du direkt von unserem Reisepartner JB Travel.</p></div>
        ${fotos(r)}
        ${r.vorbei ? (r.rueckmeldung ? '<div class="karte"><h3 class="h3">Rückmeldung</h3><p>Danke für deine Zeilen!</p></div>' : `<div class="karte"><h3 class="h3">Wie war es für dich?</h3><form class="rueck" novalidate>
          <div class="feld"><label for="rt-${esc(r.id)}">Deine Rückmeldung</label><textarea id="rt-${esc(r.id)}" name="text" rows="5" required></textarea></div>
          <div class="feld"><label for="rn-${esc(r.id)}">Name, falls wir sie zeigen dürfen</label><input id="rn-${esc(r.id)}" name="name" placeholder="zum Beispiel: Andrea aus Graz"></div>
          <label class="haken"><input type="checkbox" name="veroeffentlichen" value="ja"><span>Ja, Anam Cara darf meine Rückmeldung mit diesem Namen auf der Website zeigen. Ich kann das jederzeit widerrufen.</span></label>
          <button class="knopf knopf--hell" type="submit">Absenden</button></form></div>`) : ''}
      </div>
    </div>
    ${r.vorbei ? '' : angaben(r)}</section>`;
  }

  function zahlungen(d) {
    if (!d.rechnungen?.length) return '';
    const euro = n => (Number(n) || 0).toLocaleString('de-AT', { style: 'currency', currency: 'EUR' });
    const ST = { offen: 'offen', teilbezahlt: 'teilweise bezahlt', ueberfaellig: 'bitte überweisen', bezahlt: 'bezahlt', storniert: 'storniert' };
    const datum = iso => new Date(iso + 'T12:00:00').toLocaleDateString('de-AT', { day: 'numeric', month: 'long', year: 'numeric' });
    return `<section class="karte" id="zahlungen"><h2 class="h3">Deine Rechnungen</h2>
      <table class="tabelle"><tr><th>Rechnung</th><th>Betrag</th><th>Stand</th><th></th></tr>
      ${d.rechnungen.map(r => `<tr><td><strong>${esc(r.nr)}</strong><br><span class="klein">${esc(r.titel)}</span></td><td>${euro(r.summe)}</td><td><span class="etikett ${r.status === 'bezahlt' ? 'etikett--gruen' : r.status === 'ueberfaellig' ? 'etikett--rot' : 'etikett--neu'}">${ST[r.status] || r.status}</span>${r.offen > 0 && r.status !== 'storniert' ? `<br><span class="klein">offen ${euro(r.offen)} bis ${datum(r.frist)}</span>` : ''}</td><td><a class="knopf knopf--leise knopf--klein" href="${esc(r.link)}" target="_blank" rel="noopener">Ansehen</a></td></tr>`).join('')}</table>
      ${d.bank && d.rechnungen.some(r => r.offen > 0 && r.status !== 'storniert') ? `<p class="klein">Überweisung an ${esc(d.bank.inhaber)}, IBAN ${esc(d.bank.iban)}${d.bank.bic ? ', BIC ' + esc(d.bank.bic) : ''}. Bitte die Rechnungsnummer als Verwendungszweck angeben.</p>` : ''}</section>`;
  }

  function profil(k) {
    return `<section class="karte" id="profil"><h2 class="h3">Dein Konto</h2>
    <p class="klein">Angemeldet als ${esc(k.email)}. Name, Telefonnummer und Profilbild änderst du bei deinen Reiseangaben; mit der Telefonnummer kann der Anmeldecode auch per SMS kommen.</p>
    <details class="klappe"><summary>Kennwort ändern</summary><form class="kennwort raster2" novalidate>
      <div class="feld"><label for="ka">Bisheriges Kennwort</label><input id="ka" name="alt" type="password" autocomplete="current-password"></div>
      <div class="feld"><label for="kn">Neues Kennwort (mind. 10 Zeichen)</label><input id="kn" name="neu" type="password" autocomplete="new-password"></div>
      <div><button class="knopf knopf--leise" type="submit">Kennwort ändern</button></div></form></details>
    <details class="klappe"><summary>Deine Daten</summary>
      <p>Du kannst jederzeit alle Daten herunterladen, die wir über dich gespeichert haben, oder dein Konto löschen. Buchungsdaten liegen zusätzlich beim Reiseveranstalter.</p>
      <p class="reihe"><a class="knopf knopf--leise" href="/api/bereich/daten">Meine Daten herunterladen</a><button class="knopf knopf--gefahr" type="button" id="loeschen">Konto löschen</button></p>
    </details></section>`;
  }

  function binden(d) {
    $$('.reise-block').forEach(b => {
      const rid = b.dataset.rid;
      $$('.packliste input', b).forEach(c => c.onchange = async () => {
        try { await api('/bereich/packliste', { rid, index: Number(c.dataset.i), an: c.checked });
          const n = $$('.packliste input:checked', b).length; $('.packliste + .klein', b).textContent = `${n} von ${$$('.packliste input', b).length} eingepackt`;
        } catch (e) { c.checked = !c.checked; meldung(e.message, true); }
      });
      const fr = $('.frage', b); fr && (fr.onsubmit = async e => { e.preventDefault(); if (!fr.text.value.trim()) return fr.text.focus();
        try { await api('/bereich/frage', { rid, text: fr.text.value }); fr.reset(); meldung('Danke, deine Frage ist bei Sabine und Nina angekommen.'); } catch (er) { meldung(er.message, true); } });
      const rk = $('.rueck', b); rk && (rk.onsubmit = async e => { e.preventDefault(); if (!rk.text.value.trim()) return rk.text.focus();
        try { await api('/bereich/rueckmeldung', { rid, text: rk.text.value, name: rk.name.value, veroeffentlichen: rk.veroeffentlichen.checked }); meldung('Danke für deine Rückmeldung!'); laden(); } catch (er) { meldung(er.message, true); } });
    });
    $$('.angaben__form').forEach(f => {
      const rid = f.closest('.reise-block').dataset.rid;
      const unv = f.unvertraeglichkeiten, hk = $('[data-unv]', f);
      unv.oninput = () => { hk.hidden = !unv.value.trim(); };
      $('[data-profilbild]', f).onchange = async e => {
        const datei = e.target.files[0]; if (!datei) return;
        try { const { blob } = await A.verkleinern(datei, 600); await api('/bereich/profilbild', blob, { typ: 'image/jpeg' }); meldung('Profilbild gespeichert.'); laden(); } catch (er) { meldung(er.message, true); }
      };
      const weg = $('[data-profilbild-weg]', f); weg && (weg.onclick = async () => { try { await api('/bereich/profilbild/loeschen', {}); laden(); } catch (er) { meldung(er.message, true); } });
      f.onsubmit = async e => {
        e.preventDefault(); const fe = $('.formular__fehler', f); fe.hidden = true;
        if (!f.name.value.trim()) { fe.textContent = 'Bitte deinen Vor- und Nachnamen angeben.'; fe.hidden = false; f.name.focus(); return; }
        if (unv.value.trim() && !f.unvEinwilligung.checked) { fe.textContent = 'Bitte bestätige die Einwilligung zu den Unverträglichkeiten oder leere das Feld.'; fe.hidden = false; f.unvEinwilligung.focus(); return; }
        const w = n => f.elements[n]?.value || '';
        const fo = $$('[name="fotoOk"]', f).find(x => x.checked)?.value;
        const daten = { rid, name: f.name.value, telefon: f.telefon.value, adresse: f.adresse.value, ernaehrung: $$('[name="ernaehrung"]', f).find(x => x.checked)?.value || '', unvertraeglichkeiten: unv.value, unvEinwilligung: f.unvEinwilligung.checked, zimmer: f.zimmer.value,
          ankunft: { datum: w('ankunft.datum'), zeit: w('ankunft.zeit'), flug: w('ankunft.flug'), notiz: w('ankunft.notiz') }, abreise: { datum: w('abreise.datum'), zeit: w('abreise.zeit'), flug: w('abreise.flug'), notiz: w('abreise.notiz') } };
        if (fo) daten.fotoOk = fo === 'ja';
        const kn = $('button[type="submit"]', f); kn.disabled = true;
        try { await api('/bereich/angaben', daten); meldung('Deine Angaben sind gespeichert. Danke!'); await laden(); } catch (er) { fe.textContent = er.message; fe.hidden = false; } finally { kn.disabled = false; }
      };
    });
    $$('[data-zip]').forEach(b => b.onclick = async () => {
      const blk = b.closest('.reise-block'); const r = D.reisen.find(x => x.id === blk.dataset.rid); const st = $('[data-zip-stand]', blk);
      b.disabled = true; const dateien = []; const namen = new Set();
      try {
        for (const [n, f] of r.fotos.entries()) {
          st.textContent = `Lade Foto ${n + 1} von ${r.fotos.length} …`;
          const res = await fetch(`/api/reisefoto/${r.id}/${f.id}`, { credentials: 'same-origin' }); if (!res.ok) throw new Error('Ein Foto konnte nicht geladen werden.');
          let name = f.name; let k = 2; while (namen.has(name)) name = f.name.replace(/(\.jpg)$/i, `-${k++}$1`); namen.add(name);
          dateien.push({ name, daten: new Uint8Array(await res.arrayBuffer()) });
        }
        const a = document.createElement('a'); a.href = URL.createObjectURL(zip(dateien)); a.download = `anam-cara-${r.titel.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-fotos.zip`; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
        st.textContent = 'Fertig.';
      } catch (er) { st.textContent = ''; meldung(er.message, true); } finally { b.disabled = false; }
    });
    const kw = $('.kennwort'); kw.onsubmit = async e => { e.preventDefault(); try { await api('/konto/kennwort', { alt: kw.alt.value, neu: kw.neu.value }); kw.reset(); meldung('Kennwort geändert.'); } catch (er) { meldung(er.message, true); } };
    $('#loeschen').onclick = async () => {
      if (!confirm('Möchtest du dein Konto wirklich löschen? Packliste, Nachrichten und Rückmeldungen gehen verloren.')) return;
      if (!confirm('Bist du ganz sicher? Das lässt sich nicht rückgängig machen.')) return;
      try { await api('/bereich/loeschen', { bestaetigt: true }); location.href = '/'; } catch (er) { meldung(er.message, true); }
    };
  }

  laden().catch(e => { main.innerHTML = `<p class="formular__fehler">${esc(e.message)}</p>`; });
})();
