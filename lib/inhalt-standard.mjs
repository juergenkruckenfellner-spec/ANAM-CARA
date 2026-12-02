// Standardinhalte und Feldverzeichnis. Das Dashboard baut seinen Text-Editor aus FELDER.
// Alle Texte sind ENTWÜRFE nach dem Fragebogen und werden von Sabine & Nina ersetzt.
// Markierung: *kursiv* wird in Überschriften als Akzent gesetzt.

export const FELDER = [
  // [schlüssel, beschriftung, typ, gruppe]
  ['seo.start.titel', 'Seitentitel Startseite (Google, max. 60 Zeichen)', 'zeile', 'Suchmaschinen'],
  ['seo.start.beschreibung', 'Beschreibung Startseite (Google, 120–160 Zeichen)', 'absatz', 'Suchmaschinen'],
  ['seo.retreats.titel', 'Seitentitel Retreats', 'zeile', 'Suchmaschinen'],
  ['seo.retreats.beschreibung', 'Beschreibung Retreats', 'absatz', 'Suchmaschinen'],
  ['seo.ueber.titel', 'Seitentitel Über uns', 'zeile', 'Suchmaschinen'],
  ['seo.ueber.beschreibung', 'Beschreibung Über uns', 'absatz', 'Suchmaschinen'],
  ['seo.kontakt.beschreibung', 'Beschreibung Kontakt', 'absatz', 'Suchmaschinen'],
  ['seo.irland.titel', 'Seitentitel Irland', 'zeile', 'Suchmaschinen'],
  ['seo.irland.beschreibung', 'Beschreibung Irland', 'absatz', 'Suchmaschinen'],

  ['hero.vorzeile', 'Kleine Zeile über der Überschrift', 'zeile', 'Startseite'],
  ['hero.titel', 'Große Überschrift (*Wort* = kursiv)', 'zeile', 'Startseite'],
  ['hero.text', 'Einleitung', 'absatz', 'Startseite'],
  ['hero.knopf', 'Knopf', 'zeile', 'Startseite'],
  ['hero.link', 'Zweiter Verweis', 'zeile', 'Startseite'],
  ['name.titel', 'Abschnitt Name – Überschrift', 'zeile', 'Startseite'],
  ['name.text', 'Abschnitt Name – Text', 'absatz', 'Startseite'],
  ['werte.titel', 'Werte – Überschrift', 'zeile', 'Startseite'],
  ['werte.text', 'Werte – Einleitung', 'absatz', 'Startseite'],
  ['werte.1.t', 'Wert 1 – Stichwort', 'zeile', 'Startseite'], ['werte.1', 'Wert 1 – Text', 'absatz', 'Startseite'],
  ['werte.2.t', 'Wert 2 – Stichwort', 'zeile', 'Startseite'], ['werte.2', 'Wert 2 – Text', 'absatz', 'Startseite'],
  ['werte.3.t', 'Wert 3 – Stichwort', 'zeile', 'Startseite'], ['werte.3', 'Wert 3 – Text', 'absatz', 'Startseite'],
  ['fuerwen.titel', 'Für wen – Überschrift', 'zeile', 'Startseite'],
  ['fuerwen.1', 'Für wen – 1', 'absatz', 'Startseite'],
  ['fuerwen.2', 'Für wen – 2', 'absatz', 'Startseite'],
  ['fuerwen.3', 'Für wen – 3', 'absatz', 'Startseite'],
  ['ablauf.titel', 'Weg zur Buchung – Überschrift', 'zeile', 'Startseite'],
  ['ablauf.1', 'Schritt 1', 'absatz', 'Startseite'],
  ['ablauf.2', 'Schritt 2', 'absatz', 'Startseite'],
  ['ablauf.3', 'Schritt 3', 'absatz', 'Startseite'],
  ['ablauf.4', 'Schritt 4', 'absatz', 'Startseite'],
  ['ablauf.5', 'Schritt 5', 'absatz', 'Startseite'],
  ['stimmen.titel', 'Stimmen – Überschrift', 'zeile', 'Startseite'],
  ['galerie.titel', 'Galerie – Überschrift', 'zeile', 'Startseite'],
  ['impressionen.titel', 'Impressionen – Überschrift', 'zeile', 'Impressionen'],
  ['impressionen.text', 'Impressionen – Einleitung', 'absatz', 'Impressionen'],

  ['ueber.titel', 'Überschrift', 'zeile', 'Über uns'],
  ['ueber.text', 'Gemeinsamer Text', 'absatz', 'Über uns'],
  ['ueber.sabine.name', 'Sabine – Name', 'zeile', 'Über uns'],
  ['ueber.sabine.text', 'Sabine – Text', 'absatz', 'Über uns'],
  ['ueber.nina.name', 'Nina – Name', 'zeile', 'Über uns'],
  ['ueber.nina.text', 'Nina – Text', 'absatz', 'Über uns'],

  ['irland.titel', 'Überschrift', 'zeile', 'Irland'],
  ['irland.lead', 'Einleitung', 'absatz', 'Irland'],
  ['irland.1.t', 'Abschnitt 1 – Überschrift', 'zeile', 'Irland'], ['irland.1', 'Abschnitt 1 – Text', 'absatz', 'Irland'],
  ['irland.2.t', 'Abschnitt 2 – Überschrift', 'zeile', 'Irland'], ['irland.2', 'Abschnitt 2 – Text', 'absatz', 'Irland'],
  ['irland.3.t', 'Abschnitt 3 – Überschrift', 'zeile', 'Irland'], ['irland.3', 'Abschnitt 3 – Text', 'absatz', 'Irland'],
  ['irland.4.t', 'Abschnitt 4 – Überschrift', 'zeile', 'Irland'], ['irland.4', 'Abschnitt 4 – Text', 'absatz', 'Irland'],
  ['irland.5.t', 'Abschnitt 5 – Überschrift', 'zeile', 'Irland'], ['irland.5', 'Abschnitt 5 – Text', 'absatz', 'Irland'],

  ['retreats.titel', 'Überschrift Retreat-Seite', 'zeile', 'Retreats'],
  ['retreats.text', 'Einleitung Retreat-Seite', 'absatz', 'Retreats'],
  ['retreats.veranstalter', 'Hinweis Veranstalter / Buchung', 'absatz', 'Retreats'],

  ['kennen.titel', 'Überschrift (steht auf der Seite „Über uns“)', 'zeile', 'Gratis: Kennenlerngespräch'],
  ['kennen.text', 'Text', 'absatz', 'Gratis: Kennenlerngespräch'],
  ['kennen.knopf', 'Knopf', 'zeile', 'Gratis: Kennenlerngespräch'],
  ['warte.titel', 'Überschrift', 'zeile', 'Gratis: Vormerkung'],
  ['warte.text', 'Text', 'absatz', 'Gratis: Vormerkung'],
  ['warte.knopf', 'Knopf', 'zeile', 'Gratis: Vormerkung'],

  ['kontakt.titel', 'Überschrift', 'zeile', 'Kontakt'],
  ['kontakt.text', 'Text', 'absatz', 'Kontakt'],
  ['kontakt.danke', 'Text nach dem Absenden', 'absatz', 'Kontakt'],

  ['nl.titel', 'Überschrift', 'zeile', 'Newsletter'],
  ['nl.text', 'Text', 'absatz', 'Newsletter'],
  ['nl.einwilligung', 'Wortlaut der Einwilligung (wird als Nachweis gespeichert)', 'absatz', 'Newsletter'],

  ['faq.1.f', 'Frage 1', 'zeile', 'Häufige Fragen'], ['faq.1.a', 'Antwort 1', 'absatz', 'Häufige Fragen'],
  ['faq.2.f', 'Frage 2', 'zeile', 'Häufige Fragen'], ['faq.2.a', 'Antwort 2', 'absatz', 'Häufige Fragen'],
  ['faq.3.f', 'Frage 3', 'zeile', 'Häufige Fragen'], ['faq.3.a', 'Antwort 3', 'absatz', 'Häufige Fragen'],
  ['faq.4.f', 'Frage 4', 'zeile', 'Häufige Fragen'], ['faq.4.a', 'Antwort 4', 'absatz', 'Häufige Fragen'],
  ['faq.5.f', 'Frage 5', 'zeile', 'Häufige Fragen'], ['faq.5.a', 'Antwort 5', 'absatz', 'Häufige Fragen'],

  ['faq.6.f', 'Frage 6', 'zeile', 'Häufige Fragen'], ['faq.6.a', 'Antwort 6', 'absatz', 'Häufige Fragen'],
  ['faq.7.f', 'Frage 7', 'zeile', 'Häufige Fragen'], ['faq.7.a', 'Antwort 7', 'absatz', 'Häufige Fragen'],
  ['faq.8.f', 'Frage 8', 'zeile', 'Häufige Fragen'], ['faq.8.a', 'Antwort 8', 'absatz', 'Häufige Fragen'],
  ['faq.9.f', 'Frage 9', 'zeile', 'Häufige Fragen'], ['faq.9.a', 'Antwort 9', 'absatz', 'Häufige Fragen'],
  ['faq.10.f', 'Frage 10', 'zeile', 'Häufige Fragen'], ['faq.10.a', 'Antwort 10', 'absatz', 'Häufige Fragen'],
  ['faq.11.f', 'Frage 11 (frei)', 'zeile', 'Häufige Fragen'], ['faq.11.a', 'Antwort 11', 'absatz', 'Häufige Fragen'],
  ['faq.12.f', 'Frage 12 (frei)', 'zeile', 'Häufige Fragen'], ['faq.12.a', 'Antwort 12', 'absatz', 'Häufige Fragen'],
  ['faq.13.f', 'Frage 13 (frei)', 'zeile', 'Häufige Fragen'], ['faq.13.a', 'Antwort 13', 'absatz', 'Häufige Fragen'],
  ['faq.14.f', 'Frage 14 (frei)', 'zeile', 'Häufige Fragen'], ['faq.14.a', 'Antwort 14', 'absatz', 'Häufige Fragen'],

  ['fuss.satz', 'Satz in der Fußzeile', 'absatz', 'Fußzeile'],
];

