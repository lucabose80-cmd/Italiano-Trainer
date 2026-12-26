import { ItalianListeningExercise } from '../data/listeningBank';
import { WritingTask } from '../data/writingBank';
import { CefrLevel, ReadingPassage } from '../types/italian';

function pick<T>(arr: readonly T[], seed: number): T {
  return arr[Math.abs(seed) % arr.length];
}

export function generateItalianListening(
  level: CefrLevel,
  seed: number,
): ItalianListeningExercise {
  const s = Math.abs(seed);

  if (level === 'A1') {
    const cities = ['Milano', 'Roma', 'Firenze', 'Bologna', 'Torino'];
    const tracks = [
      { it: 'due', de: 'Gleis 2' },
      { it: 'quattro', de: 'Gleis 4' },
      { it: 'sei', de: 'Gleis 6' },
    ];
    const times = ['otto e dieci', 'nove e venti', 'dieci e mezza'];
    const city = pick(cities, s);
    const track = pick(tracks, s * 3 + 1);
    const time = pick(times, s * 5 + 2);
    return {
      id: `gen-il-A1-${s}`,
      level: 'A1',
      titleDe: `Bahnhofsansage nach ${city}`,
      situationDe: 'Durchsage am Hauptbahnhof.',
      spokenIt: `Attenzione! Il treno regionale per ${city} parte alle ${time} dal binario ${track.it}.`,
      questionDe: `Von welchem Gleis fährt der Zug nach ${city}?`,
      choices: tracks.map((t) => t.de),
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
    const r = pick(reasons, s);
    const m = pick(mins, s * 3 + 1);
    return {
      id: `gen-il-A2-${s}`,
      level: 'A2',
      titleDe: 'Durchsage: Verspätung',
      situationDe: 'Information am Bahnsteig.',
      spokenIt: `Il treno arriverà con ${m} minuti di ritardo a causa di ${r.it}.`,
      questionDe: 'Warum hat der Zug Verspätung?',
      choices: reasons.map((x) => x.de),
      answer: r.de,
      explanationDe: `„a causa di ${r.it}“ = ${r.de}.`,
    };
  }

  const places = [
    { it: 'al teatro comunale', de: 'Im Stadttheater' },
    { it: 'in biblioteca', de: 'In der Bibliothek' },
    { it: 'al centro culturale', de: 'Im Kulturzentrum' },
  ];
  const pl = pick(places, s);
  return {
    id: `gen-il-B1-${s}`,
    level: 'B1',
    titleDe: 'Radio-Veranstaltungshinweis',
    situationDe: 'Ankündigung im Lokalradio.',
    spokenIt: `Sabato sera ci sarà un concerto gratuito in piazza. In caso di pioggia l’evento si sposta ${pl.it}.`,
    questionDe: 'Wo findet das Konzert statt, wenn es regnet?',
    choices: places.map((x) => x.de),
    answer: pl.de,
    explanationDe: `„si sposta ${pl.it}“ = wird verlegt (${pl.de}).`,
  };
}

export function generateItalianReading(level: CefrLevel, seed: number): ReadingPassage {
  const s = Math.abs(seed);

  if (level === 'A1') {
    const names = ['Luca', 'Giulia', 'Marco', 'Sofia'];
    const cities = ['Berlino', 'Monaco', 'Colonia', 'Amburgo'];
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
    const name = pick(names, s);
    const city = pick(cities, s * 3 + 1);
    const dr = pick(drinks, s * 5 + 2);
    const tm = pick(times, s * 7 + 1);
    return {
      id: `gen-ir-A1-${s}`,
      moduleId: 'a1-begrussung',
      level: 'A1',
      title: `La mattina di ${name}`,
      genreDe: 'Neu generiert · Alltag',
      textIt: `Ciao! Mi chiamo ${name} e abito a ${city}. La mattina mi sveglio alle ${tm.it}. Prima di uscire bevo sempre ${dr.it} e mangio un cornetto.`,
      summaryDe: `Ein kurzer Morgeneinblick von ${name}.`,
      glossary: [
        { it: 'mi sveglio', de: 'ich wache auf' },
        { it: 'prima di uscire', de: 'vor dem Rausgehen' },
      ],
      questions: [
        {
          id: `girq-a-${s}`,
          questionDe: `Wo wohnt ${name}?`,
          choices: cities.slice(0, 3).includes(city) ? cities.slice(0, 3) : [city, cities[0], cities[1]],
          answer: city,
          explanationDe: `Im Text steht: „abito a ${city}.“`,
        },
        {
          id: `girq-b-${s}`,
          questionDe: 'Wann wacht die Person morgens auf?',
          choices: times.map((x) => x.de),
          answer: tm.de,
          explanationDe: `„alle ${tm.it}“ = ${tm.de}.`,
        },
        {
          id: `girq-c-${s}`,
          questionDe: 'Was trinkt sie morgens?',
          choices: drinks.map((x) => x.de),
          answer: dr.de,
          explanationDe: `„bevo sempre ${dr.it}“ = ${dr.de}.`,
        },
      ],
    };
  }

  const dests = ['Toscana', 'Sicilia', 'Sardegna'];
  const foods = [
    { it: 'la pizza fatta in casa', de: 'Hausgemachte Pizza' },
    { it: 'il gelato artigianale', de: 'Handgemachtes Eis' },
    { it: 'la pasta fresca', de: 'Frische Pasta' },
  ];
  const weathers = [
    { it: 'c’era il sole', de: 'Es war sonnig' },
    { it: 'ha piovuto un po’', de: 'Es hat etwas geregnet' },
    { it: 'faceva molto caldo', de: 'Es war sehr warm' },
  ];
  const dest = pick(dests, s);
  const food = pick(foods, s * 3 + 1);
  const w = pick(weathers, s * 5 + 2);
  return {
    id: `gen-ir-${level}-${s}`,
    moduleId: level === 'A2' ? 'a2-vergangenheit' : 'b1-erzaehlen-zeiten',
    level,
    title: `Viaggio in ${dest}`,
    genreDe: 'Neu generiert · Reise',
    textIt: `La settimana scorsa sono stato in ${dest} con i miei amici. Quasi ogni giorno ${w.it}, quindi abbiamo passeggiato molto. La sera abbiamo spesso mangiato ${food.it}.`,
    summaryDe: `Kurzer Reisebericht aus ${dest}.`,
    glossary: [
      { it: 'la settimana scorsa', de: 'letzte Woche' },
      { it: 'passeggiare', de: 'spazieren gehen' },
    ],
    questions: [
      {
        id: `girq2-a-${s}`,
        questionDe: 'Wohin ging die Reise?',
        choices: dests,
        answer: dest,
        explanationDe: `„sono stato in ${dest}.“`,
      },
      {
        id: `girq2-b-${s}`,
        questionDe: 'Wie war das Wetter fast jeden Tag?',
        choices: weathers.map((x) => x.de),
        answer: w.de,
        explanationDe: `„${w.it}“ = ${w.de}.`,
      },
      {
        id: `girq2-c-${s}`,
        questionDe: 'Was haben sie abends oft gegessen?',
        choices: foods.map((x) => x.de),
        answer: food.de,
        explanationDe: `„abbiamo spesso mangiato ${food.it}.“`,
      },
    ],
  };
}

export function generateItalianWriting(level: CefrLevel, seed: number): WritingTask {
  const s = Math.abs(seed);
  const cities = ['Roma', 'Milano', 'Firenze', 'Venezia'];
  const days = ['sabato', 'domenica', 'venerdì'];
  const city = pick(cities, s);
  const day = pick(days, s * 3 + 1);

  if (level === 'A1') {
    return {
      id: `gen-iw-A1-${s}`,
      level: 'A1',
      titleDe: `Postkarte aus ${city}`,
      promptDe: `Schreib eine kurze Postkarte aus ${city} an deine Familie.`,
      minWords: 20,
      checklistDe: [`${city} nennen`, 'Wetter beschreiben', 'Was du dort machst/isst'],
      helpfulPhrases: [
        { it: `Sono a ${city}.`, de: `Ich bin in ${city}.` },
        { it: 'Fa bello e c’è il sole.', de: 'Es ist schön und sonnig.' },
        { it: 'Un saluto!', de: 'Liebe Grüße!' },
      ],
      expectedKeywords: ['ciao', city.toLowerCase(), 'saluto'],
      sampleIt: `Ciao a tutti! Sono a ${city}. Il tempo è bello e c’è il sole. Mangio bene e bevo un espresso ogni mattina. Un saluto!`,
      sampleDe: `Hallo zusammen! Ich bin in ${city}. Das Wetter ist schön und sonnig. Ich esse gut und trinke jeden Morgen einen Espresso. Liebe Grüße!`,
    };
  }

  return {
    id: `gen-iw-${level}-${s}`,
    level,
    titleDe: `Treffen am ${day} in ${city}`,
    promptDe: `Schreib eine kurze Nachricht: Lade einen Freund am ${day} nach ${city} ein.`,
    minWords: level === 'A2' ? 35 : 50,
    checklistDe: [`Tag (${day}) & Ort (${city}) nennen`, 'Aktivität vorschlagen', 'Um Antwort bitten'],
    helpfulPhrases: [
      { it: `Hai tempo ${day}?`, de: `Hast du am ${day} Zeit?` },
      { it: `Andiamo a ${city} insieme.`, de: `Lass uns zusammen nach ${city} fahren.` },
      { it: 'Fammi sapere!', de: 'Gib mir Bescheid!' },
    ],
    expectedKeywords: ['ciao', day, city.toLowerCase(), 'sapere'],
    sampleIt: `Ciao! Hai tempo ${day} prossimo? Vorrei andare a ${city} e bere un buon caffè in centro. Se hai voglia possiamo anche fare una passeggiata insieme. Fammi sapere se ci sei!`,
    sampleDe: `Hallo! Hast du nächsten ${day} Zeit? Ich möchte nach ${city} fahren und im Zentrum einen guten Kaffee trinken. Wenn du Lust hast, können wir auch spazieren gehen. Gib mir Bescheid!`,
  };
}
