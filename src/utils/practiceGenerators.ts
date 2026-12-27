import { ItalianListeningExercise } from '../data/listeningBank';
import { WritingTask } from '../data/writingBank';
import { CefrLevel, ReadingPassage } from '../types/italian';
import { hashString, seededShuffle } from './shuffle';

/** Wählt je Merkmal (`salt`) unabhängig aus, damit alle Kombinationen vorkommen. */
function pick<T>(arr: readonly T[], seed: number, salt: string): T {
  return arr[hashString(`${salt}:${seed}`) % arr.length];
}

/** Einmalige Übungen: zählen fürs Tagesziel, gehören aber nicht dauerhaft in den Lernstand. */
export function isGeneratedKey(key: string): boolean {
  return /(^|:)(gen-|girq)/.test(key);
}

/** Erzeugt eine neue Übung und vermeidet, dass direkt wieder dieselbe erscheint. */
export function generateDifferent<T>(
  create: (seed: number) => T,
  seed: number,
  textOf: (item: T) => string,
  previous: T | null,
): T {
  let item = create(seed);
  for (let i = 1; previous && i <= 10 && textOf(item) === textOf(previous); i += 1) {
    item = create(seed + i);
  }
  return item;
}

const CITIES = [
  { it: 'Roma', de: 'Rom' },
  { it: 'Milano', de: 'Mailand' },
  { it: 'Firenze', de: 'Florenz' },
  { it: 'Venezia', de: 'Venedig' },
  { it: 'Bologna', de: 'Bologna' },
  { it: 'Torino', de: 'Turin' },
] as const;

function generateB2Listening(s: number): ItalianListeningExercise {
  const template = pick(['study', 'plumber', 'meeting'] as const, s, 'template');

  if (template === 'study') {
    // Vorurteil und Ergebnis gehören zusammen, nur das Thema wechselt.
    const studies = [
      {
        mythIt: 'i giovani non leggano più',
        factIt: 'leggono più di prima, ma soprattutto sullo schermo',
        factDe: 'Junge Leute lesen mehr, aber vor allem am Bildschirm',
        wrongDe: ['Junge Leute lesen kaum noch', 'Junge Leute lesen nur für die Schule'],
      },
      {
        mythIt: 'i turisti vengano da noi solo per il mare',
        factIt: 'la maggior parte sceglie la nostra regione per la cucina',
        factDe: 'Die meisten kommen wegen des Essens',
        wrongDe: ['Die meisten kommen wegen des Meeres', 'Die meisten kommen wegen der niedrigen Preise'],
      },
      {
        mythIt: 'bere caffè faccia sempre dormire male',
        factIt: 'conta soprattutto l’ora in cui lo si beve',
        factDe: 'Entscheidend ist vor allem die Uhrzeit',
        wrongDe: ['Kaffee stört den Schlaf in jedem Fall', 'Entscheidend ist vor allem die Kaffeesorte'],
      },
      {
        mythIt: 'fare acquisti online sia sempre più conveniente',
        factIt: 'spesso si finisce per spendere di più, perché si compra d’impulso',
        factDe: 'Man gibt oft mehr aus, weil man spontan kauft',
        wrongDe: ['Man spart im Internet fast immer', 'Man gibt mehr aus, weil der Versand teuer ist'],
      },
    ];
    const study = pick(studies, s, 'study');
    return {
      id: `gen-il-B2-${s}`,
      level: 'B2',
      titleDe: 'Radio-Interview: Neue Studie',
      situationDe: 'Eine Forscherin räumt mit einem Vorurteil auf.',
      spokenIt: `Molti sono convinti che ${study.mythIt}. In realtà, dai dati che abbiamo raccolto emerge un quadro diverso: ${study.factIt}.`,
      questionDe: 'Was hat die Studie tatsächlich ergeben?',
      choices: seededShuffle([study.factDe, ...study.wrongDe], `studie-${s}`),
      answer: study.factDe,
      explanationDe: `„${study.factIt}“ = ${study.factDe}.`,
    };
  }

  if (template === 'plumber') {
    const reasons = [
      { it: 'il pezzo di ricambio non è ancora arrivato', de: 'Das Ersatzteil ist noch nicht da' },
      { it: 'ho avuto un’emergenza da un altro cliente', de: 'Er hatte einen Notfall bei einem anderen Kunden' },
      { it: 'mi si è fermato il furgone', de: 'Sein Lieferwagen ist liegen geblieben' },
    ];
    const dates = [
      { it: 'giovedì mattina', de: 'Am Donnerstagmorgen' },
      { it: 'venerdì pomeriggio', de: 'Am Freitagnachmittag' },
      { it: 'lunedì prossimo', de: 'Nächsten Montag' },
    ];
    const urgent = [
      { it: 'manderei subito un collega', de: 'Er würde sofort einen Kollegen schicken' },
      { it: 'passerei stasera dopo le otto', de: 'Er würde heute Abend nach acht kommen' },
      { it: 'Le darei il numero del pronto intervento', de: 'Er würde die Nummer des Notdienstes geben' },
    ];
    const reason = pick(reasons, s, 'reason');
    const date = pick(dates, s, 'date');
    const plan = pick(urgent, s, 'urgent');
    const [questionDe, options, answer] = pick(
      [
        ['Warum ist der Klempner nicht gekommen?', reasons, reason],
        ['Wann kommt er, wenn es nicht dringend ist?', dates, date],
        ['Was passiert, wenn weiter Wasser austritt?', urgent, plan],
      ] as const,
      s,
      'question',
    );
    return {
      id: `gen-il-B2-${s}`,
      level: 'B2',
      titleDe: 'Mailbox: Der Klempner',
      situationDe: 'Ein Handwerker verschiebt den Termin.',
      spokenIt: `Buongiorno, sono l’idraulico. Sarei dovuto passare stamattina, ma purtroppo ${reason.it}. A meno che non sia urgente, verrei ${date.it}. Se invece il tubo dovesse perdere ancora, mi richiami pure: in quel caso ${plan.it}.`,
      questionDe,
      choices: seededShuffle(options.map((x) => x.de), `klempner-${s}`),
      answer: answer.de,
      explanationDe: `„${answer.it}“ = ${answer.de}.`,
    };
  }

  const decisions = [
    { it: 'aprire anche la domenica', de: 'Auch sonntags zu öffnen' },
    { it: 'ampliare la terrazza', de: 'Die Terrasse zu vergrößern' },
    { it: 'eliminare i bicchieri di plastica', de: 'Plastikbecher abzuschaffen' },
  ];
  const objections = [
    { it: 'i costi siano piuttosto alti', de: 'Die Kosten sind ziemlich hoch' },
    { it: 'parte del personale non sia d’accordo', de: 'Ein Teil des Personals ist dagegen' },
    { it: 'alcuni clienti abbiano espresso dei dubbi', de: 'Einige Gäste haben Zweifel geäußert' },
  ];
  const fallbacks = [
    { it: 'torneremmo alla soluzione precedente', de: 'Man würde zur alten Lösung zurückkehren' },
    { it: 'chiederemmo un parere esterno', de: 'Man würde Rat von außen einholen' },
    { it: 'ne riparleremmo in primavera', de: 'Man würde im Frühling neu darüber sprechen' },
  ];
  const decision = pick(decisions, s, 'decision');
  const objection = pick(objections, s, 'objection');
  const fallback = pick(fallbacks, s, 'fallback');
  const [questionDe, options, answer] = pick(
    [
      ['Was wurde beschlossen?', decisions, decision],
      ['Welches Gegenargument wird erwähnt?', objections, objection],
      ['Was geschieht, falls es nicht funktioniert?', fallbacks, fallback],
    ] as const,
    s,
    'question',
  );
  return {
    id: `gen-il-B2-${s}`,
    level: 'B2',
    titleDe: 'Teamsitzung: Der Beschluss',
    situationDe: 'Die Chefin fasst eine Besprechung zusammen.',
    spokenIt: `Dopo una lunga discussione abbiamo deciso di ${decision.it}, benché ${objection.it}. Qualora l’esperimento non dovesse funzionare, ${fallback.it}.`,
    questionDe,
    choices: seededShuffle(options.map((x) => x.de), `sitzung-${s}`),
    answer: answer.de,
    explanationDe: `„${answer.it}“ = ${answer.de}.`,
  };
}