const de = {
  'seo.start.titel': 'Retreat für Frauen in Irland 2027 – Anam Cara',
  'seo.start.beschreibung': 'Anam Cara – Retreats zwischen wilder Natur, alten Geschichten und neuen Begegnungen in Irland. Rooted & Wild zu Samhain, 28. Oktober bis 3. November 2027.',
  'seo.retreats.titel': 'Retreats für Frauen: Termine 2027 – Anam Cara',
  'seo.retreats.beschreibung': 'Retreats für Frauen in Irland: Rooted & Wild zu Samhain, 28. Oktober bis 3. November 2027 in Co. Sligo. Weitere Reisen sind in Planung.',
  'seo.ueber.titel': 'Sabine Rueland & Nina Walcher – Anam Cara',
  'seo.ueber.beschreibung': 'Wer hinter Anam Cara steht: Sabine Rueland, Tirolerin im Burgenland, und Nina Walcher aus der Steiermark, Gastgeberinnen der Retreats für Frauen.',
  'seo.kontakt.beschreibung': 'Anfrage zu den Anam-Cara-Retreats, kostenloses Kennenlerngespräch oder Vormerkung für kommende Reisen.',

  'hero.vorzeile': 'Besondere Retreats im wilden Herzen Irlands · mit Sabine Rueland & Nina Walcher',
  'hero.titel': 'Besondere Orte. Tiefe Begegnungen. *Zeit für dich.*',
  'hero.text': 'Anam Cara ist Gälisch und heißt Seelenfreundin. Wir begleiten dich zu den kraftvollen und ursprünglichen Landschaften Irlands – mit liebevoll gestalteten Retreats, besonderen Erfahrungen und Raum für das Wesentliche.',
  'hero.knopf': 'Das Retreat in Irland',
  'hero.link': 'Kennenlerngespräch anfragen',
  'name.titel': 'Woher der Name kommt',
  'name.text': 'Im alten Irland war die Anam Cara jener Mensch, dem man sich anvertrauen konnte, ohne sich zu verstellen. Deshalb führen unsere Retreats nach Irland, in das Land, aus dem das Wort stammt. Irland wertet nicht, es nimmt dich so an, wie du bist.',
  'fuerwen.titel': 'Für wen wir diese Reisen machen',
  'fuerwen.1': 'Für Frauen, die beruflich viel tragen, selbstständig oder mit Verantwortung im Unternehmen, und sich eine Woche gönnen, in der niemand etwas von ihnen braucht.',
  'fuerwen.2': 'Für Frauen in einer Umbruchsphase, die spüren, dass sich etwas verändert, und dem bewusst Raum geben wollen.',
  'fuerwen.3': 'Für Frauen, die sich nach Natur sehnen und danach, wieder Wurzeln zu spüren: zur Erde und zu sich selbst.',
  'ablauf.titel': 'Vom ersten Gespräch bis zur Abreise',
  'ablauf.1': 'Du schreibst uns oder fragst ein kostenloses Kennenlerngespräch an.',
  'ablauf.2': 'Wir telefonieren optional eine Viertelstunde und klären gemeinsam, ob die Reise gerade zu dir passt.',
  'ablauf.3': 'Gebucht wird über unseren Reisepartner, die JB Travel GmbH.',
  'ablauf.4': 'Danach bekommst du einen Zugang zu deinem eigenen Bereich auf dieser Seite: Reiseinfos, Packliste und Unterlagen an einem Ort.',
  'ablauf.5': 'Nach der Reise bleiben wir in Verbindung, wenn du das möchtest.',
  'stimmen.titel': 'Was Teilnehmerinnen erzählen',
  'galerie.titel': 'Bilder unserer Reisen',
  'impressionen.titel': 'Impressionen',
  'impressionen.text': 'Klippen, auf denen der Wind singt, alte Mauern im Morgennebel und Buchten, in denen die Zeit langsamer wird: ein paar Blicke auf die Orte, an die wir reisen.',

  'ueber.titel': 'Sabine & Nina',
  'ueber.text': 'Sabine ist Tirolerin und lebt in Neumarkt an der Raab im Burgenland, Nina lebt in Schladming in der Steiermark. Anam Cara ist unser gemeinsames Vorhaben: Reisen für Frauen, die Tiefe suchen, ohne dass es schwer wird.',
  'ueber.sabine.name': 'Sabine Rueland',
  'ueber.sabine.text': 'Sabine ist Tirolerin und lebt heute im Burgenland. Sie öffnet Räume für Entschleunigung und echte, tiefe Begegnung. Seit 2015 führt sie den Yogastadl in Neumarkt an der Raab, einen Rückzugsort für innere Ruhe. Sie begleitet Frauen mit Herzlichkeit, Achtsamkeit und gelebter Erfahrung und verbindet sie wieder mit ihrer eigenen Kraft und der Natur.',
  'ueber.nina.name': 'Nina Walcher',
  'ueber.nina.text': 'Nina war 19, als sie das erste Mal irischen Boden betrat – und fühlte sich sofort verwurzelt und angenommen. Seit über 20 Jahren reist sie nach Irland und hat dort ein Netz aus Freundinnen und Freunden. Mit Ursprung Events und ihrem Projekt vondaoim bietet sie naturnahe Erlebnisse an und zeigt dir ihre liebsten Kraftplätze.',

  'retreats.titel': 'Retreats & Termine',
  'retreats.text': 'Im Herbst 2027 führt uns Rooted & Wild zu Samhain nach Irland. Weitere Reisen sind in Planung; wer vorgemerkt ist, erfährt die Termine zuerst.',
  'retreats.veranstalter': 'Reiseveranstalter ist die JB Travel GmbH. Über sie läuft die Buchung, sie stellt die Reiseunterlagen aus.',

  'kennen.titel': 'Kostenloses Kennenlerngespräch',
  'kennen.text': 'Eine Viertelstunde am Telefon oder per Video mit Sabine oder Nina. Du erzählst, wo du gerade stehst, wir erzählen, wie eine Woche mit uns aussieht. Danach entscheidest du in Ruhe, ohne Verpflichtung.',
  'kennen.knopf': 'Gespräch anfragen',
  'warte.titel': 'Vormerkung für die nächsten Reisen',
  'warte.text': 'Nach Rooted & Wild in Irland folgen weitere Reisen. Trag dich ein, dann melden wir uns persönlich, sobald Ort und Datum der nächsten Reise feststehen, noch bevor wir sie öffentlich ankündigen.',
  'warte.knopf': 'Vormerken lassen',

  'kontakt.titel': 'Schreib uns',
  'kontakt.text': 'Wir antworten persönlich, meistens innerhalb von zwei Tagen.',
  'kontakt.danke': 'Danke für deine Nachricht. Sabine oder Nina melden sich bei dir.',

  'nl.titel': 'Post von uns, zwei- bis dreimal im Jahr',
  'nl.text': 'Wenn ein neues Retreat feststeht, erfährst du es hier zuerst. Mehr schicken wir nicht.',
  'nl.einwilligung': 'Ich möchte den Newsletter von Anam Cara (Sabine Rueland & Nina Walcher) per E-Mail erhalten, etwa zwei- bis dreimal im Jahr. Ich kann ihn jederzeit über den Link in jeder Ausgabe abbestellen.',

  'faq.1.f': 'Wann findet das nächste Retreat statt?',
  'faq.1.a': 'Rooted & Wild findet vom 28. Oktober bis 3. November 2027 in Co. Sligo in Irland statt, zu Samhain, dem keltischen Jahresbeginn. Sechs Nächte, nur für Frauen, mit begrenzter Teilnehmerinnenzahl.',
  'faq.2.f': 'Wie buche ich einen Platz?',
  'faq.2.a': 'Schick uns eine Anfrage, komm zu unserem kostenlosen Info-Zoom-Call oder frag ein Kennenlerngespräch an. Gebucht wird über unseren Reisepartner, die JB Travel GmbH, mit 20 % Anzahlung.',
  'faq.3.f': 'Für wen ist das Retreat gedacht?',
  'faq.3.a': 'Für Frauen, die eine Woche Abstand vom Alltag suchen: aus der Selbstständigkeit, aus verantwortungsvollen Positionen, in einer Umbruchsphase oder mit dem Wunsch nach mehr Naturverbundenheit.',
  'faq.4.f': 'Gibt es weitere Termine?',
  'faq.4.a': 'Ja, weitere Retreats sind in Planung. Wer sich vormerken lässt oder den Newsletter bezieht, erfährt die Termine zuerst.',
  'faq.5.f': 'Was kostet die Reise?',
  'faq.5.a': 'Die ersten sechs Frauen, die bis 11. Jänner 2027 buchen, zahlen 2.880 € (The Ancestors’ Call). Bis zur Frühlings-Tag-und-Nacht-Gleiche, Ostara am 21. März 2027, gilt der Frühbucherpreis von 2.948 € (Rooted & Ready), danach 3.333 € (The Wild Soul). Bei der Buchung über die JB Travel GmbH werden 20 % angezahlt. Der Flug ist nicht inkludiert.',

  'faq.6.f': 'Ist das eher ein Retreat oder eine Frauenreise?',
  'faq.6.a': 'Beides: eine Reise nur für Frauen in kleiner Runde, mit viel Zeit in der Natur, Stille und Gesprächen. Eine Auszeit vom Alltag, organisiert von Sabine und Nina, gebucht über die JB Travel GmbH.',

  'faq.7.f': 'Wie viele Teilnehmerinnen sind dabei?',
  'faq.7.a': 'Die Retreats sind für Kleingruppen von 8 bis 18 Teilnehmerinnen. So bleibt Raum für echte Begegnung und für Zeit mit dir selbst.',
  'faq.8.f': 'Ist der Flug inkludiert?',
  'faq.8.a': 'Der Flug ist nicht inkludiert. Gerne kannst du ihn bei JB Travel dazubuchen oder ihn selbst buchen. Zielflughafen ist Dublin; von dort bringt dich unser Shuttle zum Temple House und am Ende der Woche wieder zurück.',
  'faq.9.f': 'Brauche ich eine Reiseversicherung?',
  'faq.9.a': 'Wir empfehlen den Abschluss einer Reiseversicherung.',
  'faq.10.f': 'Welche Leistungen sind bei Rooted & Wild enthalten?',
  'faq.10.a': 'Shuttle von und zum Flughafen Dublin, 6 Nächte im Herrenhaus Temple House, Mahlzeiten gemäß Programm, ein Ausflug (Meer & Pub Experience), alle Rituale und das gesamte Programm sowie deutschsprachige Begleitung.',
  'faq.11.f': '', 'faq.11.a': '', 'faq.12.f': '', 'faq.12.a': '', 'faq.13.f': '', 'faq.13.a': '', 'faq.14.f': '', 'faq.14.a': '',

  'seo.irland.titel': 'Warum Irland? Retreat zu Samhain in Co. Sligo – Anam Cara',
  'seo.irland.beschreibung': 'Warum unsere Retreats für Frauen nach Irland führen: Samhain stammt von hier, Co. Sligo ist Land der Mythen, und das Temple House ist nur für uns gebucht.',
  'irland.titel': 'Warum Irland?',
  'irland.lead': 'Anam Cara ist ein gälisches Wort, und Samhain ist ein irisches Fest. Unsere Reisen führen dorthin, wo beides herkommt: an die Westküste Irlands, nach Co. Sligo.',
  'irland.1.t': 'Die Heimat des Wortes Anam Cara',
  'irland.1': 'Im alten Irland war die Anam Cara die Seelenfreundin, der man sich ohne Maske anvertrauen konnte. Der Name unserer Reisen stammt aus dieser Sprache, und viele Orte auf der Insel tragen bis heute ihre gälischen Namen. Nina reist seit über 20 Jahren nach Irland und hat dort Freundinnen und Freunde, die uns ihre Plätze zeigen.',
  'irland.2.t': 'Samhain kommt von hier',
  'irland.2': 'Samhain ist das keltische Neujahr in der Nacht auf den 1. November. Es markiert das Ende der Erntezeit und den Beginn der dunklen Jahreshälfte; nach altem Glauben ist der Schleier zwischen den Welten in diesen Tagen am dünnsten. Irland ist die Mutterinsel dieses Jahreskreisfestes, aus seinen Bräuchen ist später Halloween entstanden. Genau zu dieser Zeit sind wir dort und entzünden unser eigenes Feuer.',
  'irland.3.t': 'Co. Sligo: Land der Mythen am Atlantik',
  'irland.3': 'Die Grafschaft Sligo liegt im Nordwesten Irlands zwischen Atlantik, Seen und Tafelbergen. Über der Küste erhebt sich der Ben Bulben, auf dem Knocknarea liegt der Steinhügel, den die Legende Königin Maeve zuschreibt, und bei Carrowmore findet sich eines der größten Megalith-Gräberfelder Irlands. Der Dichter W. B. Yeats hat diese Landschaft geliebt und liegt in Drumcliff begraben.',
  'irland.4.t': 'Temple House: unser Zuhause für eine Woche',
  'irland.4': 'Das Temple House bei Ballymote ist ein altes Herrenhaus inmitten von Wiesen und Wäldern, direkt an einem See. Auf dem Gelände steht die Ruine einer Burg der Tempelritter, nach der das Anwesen benannt ist. Für unsere Woche ist das ganze Haus nur für unsere Frauengruppe gebucht.',
  'irland.5.t': 'Gut zu wissen für die Reise',
  'irland.5': 'Zielflughafen ist Dublin, von dort bringt uns ein Shuttle quer über die Insel nach Sligo, etwa drei Stunden Fahrt. Ende Oktober ist es in Irland mild und wechselhaft, meist um die 10 Grad, mit Wind und Regen zwischendurch: Warme Schichten und eine wetterfeste Jacke gehören ins Gepäck. Bezahlt wird mit Euro, die Steckdosen sind britisch, deshalb brauchst du einen UK-Adapter. Für Reisende aus der EU genügt ein gültiger Reisepass oder Personalausweis.',

  'werte.titel': 'Folge dem Ruf deiner Seele',
  'werte.text': 'Wo die Seele Wurzeln schlägt: Retreats in Irland für mehr Naturverbundenheit, innere Ruhe und echte Begegnung.',
  'werte.1.t': 'Die Magie',
  'werte.1': 'Irland, Samhain, die ursprüngliche Natur und die besondere Atmosphäre.',
  'werte.2.t': 'Die Menschlichkeit',
  'werte.2': 'Zwei Gastgeberinnen, die Frauen willkommen heißen, begleiten und echte Begegnung ermöglichen.',
  'werte.3.t': 'Der Wert',
  'werte.3': 'Eine sorgfältig gestaltete Reise, die konkrete Erlebnisse mit Zeit für dich selbst verbindet.',
  'fuss.satz': 'Anam Cara: Retreats für Frauen von Sabine Rueland und Nina Walcher, Burgenland und Steiermark.',
};

