import { ReadingPassage } from '../types/italian';
import { READING_EXAM_BANK } from './readingExamBank';

const READING_SHORT_BANK: ReadingPassage[] = [
  // A1 (3)
  {
    id: 'r-a1-1',
    moduleId: 'a1-kaffee-basis',
    level: 'A1',
    title: 'La mattina al bar',
    genreDe: 'Kurzer Alltagstext',
    textIt: 'Buongiorno! Io sono Luca e lavoro al bar dei miei genitori. La mattina apriamo alle sette. Il primo cliente prende sempre un espresso doppio al banco. Poi arriva la signora Rossi: lei vuole un cappuccino con latte d’avena e un cornetto alla crema.',
    summaryDe: 'Luca stellt sich vor und erzählt von den ersten zwei Gästen am Morgen.',
    glossary: [
      { it: 'la mattina', de: 'der Morgen' },
      { it: 'apriamo', de: 'wir öffnen' },
      { it: 'al banco', de: 'an der Theke' },
      { it: "latte d'avena", de: 'Hafermilch' },
    ],
    questions: [
      { id: 'rq-a1-1a', questionDe: 'Wann öffnet die Kaffeebar morgens?', choices: ['Um 7 Uhr', 'Um 8 Uhr', 'Um 9 Uhr'], answer: 'Um 7 Uhr', explanationDe: 'Im Text steht: „La mattina apriamo alle sette.“' },
      { id: 'rq-a1-1b', questionDe: 'Was bestellt der erste Gast?', choices: ['Einen doppelten Espresso', 'Einen Tee', 'Einen Orangensaft'], answer: 'Einen doppelten Espresso', explanationDe: '„Il primo cliente prende sempre un espresso doppio.“' },
      { id: 'rq-a1-1c', questionDe: 'Welches Croissant möchte Frau Rossi?', choices: ['Mit Vanillecreme', 'Mit Pistazie', 'Natur'], answer: 'Mit Vanillecreme', explanationDe: '„un cornetto alla crema“.' },
    ],
  },
  {
    id: 'r-a1-2',
    moduleId: 'a1-zahlen-kasse',
    level: 'A1',
    title: 'Pagare alla cassa',
    genreDe: 'Mini-Szene',
    textIt: 'Marco entra nel bar alle dieci e mezza. Ordina un macchiato freddo e un panino prosciutto e formaggio. Alla cassa chiede: „Quanto viene?“ La barista risponde: „Sono otto euro.“ Marco paga con la carta e lascia un euro di mancia.',
    summaryDe: 'Marco bezahlt seinen Macchiato und sein Panino mit Karte und gibt Trinkgeld.',
    glossary: [
      { it: 'dieci e mezza', de: 'halb elf (10:30)' },
      { it: 'quanto viene?', de: 'was macht das?' },
      { it: 'con la carta', de: 'mit Karte' },
      { it: 'la mancia', de: 'das Trinkgeld' },
    ],
    questions: [
      { id: 'rq-a1-2a', questionDe: 'Um wie viel Uhr kommt Marco?', choices: ['10:30 Uhr', '10:00 Uhr', '11:30 Uhr'], answer: '10:30 Uhr', explanationDe: '„alle dieci e mezza“ = 10:30 Uhr.' },
      { id: 'rq-a1-2b', questionDe: 'Wie viel kostet die Bestellung?', choices: ['8 Euro', '6 Euro', '10 Euro'], answer: '8 Euro', explanationDe: '„Sono otto euro.“' },
      { id: 'rq-a1-2c', questionDe: 'Wie zahlt Marco?', choices: ['Mit Karte', 'Nur bar', 'Auf Rechnung'], answer: 'Mit Karte', explanationDe: '„Marco paga con la carta.“' },
    ],
  },
  {
    id: 'r-a1-3',
    moduleId: 'a1-gebaeck-allergene',
    level: 'A1',
    title: 'Senza lattosio e senza glutine',
    genreDe: 'Allergene-Dialog',
    textIt: 'Oggi arrivano due turisti. La donna chiede: „Avete latte senza lattosio?“ — „Sì, abbiamo latte senza lattosio e anche di soia!“ L’uomo è allergico al glutine e prende un caffè lungo e un bicchiere d’acqua naturale.',
    summaryDe: 'Zwei Touristen fragen nach laktosefreier und glutenfreier Auswahl.',
    glossary: [
      { it: 'senza lattosio', de: 'laktosefrei' },
      { it: 'allergico al glutine', de: 'allergisch gegen Gluten' },
      { it: 'acqua naturale', de: 'stilles Wasser' },
    ],
    questions: [
      { id: 'rq-a1-3a', questionDe: 'Welche Milchalternativen hat die Bar laut Text?', choices: ['Laktosefrei und Soja', 'Nur Hafermilch', 'Keine'], answer: 'Laktosefrei und Soja', explanationDe: '„latte senza lattosio e anche di soia“.' },
      { id: 'rq-a1-3b', questionDe: 'Wogegen ist der Mann allergisch?', choices: ['Gluten', 'Nüsse', 'Koffein'], answer: 'Gluten', explanationDe: '„è allergico al glutine“.' },
      { id: 'rq-a1-3c', questionDe: 'Welches Wasser trinkt der Mann?', choices: ['Stilles Wasser', 'Mit Sprudel', 'Mit Zitrone'], answer: 'Stilles Wasser', explanationDe: '„acqua naturale“ = stilles Wasser.' },
    ],
  },

  // A2 (3)
  {
    id: 'r-a2-1',
    moduleId: 'a2-vergangenheit',
    level: 'A2',
    title: 'Un sabato molto pieno',
    genreDe: 'Tagebucheintrag',
    textIt: 'Ieri è stato sabato e il bar era pieno tutta la mattina. Mentre mio padre preparava gli espressi, io ho servito i tavoli fuori perché c’era il sole. Verso mezzogiorno siamo rimasti senza cornetti al pistacchio, così ho consigliato ai clienti la torta al limone fatta in casa.',
    summaryDe: 'Ein sonniger, voller Samstag mit ausverkauften Pistazien-Cornetti.',
    glossary: [
      { it: 'era pieno', de: 'war voll (Imperfetto)' },
      { it: 'siamo rimasti senza', de: 'es ging uns aus' },
      { it: 'ho consigliato', de: 'ich habe empfohlen' },
    ],
    questions: [
      { id: 'rq-a2-1a', questionDe: 'Wie war das Wetter am Samstag?', choices: ['Sonnig', 'Regnerisch', 'Kalt und windig'], answer: 'Sonnig', explanationDe: '„perché c’era il sole“.' },
      { id: 'rq-a2-1b', questionDe: 'Was war gegen Mittag ausverkauft?', choices: ['Pistazien-Cornetti', 'Espresso', 'Panini'], answer: 'Pistazien-Cornetti', explanationDe: '„siamo rimasti senza cornetti al pistacchio“.' },
      { id: 'rq-a2-1c', questionDe: 'Was wurde als Alternative empfohlen?', choices: ['Hausgemachter Zitronenkuchen', 'Tiramisù', 'Biscotti'], answer: 'Hausgemachter Zitronenkuchen', explanationDe: '„la torta al limone fatta in casa“.' },
    ],
  },
  {
    id: 'r-a2-2',
    moduleId: 'a2-wetter-reisen',
    level: 'A2',
    title: 'Vacanze in Toscana',
    genreDe: 'Reisebericht',
    textIt: 'La settimana scorsa Giulia è andata in vacanza in Toscana con la sua famiglia. Hanno prenotato una camera doppia vicino al centro. Ogni mattina facevano colazione in un piccolo bar sulla piazza e bevevano un macchiato caldo. Il viaggio di ritorno è stato un po’ in ritardo, ma si sono divertiti molto.',
    summaryDe: 'Giulias Familienurlaub in der Toskana.',
    glossary: [
      { it: 'camera doppia', de: 'Doppelzimmer' },
      { it: 'facevano colazione', de: 'sie frühstückten (Gewohnheit)' },
      { it: 'si sono divertiti', de: 'sie hatten Spaß' },
    ],
    questions: [
      { id: 'rq-a2-2a', questionDe: 'Wo hat Giulia Urlaub gemacht?', choices: ['In der Toskana', 'In Sizilien', 'In Mailand'], answer: 'In der Toskana', explanationDe: '„in vacanza in Toscana“.' },
      { id: 'rq-a2-2b', questionDe: 'Was haben sie jeden Morgen getrunken?', choices: ['Warmen Macchiato', 'Kalten Tee', 'Caffè corretto'], answer: 'Warmen Macchiato', explanationDe: '„bevevano un macchiato caldo“.' },
      { id: 'rq-a2-2c', questionDe: 'Gab es ein kleines Problem bei der Rückreise?', choices: ['Etwas Verspätung', 'Regen', 'Koffer verloren'], answer: 'Etwas Verspätung', explanationDe: '„è stato un po’ in ritardo“.' },
    ],
  },
  {
    id: 'r-a2-3',
    moduleId: 'a2-reklamation-service',
    level: 'A2',
    title: 'Un piccolo errore al tavolo quattro',
    genreDe: 'Service-Geschichte',
    textIt: 'Stamattina un cliente al tavolo quattro ha detto: „Mi scusi, io avevo ordinato un cappuccino decaffeinato, ma questo mi sembra normale.“ La barista si è scusata subito: „Mi dispiace molto! Glielo rifaccio subito caldo.“ Il cliente ha sorriso e ha ringraziato per la gentilezza.',
    summaryDe: 'So löst man eine Verwechslung im Café herzlich und souverän.',
    glossary: [
      { it: 'avevo ordinato', de: 'ich hatte bestellt' },
      { it: 'si è scusata', de: 'sie hat sich entschuldigt' },
      { it: 'glielo rifaccio', de: 'ich mache es Ihnen neu' },
    ],
    questions: [
      { id: 'rq-a2-3a', questionDe: 'Was hatte der Gast eigentlich bestellt?', choices: ['Entkoffeinierten Cappuccino', 'Espresso doppio', 'Schwarzen Tee'], answer: 'Entkoffeinierten Cappuccino', explanationDe: '„un cappuccino decaffeinato“.' },
      { id: 'rq-a2-3b', questionDe: 'Wie reagierte die Barista?', choices: ['Entschuldigte sich und machte ihn neu', 'Lehnte ab', 'Schickte ihn weg'], answer: 'Entschuldigte sich und machte ihn neu', explanationDe: '„Mi dispiace molto! Glielo rifaccio subito.“' },
      { id: 'rq-a2-3c', questionDe: 'Wie reagierte der Gast am Ende?', choices: ['Er lächelte und bedankte sich', 'Er ging wütend', 'Er zahlte nicht'], answer: 'Er lächelte und bedankte sich', explanationDe: '„ha sorriso e ha ringraziato“.' },
    ],
  },

  // B1 (3)
  {
    id: 'r-b1-1',
    moduleId: 'b1-arbeit-gastronomie',
    level: 'B1',
    title: 'Gestire un bar di famiglia',
    genreDe: 'Erfahrungsbericht',
    textIt: 'Gestire una caffetteria di famiglia richiede organizzazione, ma regala anche grandi soddisfazioni. Ogni martedì arriva il fornitore con i chicchi tostati di recente. Sebbene i turni siano lunghi, è importante che tutto il team collabori con il sorriso. Molti clienti abituali dicono che si sentono come a casa.',
    summaryDe: 'Einblick in Organisation, Teamgeist und Stammgäste eines Familienbetriebs.',
    glossary: [
      { it: 'richiede', de: 'erfordert' },
      { it: 'tostati di recente', de: 'frisch geröstet' },
      { it: 'sebbene', de: 'obwohl (+ Congiuntivo)' },
    ],
    questions: [
      { id: 'rq-b1-1a', questionDe: 'Wann liefert der Kaffeelieferant?', choices: ['Jeden Dienstag', 'Jeden Montag', 'Jeden Samstag'], answer: 'Jeden Dienstag', explanationDe: '„Ogni martedì arriva il fornitore.“' },
      { id: 'rq-b1-1b', questionDe: 'Was ist laut Text trotz langer Schichten wichtig?', choices: ['Dass das Team lächelnd zusammenarbeitet', 'Dass man früher schließt', 'Dass Preise steigen'], answer: 'Dass das Team lächelnd zusammenarbeitet', explanationDe: '„è importante che tutto il team collabori con il sorriso.“' },
      { id: 'rq-b1-1c', questionDe: 'Wie fühlen sich viele Stammgäste?', choices: ['Wie zu Hause', 'Im Stress', 'Wie im Büro'], answer: 'Wie zu Hause', explanationDe: '„si sentono come a casa.“' },
    ],
  },
  {
    id: 'r-b1-2',
    moduleId: 'b1-kultur-medien',
    level: 'B1',
    title: 'La tradizione del caffè sospeso',
    genreDe: 'Kulturartikel',
    textIt: 'A Napoli esiste da generazioni una tradizione chiamata „caffè sospeso“. Quando qualcuno è felice, paga due caffè ma ne beve solo uno. Il secondo rimane pagato per una persona che non può permetterselo. Penso che sia un gesto semplice ma bellissimo, che dimostra il valore della solidarietà.',
    summaryDe: 'Die neapolitanische Tradition des „aufgeschobenen Kaffees“.',
    glossary: [
      { it: 'permetterselo', de: 'es sich leisten' },
      { it: 'un gesto', de: 'eine Geste' },
      { it: 'la solidarietà', de: 'die Solidarität' },
    ],
    questions: [
      { id: 'rq-b1-2a', questionDe: 'Woher stammt die Tradition?', choices: ['Neapel', 'Turin', 'Mailand'], answer: 'Neapel', explanationDe: '„A Napoli esiste da generazioni…“' },
      { id: 'rq-b1-2b', questionDe: 'Was macht man beim „caffè sospeso“?', choices: ['Man zahlt zwei Espressi, trinkt aber nur einen', 'Man trinkt keinen Kaffee', 'Man bekommt gratis Kuchen'], answer: 'Man zahlt zwei Espressi, trinkt aber nur einen', explanationDe: '„paga due caffè ma ne beve solo uno.“' },
      { id: 'rq-b1-2c', questionDe: 'Welchen Wert zeigt diese Geste?', choices: ['Solidarität', 'Wettbewerb', 'Eile'], answer: 'Solidarität', explanationDe: '„dimostra il valore della solidarietà.“' },
    ],
  },
  {
    id: 'r-b1-3',
    moduleId: 'b1-congiuntivo-einstieg',
    level: 'B1',
    title: 'Nuovi piani per l’estate',
    genreDe: 'Planungsgespräch',
    textIt: 'Stiamo pensando di ampliare la terrazza prima che arrivi l’estate. Da un lato l’investimento è alto, dall’altro sappiamo che nei mesi caldi molti ospiti preferiscono stare all’aperto. Se avessimo più tavoli fuori, potremmo offrire anche un aperitivo serale.',
    summaryDe: 'Überlegungen zur Terrassen-Erweiterung und abendlichen Aperitivi.',
    glossary: [
      { it: 'ampliare', de: 'erweitern' },
      { it: 'da un lato / dall’altro', de: 'einerseits / andererseits' },
      { it: 'all’aperto', de: 'im Freien' },
    ],
    questions: [
      { id: 'rq-b1-3a', questionDe: 'Was möchte die Bar vor dem Sommer machen?', choices: ['Die Terrasse erweitern', 'Die Bar schließen', 'Umziehen'], answer: 'Die Terrasse erweitern', explanationDe: '„ampliare la terrazza prima che arrivi l’estate.“' },
      { id: 'rq-b1-3b', questionDe: 'Was ist der Nachteil laut Text?', choices: ['Die hohe Investition', 'Zu wenig Kaffee', 'Kein Personal'], answer: 'Die hohe Investition', explanationDe: '„Da un lato l’investimento è alto.“' },
      { id: 'rq-b1-3c', questionDe: 'Was könnten sie mit mehr Außentischen anbieten?', choices: ['Einen Abend-Aperitif', 'Frühstück um 5 Uhr', 'Nur Tee'], answer: 'Einen Abend-Aperitif', explanationDe: '„offrire anche un aperitivo serale.“' },
    ],
  },

  // B2 (3)
  {
    id: 'r-b2-1',
    moduleId: 'b2-wirtschaft-gesellschaft',
    level: 'B2',
    title: 'Sostenibilità e filiera corta',
    genreDe: 'Wirtschaftstext',
    textIt: 'Negli ultimi anni la domanda di prodotti sostenibili è cresciuta notevolmente. Sempre più caffetterie scelgono fornitori locali e chicchi provenienti dal commercio equo e solidale. Benché i costi iniziali possano risultare superiori, la trasparenza rafforza la fiducia della clientela e garantisce risultati migliori a lungo termine.',
    summaryDe: 'Warum sich faire Lieferketten und Transparenz langfristig lohnen.',
    glossary: [
      { it: 'filiera corta', de: 'kurze Lieferkette' },
      { it: 'commercio equo', de: 'fairer Handel' },
      { it: 'a lungo termine', de: 'langfristig' },
    ],
    questions: [
      { id: 'rq-b2-1a', questionDe: 'Was ist laut Text deutlich gewachsen?', choices: ['Die Nachfrage nach nachhaltigen Produkten', 'Die Miete', 'Die Öffnungszeit'], answer: 'Die Nachfrage nach nachhaltigen Produkten', explanationDe: '„la domanda di prodotti sostenibili è cresciuta notevolmente.“' },
      { id: 'rq-b2-1b', questionDe: 'Was können Anfangskosten sein?', choices: ['Höher', 'Null', 'Unwichtig'], answer: 'Höher', explanationDe: '„i costi iniziali possano risultare superiori.“' },
      { id: 'rq-b2-1c', questionDe: 'Was stärkt Transparenz?', choices: ['Das Vertrauen der Kundschaft', 'Den Wettbewerb', 'Die Bürokratie'], answer: 'Das Vertrauen der Kundschaft', explanationDe: '„la trasparenza rafforza la fiducia della clientela.“' },
    ],
  },
  {
    id: 'r-b2-2',
    moduleId: 'b2-passiv-indirekt',
    level: 'B2',
    title: 'La forza del passaparola',
    genreDe: 'Presse-Auszug',
    textIt: 'Secondo quanto riportato da una recente ricerca, in Italia i bar storici vengono scelti soprattutto grazie al passaparola. Non si tratta soltanto di bere un espresso a regola d’arte, bensì di vivere un momento di condivisione. Qualora il servizio venisse trascurato, nemmeno il miglior prodotto basterebbe.',
    summaryDe: 'Warum Mundpropaganda und Gastfreundschaft genauso wichtig sind wie das Produkt.',
    glossary: [
      { it: 'passaparola', de: 'Mundpropaganda' },
      { it: 'a regola d’arte', de: 'meisterhaft' },
      { it: 'qualora', de: 'falls / sollte' },
    ],
    questions: [
      { id: 'rq-b2-2a', questionDe: 'Wodurch werden historische Bars laut Studie vor allem gewählt?', choices: ['Durch Mundpropaganda', 'Durch Fernsehwerbung', 'Durch Rabatte'], answer: 'Durch Mundpropaganda', explanationDe: '„soprattutto grazie al passaparola.“' },
      { id: 'rq-b2-2b', questionDe: 'Worum geht es neben dem perfekten Espresso?', choices: ['Einen gemeinsamen Moment zu erleben', 'Schnell zu zahlen', 'Allein zu sitzen'], answer: 'Einen gemeinsamen Moment zu erleben', explanationDe: '„vivere un momento di condivisione.“' },
      { id: 'rq-b2-2c', questionDe: 'Was passiert, wenn der Service vernachlässigt wird?', choices: ['Selbst das beste Produkt reicht nicht', 'Die Gäste bleiben trotzdem', 'Der Preis steigt'], answer: 'Selbst das beste Produkt reicht nicht', explanationDe: '„nemmeno il miglior prodotto basterebbe.“' },
    ],
  },
  {
    id: 'r-b2-3',
    moduleId: 'b2-redewendungen-idiome',
    level: 'B2',
    title: 'Imparare una lingua a regola d’arte',
    genreDe: 'Essay',
    textIt: 'All’inizio ogni lingua straniera sembra un ostacolo enorme; eppure, procedendo goccia a goccia, ci si rende conto che i progressi arrivano davvero. Se avessi aspettato di sapere tutto prima di parlare, non avrei mai rotto il ghiaccio con gli ospiti. L’importante è non prendersela per gli errori: fanno parte del viaggio.',
    summaryDe: 'Warum man beim Italienischlernen früh sprechen und Fehler locker nehmen sollte.',
    glossary: [
      { it: 'goccia a goccia', de: 'Stück für Stück' },
      { it: 'rompere il ghiaccio', de: 'das Eis brechen' },
      { it: 'non prendersela', de: 'sich nicht ärgern' },
    ],
    questions: [
      { id: 'rq-b2-3a', questionDe: 'Was bedeutet „goccia a goccia“ im Kontext?', choices: ['Stück für Stück / stetig', 'Sofort perfekt', 'Nie'], answer: 'Stück für Stück / stetig', explanationDe: 'Steter Tropfen höhlt den Stein.' },
      { id: 'rq-b2-3b', questionDe: 'Was hätte der Autor verpasst, wenn er erst alles perfekt lernen wollte?', choices: ['Das Eis mit Gästen zu brechen', 'Die Prüfung', 'Den Kaffee'], answer: 'Das Eis mit Gästen zu brechen', explanationDe: '„non avrei mai rotto il ghiaccio con gli ospiti.“' },
      { id: 'rq-b2-3c', questionDe: 'Wie soll man mit Fehlern umgehen?', choices: ['Sich nicht darüber ärgern', 'Sofort aufhören', 'Sie verheimlichen'], answer: 'Sich nicht darüber ärgern', explanationDe: '„non prendersela per gli errori: fanno parte del viaggio.“' },
    ],
  },
];

export const READING_BANK: ReadingPassage[] = [...READING_SHORT_BANK, ...READING_EXAM_BANK];