function generateB2Writing(s: number): WritingTask {
  const plans = [
    {
      titleDe: 'Schließung der Bibliothek',
      planDe: 'die Stadtbibliothek schließen',
      it: 'chiudere la biblioteca comunale',
      key: 'biblioteca',
      effectIt: 'molti studenti perderebbero un luogo tranquillo dove studiare',
      effectDe: 'viele Schüler und Studierende würden einen ruhigen Ort zum Lernen verlieren',
    },
    {
      titleDe: 'Wegfall der Abendbusse',
      planDe: 'die Abendbusse streichen',
      it: 'sopprimere gli autobus serali',
      key: 'autobus',
      effectIt: 'chi lavora fino a tardi non saprebbe più come tornare a casa',
      effectDe: 'wer bis spät arbeitet, wüsste nicht mehr, wie er nach Hause kommt',
    },
    {
      titleDe: 'Bäume auf dem Marktplatz',
      planDe: 'die Bäume auf dem Marktplatz fällen',
      it: 'abbattere gli alberi della piazza del mercato',
      key: 'alberi',
      effectIt: 'in estate la piazza diventerebbe troppo calda per tutti',
      effectDe: 'im Sommer würde der Platz für alle zu heiß',
    },
  ];
  const proposals = [
    { it: 'organizzare un incontro pubblico', de: 'eine öffentliche Versammlung zu organisieren' },
    { it: 'rimandare la decisione di sei mesi', de: 'die Entscheidung um sechs Monate zu verschieben' },
    { it: 'valutare insieme ai cittadini delle alternative', de: 'gemeinsam mit den Bürgern Alternativen zu prüfen' },
  ];
  const plan = pick(plans, s, 'plan');
  const proposal = pick(proposals, s, 'proposal');
  return {
    id: `gen-iw-B2-${s}`,
    level: 'B2',
    titleDe: `Offener Brief: ${plan.titleDe}`,
    promptDe: `Die Stadt will ${plan.planDe}. Schreib einen formellen Brief an die Bürgermeisterin und schlag vor, ${proposal.de}.`,
    minWords: 55,
    checklistDe: ['Anlass nennen', 'Folgen beschreiben (Condizionale)', 'Den Vorschlag begründen'],
    helpfulPhrases: [
      { it: 'Ho appreso con preoccupazione che…', de: 'Mit Sorge habe ich erfahren, dass…' },
      { it: 'Se ciò dovesse accadere…', de: 'Sollte das geschehen…' },
      { it: 'Le proporrei pertanto di…', de: 'Ich würde Ihnen daher vorschlagen, …' },
    ],
    expectedKeywords: [plan.key, 'preoccupazione', 'proporrei', 'saluti'],
    sampleIt: `Gentile Sindaca, ho appreso con preoccupazione che il Comune intende ${plan.it}. Pur comprendendo le ragioni di questa scelta, temo che le conseguenze possano essere gravi: ${plan.effectIt}. Le proporrei pertanto di ${proposal.it}, in modo che si possa trovare una soluzione condivisa. Sono convinto che molti cittadini sarebbero disposti a collaborare. RingraziandoLa per l’attenzione, Le porgo cordiali saluti.`,
    sampleDe: `Sehr geehrte Frau Bürgermeisterin, mit Sorge habe ich erfahren, dass die Stadt vorhat, ${plan.planDe.replace(/ (\S+)$/, ' zu $1')}. Auch wenn ich die Gründe für diese Entscheidung verstehe, fürchte ich ernste Folgen: ${plan.effectDe}. Ich würde Ihnen daher vorschlagen, ${proposal.de}, damit eine gemeinsame Lösung gefunden werden kann. Ich bin überzeugt, dass viele Bürger bereit wären mitzuarbeiten. Ich danke Ihnen für Ihre Aufmerksamkeit. Mit freundlichen Grüßen.`,
  };
}