const en = {
  'seo.start.titel': 'Women’s Retreat in Ireland 2027 – Anam Cara',
  'seo.start.beschreibung': 'Anam Cara – retreats between wild nature, old stories and new encounters in Ireland. Rooted & Wild at Samhain, 28 October to 3 November 2027.',
  'seo.retreats.titel': 'Retreats & Dates – Anam Cara',
  'seo.retreats.beschreibung': 'Retreats for women in Ireland: Rooted & Wild at Samhain, 28 October to 3 November 2027 in Co. Sligo. More journeys in planning.',
  'seo.ueber.titel': 'Sabine Rueland & Nina Walcher – Anam Cara',
  'seo.ueber.beschreibung': 'Who is behind Anam Cara: Sabine Rueland, a Tyrolean living in Burgenland, and Nina Walcher from Styria, Austria, hosts of retreats for women.',
  'seo.kontakt.beschreibung': 'Ask about the Anam Cara retreats, book a free introductory call or join the list for upcoming journeys.',

  'hero.vorzeile': 'Special retreats in the wild heart of Ireland · with Sabine Rueland & Nina Walcher',
  'hero.titel': 'Special places. Deep encounters. *Time for you.*',
  'hero.text': 'Anam Cara is Gaelic for soul friend. We take you to the powerful, untouched landscapes of Ireland – with lovingly designed retreats, special experiences and room for what really matters.',
  'hero.knopf': 'The retreat in Ireland',
  'hero.link': 'Request an introductory call',
  'name.titel': 'Where the name comes from',
  'name.text': 'In old Ireland, your anam cara was the person you could confide in without pretending. That is why our retreats go to Ireland, the country the word comes from. Ireland does not judge; it accepts you just as you are.',
  'fuerwen.titel': 'Who these journeys are for',
  'fuerwen.1': 'Women who carry a lot at work, self-employed or in a leading role, and want one week in which nobody needs anything from them.',
  'fuerwen.2': 'Women in a time of transition who sense that something is changing and want to give it room.',
  'fuerwen.3': 'Women who long for nature and to feel rooted again: in the earth and in themselves.',
  'ablauf.titel': 'From the first call to departure',
  'ablauf.1': 'You write to us or request a free introductory call.',
  'ablauf.2': 'If you like, we talk for a quarter of an hour and find out together whether the journey suits you right now.',
  'ablauf.3': 'Bookings are handled by our travel partner, JB Travel GmbH.',
  'ablauf.4': 'You then get access to your own area on this website: travel information, packing list and documents in one place.',
  'ablauf.5': 'After the journey we stay in touch, if you would like that.',
  'stimmen.titel': 'What participants say',
  'galerie.titel': 'Pictures from our journeys',
  'impressionen.titel': 'Impressions',
  'impressionen.text': 'Cliffs where the wind sings, old walls in the morning mist and bays where time slows down: a few glimpses of the places we travel to.',

  'ueber.titel': 'Sabine & Nina',
  'ueber.text': 'Sabine is from Tyrol and lives in Neumarkt an der Raab in Burgenland, Nina lives in Schladming in Styria, Austria. Anam Cara is our shared project: journeys for women who are looking for depth without heaviness.',
  'ueber.sabine.name': 'Sabine Rueland',
  'ueber.sabine.text': 'Sabine is from Tyrol and now lives in Burgenland, Austria. She opens spaces for slowing down and for real, deep encounters. Since 2015 she has run the Yogastadl in Neumarkt an der Raab, a retreat for inner calm. She accompanies women with warmth, mindfulness and lived experience and reconnects them with their own strength and with nature.',
  'ueber.nina.name': 'Nina Walcher',
  'ueber.nina.text': 'Nina was 19 when she first set foot in Ireland – and immediately felt rooted and accepted. She has travelled there for more than 20 years and has a circle of friends on the island. With Ursprung Events and her project vondaoim she offers nature-based experiences and shows you her favourite places of power.',

  'retreats.titel': 'Retreats & dates',
  'retreats.text': 'In autumn 2027 Rooted & Wild takes us to Ireland for Samhain. More journeys are being planned; if you join the list you will hear about the dates first.',
  'retreats.veranstalter': 'The tour operator is JB Travel GmbH. Bookings and travel documents are handled by them.',

  'kennen.titel': 'Free introductory call',
  'kennen.text': 'A quarter of an hour by phone or video with Sabine or Nina. You tell us where you are right now, we tell you what a week with us looks like. Then you decide in your own time, with no obligation.',
  'kennen.knopf': 'Request a call',
  'warte.titel': 'Join the list for upcoming journeys',
  'warte.text': 'More journeys will follow Rooted & Wild in Ireland. Leave your details and we will contact you personally as soon as the place and date of the next journey are set, before we announce it publicly.',
  'warte.knopf': 'Put me on the list',

  'kontakt.titel': 'Write to us',
  'kontakt.text': 'We reply personally, usually within two days.',
  'kontakt.danke': 'Thank you for your message. Sabine or Nina will get back to you.',

  'nl.titel': 'A letter from us, two or three times a year',
  'nl.text': 'When a new retreat is confirmed, you will hear it here first. That is all we send.',
  'nl.einwilligung': 'I would like to receive the Anam Cara newsletter (Sabine Rueland & Nina Walcher) by email, about two or three times a year. I can unsubscribe at any time via the link in every issue.',

  'faq.1.f': 'When is the next retreat?',
  'faq.1.a': 'Rooted & Wild takes place from 28 October to 3 November 2027 in Co. Sligo, Ireland, at Samhain, the Celtic new year. Six nights, women only, limited places.',
  'faq.2.f': 'How do I book a place?',
  'faq.2.a': 'Send us an enquiry, join our free info call on Zoom or request an introductory call. The booking itself is made through our travel partner, JB Travel GmbH, with a 20% deposit.',
  'faq.3.f': 'Who is the retreat for?',
  'faq.3.a': 'For women looking for a week away from everyday life: self-employed, in responsible positions, in a time of transition, or wishing to feel closer to nature.',
  'faq.4.f': 'Will there be more dates?',
  'faq.4.a': 'Yes, more retreats are being planned. Join the list or subscribe to the newsletter to hear about them first.',
  'faq.5.f': 'How much does the journey cost?',
  'faq.5.a': 'The first six women to book by 11 January 2027 pay €2,880 (The Ancestors’ Call). Until the spring equinox, Ostara on 21 March 2027, the early-bird price is €2,948 (Rooted & Ready), after that €3,333 (The Wild Soul). A 20% deposit is paid when booking through JB Travel GmbH. Flights are not included.',

  'faq.6.f': 'Is it a retreat or a women’s trip?',
  'faq.6.a': 'Both: a journey for women only in a small group, with plenty of time in nature, quiet and conversation. A break from everyday life, hosted by Sabine and Nina and booked through JB Travel GmbH.',

  'faq.7.f': 'How many participants will there be?',
  'faq.7.a': 'The retreats are for small groups of 8 to 18 women. That leaves room for real encounter and for time with yourself.',
  'faq.8.f': 'Is the flight included?',
  'faq.8.a': 'The flight is not included. You are welcome to add it when booking with JB Travel or to book it yourself. The destination airport is Dublin; our shuttle takes you from there to Temple House and back again at the end of the week.',
  'faq.9.f': 'Do I need travel insurance?',
  'faq.9.a': 'We recommend taking out travel insurance.',
  'faq.10.f': 'What is included in Rooted & Wild?',
  'faq.10.a': 'Shuttle to and from Dublin Airport, 6 nights at the Temple House manor, meals as per programme, one excursion (sea & pub experience), all rituals and the full programme, and German-speaking guidance.',
  'faq.11.f': '', 'faq.11.a': '', 'faq.12.f': '', 'faq.12.a': '', 'faq.13.f': '', 'faq.13.a': '', 'faq.14.f': '', 'faq.14.a': '',

  'seo.irland.titel': 'Why Ireland? Samhain retreat in Co. Sligo – Anam Cara',
  'seo.irland.beschreibung': 'Why our retreats for women go to Ireland: Samhain began here, Co. Sligo is a land of myths, and Temple House is booked exclusively for our group.',
  'irland.titel': 'Why Ireland?',
  'irland.lead': 'Anam Cara is a Gaelic word, and Samhain is an Irish festival. Our journeys go where both come from: to the west coast of Ireland, to Co. Sligo.',
  'irland.1.t': 'The home of the word anam cara',
  'irland.1': 'In old Ireland, your anam cara was the soul friend you could confide in without a mask. The name of our journeys comes from this language, and many places on the island still carry their Gaelic names. Nina has been travelling to Ireland for more than 20 years and has friends there who show us their places.',
  'irland.2.t': 'Samhain began here',
  'irland.2': 'Samhain is the Celtic new year on the night before 1 November. It marks the end of the harvest and the beginning of the dark half of the year; according to old belief, the veil between the worlds is thinnest in these days. Ireland is the mother island of this festival of the wheel of the year, and Halloween later grew out of its customs. We are there at exactly this time and light our own fire.',
  'irland.3.t': 'Co. Sligo: a land of myths on the Atlantic',
  'irland.3': 'County Sligo lies in the north-west of Ireland between the Atlantic, lakes and flat-topped mountains. Ben Bulben rises above the coast, on Knocknarea stands the cairn that legend attributes to Queen Maeve, and at Carrowmore you find one of the largest megalithic cemeteries in Ireland. The poet W. B. Yeats loved this landscape and is buried at Drumcliff.',
  'irland.4.t': 'Temple House: our home for a week',
  'irland.4': 'Temple House near Ballymote is an old manor surrounded by meadows and woods, right by a lake. On the estate stand the ruins of a Knights Templar castle, after which the house is named. For our week the whole house is booked exclusively for our group of women.',
  'irland.5.t': 'Good to know for the journey',
  'irland.5': 'The destination airport is Dublin; from there a shuttle takes us across the island to Sligo, about three hours’ drive. At the end of October Ireland is mild and changeable, usually around 10 degrees, with wind and the odd shower: warm layers and a weatherproof jacket belong in your bag. The currency is the euro, the sockets are British, so you need a UK adapter. For travellers from the EU a valid passport or identity card is enough.',

  'werte.titel': 'Follow the call of your soul',
  'werte.text': 'Where the soul puts down roots: retreats in Ireland for a deeper bond with nature, inner calm and real encounter.',
  'werte.1.t': 'The magic',
  'werte.1': 'Ireland, Samhain, untouched nature and a very special atmosphere.',
  'werte.2.t': 'The humanity',
  'werte.2': 'Two hosts who welcome women, accompany them and make real encounter possible.',
  'werte.3.t': 'The value',
  'werte.3': 'A carefully designed journey that combines real experiences with time for yourself.',
  'fuss.satz': 'Anam Cara: retreats for women by Sabine Rueland and Nina Walcher, Burgenland and Styria, Austria.',
};

