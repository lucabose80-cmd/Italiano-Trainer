import { ReadingPassage } from '../types/italian';
import { READING_EXAM_BANK } from './readingExamBank';

const READING_SHORT_BANK: ReadingPassage[] = [
  // A1 (3)
  {
    id: 'r-a1-k1',
    moduleId: 'a1-begrussung',
    level: 'A1',
    title: 'Ciao, sono Luca!',
    genreDe: 'Sich vorstellen',
    textIt: 'Ciao! Mi chiamo Luca e sono di Berlino. Abito qui con la mia famiglia: mia madre, mio padre e mia sorella Anna. Parlo tedesco e un po’ di italiano. La mattina lavoro e la sera faccio una passeggiata con un amico. E tu, di dove sei?',
    summaryDe: 'Luca stellt sich, seine Familie und seinen Tag vor.',
    glossary: [
      { it: 'Mi chiamo…', de: 'Ich heiße…' },
      { it: 'Abito qui.', de: 'Ich wohne hier.' },
      { it: 'faccio una passeggiata', de: 'ich gehe spazieren' },
      { it: 'di dove sei?', de: 'woher kommst du?' },
    ],
    questions: [
      { id: 'rq-a1-k1a', questionDe: 'Woher kommt Luca?', choices: ['Aus Berlin', 'Aus Rom', 'Aus Wien'], answer: 'Aus Berlin', explanationDe: '„sono di Berlino“ = ich komme aus Berlin.' },
      { id: 'rq-a1-k1b', questionDe: 'Mit wem wohnt Luca?', choices: ['Mit seiner Familie', 'Mit einem Freund', 'Allein'], answer: 'Mit seiner Familie', explanationDe: '„Abito qui con la mia famiglia.“' },
      { id: 'rq-a1-k1c', questionDe: 'Was macht Luca am Abend?', choices: ['Er geht mit einem Freund spazieren', 'Er arbeitet', 'Er lernt Deutsch'], answer: 'Er geht mit einem Freund spazieren', explanationDe: '„la sera faccio una passeggiata con un amico.“' },
    ],
  },
  {
    id: 'r-a1-k2',
    moduleId: 'a1-zahlen-zeit',
    level: 'A1',
    title: 'Al supermercato',
    genreDe: 'Mini-Szene',
    textIt: 'Sono le dieci e mezza. Marco è al supermercato e compra il pane, il formaggio e la frutta. Alla cassa chiede: „Quanto viene?“ La signora dice: „Sono otto euro.“ Marco paga con la carta e prende lo scontrino. Poi va a casa a piedi.',
    summaryDe: 'Marco kauft im Supermarkt ein und zahlt mit Karte.',
    glossary: [
      { it: 'dieci e mezza', de: 'halb elf (10:30)' },
      { it: 'quanto viene?', de: 'was macht das?' },
      { it: 'con la carta', de: 'mit Karte' },
      { it: 'a piedi', de: 'zu Fuß' },
    ],
    questions: [
      { id: 'rq-a1-k2a', questionDe: 'Wie spät ist es?', choices: ['10:30 Uhr', '10:00 Uhr', '11:30 Uhr'], answer: '10:30 Uhr', explanationDe: '„Sono le dieci e mezza“ = 10:30 Uhr.' },
      { id: 'rq-a1-k2b', questionDe: 'Wie viel kostet der Einkauf?', choices: ['8 Euro', '6 Euro', '10 Euro'], answer: '8 Euro', explanationDe: '„Sono otto euro.“' },
      { id: 'rq-a1-k2c', questionDe: 'Wie kommt Marco nach Hause?', choices: ['Zu Fuß', 'Mit dem Auto', 'Mit dem Zug'], answer: 'Zu Fuß', explanationDe: '„Poi va a casa a piedi.“' },
    ],
  },
  {
    id: 'r-a1-k3',
    moduleId: 'a1-restaurant',
    level: 'A1',
    title: 'Una cena al ristorante',
    genreDe: 'Kurzer Alltagstext',
    textIt: 'Stasera Anna e Paolo sono al ristorante. Anna è vegetariana e prende la pasta con le verdure. Paolo è allergico alle noci e chiede: „C’è una torta senza noci?“ — „Sì, la torta di mele!“ Paolo prende una fetta di torta e un bicchiere d’acqua. Alla fine chiedono il conto.',
    summaryDe: 'Anna und Paolo bestellen im Restaurant und achten auf Allergien.',
    glossary: [
      { it: 'allergico alle noci', de: 'allergisch gegen Nüsse' },
      { it: 'senza noci', de: 'ohne Nüsse' },
      { it: 'una fetta di torta', de: 'ein Stück Kuchen' },
      { it: 'il conto', de: 'die Rechnung' },
    ],
    questions: [
      { id: 'rq-a1-k3a', questionDe: 'Was isst Anna?', choices: ['Pasta mit Gemüse', 'Pizza mit Schinken', 'Einen Kuchen'], answer: 'Pasta mit Gemüse', explanationDe: '„prende la pasta con le verdure“.' },
      { id: 'rq-a1-k3b', questionDe: 'Wogegen ist Paolo allergisch?', choices: ['Nüsse', 'Gluten', 'Milch'], answer: 'Nüsse', explanationDe: '„è allergico alle noci“.' },
      { id: 'rq-a1-k3c', questionDe: 'Was trinkt Paolo?', choices: ['Wasser', 'Wein', 'Orangensaft'], answer: 'Wasser', explanationDe: '„un bicchiere d’acqua“ = ein Glas Wasser.' },
    ],
  },

  // A2 (3)
  {
    id: 'r-a2-k1',
    moduleId: 'a2-vergangenheit',
    level: 'A2',
    title: 'Un sabato al lago',
    genreDe: 'Tagebucheintrag',
    textIt: 'Ieri è stato sabato e siamo andati al lago. Mentre mio padre preparava il pranzo, io ho fatto il bagno con mia sorella perché c’era il sole. Verso mezzogiorno siamo rimasti senza pane, così sono andato al negozio in bicicletta. La sera eravamo stanchi, ma felici.',
    summaryDe: 'Ein sonniger Samstag am See mit der ganzen Familie.',
    glossary: [
      { it: 'siamo andati', de: 'wir sind gefahren' },
      { it: 'ho fatto il bagno', de: 'ich habe gebadet' },
      { it: 'siamo rimasti senza', de: 'uns ist … ausgegangen' },
    ],
    questions: [
      { id: 'rq-a2-k1a', questionDe: 'Wie war das Wetter am Samstag?', choices: ['Sonnig', 'Regnerisch', 'Kalt und windig'], answer: 'Sonnig', explanationDe: '„perché c’era il sole“.' },
      { id: 'rq-a2-k1b', questionDe: 'Was fehlte gegen Mittag?', choices: ['Brot', 'Wasser', 'Obst'], answer: 'Brot', explanationDe: '„siamo rimasti senza pane“.' },
      { id: 'rq-a2-k1c', questionDe: 'Wie ist der Erzähler zum Geschäft gekommen?', choices: ['Mit dem Fahrrad', 'Zu Fuß', 'Mit dem Auto'], answer: 'Mit dem Fahrrad', explanationDe: '„sono andato al negozio in bicicletta“.' },
    ],
  },
  {
    id: 'r-a2-2',
    moduleId: 'a2-wetter-reisen',
    level: 'A2',
    title: 'Vacanze in Toscana',
    genreDe: 'Reisebericht',
    textIt: 'La settimana scorsa Giulia è andata in vacanza in Toscana con la sua famiglia. Hanno prenotato una camera doppia vicino al centro. Ogni mattina facevano colazione in un piccolo bar sulla piazza e poi andavano in spiaggia. Il viaggio di ritorno è stato un po’ in ritardo, ma si sono divertiti molto.',
    summaryDe: 'Giulias Familienurlaub in der Toskana.',
    glossary: [
      { it: 'camera doppia', de: 'Doppelzimmer' },
      { it: 'facevano colazione', de: 'sie frühstückten (Gewohnheit)' },
      { it: 'si sono divertiti', de: 'sie hatten Spaß' },
    ],
    questions: [
      { id: 'rq-a2-2a', questionDe: 'Wo hat Giulia Urlaub gemacht?', choices: ['In der Toskana', 'In Sizilien', 'In Mailand'], answer: 'In der Toskana', explanationDe: '„in vacanza in Toscana“.' },
      { id: 'rq-a2-2d', questionDe: 'Was haben sie nach dem Frühstück gemacht?', choices: ['Sie gingen an den Strand', 'Sie gingen ins Museum', 'Sie gingen einkaufen'], answer: 'Sie gingen an den Strand', explanationDe: '„e poi andavano in spiaggia“.' },
      { id: 'rq-a2-2c', questionDe: 'Gab es ein kleines Problem bei der Rückreise?', choices: ['Etwas Verspätung', 'Regen', 'Koffer verloren'], answer: 'Etwas Verspätung', explanationDe: '„è stato un po’ in ritardo“.' },
    ],
  },
  {
    id: 'r-a2-k3',
    moduleId: 'a2-einkauf-probleme',
    level: 'A2',
    title: 'Il maglione sbagliato',
    genreDe: 'Kurzgeschichte',
    textIt: 'Sabato Carla ha comprato un maglione blu per suo fratello. A casa ha visto che la taglia era troppo piccola. Così è tornata al negozio e ha detto: „Mi scusi, vorrei cambiare questo maglione. Ecco lo scontrino.“ La commessa è stata molto gentile e le ha dato una taglia più grande. Carla ha ringraziato ed è uscita contenta.',
    summaryDe: 'Carla tauscht einen Pullover um, der zu klein ist.',
    glossary: [
      { it: 'la taglia', de: 'die Größe' },
      { it: 'cambiare', de: 'umtauschen' },
      { it: 'la commessa', de: 'die Verkäuferin' },
      { it: 'ha ringraziato', de: 'sie hat sich bedankt' },
    ],
    questions: [
      { id: 'rq-a2-k3a', questionDe: 'Für wen war der Pullover?', choices: ['Für ihren Bruder', 'Für ihren Vater', 'Für sie selbst'], answer: 'Für ihren Bruder', explanationDe: '„per suo fratello“.' },
      { id: 'rq-a2-k3b', questionDe: 'Was war das Problem?', choices: ['Er war zu klein', 'Er war kaputt', 'Er war zu teuer'], answer: 'Er war zu klein', explanationDe: '„la taglia era troppo piccola“.' },
      { id: 'rq-a2-k3c', questionDe: 'Wie hat die Verkäuferin reagiert?', choices: ['Sie hat ihn freundlich umgetauscht', 'Sie hat das Geld zurückgegeben', 'Sie hat abgelehnt'], answer: 'Sie hat ihn freundlich umgetauscht', explanationDe: '„le ha dato una taglia più grande“ = sie gab ihr eine größere Größe.' },
    ],
  },

  // B1 (3)
  {
    id: 'r-b1-k1',
    moduleId: 'b1-arbeit-beruf',
    level: 'B1',
    title: 'Un nuovo lavoro',
    genreDe: 'Erfahrungsbericht',
    textIt: 'Da tre mesi lavoro in una piccola casa editrice. All’inizio non era facile, perché dovevo imparare tutto da zero, ma i colleghi mi hanno aiutato molto. Ogni martedì facciamo una riunione in cui parliamo dei progetti della settimana. Sebbene a volte gli orari siano lunghi, è importante che tutti collaborino. Molti colleghi sono diventati veri amici.',
    summaryDe: 'Die ersten Monate in einem neuen Job in einem Verlag.',
    glossary: [
      { it: 'la casa editrice', de: 'der Verlag' },
      { it: 'da zero', de: 'von null an' },
      { it: 'sebbene', de: 'obwohl (+ Congiuntivo)' },
    ],
    questions: [
      { id: 'rq-b1-k1a', questionDe: 'Wann findet die Besprechung statt?', choices: ['Jeden Dienstag', 'Jeden Montag', 'Jeden Freitag'], answer: 'Jeden Dienstag', explanationDe: '„Ogni martedì facciamo una riunione.“' },
      { id: 'rq-b1-k1b', questionDe: 'Warum war der Anfang schwer?', choices: ['Alles war neu', 'Die Kollegen waren unfreundlich', 'Der Weg war weit'], answer: 'Alles war neu', explanationDe: '„dovevo imparare tutto da zero“.' },
      { id: 'rq-b1-k1c', questionDe: 'Was ist trotz langer Arbeitszeiten wichtig?', choices: ['Dass alle zusammenarbeiten', 'Dass man früher geht', 'Dass das Gehalt steigt'], answer: 'Dass alle zusammenarbeiten', explanationDe: '„è importante che tutti collaborino.“' },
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
    id: 'r-b1-k3',
    moduleId: 'b1-congiuntivo-einstieg',
    level: 'B1',
    title: 'Nuovi piani per l’estate',
    genreDe: 'Planungsgespräch',
    textIt: 'Stiamo pensando di fare un viaggio in Sicilia prima che finisca l’estate. Da un lato i voli costano molto, dall’altro sappiamo che a settembre c’è meno gente e fa ancora caldo. Se avessimo più giorni di ferie, potremmo visitare anche le isole. Spero che troviamo presto un appartamento vicino al mare.',
    summaryDe: 'Überlegungen zu einer Sizilienreise im September.',
    glossary: [
      { it: 'prima che finisca', de: 'bevor … endet (+ Congiuntivo)' },
      { it: 'da un lato / dall’altro', de: 'einerseits / andererseits' },
      { it: 'le ferie', de: 'der Urlaub' },
    ],
    questions: [
      { id: 'rq-b1-k3a', questionDe: 'Was planen sie?', choices: ['Eine Reise nach Sizilien', 'Einen Umzug ans Meer', 'Ein Sommerfest'], answer: 'Eine Reise nach Sizilien', explanationDe: '„fare un viaggio in Sicilia“.' },
      { id: 'rq-b1-k3b', questionDe: 'Was ist der Nachteil?', choices: ['Die Flüge sind teuer', 'Es ist zu heiß', 'Es ist zu voll'], answer: 'Die Flüge sind teuer', explanationDe: '„Da un lato i voli costano molto.“' },
      { id: 'rq-b1-k3c', questionDe: 'Was würden sie mit mehr Urlaubstagen machen?', choices: ['Auch die Inseln besuchen', 'Länger arbeiten', 'Ein Haus kaufen'], answer: 'Auch die Inseln besuchen', explanationDe: '„potremmo visitare anche le isole.“' },
    ],
  },

  // B2 (3)
  {
    id: 'r-b2-1',
    moduleId: 'b2-wirtschaft-gesellschaft',
    level: 'B2',
    title: 'Sostenibilità e filiera corta',
    genreDe: 'Wirtschaftstext',
    textIt: 'Negli ultimi anni la domanda di prodotti sostenibili è cresciuta notevolmente. Sempre più negozi scelgono produttori locali e merci provenienti dal commercio equo e solidale. Benché i costi iniziali possano risultare superiori, la trasparenza rafforza la fiducia della clientela e garantisce risultati migliori a lungo termine.',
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
    id: 'r-b2-k2',
    moduleId: 'b2-passiv-indirekt',
    level: 'B2',
    title: 'La forza del passaparola',
    genreDe: 'Presse-Auszug',
    textIt: 'Secondo quanto riportato da una recente ricerca, in Italia i libri vengono scelti soprattutto grazie al passaparola. Non si tratta soltanto di leggere un buon romanzo, bensì di condividere un’esperienza con altri. Qualora un libro venisse ignorato dai lettori, nemmeno la migliore pubblicità basterebbe.',
    summaryDe: 'Warum Mundpropaganda bei Büchern wichtiger ist als Werbung.',
    glossary: [
      { it: 'il passaparola', de: 'die Mundpropaganda' },
      { it: 'bensì', de: 'sondern' },
      { it: 'qualora', de: 'falls / sollte' },
    ],
    questions: [
      { id: 'rq-b2-k2a', questionDe: 'Wodurch werden Bücher laut Studie vor allem gewählt?', choices: ['Durch Mundpropaganda', 'Durch Fernsehwerbung', 'Durch Rabatte'], answer: 'Durch Mundpropaganda', explanationDe: '„soprattutto grazie al passaparola.“' },
      { id: 'rq-b2-k2b', questionDe: 'Worum geht es neben dem Lesen selbst?', choices: ['Eine Erfahrung zu teilen', 'Geld zu sparen', 'Schnell fertig zu werden'], answer: 'Eine Erfahrung zu teilen', explanationDe: '„condividere un’esperienza con altri.“' },
      { id: 'rq-b2-k2c', questionDe: 'Was passiert, wenn Leser ein Buch ignorieren?', choices: ['Selbst die beste Werbung reicht nicht', 'Es wird neu gedruckt', 'Der Preis steigt'], answer: 'Selbst die beste Werbung reicht nicht', explanationDe: '„nemmeno la migliore pubblicità basterebbe.“' },
    ],
  },
  {
    id: 'r-b2-3',
    moduleId: 'b2-redewendungen-idiome',
    level: 'B2',
    title: 'Imparare una lingua a regola d’arte',
    genreDe: 'Essay',
    textIt: 'All’inizio ogni lingua straniera sembra un ostacolo enorme; eppure, procedendo goccia a goccia, ci si rende conto che i progressi arrivano davvero. Se avessi aspettato di sapere tutto prima di parlare, non avrei mai rotto il ghiaccio con gli italiani. L’importante è non prendersela per gli errori: fanno parte del viaggio.',
    summaryDe: 'Warum man beim Italienischlernen früh sprechen und Fehler locker nehmen sollte.',
    glossary: [
      { it: 'goccia a goccia', de: 'Stück für Stück' },
      { it: 'rompere il ghiaccio', de: 'das Eis brechen' },
      { it: 'non prendersela', de: 'sich nicht ärgern' },
    ],
    questions: [
      { id: 'rq-b2-3a', questionDe: 'Was bedeutet „goccia a goccia“ im Kontext?', choices: ['Stück für Stück / stetig', 'Sofort perfekt', 'Nie'], answer: 'Stück für Stück / stetig', explanationDe: 'Steter Tropfen höhlt den Stein.' },
      { id: 'rq-b2-3b', questionDe: 'Was hätte der Autor verpasst, wenn er erst alles perfekt lernen wollte?', choices: ['Das Eis mit Italienern zu brechen', 'Die Prüfung', 'Den Urlaub'], answer: 'Das Eis mit Italienern zu brechen', explanationDe: '„non avrei mai rotto il ghiaccio con gli italiani.“' },
      { id: 'rq-b2-3c', questionDe: 'Wie soll man mit Fehlern umgehen?', choices: ['Sich nicht darüber ärgern', 'Sofort aufhören', 'Sie verheimlichen'], answer: 'Sich nicht darüber ärgern', explanationDe: '„non prendersela per gli errori: fanno parte del viaggio.“' },
    ],
  },
];

export const READING_BANK: ReadingPassage[] = [...READING_SHORT_BANK, ...READING_EXAM_BANK];