export function generateItalianListening(
  level: CefrLevel,
  seed: number,
): ItalianListeningExercise {
  const s = Math.abs(seed);

  if (level === 'A1') {
    const tracks = [
      { it: 'due', de: 'Gleis 2' },
      { it: 'quattro', de: 'Gleis 4' },
      { it: 'sei', de: 'Gleis 6' },
    ];
    const times = [
      { it: 'otto e dieci', de: 'Um 8:10 Uhr' },
      { it: 'nove e venti', de: 'Um 9:20 Uhr' },
      { it: 'dieci e mezza', de: 'Um 10:30 Uhr' },
    ];
    const template = pick(['track', 'time', 'price'] as const, s, 'template');

    if (template === 'price') {
      const orders = [
        { it: 'un cappuccino e un cornetto', de: 'einen Cappuccino und ein Cornetto' },
        { it: 'due caffè e un tramezzino', de: 'zwei Kaffee und ein Tramezzino' },
        { it: 'un tè e un panino', de: 'einen Tee und ein Panino' },
      ];
      const prices = [
        { it: 'cinque euro e cinquanta', de: '5,50 €' },
        { it: 'sette euro e venti', de: '7,20 €' },
        { it: 'otto euro e dieci', de: '8,10 €' },
      ];
      const order = pick(orders, s, 'order');
      const price = pick(prices, s, 'price');
      return {
        id: `gen-il-A1-${s}`,
        level: 'A1',
        titleDe: 'An der Kasse',
        situationDe: 'Der Barista nennt den Preis.',
        spokenIt: `Allora, ${order.it}: sono ${price.it}, grazie.`,
        questionDe: `Wie viel kostet die Bestellung (${order.de})?`,
        choices: seededShuffle(prices.map((x) => x.de), `preis-${s}`),
        answer: price.de,
        explanationDe: `„${price.it}“ = ${price.de}.`,
      };
    }

    const city = pick(CITIES, s, 'city');
    const track = pick(tracks, s, 'track');
    const time = pick(times, s, 'time');
    return {
      id: `gen-il-A1-${s}`,
      level: 'A1',
      titleDe: `Bahnhofsansage nach ${city.de}`,
      situationDe: 'Durchsage am Hauptbahnhof.',
      spokenIt: `Attenzione! Il treno regionale per ${city.it} parte alle ${time.it} dal binario ${track.it}.`,
      ...(template === 'track'
        ? {
            questionDe: `Von welchem Gleis fährt der Zug nach ${city.de}?`,
            choices: seededShuffle(tracks.map((t) => t.de), `gleis-${s}`),
            answer: track.de,
            explanationDe: `„dal binario ${track.it}“ = von ${track.de}.`,
          }
        : {
            questionDe: `Um wie viel Uhr fährt der Zug nach ${city.de}?`,
            choices: seededShuffle(times.map((t) => t.de), `abfahrt-${s}`),
            answer: time.de,
            explanationDe: `„alle ${time.it}“ = ${time.de.charAt(0).toLowerCase()}${time.de.slice(1)}.`,
          }),
    };
  }

  if (level === 'A2') {
    const template = pick(['delay', 'closing', 'weather'] as const, s, 'template');

    if (template === 'closing') {
      const minutes = [
        { it: 'dieci', de: 'In 10 Minuten' },
        { it: 'quindici', de: 'In 15 Minuten' },
        { it: 'venti', de: 'In 20 Minuten' },
      ];
      const shops = [
        { it: 'il supermercato', de: 'der Supermarkt' },
        { it: 'il negozio', de: 'das Geschäft' },
        { it: 'la libreria', de: 'die Buchhandlung' },
      ];
      const minute = pick(minutes, s, 'minutes');
      const shop = pick(shops, s, 'shop');
      return {
        id: `gen-il-A2-${s}`,
        level: 'A2',
        titleDe: 'Durchsage: Ladenschluss',
        situationDe: 'Durchsage beim Einkaufen.',
        spokenIt: `Gentili clienti, ${shop.it} chiuderà tra ${minute.it} minuti. Vi preghiamo di andare alla cassa. Grazie e buona serata!`,
        questionDe: `Wann schließt ${shop.de}?`,
        choices: seededShuffle(minutes.map((x) => x.de), `schluss-${s}`),
        answer: minute.de,
        explanationDe: `„chiuderà tra ${minute.it} minuti“ = schließt ${minute.de.charAt(0).toLowerCase()}${minute.de.slice(1)}.`,
      };
    }

    if (template === 'weather') {
      const forecasts = [
        { it: 'pioverà tutto il giorno', de: 'Es regnet den ganzen Tag' },
        { it: 'ci sarà il sole', de: 'Die Sonne scheint' },
        { it: 'ci sarà molto vento', de: 'Es ist sehr windig' },
      ];
      const [north, south] = seededShuffle(forecasts, `wetter-${s}`);
      const asksNorth = pick([true, false], s, 'region');
      const asked = asksNorth ? north : south;
      return {
        id: `gen-il-A2-${s}`,
        level: 'A2',
        titleDe: 'Wetterbericht',
        situationDe: 'Wettervorhersage im Radio.',
        spokenIt: `Ecco le previsioni per domani: al nord ${north.it}, mentre al sud ${south.it}.`,
        questionDe: `Wie wird das Wetter morgen im ${asksNorth ? 'Norden' : 'Süden'}?`,
        choices: seededShuffle(forecasts.map((x) => x.de), `vorhersage-${s}`),
        answer: asked.de,
        explanationDe: `„al ${asksNorth ? 'nord' : 'sud'} ${asked.it}“ = ${asked.de}.`,
      };
    }

    const reasons = [
      { it: 'lavori sulla linea', de: 'Wegen Bauarbeiten' },
      { it: 'forte pioggia', de: 'Wegen starkem Regen' },
      { it: 'un problema tecnico', de: 'Wegen eines technischen Problems' },
    ];
    const mins = [15, 20, 30];
    const r = pick(reasons, s, 'reason');
    const m = pick(mins, s, 'minutes');
    return {
      id: `gen-il-A2-${s}`,
      level: 'A2',
      titleDe: 'Durchsage: Verspätung',
      situationDe: 'Information am Bahnsteig.',
      spokenIt: `Il treno arriverà con ${m} minuti di ritardo a causa di ${r.it}.`,
      questionDe: 'Warum hat der Zug Verspätung?',
      choices: seededShuffle(reasons.map((x) => x.de), `grund-${s}`),
      answer: r.de,
      explanationDe: `„a causa di ${r.it}“ = ${r.de}.`,
    };
  }

  if (level === 'B2') return generateB2Listening(s);

  const template = pick(['concert', 'tour', 'voicemail'] as const, s, 'template');

  if (template === 'tour') {
    const options = [
      { it: 'chiedere il rimborso alla cassa', de: 'Das Geld an der Kasse zurückverlangen' },
      { it: 'cambiarlo con uno per domani', de: 'Es gegen eins für morgen tauschen' },
      { it: 'usarlo per la mostra al primo piano', de: 'Es für die Ausstellung im ersten Stock nutzen' },
    ];
    const reasons = ['la guida è malata', 'il museo chiude prima', 'ci sono troppo pochi iscritti'];
    const option = pick(options, s, 'option');
    return {
      id: `gen-il-B1-${s}`,
      level: 'B1',
      titleDe: 'Durchsage im Museum',
      situationDe: 'Eine Führung fällt aus.',
      spokenIt: `Attenzione, prego: la visita guidata delle sedici è stata annullata perché ${pick(reasons, s, 'reason')}. Chi ha già comprato il biglietto può ${option.it}.`,
      questionDe: 'Was kann man tun, wenn man schon ein Ticket hat?',
      choices: seededShuffle(options.map((x) => x.de), `ticket-${s}`),
      answer: option.de,
      explanationDe: `„può ${option.it}“ = ${option.de}.`,
    };
  }

  if (template === 'voicemail') {
    const reasons = [
      { it: 'devo finire un lavoro urgente', de: 'Sie muss eine dringende Arbeit fertig machen' },
      { it: 'mio figlio ha la febbre', de: 'Ihr Sohn hat Fieber' },
      { it: 'ho perso il treno', de: 'Sie hat den Zug verpasst' },
    ];
    const dates = [
      { it: 'domani a pranzo', de: 'Morgen zum Mittagessen' },
      { it: 'sabato pomeriggio', de: 'Am Samstagnachmittag' },
      { it: 'la settimana prossima', de: 'Nächste Woche' },
    ];
    const reason = pick(reasons, s, 'reason');
    const date = pick(dates, s, 'date');
    const asksReason = pick([true, false], s, 'question');
    const asked = asksReason ? reason : date;
    return {
      id: `gen-il-B1-${s}`,
      level: 'B1',
      titleDe: 'Sprachnachricht von Marta',
      situationDe: 'Eine Freundin sagt ab.',
      spokenIt: `Ciao, sono Marta. Purtroppo stasera non riesco a venire a cena perché ${reason.it}. Se per te va bene, potremmo vederci ${date.it}. Fammi sapere!`,
      questionDe: asksReason ? 'Warum sagt Marta ab?' : 'Wann möchte Marta sich stattdessen treffen?',
      choices: seededShuffle((asksReason ? reasons : dates).map((x) => x.de), `marta-${s}`),
      answer: asked.de,
      explanationDe: `„${asked.it}“ = ${asked.de}.`,
    };
  }

  const places = [
    { it: 'al teatro comunale', de: 'Im Stadttheater' },
    { it: 'in biblioteca', de: 'In der Bibliothek' },
    { it: 'al centro culturale', de: 'Im Kulturzentrum' },
  ];
  const pl = pick(places, s, 'place');
  return {
    id: `gen-il-B1-${s}`,
    level: 'B1',
    titleDe: 'Radio-Veranstaltungshinweis',
    situationDe: 'Ankündigung im Lokalradio.',
    spokenIt: `Sabato sera ci sarà un concerto gratuito in piazza. In caso di pioggia l’evento si sposta ${pl.it}.`,
    questionDe: 'Wo findet das Konzert statt, wenn es regnet?',
    choices: seededShuffle(places.map((x) => x.de), `ort-${s}`),
    answer: pl.de,
    explanationDe: `„si sposta ${pl.it}“ = wird verlegt (${pl.de}).`,
  };
}