export const STANDARD_INHALT = {
  fassung: 1,
  entwurf: true, // Dashboard zeigt Hinweis, solange Entwurfstexte aktiv sind
  texte: { de, en },
  einstellungen: {
    name: 'Anam Cara',
    wortlaut: 'Anam Cara',         // Firmenwortlaut / Vereinsname laut Impressum
    rechtsform: '',                // offen laut Fragebogen
    personen: 'Sabine Rueland, Nina Walcher',
    adressen: ['Maistatt 368/2, 8970 Schladming', 'Hauptstraße 9, 8380 Neumarkt an der Raab'],
    email: 'office@anam-cara.at',  // Kontaktadresse: Impressum, Kontaktseite, Empfang aller Anfragen
    telefon: '',
    uid: '',
    firmenbuch: '',
    kammer: '',
    veranstalter: 'JB Travel GmbH',
    social: { instagram: '', facebook: '' },
    gscToken: '',                  // Google Search Console Bestätigung
    bildplaetze: { hero: '', ueber: '', sabine: '', nina: '', hgReisen: '', hgKennen: '', bildRetreats: '', bildKontakt: '', bildKennen: '', bildWarte: '', bildIrland: '', bildIrlandHaus: '', bildInfocall: '' },
    abschnitte: { stimmen: false, galerie: false }, // erst sichtbar, wenn Inhalte da sind
    fristen: { anfragenMonate: 24, unbestaetigtTage: 30, teilnehmerinnenMonateNachReise: 12 },
    musik: { quelle: 'harfe', lautstaerke: 30, datei: '', name: '', typ: '', teile: 0, groesse: 0 },
    // Laufband (Newsticker) unter dem Seitenkopf: eine Meldung pro Zeile
    laufband: {
      sichtbar: true, richtung: 'links', tempo: 4, link: '/infocall',
      text: {
        de: 'Kostenloser Info-Zoom-Call am 16. Jänner 2027 um 16 Uhr\nAlle Infos zu Rooted & Wild mit Nina & Sabine\nJetzt gratis Platz im Call sichern',
        en: 'Free info call on Zoom, 16 January 2027 at 4 pm (Vienna time)\nEverything about Rooted & Wild with Nina & Sabine\nSave your free place in the call',
      },
    },
    // Info-Zoom-Call: Termin, Text und Zoom-Link pflegt die Verwaltung unter „Info-Call“
    infocall: {
      sichtbar: true, datum: '2027-01-16', zeit: '16:00', dauer: 60, zoom: '',
      titel: { de: 'Kostenloser Info-Zoom-Call', en: 'Free info call on Zoom' },
      text: {
        de: 'Alle Infos zu unserer Reise „Rooted & Wild“ erfährst du in diesem kostenlosen Zoom-Call mit Nina & Sabine.',
        en: 'In this free Zoom call with Nina & Sabine you will hear everything about our journey “Rooted & Wild”.',
      },
    },
    // Wechselgeschwindigkeit in Sekunden je Bild
    tempo: { impressionen: 7.5, bogen: 6 },
  },
};
// Musik beim Atem-Ritual: harfe = eingebaute irische Musik, datei = eigene Aufnahme, aus = keine Musik
export const STANDARD_MUSIK = STANDARD_INHALT.einstellungen.musik;
export const musikVon = E => ({ ...STANDARD_MUSIK, ...(E?.musik || {}) });
export const laufbandVon = E => { const S = STANDARD_INHALT.einstellungen.laufband; const g = E?.laufband || {}; return { ...S, ...g, text: { ...S.text, ...(g.text || {}) } }; };
export const infocallVon = E => { const S = STANDARD_INHALT.einstellungen.infocall; const g = E?.infocall || {}; return { ...S, ...g, titel: { ...S.titel, ...(g.titel || {}) }, text: { ...S.text, ...(g.text || {}) } }; };
export const tempoVon = E => ({ ...STANDARD_INHALT.einstellungen.tempo, ...(E?.tempo || {}) });

