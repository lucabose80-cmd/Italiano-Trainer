import { ItalianListeningExercise } from '../data/listeningBank';
import { WritingTask } from '../data/writingBank';
import { CefrLevel, ReadingPassage } from '../types/italian';
import { hashString, seededShuffle } from './shuffle';

/** Wählt je Merkmal (`salt`) unabhängig aus, damit alle Kombinationen vorkommen. */
function pick<T>(arr: readonly T[], seed: number, salt: string): T {
  return arr[hashString(`${salt}:${seed}`) % arr.length];
}

const CITIES = [
  { it: 'Roma', de: 'Rom' },
  { it: 'Milano', de: 'Mailand' },
  { it: 'Firenze', de: 'Florenz' },
  { it: 'Venezia', de: 'Venedig' },
  { it: 'Bologna', de: 'Bologna' },
  { it: 'Torino', de: 'Turin' },
] as const;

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
    const times = ['otto e dieci', 'nove e venti', 'dieci e mezza'];
    const city = pick(CITIES, s, 'city');
    const track = pick(tracks, s, 'track');
    const time = pick(times, s, 'time');
    return {
      id: `gen-il-A1-${s}`,
      level: 'A1',
      titleDe: `Bahnhofsansage nach ${city.de}`,
      situationDe: 'Durchsage am Hauptbahnhof.',
      spokenIt: `Attenzione! Il treno regionale per ${city.it} parte alle ${time} dal binario ${track.it}.`,
      questionDe: `Von welchem Gleis fährt der Zug nach ${city.de}?`,
      choices: seededShuffle(tracks.map((t) => t.de), `gleis-${s}`),
      answer: track.de,
      explanationDe: `„dal binario ${track.it}“ = von ${track.de}.`,
    };
  }

  if (level === 'A2') {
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
    moduleId: level === 'A2' ? 'a2-vergangenheit' : 'b1-erzaehlen-zeiten',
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

  return {
    id: `gen-iw-${level}-${s}`,
    level,
    titleDe: `Treffen am ${day.de} in ${city.de}`,
    promptDe: `Schreib eine kurze Nachricht: Lade einen Freund am ${day.de} nach ${city.de} ein.`,
    minWords: level === 'A2' ? 30 : 40,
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