function generateB1Reading(s: number): ReadingPassage {
  const places = [
    { it: 'un albergo in centro', de: 'in einem Hotel im Zentrum' },
    { it: 'una piccola libreria', de: 'in einer kleinen Buchhandlung' },
    { it: 'una pasticceria', de: 'in einer Konditorei' },
  ];
  const problems = [
    { it: 'non conoscevo nessuno', de: 'Die Person kannte niemanden' },
    { it: 'dovevo alzarmi molto presto', de: 'Die Person musste sehr früh aufstehen' },
    { it: 'parlavo ancora poco italiano', de: 'Die Person sprach noch wenig Italienisch' },
  ];
  const reasons = [
    { it: 'incontro persone da tutto il mondo', de: 'Man trifft Menschen aus der ganzen Welt' },
    { it: 'imparo qualcosa di nuovo ogni giorno', de: 'Man lernt jeden Tag etwas Neues' },
    { it: 'l’atmosfera è molto rilassata', de: 'Die Stimmung ist sehr entspannt' },
  ];
  const plans = [
    { it: 'fare un corso di formazione', de: 'Eine Weiterbildung machen' },
    { it: 'aprire un’attività tutta mia', de: 'Sich selbstständig machen' },
    { it: 'trasferirmi all’estero', de: 'Ins Ausland ziehen' },
  ];
  const place = pick(places, s, 'place');
  const problem = pick(problems, s, 'problem');
  const reason = pick(reasons, s, 'reason');
  const plan = pick(plans, s, 'plan');
  return {
    id: `gen-ir-B1-${s}`,
    moduleId: 'b1-arbeit-gastronomie',
    level: 'B1',
    title: 'Il mio nuovo lavoro',
    genreDe: 'Neu generiert · Arbeit',
    textIt: `Da qualche mese lavoro in ${place.it}. All’inizio non è stato facile, perché ${problem.it}, ma i colleghi mi hanno aiutato molto. Adesso il lavoro mi piace, soprattutto perché ${reason.it}. Se tutto va bene, l’anno prossimo vorrei ${plan.it}.`,
    summaryDe: `Jemand erzählt von der neuen Arbeit ${place.de}.`,
    glossary: [
      { it: 'da qualche mese', de: 'seit ein paar Monaten' },
      { it: 'all’inizio', de: 'am Anfang' },
      { it: 'soprattutto', de: 'vor allem' },
    ],
    questions: [
      {
        id: `girq3-a-${s}`,
        questionDe: 'Warum war der Anfang schwierig?',
        choices: seededShuffle(problems.map((x) => x.de), `anfang-${s}`),
        answer: problem.de,
        explanationDe: `„${problem.it}“ = ${problem.de}.`,
      },
      {
        id: `girq3-b-${s}`,
        questionDe: 'Was gefällt der Person besonders an der Arbeit?',
        choices: seededShuffle(reasons.map((x) => x.de), `gefallen-${s}`),
        answer: reason.de,
        explanationDe: `„${reason.it}“ = ${reason.de}.`,
      },
      {
        id: `girq3-c-${s}`,
        questionDe: 'Was hat die Person nächstes Jahr vor?',
        choices: seededShuffle(plans.map((x) => x.de), `plan-${s}`),
        answer: plan.de,
        explanationDe: `„vorrei ${plan.it}“ = ${plan.de}.`,
      },
    ],
  };
}