export const STANDARD_RETREATS = [
  {
    id: 'irland-2027',
    slug: 'irland-2027',
    veroeffentlicht: true,
    status: 'buchbar', // geplant | buchbar | ausgebucht | vorbei
    von: '2027-10-28',
    bis: '2027-11-03',
    plaetze: '8–18',
    bild: '',
    titel: { de: 'Rooted & Wild – Samhain in Irland', en: 'Rooted & Wild – Samhain in Ireland' },
    untertitel: { de: 'Das Gathering an der Quelle', en: 'The gathering at the source' },
    ort: { de: 'Co. Sligo, Irland', en: 'Co. Sligo, Ireland' },
    kurz: {
      de: 'Ein exklusives Gathering für Frauen, die sich nach Natur und tiefer Verbindung sehnen: sechs Nächte zu Samhain im Temple House in Co. Sligo, Irland.',
      en: 'An exclusive gathering for women who long for nature and deep connection: six nights at Samhain at Temple House in Co. Sligo, Ireland.',
    },
    text: {
      de: 'Komm zurück zu dir – getragen von der Naturschönheit Irlands. Nina Walcher und Sabine Rueland vom Yogastadl reisen mit dir zur ganz besonderen Zeitqualität von Samhain auf die Mutterinsel dieses Jahreskreisfestes.\n\nDieses Retreat ist eine Einladung, loszulassen, dich mit deinen Ahninnen zu verbinden und die tiefe Verbindung zur Natur und zu dir selbst zu spüren.\n\n## Rooted & Wild: Samhain in Irland\n\nStell dir vor, es ist Herbst 2027. Die Welt wird ruhiger, und du nimmst dir den Raum, den du verdienst. Wenn die Schleier zwischen den Welten am dünnsten sind, ruft dich die grüne Insel heim. Wenn die Natur sich zurückzieht und die alte Magie Irlands erwacht, laden wir dich ein, deine Masken abzulegen und deiner rohen, unverfälschten Essenz zu begegnen.\n\nVom 28. Oktober bis 3. November 2027 reisen wir gemeinsam dorthin, wo die Erde tief atmet: nach Irland. Zu Samhain, dem keltischen Jahresbeginn, verbinden wir uns mit der Kraft unserer Ahninnen, lassen Altes im Feuer der Insel zurück und verwurzeln uns neu in unserer wilden Weiblichkeit.\n\n## Ein geschützter Kraftort nur für uns\n\nUnser Zuhause für diese besondere Woche ist das Temple House in Co. Sligo: umgeben von unberührter Natur, mit einer alten Tempelritter-Ruine und direkt am See. Dieses wundervolle Anwesen haben wir exklusiv für unsere Frauengruppe gebucht. Es ist ein Ort der Geborgenheit und des Ankommens.',
      en: 'Come back to yourself, carried by the natural beauty of Ireland. Nina Walcher and Sabine Rueland of the Yogastadl travel with you to the very special time of Samhain on the mother island of this festival of the wheel of the year.\n\nThis retreat is an invitation to let go, to connect with your ancestors and to feel the deep bond with nature and with yourself.\n\n## Rooted & Wild: Samhain in Ireland\n\nImagine it is autumn 2027. The world grows quieter, and you take the space you deserve. When the veil between the worlds is at its thinnest, the green island calls you home. When nature withdraws and the old magic of Ireland awakens, we invite you to lay down your masks and meet your raw, unaltered essence.\n\nFrom 28 October to 3 November 2027 we travel together to where the earth breathes deeply: to Ireland. At Samhain, the Celtic new year, we connect with the strength of our ancestors, leave the old behind in the island’s fire and put down new roots in our wild femininity.\n\n## A sheltered place of power, just for us\n\nOur home for this special week is Temple House in Co. Sligo: surrounded by untouched nature, with the ruins of a Knights Templar castle and right by the lake. We have booked this wonderful estate exclusively for our group of women. It is a place of safety and of arriving.',
    },
    ablauf: {
      de: 'Trommelreise\nRituale am Feuer\nYin Yoga\nAhnenlinie\nNaturmaterialien\nReisemala\nKakao-Zeremonie\nStille\nBarfuß in der Natur\nEin Ausflug zum Meer\n\nUnd einiges mehr. Das genaue Programm und weitere Infos folgen.',
      en: 'Drum journey\nRituals by the fire\nYin yoga\nAncestral line\nNatural materials\nTravel mala\nCacao ceremony\nSilence\nBarefoot in nature\nAn excursion to the sea\n\nAnd quite a bit more. The detailed programme and further information will follow.',
    },
    leistungen: {
      de: 'Shuttle von und zum Flughafen Dublin\n6 Nächte im Herrenhaus Temple House\nMahlzeiten gemäß Programm\n1 Ausflug: Meer & Pub Experience\nAlle Rituale & das gesamte Programm\nDeutschsprachige Begleitung\n\nNicht inkludiert ist der Flug nach Dublin. Du kannst ihn bei JB Travel dazubuchen oder selbst buchen.',
      en: 'Shuttle to and from Dublin Airport\n6 nights at the Temple House manor\nMeals as per programme\n1 excursion: sea & pub experience\nAll rituals & the full programme\nGerman-speaking guidance\n\nThe flight to Dublin is not included. You can add it when booking with JB Travel or book it yourself.',
    },
    mitbringen: { de: 'UK-Adapter, bequeme, warme und wetterfeste Kleidung', en: 'UK adapter, comfortable, warm and weatherproof clothing' },
    aufruf: {
      de: '## Bist du bereit, dem Ruf zu folgen?\n\nIrland ist keine sanfte Streicheleinheit – es ist eine Einladung, echt zu sein. Zwischen rauen Klippen, nebelverhangenen Hügeln und der Stille heiliger Orte finden wir zurück zu dem, was wirklich zählt.',
      en: '## Are you ready to follow the call?\n\nIreland is no gentle pampering, it is an invitation to be real. Between rugged cliffs, mist-covered hills and the silence of sacred places we find our way back to what truly matters.',
    },
    preis: { de: 'ab 2.880 € · 20 % Anzahlung', en: 'from €2,880 · 20% deposit' },
    // Preisstufen nacheinander: „bis“ = letzter Tag der Stufe (leer = unbefristet)
    preisstufen: [
      { name: 'The Ancestors’ Call', betrag: 2880, bis: '2027-01-11', text: { de: 'Für die ersten 6 Pionierinnen, die den Ruf hören: Wenn du bis 11. Jänner 2027 buchst, sicherst du dir diesen besonderen Energieausgleich.', en: 'For the first 6 pioneers who hear the call: book by 11 January 2027 to secure this special energy exchange.' } },
      { name: 'Rooted & Ready', betrag: 2948, bis: '2027-03-21', text: { de: 'Dein Frühbucherpreis bis zur Frühlings-Tag-und-Nacht-Gleiche, Ostara am 21. März 2027.', en: 'Your early-bird price until the spring equinox, Ostara on 21 March 2027.' } },
      { name: 'The Wild Soul', betrag: 3333, bis: '', text: { de: 'Der reguläre Ausgleich für diese lebensverändernde Reise.', en: 'The regular exchange for this life-changing journey.' } },
    ],
    buchung: {
      de: 'Buchung mit 20 % Anzahlung. Alle weiteren Infos zur Buchung bekommst du direkt über unseren Reisepartner JB Travel.',
      en: 'Booking with a 20% deposit. You receive all further booking information directly from our travel partner JB Travel.',
    },
    schluss: {
      de: 'Gemeinsam ehren wir unsere Ahninnen und verlieren die Masken der Alltagswelt im Wind der Atlantikküste.',
      en: 'Together we honour our ancestors and lose the masks of everyday life in the wind of the Atlantic coast.',
    },
    // nur für Teilnehmerinnen sichtbar:
    infos: '',
    packliste: ['Wetterfeste Jacke', 'Feste Wanderschuhe', 'Warme Schichten zum Übereinanderziehen (Zwiebellook)', 'Reisepass oder Personalausweis', 'UK-Adapter', 'Badeanzug oder Bikini'],
    fotos: [], galerieLink: '', fotosFrei: false,
    dokumente: [],
    nachrichten: [],
  },
];
