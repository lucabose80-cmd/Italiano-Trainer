import { CefrLevel } from '../types/italian';

export interface WritingTask {
  id: string;
  level: CefrLevel;
  titleDe: string;
  promptDe: string;
  minWords: number;
  checklistDe: [string, string, string];
  helpfulPhrases: { it: string; de: string }[];
  expectedKeywords: string[];
  sampleIt: string;
  sampleDe: string;
}

export const WRITING_BANK: WritingTask[] = [
  // A1 (3)
  {
    id: 'w-a1-1',
    level: 'A1',
    titleDe: 'Kurze Vorstellung',
    promptDe: 'Schreib eine kurze Nachricht an einen neuen italienischen Freund. Stell dich kurz vor.',
    minWords: 20,
    checklistDe: ['Name & Herkunft nennen', 'Sagen, wo du wohnst/arbeitest', 'Freundlich grüßen'],
    helpfulPhrases: [
      { it: 'Ciao! Mi chiamo…', de: 'Hallo! Ich heiße…' },
      { it: 'Sono tedesco/a e abito a…', de: 'Ich bin Deutsch/e und wohne in…' },
      { it: 'A presto!', de: 'Bis bald!' },
    ],
    expectedKeywords: ['ciao', 'chiamo', 'sono', 'abito', 'presto'],
    sampleIt: 'Ciao Marco! Mi chiamo Luca e sono tedesco. Abito a Berlino e lavoro al bar dei miei genitori. Parlo un po’ di italiano. A presto!',
    sampleDe: 'Hallo Marco! Ich heiße Luca und bin Deutscher. Ich wohne in Berlin und arbeite in der Bar meiner Eltern. Ich spreche ein bisschen Italienisch. Bis bald!',
  },
  {
    id: 'w-a1-2',
    level: 'A1',
    titleDe: 'Postkarte aus dem Urlaub',
    promptDe: 'Schreib deiner Familie eine kurze Postkarte aus Italien.',
    minWords: 20,
    checklistDe: ['Ort nennen', 'Wetter beschreiben', 'Was du isst/trinkst'],
    helpfulPhrases: [
      { it: 'Sono a Roma / in Italia.', de: 'Ich bin in Rom / in Italien.' },
      { it: 'Fa bello / c’è il sole.', de: 'Es ist schön / sonnig.' },
      { it: 'Un saluto!', de: 'Liebe Grüße!' },
    ],
    expectedKeywords: ['ciao', 'sole', 'pizza', 'caffe', 'saluto', 'italia'],
    sampleIt: 'Ciao a tutti! Sono a Firenze. Il tempo è bello e c’è il sole. Ogni mattina bevo un espresso buono e mangio un cornetto. Un saluto!',
    sampleDe: 'Hallo zusammen! Ich bin in Florenz. Das Wetter ist schön und es scheint die Sonne. Jeden Morgen trinke ich einen guten Espresso und esse ein Croissant. Liebe Grüße!',
  },
  {
    id: 'w-a1-3',
    level: 'A1',
    titleDe: 'Kurze Termin-SMS',
    promptDe: 'Verabrede dich per SMS mit einer Freundin für einen Kaffee.',
    minWords: 18,
    checklistDe: ['Tag & Uhrzeit vorschlagen', 'Ort nennen', 'Fragen, ob es passt'],
    helpfulPhrases: [
      { it: 'Hai tempo sabato?', de: 'Hast du am Samstag Zeit?' },
      { it: 'Ci vediamo alle…', de: 'Wir treffen uns um…' },
      { it: 'Va bene?', de: 'Passt das?' },
    ],
    expectedKeywords: ['ciao', 'tempo', 'vediamo', 'caffe', 'va bene'],
    sampleIt: 'Ciao Anna! Hai tempo sabato pomeriggio? Possiamo prendere un caffè insieme alle quattro al bar centrale. Ti va bene? Fammi sapere!',
    sampleDe: 'Hallo Anna! Hast du am Samstagnachmittag Zeit? Wir können um vier Uhr zusammen im zentralen Café einen Kaffee trinken. Passt dir das? Gib mir Bescheid!',
  },
  // A2 (3)
  {
    id: 'w-a2-1',
    level: 'A2',
    titleDe: 'Geburtstags-Einladung',
    promptDe: 'Lade einen Bekannten zu deiner Geburtstagsfeier am Wochenende ein.',
    minWords: 35,
    checklistDe: ['Wann & wo die Feier ist', 'Was es zu essen/trinken gibt', 'Um Rückmeldung bitten'],
    helpfulPhrases: [
      { it: 'Ti invito alla mia festa di compleanno.', de: 'Ich lade dich zu meiner Geburtstagsfeier ein.' },
      { it: 'Si comincia alle…', de: 'Es beginnt um…' },
      { it: 'Fammi sapere se vieni!', de: 'Sag mir Bescheid, ob du kommst!' },
    ],
    expectedKeywords: ['festa', 'compleanno', 'sabato', 'casa', 'sapere'],
    sampleIt: 'Ciao Giulia! Sabato prossimo festeggio il mio compleanno e ti invito a casa mia. Cominciamo alle sette di sera. Preparo la pizza e ci sarà anche della musica. Non devi portare niente. Fammi sapere se puoi venire!',
    sampleDe: 'Hallo Giulia! Nächsten Samstag feiere ich meinen Geburtstag und lade dich zu mir nach Hause ein. Wir fangen um 19 Uhr an. Ich mache Pizza und es gibt auch Musik. Du musst nichts mitbringen. Sag mir Bescheid, ob du kommen kannst!',
  },
  {
    id: 'w-a2-2',
    level: 'A2',
    titleDe: 'Termin höflich verschieben',
    promptDe: 'Du kannst heute nicht zu einem Termin kommen. Schreib eine höfliche Absage mit neuem Vorschlag.',
    minWords: 35,
    checklistDe: ['Sich entschuldigen', 'Kurzen Grund nennen', 'Neuen Tag & Uhrzeit vorschlagen'],
    helpfulPhrases: [
      { it: 'Mi dispiace molto, ma…', de: 'Es tut mir sehr leid, aber…' },
      { it: 'Possiamo spostare l’appuntamento a…?', de: 'Können wir den Termin auf … verschieben?' },
      { it: 'Grazie per la comprensione.', de: 'Danke für Ihr Verständnis.' },
    ],
    expectedKeywords: ['dispiace', 'appuntamento', 'spostare', 'domani', 'grazie'],
    sampleIt: 'Buongiorno signor Rossi, mi dispiace molto ma oggi non riesco a venire al nostro appuntamento perché non mi sento bene. Possiamo spostare l’incontro a giovedì mattina alle dieci? Grazie per la comprensione e a presto.',
    sampleDe: 'Guten Tag Herr Rossi, es tut mir sehr leid, aber ich schaffe es heute nicht zu unserem Termin, weil es mir nicht gut geht. Können wir das Treffen auf Donnerstagmorgen um zehn verschieben? Vielen Dank für Ihr Verständnis und bis bald.',
  },
  {
    id: 'w-a2-3',
    level: 'A2',
    titleDe: 'Hotelzimmer anfragen',
    promptDe: 'Schreib eine kurze E-Mail an ein Hotel und frage nach einem Zimmer.',
    minWords: 30,
    checklistDe: ['Datum & Anzahl Nächte', 'Zimmerart & Frühstück', 'Nach dem Preis fragen'],
    helpfulPhrases: [
      { it: 'Vorrei prenotare una camera…', de: 'Ich möchte ein Zimmer reservieren…' },
      { it: 'La colazione è inclusa?', de: 'Ist das Frühstück inklusive?' },
      { it: 'Quanto costa a notte?', de: 'Was kostet es pro Nacht?' },
    ],
    expectedKeywords: ['buongiorno', 'camera', 'notti', 'colazione', 'prezzo'],
    sampleIt: 'Buongiorno, vorrei prenotare una camera doppia per tre notti, dal dieci al tredici maggio. Potreste dirmi se la colazione è inclusa e qual è il prezzo totale? Aspetto una vostra risposta. Cordiali saluti.',
    sampleDe: 'Guten Tag, ich möchte ein Doppelzimmer für drei Nächte reservieren, vom 10. bis 13. Mai. Könnten Sie mir sagen, ob das Frühstück inklusive ist und wie hoch der Gesamtpreis ist? Ich freue mich auf Ihre Antwort. Freundliche Grüße.',
  },
  // B1 (3)
  {
    id: 'w-b1-1',
    level: 'B1',
    titleDe: 'Kurze Bewerbung',
    promptDe: 'Bewirb dich mit einer kurzen E-Mail für eine Stelle in einem italienischen Café oder Hotel.',
    minWords: 50,
    checklistDe: ['Interesse an der Stelle ausdrücken', 'Eigene Erfahrung & Sprachen nennen', 'Gespräch vorschlagen'],
    helpfulPhrases: [
      { it: 'Vi scrivo perché sono interessato/a a…', de: 'Ich schreibe Ihnen, weil ich interessiert bin an…' },
      { it: 'Ho già lavorato come…', de: 'Ich habe bereits gearbeitet als…' },
      { it: 'Resto a disposizione per un colloquio.', de: 'Für ein Gespräch stehe ich gerne zur Verfügung.' },
    ],
    expectedKeywords: ['gentile', 'lavoro', 'esperienza', 'parlo', 'colloquio', 'saluti'],
    sampleIt: 'Gentili Signori, vi scrivo perché sono molto interessato a lavorare nel vostro bar. Negli ultimi due anni ho aiutato nel locale dei miei genitori, quindi ho già esperienza con i clienti e la macchina del caffè. Parlo tedesco, inglese e italiano. Resto volentieri a disposizione per un colloquio conoscitivo. Cordiali saluti.',
    sampleDe: 'Sehr geehrte Damen und Herren, ich schreibe Ihnen, weil ich sehr interessiert bin, in Ihrem Café zu arbeiten. In den letzten zwei Jahren habe ich im Lokal meiner Eltern geholfen und habe Erfahrung mit Gästen und der Kaffeemaschine. Ich spreche Deutsch, Englisch und Italienisch. Für ein Kennenlerngespräch stehe ich gerne zur Verfügung. Mit freundlichen Grüßen.',
  },
  {
    id: 'w-b1-2',
    level: 'B1',
    titleDe: 'Höfliche Beschwerde',
    promptDe: 'Ein bestelltes Produkt ist beschädigt angekommen. Schreib eine höfliche E-Mail an den Kundenservice.',
    minWords: 45,
    checklistDe: ['Bestellung & Problem beschreiben', 'Lösung fordern (Umtausch/Erstattung)', 'Höflicher Schluss'],
    helpfulPhrases: [
      { it: 'Purtroppo devo segnalare un problema.', de: 'Leider muss ich ein Problem melden.' },
      { it: 'Vi chiedo gentilmente di…', de: 'Ich bitte Sie höflich, …' },
      { it: 'In attesa di un vostro riscontro.', de: 'In Erwartung Ihrer Rückmeldung.' },
    ],
    expectedKeywords: ['purtroppo', 'ordine', 'problema', 'sostituzione', 'risposta', 'saluti'],
    sampleIt: 'Buongiorno, purtroppo devo segnalare un problema con il mio ultimo ordine arrivato ieri. La confezione era rotta e due tazze erano scheggiate. Vi chiedo gentilmente di inviarmi una sostituzione oppure di rimborsare l’importo. In allegato trovate una foto. In attesa di un vostro gentile riscontro, cordiali saluti.',
    sampleDe: 'Guten Tag, leider muss ich ein Problem mit meiner gestern angekommenen Bestellung melden. Das Paket war beschädigt und zwei Tassen hatten Sprünge. Ich bitte Sie höflich um Ersatz oder Erstattung des Betrags. Im Anhang finden Sie ein Foto. In Erwartung Ihrer freundlichen Rückmeldung, mit freundlichen Grüßen.',
  },
  {
    id: 'w-b1-3',
    level: 'B1',
    titleDe: 'Eigene Meinung: Arbeit & Freizeit',
    promptDe: 'Schreib einen kurzen Absatz über deine Meinung zu einer guten Balance zwischen Arbeit und Freizeit.',
    minWords: 55,
    checklistDe: ['Eigene Meinung klar sagen', 'Einen Vorteil & ein Beispiel nennen', 'Kurzes Fazit ziehen'],
    helpfulPhrases: [
      { it: 'Secondo me è fondamentale…', de: 'Meiner Meinung nach ist es grundlegend…' },
      { it: 'Da un lato… dall’altro…', de: 'Einerseits… andererseits…' },
      { it: 'In conclusione…', de: 'Zusammenfassend…' },
    ],
    expectedKeywords: ['secondo me', 'lavoro', 'tempo libero', 'importante', 'equilibrio'],
    sampleIt: 'Secondo me trovare un buon equilibrio tra lavoro e tempo libero è fondamentale per stare bene. Quando si lavora troppo senza pause, si perde la concentrazione e si diventa più stressati. Invece, avere tempo per lo sport, gli amici e la famiglia dà nuova energia. In conclusione, credo che lavorare bene significhi anche sapersi riposare.',
    sampleDe: 'Meiner Meinung nach ist eine gute Balance zwischen Arbeit und Freizeit entscheidend für das Wohlbefinden. Wer zu viel ohne Pausen arbeitet, verliert die Konzentration und wird gestresster. Zeit für Sport, Freunde und Familie gibt dagegen neue Energie. Abschließend glaube ich, dass gut zu arbeiten auch bedeutet, sich ausruhen zu können.',
  },
];