function generateB2Reading(s: number): ReadingPassage {
  // Argumente gehören fest zum Thema, damit jeder Text in sich schlüssig bleibt.
  const topics = [
    {
      it: 'il turismo di massa',
      de: 'Massentourismus',
      pros: [
        { it: 'porta lavoro a molte famiglie', de: 'Er schafft Arbeit für viele Familien' },
        { it: 'sostiene i ristoranti e i negozi locali', de: 'Er unterstützt örtliche Restaurants und Läden' },
        { it: 'finanzia il restauro dei monumenti', de: 'Er finanziert die Restaurierung von Denkmälern' },
      ],
      cons: [
        { it: 'gli affitti aumentino troppo', de: 'Die Mieten könnten zu stark steigen' },
        { it: 'i centri storici perdano la loro identità', de: 'Die Altstädte könnten ihre Identität verlieren' },
        { it: 'le spiagge si riempiano di rifiuti', de: 'Die Strände könnten voller Müll sein' },
      ],
    },
    {
      it: 'il lavoro da casa',
      de: 'Homeoffice',
      pros: [
        { it: 'riduce il traffico nelle città', de: 'Es verringert den Verkehr in den Städten' },
        { it: 'permette di conciliare meglio famiglia e lavoro', de: 'Es macht Familie und Beruf besser vereinbar' },
        { it: 'fa risparmiare tempo ai pendolari', de: 'Es spart Pendlern Zeit' },
      ],
      cons: [
        { it: 'i dipendenti si sentano isolati', de: 'Die Angestellten könnten sich isoliert fühlen' },
        { it: 'il confine tra lavoro e vita privata sparisca', de: 'Die Grenze zwischen Arbeit und Privatleben könnte verschwinden' },
        { it: 'i bar vicino agli uffici perdano clienti', de: 'Die Bars bei den Büros könnten Kundschaft verlieren' },
      ],
    },
    {
      it: 'il divieto delle auto in centro',
      de: 'Autoverbot in der Innenstadt',
      pros: [
        { it: 'migliora la qualità dell’aria', de: 'Es verbessert die Luftqualität' },
        { it: 'rende le piazze più vivibili', de: 'Es macht die Plätze lebenswerter' },
        { it: 'aumenta la sicurezza dei pedoni', de: 'Es erhöht die Sicherheit der Fußgänger' },
      ],
      cons: [
        { it: 'i negozi perdano clienti', de: 'Die Läden könnten Kundschaft verlieren' },
        { it: 'gli anziani abbiano difficoltà a spostarsi', de: 'Ältere Menschen könnten schlechter vorankommen' },
        { it: 'il traffico si sposti nelle periferie', de: 'Der Verkehr könnte sich in die Außenbezirke verlagern' },
      ],
    },
  ];
  const outcomes = [
    { it: 'il Comune rimanderebbe la decisione', de: 'Die Stadt würde die Entscheidung verschieben' },
    { it: 'si terrebbe un referendum', de: 'Es gäbe eine Volksabstimmung' },
    { it: 'le proteste continuerebbero', de: 'Die Proteste gingen weiter' },
  ];
  const topic = pick(topics, s, 'topic');
  const pro = pick(topic.pros, s, 'pro');
  const con = pick(topic.cons, s, 'con');
  const outcome = pick(outcomes, s, 'outcome');
  return {
    id: `gen-ir-B2-${s}`,
    moduleId: 'b2-wirtschaft-gesellschaft',
    level: 'B2',
    title: 'Un tema che divide',
    genreDe: 'Neu generiert · Kommentar',
    textIt: `Negli ultimi anni ${topic.it} è diventato un tema molto discusso. Secondo i sostenitori, ${pro.it}. I critici, invece, temono che ${con.it}. Se i cittadini fossero stati coinvolti prima, probabilmente ci sarebbero state meno polemiche. Qualora non si trovasse un compromesso, ${outcome.it}.`,
    summaryDe: `Ein kurzer Kommentar zum Thema ${topic.de}.`,
    glossary: [
      { it: 'il sostenitore', de: 'der Befürworter' },
      { it: 'coinvolgere', de: 'einbeziehen' },
      { it: 'qualora', de: 'falls (+ Congiuntivo)' },
    ],
    questions: [
      {
        id: `girq4-a-${s}`,
        questionDe: 'Welches Argument nennen die Befürworter?',
        choices: seededShuffle(topic.pros.map((x) => x.de), `pro-${s}`),
        answer: pro.de,
        explanationDe: `„${pro.it}“ = ${pro.de}.`,
      },
      {
        id: `girq4-b-${s}`,
        questionDe: 'Was befürchten die Kritiker?',
        choices: seededShuffle(topic.cons.map((x) => x.de), `contra-${s}`),
        answer: con.de,
        explanationDe: `„temono che ${con.it}“ = ${con.de}.`,
      },
      {
        id: `girq4-c-${s}`,
        questionDe: 'Was würde ohne Kompromiss passieren?',
        choices: seededShuffle(outcomes.map((x) => x.de), `folge-${s}`),
        answer: outcome.de,
        explanationDe: `„${outcome.it}“ = ${outcome.de}.`,
      },
    ],
  };
}

