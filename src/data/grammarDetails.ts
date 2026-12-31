import { ConjugationRow, GrammarException } from '../types/italian';

type Details = { table?: ConjugationRow[]; exceptions?: GrammarException[] };

const PERSONS = ['io (ich)', 'tu (du)', 'lui / lei / Lei', 'noi (wir)', 'voi (ihr)', 'loro (sie)'];

/** Eine Zeile je Person; mehrere Verben stehen mit „/“ nebeneinander. */
const persons = (...verbs: string[]): ConjugationRow[] => {
  const forms = verbs.map((v) => v.split(', '));
  return PERSONS.map((pronoun, i) => ({ pronoun, form: forms.map((f) => f[i]).join(' / ') }));
};

const x = (it: string, de: string): GrammarException => ({ it, de });

/** Konjugationstabellen und Ausnahmen zu den Regelkarten, nach Karte geordnet. */
export const GRAMMAR_DETAILS: Record<string, Details> = {
  // A1
  'g-aussprache': {
    exceptions: [
      x('la farmacia', 'Hier ist das i betont und wird gesprochen: farma-TSCHI-a. In ciao zeigt das i nur den weichen Laut an.'),
      x('lo sci', 'sc vor i klingt wie „sch“: schi (Ski).'),
      x('il glicine', 'Selten spricht man g und l einzeln wie im Deutschen, zum Beispiel bei glicine (Blauregen).'),
      x('hotel, ho', 'Ein h am Wortanfang ist immer stumm.'),
    ],
  },
  'g-satzbau-basis': {
    exceptions: [
      x('Io pago, tu no.', 'Das Pronomen steht nur, wenn du die Person betonst oder zwei Personen gegenüberstellst.'),
      x('Non lo so.', 'Steht ein kleines Pronomen vor dem Verb, kommt non noch davor: non + lo + so.'),
      x('No, grazie.', 'no ist die Antwort „nein“, non heißt „nicht“ und steht vor dem Verb.'),
    ],
  },
  'g-lei-tu': {
    exceptions: [
      x('Buongiorno, signori, cosa prendete?', 'Mehrere Personen sprichst du mit voi an, auch wenn du jede einzeln siezt.'),
      x('Lei è tedesco, signor Müller?', 'Lei ist die Anrede für Männer und Frauen. Das Adjektiv richtet sich nach der Person: tedesco oder tedesca.'),
    ],
  },
  'g-plural': {
    exceptions: [
      x('l’amica → le amiche', 'Bei -ca und -ga kommt ein h dazu, damit der harte Laut bleibt.'),
      x('il parco → i parchi', 'Bei -co und -go kommt meistens ein h dazu. Ist die drittletzte Silbe betont, meistens nicht: medico → medici. Merke dir extra: amico → amici.'),
      x('l’arancia → le arance', 'Nach einem Konsonanten verlieren -cia und -gia das i. Nach einem Vokal bleibt es: camicia → camicie.'),
      x('il negozio → i negozi', 'Bei -io steht im Plural nur ein i. Ist das i betont, bleiben zwei: zio → zii.'),
      x('l’uovo → le uova', 'Einige Wörter sind im Singular männlich und im Plural weiblich auf -a, auch il dito → le dita (Finger).'),
      x('l’uomo → gli uomini', 'Ganz unregelmäßig: der Mann, die Männer.'),
      x('il bar → i bar', 'Wörter auf Konsonant und Kurzwörter bleiben gleich, auch la foto → le foto.'),
      x('il problema → i problemi', 'Wörter auf -ma sind oft männlich und haben den Plural auf -i.'),
    ],
  },
  'g-artikel-bestimmt': {
    exceptions: [
      x('lo yogurt, lo gnomo, lo psicologo', 'lo steht auch vor y, gn, ps, pn und x, nicht nur vor z und s mit Konsonant.'),
      x('il sale, il succo', 'Vor s mit Vokal bleibt es bei il.'),
      x('gli amici, gli zaini', 'Im Plural wird aus lo und dem männlichen l’ immer gli. Vor anderen Konsonanten steht i: i panini.'),
      x('le amiche', 'Im Plural wird le nie verkürzt, auch nicht vor Vokal.'),
      x('la mano, il problema', 'Der Artikel folgt dem Geschlecht und nicht der Endung: la mano ist weiblich, il problema männlich.'),
    ],
  },
  'g-artikel-unbestimmt': {
    exceptions: [
      x('uno yogurt, uno psicologo', 'uno steht überall dort, wo auch lo steht: vor s mit Konsonant, z, y, gn, ps, pn und x.'),
      x('Ho amici in Italia.', 'Einen Plural von un gibt es nicht. Du lässt den Artikel weg oder nimmst dei, degli, delle: Ho degli amici.'),
      x('Sono insegnante.', 'Beim Beruf nach essere steht meistens kein Artikel, wie im Deutschen.'),
    ],
  },
  'g-essere-avere': {
    table: persons('sono, sei, è, siamo, siete, sono', 'ho, hai, ha, abbiamo, avete, hanno'),
    exceptions: [
      x('Ho trent’anni.', 'Das Alter hat man im Italienischen: avere und nicht essere.'),
      x('Ho freddo. / È freddo.', 'Ho freddo heißt „mir ist kalt“. È freddo beschreibt eine Sache: Il tè è freddo. Beim Wetter sagt man fa freddo.'),
      x('Ho ragione. Ho paura. Ho sonno.', 'Diese Wendungen stehen alle mit avere: recht haben, Angst haben, müde sein.'),
      x('è / e', 'è mit Akzent heißt „ist“, e ohne Akzent heißt „und“.'),
    ],
  },
  'g-adjektive': {
    exceptions: [
      x('una casa grande → case grandi', 'Adjektive auf -e haben nur zwei Formen: -e im Singular und -i im Plural, für männlich und weiblich.'),
      x('bianco → bianchi, bianche', 'Bei -co und -ca kommt ein h dazu, damit der harte Laut bleibt. Aber: simpatico → simpatici, simpatiche.'),
      x('rosa, blu, viola', 'Diese Farben ändern sich nie: due borse blu.'),
      x('una bella casa, un piccolo problema', 'Kurze, häufige Adjektive wie bello, buono, grande, piccolo, nuovo stehen oft vor dem Nomen.'),
      x('mio padre, mia madre', 'Bei einzelnen Verwandten steht kein Artikel vor mio, tuo, suo.'),
    ],
  },
  'g-presente': {
    table: persons('parlo, parli, parla, parliamo, parlate, parlano', 'prendo, prendi, prende, prendiamo, prendete, prendono', 'dormo, dormi, dorme, dormiamo, dormite, dormono', 'capisco, capisci, capisce, capiamo, capite, capiscono'),
    exceptions: [
      x('cercare: cerchi, cerchiamo', 'Bei -care und -gare kommt vor i ein h dazu, damit der harte Laut bleibt. Auch pagare: paghi, paghiamo.'),
      x('mangiare: mangi, mangiamo', 'Endet der Stamm schon auf i, steht bei tu und noi nur ein i. Auch studiare: studi, studiamo.'),
      x('capire: capisco, aber capiamo', '-isc- steht nur bei io, tu, lui/lei und loro. Dazu gehören auch finire, preferire, pulire und spedire.'),
      x('leggere: leggo, leggi', 'Die Schreibung ist regelmäßig, aber der Klang wechselt: vor o hart, vor e und i weich. Auch conoscere: conosco, conosci.'),
      x('parlo, parlano', 'Bei loro liegt die Betonung wie bei io, nicht auf der Endung: PARlo, PARlano, aber parLIAmo.'),
    ],
  },
  'g-unregel-a1': {
    table: [
      { pronoun: 'fare (machen)', form: 'faccio, fai, fa, facciamo, fate, fanno' },
      { pronoun: 'andare (gehen)', form: 'vado, vai, va, andiamo, andate, vanno' },
      { pronoun: 'venire (kommen)', form: 'vengo, vieni, viene, veniamo, venite, vengono' },
      { pronoun: 'bere (trinken)', form: 'bevo, bevi, beve, beviamo, bevete, bevono' },
    ],
    exceptions: [
      x('andare: vado, aber andiamo', 'andare mischt zwei Stämme: va- bei io, tu, lui/lei und loro, and- bei noi und voi.'),
      x('venire: vengo, vieni', 'io und loro schieben ein g ein, bei tu und lui/lei wird e zu ie. noi und voi sind regelmäßig.'),
      x('fare: faccio, facciamo', 'io und noi haben ein doppeltes c, loro ein doppeltes n: fanno.'),
      x('bere: bevo', 'Mit dem Stamm bev- sind alle Endungen regelmäßig.'),
    ],
  },
  'g-modalverben': {
    table: persons('posso, puoi, può, possiamo, potete, possono', 'voglio, vuoi, vuole, vogliamo, volete, vogliono', 'devo, devi, deve, dobbiamo, dovete, devono'),
    exceptions: [
      x('potete, volete, dovete', 'Nur voi ist bei allen drei Verben regelmäßig.'),
      x('So nuotare.', '„Können“ im Sinn von „gelernt haben“ heißt sapere. potere meint Möglichkeit oder Erlaubnis.'),
      x('Vorrei un tè.', 'Beim Bestellen klingt voglio unhöflich. Sag vorrei (ich hätte gern).'),
    ],
  },
  'g-fragen-uhrzeit': {
    exceptions: [
      x('È mezzogiorno. È mezzanotte.', 'Neben l’una stehen auch Mittag und Mitternacht mit è.'),
      x('Sono le due meno un quarto.', 'Ab halb zählt man oft zurück: zwei Uhr minus Viertel, also Viertel vor zwei.'),
      x('Perché? – Perché…', 'perché heißt „warum“ und auch „weil“.'),
      x('Quanti anni hai? Quante mele?', 'quanto richtet sich vor einem Nomen nach dem Nomen: quanto, quanta, quanti, quante.'),
      x('Dov’è? Com’è?', 'dove und come verlieren vor è das e. Bei sono bleibt es: Dove sono?'),
    ],
  },
  'g-praepositionen': {
    exceptions: [
      x('Mi piace leggere e cucinare.', 'Vor einem Verb steht immer piace, auch bei mehreren Tätigkeiten.'),
      x('Vado negli Stati Uniti.', 'Ländernamen im Plural und mit Zusatz brauchen in + Artikel. Sonst steht in ohne Artikel: in Italia.'),
      x('Vengo da Berlino.', 'Mit essere sagst du di Berlino, mit venire dagegen da Berlino.'),
      x('Vado a casa, in ufficio, dal medico.', 'Viele Orte haben eine feste Präposition, die du mitlernen musst.'),
    ],
  },
  'g-questo-quello': {
    exceptions: [
      x('Quello è mio fratello.', 'Steht quello allein, gelten nur die Formen quello, quella, quelli, quelle.'),
      x('quest’anno, quest’estate', 'questo und questa verlieren vor Vokal oft den letzten Buchstaben.'),
      x('stamattina, stasera', 'Bei Tageszeiten verschmilzt questa: heute Morgen, heute Abend.'),
    ],
  },
  'g-possessivi': {
    exceptions: [
      x('mio fratello / i miei fratelli', 'Ohne Artikel nur bei einem einzelnen Verwandten.'),
      x('il loro figlio', 'loro ändert sich nie und behält immer den Artikel.'),
      x('la mia sorellina, il mio fratello maggiore', 'Mit Koseform oder zusätzlichem Adjektiv kommt der Artikel zurück.'),
      x('a casa mia, a casa tua', 'In dieser Wendung steht mio hinter dem Nomen und ohne Artikel: bei mir zu Hause.'),
      x('i miei', 'Allein heißt i miei oft „meine Eltern“ oder „meine Familie“.'),
    ],
  },
  'g-ort-praepositionen': {
    exceptions: [
      x('nel Lazio, nelle Marche', 'Einige Regionen brauchen den Artikel. Die meisten nicht: in Toscana, in Sicilia.'),
      x('a Capri, in Sardegna', 'Kleine Inseln stehen mit a, große mit in.'),
      x('nell’ufficio di Marco', 'Wird der Ort genauer bestimmt, kommt der Artikel dazu. Allgemein heißt es in ufficio.'),
    ],
  },
  'g-besondere-nomen': {
    exceptions: [
      x('la radio, la moto, l’auto', 'Kurzformen langer weiblicher Wörter bleiben weiblich und ändern sich im Plural nicht.'),
      x('il turista, la turista', 'Wörter auf -ista gelten für beide Geschlechter. Plural: i turisti, le turiste.'),
      x('il dito → le dita, il braccio → le braccia', 'Viele Körperteile werden im Plural weiblich und enden auf -a.'),
      x('la gente è', '„Die Leute“ ist im Italienischen Singular: La gente è simpatica.'),
      x('i capelli', '„Das Haar“ auf dem Kopf steht im Plural: Ho i capelli corti.'),
    ],
  },
  'g-teilungsartikel': {
    exceptions: [
      x('Mangio pane e formaggio.', 'Bei Aufzählungen und allgemeinen Aussagen lässt man den Teilungsartikel oft weg.'),
      x('Non bevo vino.', 'In der Verneinung steht er normalerweise nicht.'),
      x('un po’ di pane', 'Der Teilungsartikel passt nur zu unbestimmten Mengen. Nach jeder Mengenangabe steht di ohne Artikel.'),
    ],
  },
  'g-ci-ort': {
    exceptions: [
      x('Ci sono andato ieri.', 'Im Passato prossimo steht ci vor dem Hilfsverb.'),
      x('Vengo da Roma. / Ne vengo ora.', 'Kommt man von einem Ort her, steht ne statt ci.'),
      x('Ci penso io. Non ci credo.', 'ci ersetzt auch „daran“ nach pensare a und credere a.'),
    ],
  },
  'g-bello-buono': {
    exceptions: [
      x('Che bei fiori! I fiori sono belli.', 'Vor dem Nomen bei, begli, belle. Nach essere immer bello, bella, belli, belle.'),
      x('un gran caldo', 'Auch grande wird vor dem Nomen manchmal zu gran.'),
      x('San Pietro, Santo Stefano, Sant’Anna', 'santo verändert sich ähnlich: San vor den meisten Namen, Santo vor s mit Konsonant, Sant’ vor Vokal.'),
    ],
  },
  'g-unregel-a1b': {
    exceptions: [
      x('dire: dite', 'Mit dem Stamm dic- ist dire regelmäßig, nur voi ist kürzer.'),
      x('dare: danno, stare: stanno', 'loro hat bei den kurzen Verben ein doppeltes n, auch sapere: sanno und fare: fanno.'),
      x('uscire: esco, aber usciamo', 'Ist der Stamm betont, wird u zu e. noi und voi behalten das u.'),
      x('sapere: sappiamo', 'Nur noi hat ein doppeltes p.'),
    ],
  },
  'g-zahlen-gross': {
    exceptions: [
      x('ventuno, ventotto', 'Vor uno und otto fällt der Vokal des Zehners weg.'),
      x('ventuno libri', 'Zahlen ändern sich nicht. Nur uno wird vor dem Nomen zu un, una, un’.'),
      x('un milione di euro', 'Nach milione und miliardo steht di.'),
      x('l’otto marzo, l’undici marzo', 'Beim Datum steht vor Vokal l’. Für den Ersten sagt man il primo.'),
    ],
  },
  'g-herkunft': {
    exceptions: [
      x('tedesco → tedeschi, tedesche', 'Im Plural kommt ein h dazu. Aber: austriaco → austriaci.'),
      x('belga → belgi, belghe', 'belga gilt im Singular für beide Geschlechter.'),
      x('Parlo tedesco. / Il tedesco è difficile.', 'Nach parlare steht die Sprache meistens ohne Artikel, als Subjekt mit Artikel.'),
      x('Cuba, Malta', 'Einige Inselstaaten haben keinen Artikel und stehen mit a: a Cuba, a Malta.'),
    ],
  },

  // A2
  'g-preposizioni-articolate': {
    table: [
      { pronoun: 'a (an, zu)', form: 'al, allo, all’, alla, ai, agli, alle' },
      { pronoun: 'di (von)', form: 'del, dello, dell’, della, dei, degli, delle' },
      { pronoun: 'da (von, bei)', form: 'dal, dallo, dall’, dalla, dai, dagli, dalle' },
      { pronoun: 'in (in)', form: 'nel, nello, nell’, nella, nei, negli, nelle' },
      { pronoun: 'su (auf)', form: 'sul, sullo, sull’, sulla, sui, sugli, sulle' },
    ],
    exceptions: [
      x('con il treno, per la strada', 'con, per, tra und fra verschmelzen nicht. col statt con il hörst du vor allem in der Umgangssprache.'),
      x('di → del, in → nel', 'di und in ändern beim Verschmelzen ihren Vokal: de- und ne-.'),
      x('a Roma, in Italia, a casa', 'Wo kein Artikel steht, verschmilzt auch nichts.'),
    ],
  },
  'g-reflexive': {
    table: persons('mi lavo, ti lavi, si lava, ci laviamo, vi lavate, si lavano'),
    exceptions: [
      x('Mi sono alzato.', 'In der Vergangenheit steht immer essere, und die Endung richtet sich nach der Person: si è alzata.'),
      x('Devo alzarmi. / Mi devo alzare.', 'Beim Infinitiv hängt das Pronomen hinten dran oder steht vor dem Modalverb.'),
      x('Mi lavo le mani.', 'Bei Körperteilen und Kleidung steht der Artikel und nicht mio.'),
      x('svegliarsi, cambiare', 'Nicht jedes Verb ist in beiden Sprachen reflexiv: svegliarsi heißt „aufwachen“, cambiare ohne Pronomen heißt „sich ändern“.'),
    ],
  },
  'g-passato-avere': {
    table: persons('ho parlato, hai parlato, ha parlato, abbiamo parlato, avete parlato, hanno parlato'),
    exceptions: [
      x('fatto, detto, letto, scritto, rotto', 'Partizipien auf -tto: fare, dire, leggere, scrivere, rompere.'),
      x('preso, chiuso, perso, deciso, speso', 'Partizipien auf -so: prendere, chiudere, perdere, decidere, spendere.'),
      x('visto, chiesto, risposto', 'Partizipien auf -sto: vedere, chiedere, rispondere.'),
      x('aperto, offerto, coperto', 'Partizipien auf -erto: aprire, offrire, coprire.'),
      x('messo, vinto, scelto', 'Einzeln merken: mettere, vincere, scegliere.'),
      x('conosciuto', 'Vor -uto kommt ein i dazu, damit der weiche Laut bleibt.'),
      x('Ho camminato, ho viaggiato.', 'Trotz Bewegung mit avere, weil die Tätigkeit zählt und nicht das Ziel. Auch nuotare und ballare.'),
    ],
  },
  'g-passato-essere': {
    table: [
      { pronoun: 'io', form: 'sono andato / andata' },
      { pronoun: 'tu', form: 'sei andato / andata' },
      { pronoun: 'lui, lei', form: 'è andato / andata' },
      { pronoun: 'noi', form: 'siamo andati / andate' },
      { pronoun: 'voi', form: 'siete andati / andate' },
      { pronoun: 'loro', form: 'sono andati / andate' },
    ],
    exceptions: [
      x('venuto, stato, nato, morto', 'Unregelmäßige Partizipien: venire, essere und stare, nascere, morire.'),
      x('rimasto, sceso', 'Ebenfalls unregelmäßig: rimanere, scendere.'),
      x('Mi è piaciuto il film.', 'Auch piacere, sembrare, costare und diventare bilden die Vergangenheit mit essere.'),
      x('Marco e Anna sono andati.', 'Sobald ein Mann dabei ist, steht -i. Nur bei reinen Frauengruppen steht -e.'),
      x('Ho passato le vacanze al mare.', 'passare, salire, scendere, finire und cominciare stehen mit avere, wenn ein direktes Objekt folgt.'),
    ],
  },
  'g-imperfetto': {
    table: persons('parlavo, parlavi, parlava, parlavamo, parlavate, parlavano', 'ero, eri, era, eravamo, eravate, erano'),
    exceptions: [
      x('essere: ero, eri, era', 'Die einzige echte Ausnahme mit ganz eigenen Formen.'),
      x('fare: facevo, dire: dicevo, bere: bevevo', 'Diese Verben nehmen den alten Stamm: fac-, dic-, bev-. Die Endungen sind normal.'),
      x('andare: andavo, avere: avevo', 'Verben, die im Präsens unregelmäßig sind, sind hier meistens regelmäßig: nur -re streichen und -vo anhängen.'),
      x('parlavamo, parlavano', 'Bei noi und voi liegt die Betonung auf -va- (parlaVAmo), bei loro eine Silbe davor (parLAvano).'),
    ],
  },
  'g-pp-vs-imp': {
    exceptions: [
      x('Ho vissuto a Roma per due anni.', 'Mit einer abgeschlossenen Dauer steht das Passato prossimo, auch wenn es lange gedauert hat.'),
      x('sapevo / ho saputo', 'Einige Verben ändern die Bedeutung: sapevo (ich wusste), ho saputo (ich habe erfahren).'),
      x('conoscevo / ho conosciuto', 'conoscevo (ich kannte), ho conosciuto (ich habe kennengelernt).'),
      x('Mentre cucinavo, lui leggeva.', 'Laufen zwei Handlungen gleichzeitig, stehen beide im Imperfetto.'),
    ],
  },
  'g-futuro': {
    table: persons('parlerò, parlerai, parlerà, parleremo, parlerete, parleranno', 'sarò, sarai, sarà, saremo, sarete, saranno'),
    exceptions: [
      x('parlare → parlerò', 'Bei -are wird das a zu e. dare, stare und fare behalten es: darò, starò, farò.'),
      x('andrò, avrò, potrò, dovrò, saprò, vedrò, vivrò', 'Der Vokal vor dem r fällt weg: andare, avere, potere, dovere, sapere, vedere, vivere.'),
      x('verrò, vorrò, terrò, rimarrò, berrò', 'Der Stamm zieht sich zu rr zusammen: venire, volere, tenere, rimanere, bere.'),
      x('cercherò, pagherò', 'Bei -care und -gare kommt vor e ein h dazu.'),
      x('mangerò, comincerò', 'Bei -giare und -ciare fällt das i vor dem e weg. Bei studiare bleibt es: studierò.'),
      x('Domani vado al mare.', 'Ist der Plan sicher, reicht im Alltag das Präsens, wie im Deutschen.'),
    ],
  },
  'g-condizionale': {
    table: persons('parlerei, parleresti, parlerebbe, parleremmo, parlereste, parlerebbero', 'vorrei, vorresti, vorrebbe, vorremmo, vorreste, vorrebbero'),
    exceptions: [
      x('sarei, avrei, andrei, potrei, dovrei', 'Alle unregelmäßigen Stämme sind dieselben wie im Futur, nur die Endungen wechseln.'),
      x('verrei, vorrei, terrei, rimarrei, berrei', 'Auch die Stämme mit rr bleiben gleich.'),
      x('parleremo / parleremmo', 'Ein m ist Zukunft (wir werden sprechen), zwei m sind Condizionale (wir würden sprechen).'),
      x('Dovresti riposarti.', 'dovere im Condizionale ist ein Rat: Du solltest dich ausruhen.'),
    ],
  },
  'g-pronomen-direkt': {
    exceptions: [
      x('L’ho visto. L’aspetto.', 'lo und la werden vor Vokal und vor h meistens zu l’. li und le werden nie verkürzt.'),
      x('Voglio comprarlo. / Lo voglio comprare.', 'Beim Infinitiv hängt das Pronomen hinten dran, das -e fällt weg. Vor dem Modalverb geht es auch.'),
      x('Eccolo! Eccola!', 'Auch an ecco wird das Pronomen angehängt: Da ist er! Da ist sie!'),
      x('Lo so.', '„Ich weiß es“ braucht im Italienischen immer lo.'),
      x('Li compro tutti. / Ne compro due.', 'Bei „alle“ steht li oder le, bei einer Teilmenge ne.'),
    ],
  },
  'g-pronomen-indirekt': {
    exceptions: [
      x('Gli telefono. Le telefono.', 'telefonare steht mit „wem?“, obwohl man im Deutschen „ihn anrufen“ sagt. chiamare steht mit „wen?“: Lo chiamo.'),
      x('L’aiuto. Lo ringrazio.', 'Umgekehrt: aiutare und ringraziare stehen mit „wen?“, im Deutschen heißt es „ihm“.'),
      x('Le chiedo un favore.', 'chiedere und domandare stehen mit „wem?“: Ich bitte Sie um einen Gefallen.'),
      x('Scrivo loro. / Gli scrivo.', 'Für „ihnen“ gibt es auch loro. Es steht hinter dem Verb und klingt förmlich.'),
    ],
  },
  'g-komparativ': {
    exceptions: [
      x('buono → migliore, bene → meglio', 'migliore beschreibt eine Sache, meglio eine Tätigkeit: un vino migliore, canto meglio.'),
      x('cattivo → peggiore, male → peggio', 'Dasselbe bei „schlechter“: un film peggiore, sto peggio.'),
      x('grande → maggiore, piccolo → minore', 'Vor allem bei Alter und Bedeutung: mio fratello maggiore. più grande ist auch richtig.'),
      x('buonissimo / ottimo', 'Für „sehr gut“ gibt es auch ottimo, für „sehr schlecht“ pessimo.'),
      x('È più bello che utile.', 'Vergleichst du zwei Eigenschaften derselben Sache, steht che statt di.'),
    ],
  },
  'g-konnektoren-a2': {
    exceptions: [
      x('Siccome piove, resto a casa.', 'Steht der Grund am Satzanfang, nimmt man siccome (da) statt perché.'),
      x('Anche se piove, esco.', 'anche se steht mit dem normalen Indikativ, anders als benché.'),
      x('ma / però', 'ma steht immer am Anfang des Teilsatzes, però kann auch hinten stehen: È caro, però.'),
    ],
  },
  'g-pronomen-personen': {
    exceptions: [
      x('Chiamo te, non lui.', 'Zum Betonen und nach Präpositionen nimmst du me, te, lui, lei, noi, voi, loro: per me, con te.'),
      x('A me piace, a te no.', 'Betont steht a me statt mi. Beides zusammen vermeidet man.'),
      x('M’ascolti? / Mi ascolti?', 'mi und ti können vor Vokal verkürzt werden, müssen aber nicht.'),
    ],
  },
  'g-partizip-angleichung': {
    exceptions: [
      x('Ho visto Maria.', 'Steht das Objekt hinter dem Verb, bleibt das Partizip auf -o.'),
      x('Le ho scritto.', 'Bei „wem?“ (gli, le) wird nie angeglichen, denn Le ho scritto heißt „Ich habe ihr geschrieben“.'),
      x('Ci ha visto / visti.', 'Bei mi, ti, ci, vi darfst du angleichen, musst aber nicht.'),
    ],
  },
  'g-imperativo-pronomen': {
    exceptions: [
      x('dammi, dimmi, fammi, stammi, vacci', 'Bei den kurzen Formen verdoppelt sich der Anfangsbuchstabe des Pronomens.'),
      x('digli, dagli', 'Bei gli wird nichts verdoppelt.'),
      x('Non farlo! / Non lo fare!', 'Verneint mit tu darf das Pronomen hinten oder vorne stehen.'),
      x('Mi dica! Non si preoccupi!', 'Bei Lei steht das Pronomen immer davor, auch verneint.'),
    ],
  },
  'g-adverbien-mente': {
    exceptions: [
      x('buono → bene, cattivo → male', 'Diese beiden Adverbien haben eine eigene Form.'),
      x('leggero → leggermente, violento → violentemente', 'Wenige Adverbien weichen von der weiblichen Form ab.'),
      x('Parla piano! Vai forte!', 'piano, forte, presto, tardi, spesso sind Adverbien ohne -mente.'),
      x('molto bella, molte case', 'molto vor einem Adjektiv ändert sich nicht, vor einem Nomen schon.'),
    ],
  },
  'g-qualche-alcuni': {
    exceptions: [
      x('qualche giorno = alcuni giorni', 'Gleiche Bedeutung, aber qualche steht immer mit dem Singular.'),
      x('tutto il giorno / tutti i giorni', 'Singular heißt „den ganzen Tag“, Plural „jeden Tag“.'),
      x('Vengono tutti.', 'Ohne Nomen heißt tutti „alle“ und braucht keinen Artikel.'),
      x('ogni due giorni', 'Mit einer Zahl darf nach ogni der Plural stehen: alle zwei Tage.'),
    ],
  },
  'g-vergleich-che': {
    exceptions: [
      x('più di me, più di te', 'Nach di stehen die betonten Pronomen: me, te, lui, lei.'),
      x('più di dieci', 'Vor Zahlen steht immer di: mehr als zehn.'),
      x('È meglio di quanto pensassi.', 'Vor einem ganzen Satz steht di quanto oder di quello che.'),
      x('il più alto della classe', '„Der Größte“ bildest du mit dem Artikel. Die Gruppe steht mit di.'),
    ],
  },
  'g-stare-per': {
    exceptions: [
      x('Sto per uscire. / Sto uscendo.', 'per + Infinitiv heißt „gleich“, das Gerundio „gerade jetzt“.'),
      x('facendo, dicendo, bevendo', 'fare, dire und bere bilden das Gerundio vom alten Stamm.'),
    ],
  },
  'g-sapere-conoscere': {
    exceptions: [
      x('Sai il mio numero? Sai l’inglese?', 'Auswendig Gewusstes und Sprachen gehen auch mit sapere + Nomen.'),
      x('Non so nuotare. / Non posso nuotare.', 'Nicht gelernt: sapere. Gerade nicht möglich: potere.'),
      x('Sa di limone.', 'sapere di heißt „schmecken nach“.'),
    ],
  },
  'g-ci-vuole': {
    exceptions: [
      x('Ci è voluta un’ora. Ci sono volute due ore.', 'Die Vergangenheit steht mit essere, das Partizip richtet sich nach der Sache.'),
      x('Ci ho messo un’ora.', 'metterci bildet die Vergangenheit dagegen mit avere.'),
      x('Il film dura due ore.', 'Wie lange etwas von sich aus dauert, sagst du mit durare.'),
    ],
  },
  'g-zeit-praepositionen': {
    exceptions: [
      x('Abito qui dal 2020.', 'Bei einem Zeitpunkt verschmilzt da mit dem Artikel: seit 2020.'),
      x('Studiavo da un’ora quando…', 'In der Vergangenheit steht bei da das Imperfetto: Ich lernte seit einer Stunde, als …'),
      x('Non lo vedo da un mese.', 'Auch verneint bleibt das Präsens: Ich habe ihn seit einem Monat nicht gesehen.'),
      x('Resto (per) due giorni.', 'per darf bei der Dauer oft wegfallen.'),
    ],
  },
  'g-doppelte-verneinung': {
    exceptions: [
      x('Nessuno viene. / Non viene nessuno.', 'Vor dem Verb steht kein non, hinter dem Verb schon.'),
      x('nessun libro, nessuna casa', 'Vor dem Nomen verhält sich nessuno wie un, uno, una und steht nur im Singular.'),
      x('Sei mai stato a Roma?', 'In Fragen ohne non heißt mai „jemals“.'),
      x('né carne né pesce', '„weder … noch“ heißt né … né, hinter dem Verb ebenfalls mit non: Non mangio né carne né pesce.'),
    ],
  },

  // B1
  'g-imperativo': {
    table: [
      { pronoun: 'tu', form: 'parla! / prendi! / senti!' },
      { pronoun: 'Lei', form: 'parli! / prenda! / senta!' },
      { pronoun: 'noi', form: 'parliamo! / prendiamo! / sentiamo!' },
      { pronoun: 'voi', form: 'parlate! / prendete! / sentite!' },
      { pronoun: 'tu, verneint', form: 'non parlare! / non prendere!' },
    ],
    exceptions: [
      x('-are: parla! parli!', 'Bei -are endet tu auf -a und Lei auf -i. Bei -ere und -ire ist es genau umgekehrt.'),
      x('essere: sii, sia, siate', 'Eigene Formen aus dem Congiuntivo: Sii gentile!'),
      x('avere: abbi, abbia, abbiate', 'Ebenfalls aus dem Congiuntivo: Abbi pazienza!'),
      x('va’, da’, fa’, sta’, di’', 'Kurzformen für tu bei andare, dare, fare, stare, dire. Außer bei dire gehen auch vai, dai, fai, stai.'),
      x('venga, vada, dica, faccia, esca', 'Die Lei-Form kommt von der io-Form im Präsens: vengo → venga.'),
      x('Non parlate!', 'Den Infinitiv nimmst du nur bei tu. voi, noi und Lei bekommen einfach non davor.'),
    ],
  },
  'g-gerundio': {
    table: persons('sto parlando, stai parlando, sta parlando, stiamo parlando, state parlando, stanno parlando'),
    exceptions: [
      x('facendo, dicendo, bevendo', 'fare, dire und bere nehmen den alten Stamm: fac-, dic-, bev-.'),
      x('proponendo, traducendo', 'Ebenso proporre und tradurre.'),
      x('Mi sto lavando. / Sto lavandomi.', 'Pronomen stehen vor stare oder hängen am Gerundio.'),
      x('Domani parto.', 'Für die Zukunft kann man stare + gerundio nicht verwenden, anders als im Englischen.'),
      x('Sono seduto.', 'Ein Zustand steht nicht im Gerundio: „Ich sitze gerade“ heißt sono seduto.'),
    ],
  },
  'g-trapassato': {
    table: persons('avevo parlato, avevi parlato, aveva parlato, avevamo parlato, avevate parlato, avevano parlato', 'ero andato/a, eri andato/a, era andato/a, eravamo andati/e, eravate andati/e, erano andati/e'),
    exceptions: [
      x('ero uscita, avevo mangiato', 'Welches Hilfsverb steht, entscheidet das Verb genau wie im Passato prossimo.'),
      x('avevo già finito, non ero ancora partito', 'già, ancora, mai und appena stehen zwischen Hilfsverb und Partizip.'),
      x('Volevo chiederti una cosa.', 'Für höfliche Bitten nimmt man das Imperfetto und nicht das Trapassato: Ich wollte dich etwas fragen.'),
    ],
  },
  'g-pronomi-kombi': {
    table: [
      { pronoun: 'mi + lo/la/li/le/ne', form: 'me lo, me la, me li, me le, me ne' },
      { pronoun: 'ti + …', form: 'te lo, te la, te li, te le, te ne' },
      { pronoun: 'gli / le + …', form: 'glielo, gliela, glieli, gliele, gliene' },
      { pronoun: 'ci + …', form: 'ce lo, ce la, ce li, ce le, ce ne' },
      { pronoun: 'vi + …', form: 've lo, ve la, ve li, ve le, ve ne' },
      { pronoun: 'si + …', form: 'se lo, se la, se li, se le, se ne' },
    ],
    exceptions: [
      x('glielo', 'gli und le werden gleich: glielo heißt „es ihm“, „es ihr“, „es Ihnen“ und „es ihnen“. Man schreibt es zusammen.'),
      x('Gliel’ho detto. Me l’ha data.', 'Vor ho und ha wird lo oder la zu l’, und das Partizip richtet sich nach dem Pronomen.'),
      x('Dimmelo! Dammelo!', 'Beim Imperativ mit tu hängen beide Pronomen hinten dran. Bei Lei stehen sie davor: Me lo dica!'),
      x('Posso dirtelo. / Te lo posso dire.', 'Beim Infinitiv hängen beide dran oder stehen vor dem Modalverb.'),
    ],
  },
  'g-relativ': {
    exceptions: [
      x('la città dove vivo', 'Bei Orten kann dove statt in cui stehen.'),
      x('La persona a cui scrivo. / La persona cui scrivo.', 'Nur a darf vor cui wegfallen, das klingt gehoben.'),
      x('il ragazzo il cui padre è medico', 'Zwischen Artikel und Nomen heißt cui „dessen“ oder „deren“. Der Artikel gehört zum folgenden Nomen.'),
      x('il quale, la quale, i quali, le quali', 'il quale kann che und cui ersetzen und zeigt Geschlecht und Zahl: la collega con la quale lavoro.'),
    ],
  },
  'g-indefinit': {
    exceptions: [
      x('Nessuno è venuto.', 'Vor dem Verb steht kein non.'),
      x('qualcosa di bello, niente di nuovo', 'Vor einem Adjektiv steht di, vor einem Infinitiv da: qualcosa da mangiare.'),
      x('ognuno, ciascuno', 'ogni braucht immer ein Nomen. Allein stehend heißt „jeder“ ognuno oder ciascuno.'),
      x('Qualcuno ha telefonato.', 'qualcuno steht immer im Singular, auch wenn mehrere gemeint sein können.'),
    ],
  },
  'g-congiuntivo-pres': {
    table: persons('parli, parli, parli, parliamo, parliate, parlino', 'prenda, prenda, prenda, prendiamo, prendiate, prendano', 'sia, sia, sia, siamo, siate, siano', 'abbia, abbia, abbia, abbiamo, abbiate, abbiano'),
    exceptions: [
      x('vengo → venga, dico → dica, faccio → faccia', 'Die meisten unregelmäßigen Formen bekommst du aus der io-Form: -o durch -a ersetzen.'),
      x('posso → possa, voglio → voglia, esco → esca', 'Das gilt auch für potere, volere und uscire.'),
      x('sia, abbia, sappia, dia, stia, debba', 'Diese musst du einzeln lernen: essere, avere, sapere, dare, stare, dovere.'),
      x('andare: vada, aber andiamo', 'andare endet auf -a, obwohl es auf -are endet. noi ist immer wie im Präsens.'),
      x('Penso di avere ragione.', 'Bei gleichem Subjekt steht kein che mit Congiuntivo, sondern di + Infinitiv.'),
      x('Secondo me è vero.', 'Nach secondo me, forse und so che steht der normale Indikativ.'),
    ],
  },
  'g-cong-vs-ind': {
    exceptions: [
      x('Non so se sia vero. / Non so se è vero.', 'Nach non so se geht beides. Der Congiuntivo klingt gepflegter.'),
      x('Non è vero che sia caro.', 'Wird eine Tatsache verneint, steht oft der Congiuntivo.'),
      x('Spero che verrà.', 'Nach sperare und credere hörst du bei Zukünftigem auch das Futur.'),
      x('Forse è malato.', 'forse und probabilmente drücken Unsicherheit aus, stehen aber mit dem Indikativ.'),
    ],
  },
  'g-condizionale-passato': {
    table: persons('avrei parlato, avresti parlato, avrebbe parlato, avremmo parlato, avreste parlato, avrebbero parlato', 'sarei andato/a, saresti andato/a, sarebbe andato/a, saremmo andati/e, sareste andati/e, sarebbero andati/e'),
    exceptions: [
      x('Ha detto che sarebbe venuto.', 'Zukunft aus Sicht der Vergangenheit steht immer im Condizionale passato, nicht im einfachen Condizionale wie im Deutschen.'),
      x('Avrei dovuto chiamare. / Sarei dovuto partire.', 'Bei Modalverben richtet sich das Hilfsverb nach dem folgenden Verb.'),
      x('Avrei preferito restare.', 'Hier entscheidet preferire und nicht restare, denn preferire ist kein Modalverb.'),
    ],
  },
  'g-periodo-1-2': {
    exceptions: [
      x('Se domani farà bello, usciremo.', 'Bei Typ 1 darf nach se auch das Futur stehen, wenn beides in der Zukunft liegt.'),
      x('Se hai tempo, chiamami!', 'Im Hauptsatz von Typ 1 kann auch ein Imperativ stehen.'),
      x('essere: fossi, dare: dessi, stare: stessi', 'Diese drei weichen im Stamm ab. fare, dire und bere nehmen den alten Stamm: facessi, dicessi, bevessi.'),
      x('Non so se verrei.', 'Heißt se „ob“, darf danach das Condizionale stehen. Bei „wenn“ nie.'),
    ],
  },
  'g-si-impersonale': {
    exceptions: [
      x('Ci si alza presto.', 'Bei reflexiven Verben wird aus si si ein ci si: Man steht früh auf.'),
      x('Si è stanchi. Quando si è giovani…', 'Ein Adjektiv nach si è steht im Plural.'),
      x('Si vendono case.', 'Folgt eine Sache im Plural, steht auch das Verb im Plural.'),
      x('Si è mangiato bene. Si è partiti presto.', 'Die Vergangenheit steht immer mit essere. Nur bei Verben, die sonst schon essere haben, endet das Partizip auf -i.'),
      x('Lo si dice spesso.', 'lo, la, li, le stehen vor si, nur ne steht dahinter: se ne parla.'),
    ],
  },
  'g-konnektoren-b1': {
    exceptions: [
      x('Anche se piove, usciamo.', 'anche se heißt ebenfalls „obwohl“, steht aber mit dem Indikativ.'),
      x('Parlo piano perché tu capisca.', 'perché mit Congiuntivo heißt „damit“, mit Indikativ „weil“.'),
      x('Studio per imparare.', 'Bei gleichem Subjekt nimmst du per + Infinitiv statt affinché.'),
      x('purché, a meno che, prima che, senza che', 'Auch diese verlangen den Congiuntivo: vorausgesetzt dass, es sei denn, bevor, ohne dass.'),
    ],
  },
  'g-discorso-indiretto': {
    exceptions: [
      x('Ha detto che andava / era andato.', 'Imperfetto und Trapassato bleiben unverändert, sie können nicht weiter zurückrücken.'),
      x('Mi ha appena detto che è stanco.', 'Gilt die Aussage noch immer, darf das Präsens stehen bleiben.'),
      x('Mi ha chiesto dove abitavo / abitassi.', 'In indirekten Fragen ist auch der Congiuntivo möglich, er klingt gepflegter.'),
      x('venire → andare, questo → quello', 'Auch Richtung und Zeigewörter können sich mit der Sicht ändern.'),
    ],
  },
  'g-zeitenfolge-nebensatz': {
    exceptions: [
      x('Dopo mangiato', 'In der Umgangssprache fällt aver nach dopo manchmal weg.'),
      x('Dopo che Marco è partito, …', 'Bei verschiedenen Subjekten steht nach dopo che der Indikativ, nach prima che der Congiuntivo.'),
      x('Dopo essermi alzata, …', 'Bei reflexiven Verben hängt das Pronomen an essere.'),
    ],
  },
  'g-verben-praeposition': {
    exceptions: [
      x('pensare a / pensare di', 'pensare a heißt „denken an“, pensare di „vorhaben“ oder „meinen“.'),
      x('provare a / cercare di', 'Beide heißen „versuchen“, haben aber verschiedene Präpositionen.'),
      x('Ho deciso di partire. / Mi sono deciso a partire.', 'Reflexiv wechselt decidere die Präposition von di zu a.'),
      x('Mi piace leggere. È facile capire.', 'Nach piacere und nach essere + Adjektiv steht der Infinitiv ohne Präposition.'),
    ],
  },
  'g-fare-lasciare': {
    exceptions: [
      x('Faccio scrivere una lettera a Marco.', 'Gibt es zwei Objekte, steht die ausführende Person mit a.'),
      x('Fammi vedere! Lasciami parlare!', 'Beim Imperativ mit tu hängen die Pronomen an fare oder lasciare.'),
      x('Mi sono fatto tagliare i capelli.', 'farsi bildet die Vergangenheit mit essere.'),
      x('Lascio che tu decida.', 'Statt des Infinitivs geht auch che + Congiuntivo.'),
    ],
  },
  'g-alterati': {
    exceptions: [
      x('la donna → il donnone', 'Mit -one werden viele weibliche Wörter männlich.'),
      x('il cane → il cagnolino', 'Einige Wörter verändern dabei den Stamm.'),
      x('il cuore → il cuoricino', 'Manchmal steht -icino oder -icello statt -ino.'),
      x('il mattone, il bottone', 'Nicht jedes -one ist eine Vergrößerung: Ziegelstein, Knopf.'),
    ],
  },
  'g-passivo-b1': {
    exceptions: [
      x('Il pane viene fatto ogni giorno.', 'In einfachen Zeiten kann venire statt essere stehen und betont den Vorgang.'),
      x('Il modulo va compilato.', 'andare + Partizip heißt „muss gemacht werden“.'),
      x('Mi è stato detto.', 'Nur ein direktes Objekt wird zum Subjekt. „Mir wurde gesagt“ bleibt bei mi.'),
      x('Si sono vendute molte case.', 'Mit si steht die Vergangenheit mit essere, das Partizip richtet sich nach der Sache.'),
    ],
  },
  'g-chi-quello-che': {
    exceptions: [
      x('C’è chi dice di no.', 'chi heißt auch „manche“, das Verb bleibt trotzdem im Singular.'),
      x('Non è venuto, il che mi dispiace.', 'Bezieht sich „was“ auf den ganzen Satz, steht il che oder cosa che.'),
      x('quello di cui parlo', 'Mit Präposition wird aus quello che ein quello + Präposition + cui.'),
    ],
  },
  'g-modali-passato': {
    exceptions: [
      x('Ho dovuto alzarmi. / Mi sono dovuto alzare.', 'Hängt das Pronomen am Infinitiv, steht avere. Steht es vorne, steht essere.'),
      x('Hai mangiato? – No, non ho potuto.', 'Ohne folgenden Infinitiv steht immer avere.'),
      x('Siamo dovute partire.', 'Mit essere richtet sich das Partizip des Modalverbs nach der Person.'),
    ],
  },
  'g-congiuntivo-passato': {
    exceptions: [
      x('Penso che ieri fosse stanco.', 'Für einen Zustand oder eine Gewohnheit in der Vergangenheit steht der Congiuntivo imperfetto.'),
      x('Credo che si sia alzata.', 'Auch hier gelten essere bei reflexiven Verben und die Angleichung des Partizips.'),
      x('So che è partito.', 'Nach sicheren Tatsachen bleibt der Indikativ.'),
    ],
  },
  'g-riflessivi-b1': {
    exceptions: [
      x('Ho dovuto lavarmi. / Mi sono dovuta lavare.', 'Beim Modalverb entscheidet die Stellung des Pronomens über avere oder essere.'),
      x('Mi sono lavata le mani.', 'Das Partizip richtet sich meistens nach dem Subjekt, auch wenn ein Objekt folgt.'),
      x('Me le sono lavate.', 'Steht le (le mani) davor, richtet sich das Partizip nach le, und mi wird zu me.'),
      x('andarsene: me ne vado', 'Verben mit zwei festen Pronomen: weggehen. Vergangenheit: me ne sono andato.'),
    ],
  },

  // B2
  'g-cong-passato': {
    table: persons('abbia finito, abbia finito, abbia finito, abbiamo finito, abbiate finito, abbiano finito', 'sia partito/a, sia partito/a, sia partito/a, siamo partiti/e, siate partiti/e, siano partiti/e'),
    exceptions: [
      x('Penso che ieri fosse stanco.', 'Für einen Zustand in der Vergangenheit steht der Congiuntivo imperfetto und nicht der Congiuntivo passato.'),
      x('Credo di aver capito.', 'Bei gleichem Subjekt steht di + aver oder esser + Partizip.'),
    ],
  },
  'g-cong-imperfetto': {
    table: persons('parlassi, parlassi, parlasse, parlassimo, parlaste, parlassero', 'fossi, fossi, fosse, fossimo, foste, fossero'),
    exceptions: [
      x('essere: fossi, dare: dessi, stare: stessi', 'Nur diese drei haben einen eigenen Stamm.'),
      x('fare: facessi, dire: dicessi, bere: bevessi', 'Diese nehmen denselben alten Stamm wie im Imperfetto: facevo → facessi.'),
      x('proporre: proponessi, tradurre: traducessi', 'Ebenso alle Verben auf -porre und -durre.'),
      x('Magari fosse vero!', 'Nach magari drückt er einen Wunsch aus: Wenn es doch wahr wäre!'),
      x('Vorrei che tu venissi.', 'Nach vorrei che steht er auch, wenn Gegenwart oder Zukunft gemeint ist.'),
    ],
  },
  'g-periodo-3': {
    table: persons('avessi saputo, avessi saputo, avesse saputo, avessimo saputo, aveste saputo, avessero saputo', 'fossi andato/a, fossi andato/a, fosse andato/a, fossimo andati/e, foste andati/e, fossero andati/e'),
    exceptions: [
      x('Se avessi studiato, ora saprei la risposta.', 'Wirkt die Folge noch heute, steht im Hauptsatz das einfache Condizionale.'),
      x('Se lo sapevo, venivo.', 'In der Umgangssprache hörst du zweimal das Imperfetto. In Prüfungen schreibst du die volle Form.'),
    ],
  },
  'g-concordanza': {
    exceptions: [
      x('Vorrei che tu fossi qui.', 'Nach einem Wunsch im Condizionale steht der Congiuntivo imperfetto, obwohl die Gegenwart gemeint ist.'),
      x('Credo che ieri fosse chiuso.', 'Nach einem Präsens darf der Congiuntivo imperfetto stehen, wenn ein Zustand in der Vergangenheit gemeint ist.'),
      x('Pensavo che sarebbe venuto.', 'Nachzeitiges steht nach der Vergangenheit im Condizionale passato und nicht im Congiuntivo.'),
    ],
  },
  'g-passiv': {
    exceptions: [
      x('è stato fatto', 'venire und andare in der Bedeutung „muss“ gehen nur in einfachen Zeiten. In zusammengesetzten steht essere.'),
      x('Il libro è andato perso.', 'Bei Verlust heißt andare + Partizip nicht „müssen“: Das Buch ist verloren gegangen.'),
      x('Mi è stata data una chiave.', 'Aus „Man gab mir einen Schlüssel“ wird der Schlüssel das Subjekt, nicht „ich“.'),
    ],
  },
  'g-indirekte-rede': {
    exceptions: [
      x('Ha detto che mangiava.', 'Imperfetto, Trapassato und Condizionale passato bleiben, wie sie sind.'),
      x('Vorrei… → Ha detto che avrebbe voluto…', 'Das einfache Condizionale wird zum Condizionale passato.'),
      x('Dice che viene.', 'Steht das einleitende Verb im Präsens, bleibt die Zeit unverändert.'),
    ],
  },
  'g-futuro-anteriore': {
    table: persons('avrò finito, avrai finito, avrà finito, avremo finito, avrete finito, avranno finito', 'sarò partito/a, sarai partito/a, sarà partito/a, saremo partiti/e, sarete partiti/e, saranno partiti/e'),
    exceptions: [
      x('Saranno le otto. / Saranno state le otto.', 'Vermutung über jetzt: einfaches Futur. Vermutung über früher: Futuro anteriore.'),
      x('Quando ho finito, ti chiamo.', 'Im Alltag ersetzt oft das Passato prossimo das Futuro anteriore.'),
    ],
  },
  'g-passato-remoto': {
    table: persons('parlai, parlasti, parlò, parlammo, parlaste, parlarono', 'presi, prendesti, prese, prendemmo, prendeste, presero', 'fui, fosti, fu, fummo, foste, furono'),
    exceptions: [
      x('presi, prese, presero / prendesti, prendemmo, prendeste', 'Bei unregelmäßigen Verben weichen nur io, lui/lei und loro ab. tu, noi und voi bleiben regelmäßig.'),
      x('ebbi, feci, dissi, venni, vidi, scrissi', 'Merke dir die io-Form von avere, fare, dire, venire, vedere, scrivere. lui/lei endet dann auf -e, loro auf -ero.'),
      x('diedi, desti / stetti, stesti', 'dare und stare haben bei tu, noi und voi ein e statt a.'),
      x('credei / credetti', 'Viele Verben auf -ere haben zwei richtige Formen.'),
      x('essere: fui, fu, furono', 'essere folgt keinem Muster.'),
    ],
  },
  'g-partizipial-gerundial': {
    exceptions: [
      x('Uscendo, ho visto Marco.', 'Das Gerundio bezieht sich auf das Subjekt des Hauptsatzes: Als ich hinausging. „Als Marco hinausging“ geht so nicht.'),
      x('Finita la cena, …', 'Steht das Partizip allein, richtet es sich nach dem Nomen dahinter.'),
      x('Avendolo visto, … / Vistolo, …', 'Pronomen hängen immer hinten dran.'),
      x('facendo, dicendo, bevendo', 'Das Gerundio kommt bei fare, dire, bere vom alten Stamm.'),
    ],
  },
  'g-pronominalverben': {
    table: persons('ce la faccio, ce la fai, ce la fa, ce la facciamo, ce la fate, ce la fanno', 'me la cavo, te la cavi, se la cava, ce la caviamo, ve la cavate, se la cavano'),
    exceptions: [
      x('Ce l’ho fatta.', 'Bei farcela bleiben ce und la immer gleich. Die Vergangenheit steht mit avere, und das Partizip endet wegen la auf -a.'),
      x('Me la sono cavata.', 'cavarsela wechselt das erste Pronomen mit der Person und steht mit essere.'),
      x('Ci sono voluti tre giorni.', 'volerci steht mit essere und richtet sich nach der Sache, metterci mit avere nach der Person: Ci ho messo tre giorni.'),
    ],
  },
  'g-register-diskurs': {
    exceptions: [
      x('Le sarei grato / grata.', 'grato richtet sich nach der Person, die schreibt.'),
      x('Senta, scusi. / Senti, scusa.', 'Auch Füllwörter haben eine Lei- und eine tu-Form.'),
    ],
  },
  'g-stilistik-idiome': {
    exceptions: [
      x('In bocca al lupo! – Crepi!', 'Auf „Viel Glück!“ antwortet man nicht mit grazie, sondern mit Crepi! oder Viva il lupo!'),
      x('acqua in bocca', 'Feste Wendungen ändern sich nicht: kein Artikel, keine andere Wortstellung.'),
    ],
  },
};