export function generateItalianReading(level: CefrLevel, seed: number): ReadingPassage {
  const s = Math.abs(seed);

  if (level === 'A1') {
    const names = ['Luca', 'Giulia', 'Marco', 'Sofia'];
    const cities = [
      { it: 'Berlino', de: 'Berlin' },
      { it: 'Monaco di Baviera', de: 'München' },
      { it: 'Colonia', de: 'Köln' },
      { it: 'Amburgo', de: 'Hamburg' },
    ];
    const drinks = [
      { it: 'un espresso', de: 'Einen Espresso' },
      { it: 'un cappuccino', de: 'Einen Cappuccino' },
      { it: 'un tè caldo', de: 'Einen heißen Tee' },
    ];
    const times = [
      { it: 'sette', de: 'Um 7 Uhr' },
      { it: 'otto', de: 'Um 8 Uhr' },
      { it: 'nove', de: 'Um 9 Uhr' },
    ];
    const name = pick(names, s, 'name');
    const city = pick(cities, s, 'home');
    const dr = pick(drinks, s, 'drink');
    const tm = pick(times, s, 'wake');
    return {
      id: `gen-ir-A1-${s}`,
      moduleId: 'a1-begrussung',
      level: 'A1',
      title: `La mattina di ${name}`,
      genreDe: 'Neu generiert · Alltag',
      textIt: `Ciao! Mi chiamo ${name} e abito a ${city.it}. La mattina mi sveglio alle ${tm.it}. Prima di uscire bevo sempre ${dr.it} e mangio un cornetto.`,
      summaryDe: `Ein kurzer Morgeneinblick von ${name}.`,
      glossary: [
        { it: 'mi sveglio', de: 'ich wache auf' },
        { it: 'prima di uscire', de: 'vor dem Rausgehen' },
      ],
      questions: [
        {
          id: `girq-a-${s}`,
          questionDe: `Wo wohnt ${name}?`,
          choices: seededShuffle(
            [city, ...seededShuffle(cities.filter((c) => c !== city), `stadt-${s}`).slice(0, 2)].map((c) => c.de),
            `wohnort-${s}`,
          ),
          answer: city.de,
          explanationDe: `„abito a ${city.it}“ = ich wohne in ${city.de}.`,
        },
        {
          id: `girq-b-${s}`,
          questionDe: 'Wann wacht die Person morgens auf?',
          choices: seededShuffle(times.map((x) => x.de), `zeit-${s}`),
          answer: tm.de,
          explanationDe: `„alle ${tm.it}“ = ${tm.de}.`,
        },
        {
          id: `girq-c-${s}`,
          questionDe: 'Was trinkt sie morgens?',
          choices: seededShuffle(drinks.map((x) => x.de), `getraenk-${s}`),
          answer: dr.de,
          explanationDe: `„bevo sempre ${dr.it}“ = ${dr.de}.`,
        },
      ],
    };
  }

  if (level === 'B1') return generateB1Reading(s);
  if (level === 'B2') return generateB2Reading(s);

  const dests = [
    { it: 'Toscana', de: 'In die Toskana', fromDe: 'aus der Toskana' },
    { it: 'Sicilia', de: 'Nach Sizilien', fromDe: 'aus Sizilien' },
    { it: 'Sardegna', de: 'Nach Sardinien', fromDe: 'aus Sardinien' },
  ];
  const foods = [
    { it: 'la pizza fatta in casa', de: 'Hausgemachte Pizza' },
    { it: 'il gelato artigianale', de: 'Handgemachtes Eis' },
    { it: 'la pasta fresca', de: 'Frische Pasta' },
  ];
  const weathers = [
    {
      it: 'c’era il sole',
      de: 'Es war sonnig',
      thenIt: 'abbiamo passeggiato molto',
      gloss: { it: 'passeggiare', de: 'spazieren gehen' },
    },
    {
      it: 'ha piovuto un po’',
      de: 'Es hat etwas geregnet',
      thenIt: 'abbiamo visitato molti musei',
      gloss: { it: 'visitare un museo', de: 'ein Museum besuchen' },
    },
    {
      it: 'faceva molto caldo',
      de: 'Es war sehr heiß',
      thenIt: 'siamo andati spesso al mare',
      gloss: { it: 'andare al mare', de: 'ans Meer fahren' },
    },
  ];
  const dest = pick(dests, s, 'dest');
  const food = pick(foods, s, 'food');
  const w = pick(weathers, s, 'weather');
  return {
    id: `gen-ir-${level}-${s}`,
    moduleId: 'a2-vergangenheit',
    level,
    title: `Viaggio in ${dest.it}`,
    genreDe: 'Neu generiert · Reise',
    textIt: `La settimana scorsa sono stato in ${dest.it} con i miei amici. Quasi ogni giorno ${w.it}, quindi ${w.thenIt}. La sera abbiamo spesso mangiato ${food.it}.`,
    summaryDe: `Kurzer Reisebericht ${dest.fromDe}.`,
    glossary: [
      { it: 'la settimana scorsa', de: 'letzte Woche' },
      w.gloss,
    ],
    questions: [
      {
        id: `girq2-a-${s}`,
        questionDe: 'Wohin ging die Reise?',
        choices: seededShuffle(dests.map((x) => x.de), `ziel-${s}`),
        answer: dest.de,
        explanationDe: `„sono stato in ${dest.it}“: Die Reise ging ${dest.de.charAt(0).toLowerCase()}${dest.de.slice(1)}.`,
      },
      {
        id: `girq2-b-${s}`,
        questionDe: 'Wie war das Wetter fast jeden Tag?',
        choices: seededShuffle(weathers.map((x) => x.de), `wetter-${s}`),
        answer: w.de,
        explanationDe: `„${w.it}“ = ${w.de}.`,
      },
      {
        id: `girq2-c-${s}`,
        questionDe: 'Was haben sie abends oft gegessen?',
        choices: seededShuffle(foods.map((x) => x.de), `essen-${s}`),
        answer: food.de,
        explanationDe: `„abbiamo spesso mangiato ${food.it}.“`,
      },
    ],
  };
}

export function generateItalianWriting(level: CefrLevel, seed: number): WritingTask {
  const s = Math.abs(seed);
  const days = [
    { it: 'sabato', nextIt: 'sabato prossimo', de: 'Samstag' },
    { it: 'domenica', nextIt: 'domenica prossima', de: 'Sonntag' },
    { it: 'venerdì', nextIt: 'venerdì prossimo', de: 'Freitag' },
  ];
  const city = pick(CITIES, s, 'city');
  const day = pick(days, s, 'day');

  if (level === 'A1') {
    return {
      id: `gen-iw-A1-${s}`,
      level: 'A1',
      titleDe: `Postkarte aus ${city.de}`,
      promptDe: `Schreib eine kurze Postkarte aus ${city.de} an deine Familie.`,
      minWords: 20,
      checklistDe: [`${city.de} nennen`, 'Wetter beschreiben', 'Was du dort machst/isst'],
      helpfulPhrases: [
        { it: `Sono a ${city.it}.`, de: `Ich bin in ${city.de}.` },
        { it: 'Fa bello e c’è il sole.', de: 'Es ist schön und sonnig.' },
        { it: 'Un saluto!', de: 'Liebe Grüße!' },
      ],
      expectedKeywords: ['ciao', city.it.toLowerCase(), 'saluto'],
      sampleIt: `Ciao a tutti! Sono a ${city.it}. Il tempo è bello e c’è il sole. Mangio bene e bevo un espresso ogni mattina. Un saluto!`,
      sampleDe: `Hallo zusammen! Ich bin in ${city.de}. Das Wetter ist schön und sonnig. Ich esse gut und trinke jeden Morgen einen Espresso. Liebe Grüße!`,
    };
  }

  if (level === 'B2') return generateB2Writing(s);

  if (level === 'B1') {
    const products = [
      { it: 'una lampada', de: 'eine Lampe', key: 'lampada' },
      { it: 'una macchina del caffè', de: 'eine Kaffeemaschine', key: 'macchina' },
      { it: 'un tavolino', de: 'einen kleinen Tisch', key: 'tavolino' },
    ];
    const defects = [
      { it: 'è arrivato il modello sbagliato', de: 'es kam das falsche Modell an' },
      { it: 'nel pacco mancava un pezzo', de: 'im Paket fehlte ein Teil' },
      { it: 'il pacco è arrivato danneggiato', de: 'das Paket kam beschädigt an' },
    ];
    const product = pick(products, s, 'product');
    const defect = pick(defects, s, 'defect');
    return {
      id: `gen-iw-${level}-${s}`,
      level,
      titleDe: `Reklamation: ${product.de.split(' ').slice(1).join(' ').replace('kleinen', 'kleiner')}`,
      promptDe: `Du hast online ${product.de} bestellt, aber ${defect.de}. Schreib eine höfliche E-Mail an den Shop.`,
      minWords: 40,
      checklistDe: ['Bestellung nennen', 'Problem beschreiben', 'Um eine Lösung bitten'],
      helpfulPhrases: [
        { it: `Ho ordinato ${product.it}.`, de: `Ich habe ${product.de} bestellt.` },
        { it: 'Purtroppo c’è un problema.', de: 'Leider gibt es ein Problem.' },
        { it: 'Vi chiedo gentilmente di…', de: 'Ich bitte Sie höflich, …' },
      ],
      expectedKeywords: ['ordinato', product.key, 'problema', 'saluti'],
      sampleIt: `Buongiorno, la settimana scorsa ho ordinato ${product.it} sul vostro sito, ma purtroppo c’è un problema: ${defect.it}. Vi chiedo gentilmente di trovare una soluzione il prima possibile. Preferirei ricevere una sostituzione, ma accetterei anche un rimborso. Resto in attesa di una vostra risposta. Cordiali saluti.`,
      sampleDe: `Guten Tag, letzte Woche habe ich auf Ihrer Website ${product.de} bestellt, aber leider gibt es ein Problem: ${defect.de}. Ich bitte Sie höflich, so bald wie möglich eine Lösung zu finden. Am liebsten hätte ich einen Ersatz, würde aber auch eine Rückerstattung annehmen. Ich warte auf Ihre Antwort. Mit freundlichen Grüßen.`,
    };
  }

  return {
    id: `gen-iw-${level}-${s}`,
    level,
    titleDe: `Treffen am ${day.de} in ${city.de}`,
    promptDe: `Schreib eine kurze Nachricht: Lade einen Freund am ${day.de} nach ${city.de} ein.`,
    minWords: 30,
    checklistDe: [`Tag (${day.de}) & Ort (${city.de}) nennen`, 'Aktivität vorschlagen', 'Um Antwort bitten'],
    helpfulPhrases: [
      { it: `Hai tempo ${day.it}?`, de: `Hast du am ${day.de} Zeit?` },
      { it: `Andiamo a ${city.it} insieme.`, de: `Lass uns zusammen nach ${city.de} fahren.` },
      { it: 'Fammi sapere!', de: 'Gib mir Bescheid!' },
    ],
    expectedKeywords: ['ciao', day.it, city.it.toLowerCase(), 'sapere'],
    sampleIt: `Ciao! Hai tempo ${day.nextIt}? Vorrei andare a ${city.it} e bere un buon caffè in centro. Se hai voglia, possiamo anche fare una passeggiata insieme e poi mangiare qualcosa in un ristorante tipico. Il treno parte alle dieci. Fammi sapere se ci sei!`,
    sampleDe: `Hallo! Hast du nächsten ${day.de} Zeit? Ich möchte nach ${city.de} fahren und im Zentrum einen guten Kaffee trinken. Wenn du Lust hast, können wir auch zusammen spazieren gehen und danach in einem typischen Restaurant etwas essen. Der Zug fährt um zehn. Gib mir Bescheid!`,
  };
}
