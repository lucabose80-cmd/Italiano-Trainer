import { CefrLevel } from '../types/italian';

export type SceneId = 'bar' | 'parco' | 'cucina' | 'stazione' | 'mercato' | 'medico';

export interface SpeakingTurn {
  partnerIt: string;
  partnerDe: string;
  yourTaskDe: string;
  sampleIt: string;
}

export interface SpeakingTask {
  id: string;
  level: CefrLevel;
  kind: 'monologue' | 'picture' | 'roleplay';
  titleDe: string;
  promptDe: string;
  /** Richtwert für die Sprechzeit wie in der Prüfung. */
  seconds: number;
  guideDe: string[];
  helpfulPhrases: { it: string; de: string }[];
  scene?: SceneId;
  turns?: SpeakingTurn[];
  sampleIt?: string;
  sampleDe?: string;
  checklistDe: [string, string, string];
}

export const SPEAKING_KIND_LABELS: Record<SpeakingTask['kind'], string> = {
  monologue: 'Frei sprechen',
  picture: 'Bildbeschreibung',
  roleplay: 'Rollenspiel',
};

/** Sprechaufgaben nach dem Muster der mündlichen Prüfung (CELI/CILS). */
export const SPEAKING_BANK: SpeakingTask[] = [
  // A1
  {
    id: 'sp-a1-1',
    level: 'A1',
    kind: 'monologue',
    titleDe: 'Sich vorstellen',
    promptDe: 'Stell dich vor. So beginnt fast jede mündliche Prüfung.',
    seconds: 45,
    guideDe: ['Name und Alter', 'Herkunft und Wohnort', 'Arbeit oder Studium', 'Familie', 'Was du gern machst'],
    helpfulPhrases: [
      { it: 'Mi chiamo … e ho … anni.', de: 'Ich heiße … und bin … Jahre alt.' },
      { it: 'Sono di …, ma abito a …', de: 'Ich komme aus …, wohne aber in …' },
      { it: 'Nel tempo libero …', de: 'In der Freizeit …' },
    ],
    sampleIt:
      'Buongiorno, mi chiamo Lena e ho trentadue anni. Sono tedesca, di Amburgo, ma abito a Berlino da cinque anni. Lavoro in un ufficio e studio italiano due volte alla settimana. Sono sposata e ho un figlio di tre anni. Nel tempo libero vado in bicicletta e leggo. Mi piace molto la cucina italiana!',
    sampleDe:
      'Guten Tag, ich heiße Lena und bin zweiunddreißig. Ich bin Deutsche aus Hamburg, wohne aber seit fünf Jahren in Berlin. Ich arbeite in einem Büro und lerne zweimal pro Woche Italienisch. Ich bin verheiratet und habe einen dreijährigen Sohn. In der Freizeit fahre ich Rad und lese. Ich mag die italienische Küche sehr!',
    checklistDe: ['Name, Alter und Herkunft genannt', 'Arbeit oder Familie erwähnt', 'Mindestens fünf Sätze gesprochen'],
  },
  {
    id: 'sp-a1-2',
    level: 'A1',
    kind: 'picture',
    titleDe: 'In der Bar',
    promptDe: 'Beschreibe das Bild: Wer ist da, was machen die Leute, was siehst du?',
    seconds: 45,
    scene: 'bar',
    guideDe: ['Wo sind wir?', 'Welche Personen siehst du?', 'Was machen sie?', 'Was steht auf den Tischen?'],
    helpfulPhrases: [
      { it: 'Nell’immagine vedo …', de: 'Auf dem Bild sehe ich …' },
      { it: 'C’è … / Ci sono …', de: 'Es gibt … / Da sind …' },
      { it: 'A destra / a sinistra …', de: 'Rechts / links …' },
    ],
    sampleIt:
      'Siamo in un bar. Vedo tre persone. A sinistra c’è un barista con il grembiule verde: lavora dietro il banco. A destra ci sono un uomo e una donna. Sono seduti a un tavolo e parlano. Sul tavolo ci sono due tazze di caffè. La donna ha i capelli rossi e una maglietta gialla. Sul muro c’è un orologio: sono le dieci.',
    sampleDe:
      'Wir sind in einer Bar. Ich sehe drei Personen. Links ist ein Barista mit grüner Schürze: Er arbeitet hinter der Theke. Rechts sind ein Mann und eine Frau. Sie sitzen an einem Tisch und reden. Auf dem Tisch stehen zwei Tassen Kaffee. Die Frau hat rote Haare und ein gelbes T-Shirt. An der Wand hängt eine Uhr: Es ist zehn.',
    checklistDe: ['Ort genannt', 'Personen und Tätigkeiten beschrieben', 'c’è und ci sono benutzt'],
  },
  {
    id: 'sp-a1-3',
    level: 'A1',
    kind: 'roleplay',
    titleDe: 'Im Geschäft: Ein T-Shirt kaufen',
    promptDe: 'Du möchtest ein T-Shirt kaufen. Antworte dem Verkäufer.',
    seconds: 60,
    guideDe: ['Sprich nach jedem Satz deine Antwort laut.', 'Erst danach die Musterantwort ansehen.'],
    helpfulPhrases: [
      { it: 'Vorrei …', de: 'Ich möchte …' },
      { it: 'Posso provarlo?', de: 'Kann ich es anprobieren?' },
      { it: 'Quanto costa?', de: 'Wie viel kostet es?' },
    ],
    turns: [
      { partnerIt: 'Buongiorno, posso aiutarLa?', partnerDe: 'Guten Tag, kann ich Ihnen helfen?', yourTaskDe: 'Grüße und sag, dass du ein blaues T-Shirt möchtest.', sampleIt: 'Buongiorno. Sì, vorrei una maglietta blu.' },
      { partnerIt: 'Certo. Che taglia porta?', partnerDe: 'Natürlich. Welche Größe tragen Sie?', yourTaskDe: 'Nenne deine Größe.', sampleIt: 'Porto la media.' },
      { partnerIt: 'Ecco, questa è molto bella.', partnerDe: 'Hier, dieses ist sehr schön.', yourTaskDe: 'Frage, ob du es anprobieren kannst.', sampleIt: 'Sì, è bella. Posso provarla?' },
      { partnerIt: 'Prego, il camerino è in fondo a destra.', partnerDe: 'Bitte, die Umkleide ist hinten rechts.', yourTaskDe: 'Bedanke dich und frage nach dem Preis.', sampleIt: 'Grazie. Quanto costa?' },
      { partnerIt: 'Costa diciannove euro. Paga in contanti o con la carta?', partnerDe: 'Es kostet neunzehn Euro. Zahlen Sie bar oder mit Karte?', yourTaskDe: 'Sag, dass du es nimmst und wie du bezahlst.', sampleIt: 'Va bene, la prendo. Pago con la carta.' },
    ],
    checklistDe: ['Auf jede Frage geantwortet', 'Höflich gegrüßt und gedankt', 'Ganze Sätze benutzt'],
  },
  // A2
  {
    id: 'sp-a2-1',
    level: 'A2',
    kind: 'monologue',
    titleDe: 'Mein letzter Urlaub',
    promptDe: 'Erzähle von deinem letzten Urlaub oder einem Ausflug.',
    seconds: 75,
    guideDe: ['Wann und wohin?', 'Mit wem und womit?', 'Was hast du gemacht?', 'Wie war das Wetter?', 'Was hat dir gefallen und was nicht?'],
    helpfulPhrases: [
      { it: 'L’estate scorsa sono andato/a …', de: 'Letzten Sommer bin ich … gefahren' },
      { it: 'Faceva caldo / freddo.', de: 'Es war warm / kalt.' },
      { it: 'La cosa più bella è stata …', de: 'Das Schönste war …' },
    ],
    sampleIt:
      'L’estate scorsa sono andata in Sicilia con mia sorella. Abbiamo preso l’aereo fino a Catania e poi abbiamo noleggiato una macchina. Siamo rimaste dieci giorni. La mattina andavamo al mare e il pomeriggio visitavamo i paesi. Un giorno siamo salite sull’Etna: faceva freddo, ma la vista era bellissima. La cosa più bella è stata una cena in un piccolo ristorante sul porto. Non mi è piaciuto il traffico a Palermo. Vorrei tornarci l’anno prossimo.',
    sampleDe:
      'Letzten Sommer bin ich mit meiner Schwester nach Sizilien gefahren. Wir sind bis Catania geflogen und haben dann ein Auto gemietet. Wir sind zehn Tage geblieben. Morgens gingen wir ans Meer und nachmittags besichtigten wir die Dörfer. Eines Tages sind wir auf den Ätna gestiegen: Es war kalt, aber die Aussicht war wunderschön. Das Schönste war ein Abendessen in einem kleinen Restaurant am Hafen. Der Verkehr in Palermo hat mir nicht gefallen. Ich möchte nächstes Jahr wieder hin.',
    checklistDe: ['Passato prossimo und Imperfetto benutzt', 'Eine Meinung gesagt', 'Etwa eine Minute gesprochen'],
  },
  {
    id: 'sp-a2-2',
    level: 'A2',
    kind: 'picture',
    titleDe: 'Ein Nachmittag im Park',
    promptDe: 'Beschreibe das Bild und sage, ob du auch gern in den Park gehst.',
    seconds: 60,
    scene: 'parco',
    guideDe: ['Ort und Wetter', 'Personen: Aussehen und Kleidung', 'Was machen sie gerade?', 'Und du? Was machst du im Park?'],
    helpfulPhrases: [
      { it: 'In primo piano c’è …', de: 'Im Vordergrund ist …' },
      { it: 'Sta giocando / leggendo …', de: 'Er/Sie spielt / liest gerade …' },
      { it: 'Anche a me piace …', de: 'Auch ich mag …' },
    ],
    sampleIt:
      'L’immagine mostra un parco in una bella giornata di sole. A sinistra una signora con i capelli grigi è seduta su una panchina e sta leggendo un libro. Al centro un bambino con la maglietta rossa sta giocando con la palla. A destra un ragazzo sta passeggiando con il cane. Ci sono due alberi grandi e dei fiori. L’atmosfera è tranquilla. Anche a me piace andare al parco: la domenica ci vado con i miei amici e facciamo un picnic.',
    sampleDe:
      'Das Bild zeigt einen Park an einem schönen sonnigen Tag. Links sitzt eine Frau mit grauen Haaren auf einer Bank und liest ein Buch. In der Mitte spielt ein Kind mit rotem T-Shirt mit dem Ball. Rechts geht ein junger Mann mit dem Hund spazieren. Es gibt zwei große Bäume und Blumen. Die Stimmung ist ruhig. Auch ich gehe gern in den Park: Sonntags gehe ich mit meinen Freunden hin und wir machen ein Picknick.',
    checklistDe: ['Personen mit Kleidung oder Haaren beschrieben', 'stare + gerundio benutzt', 'Von dir selbst erzählt'],
  },
  {
    id: 'sp-a2-3',
    level: 'A2',
    kind: 'roleplay',
    titleDe: 'Am Bahnhof: Fahrkarte und Verspätung',
    promptDe: 'Du willst nach Venedig und sprichst mit der Angestellten am Schalter.',
    seconds: 90,
    scene: 'stazione',
    guideDe: ['Antworte laut, bevor du die Musterantwort ansiehst.', 'Bleib bei der höflichen Form Lei.'],
    helpfulPhrases: [
      { it: 'Un biglietto di andata e ritorno', de: 'eine Hin- und Rückfahrkarte' },
      { it: 'Devo cambiare?', de: 'Muss ich umsteigen?' },
      { it: 'Come mai …?', de: 'Wieso …?' },
    ],
    turns: [
      { partnerIt: 'Buongiorno, mi dica.', partnerDe: 'Guten Tag, bitte?', yourTaskDe: 'Verlange eine Hin- und Rückfahrkarte nach Venedig für heute.', sampleIt: 'Buongiorno, vorrei un biglietto di andata e ritorno per Venezia, per oggi.' },
      { partnerIt: 'C’è un regionale alle dieci e un treno veloce alle undici, ma costa di più. Quale preferisce?', partnerDe: 'Es gibt einen Regionalzug um zehn und einen Schnellzug um elf, der kostet aber mehr. Welchen möchten Sie?', yourTaskDe: 'Entscheide dich und begründe.', sampleIt: 'Preferisco il regionale, perché costa meno e non ho fretta.' },
      { partnerIt: 'Va bene. Quando vuole tornare?', partnerDe: 'Gut. Wann möchten Sie zurückfahren?', yourTaskDe: 'Nenne Tag und ungefähre Uhrzeit.', sampleIt: 'Vorrei tornare domenica sera, verso le sei.' },
      { partnerIt: 'Perfetto, sono ventotto euro. Attenzione, il treno delle dieci ha venti minuti di ritardo.', partnerDe: 'Gut, das macht achtundzwanzig Euro. Achtung, der Zug um zehn hat zwanzig Minuten Verspätung.', yourTaskDe: 'Frage nach dem Grund und dem Gleis.', sampleIt: 'Ah, come mai? E da quale binario parte?' },
      { partnerIt: 'C’è un problema sulla linea. Parte dal binario quattro.', partnerDe: 'Es gibt ein Problem auf der Strecke. Er fährt von Gleis vier.', yourTaskDe: 'Bedanke dich, sag, dass du einen Kaffee trinken gehst, und verabschiede dich.', sampleIt: 'Ho capito, grazie. Allora intanto prendo un caffè. Arrivederci!' },
    ],
    checklistDe: ['Alle Informationen genannt', 'Eine Entscheidung begründet', 'Selbst Fragen gestellt'],
  },
  {
    id: 'sp-a2-4',
    level: 'A2',
    kind: 'picture',
    titleDe: 'Kochen mit der Familie',
    promptDe: 'Beschreibe das Bild und erzähle, wer bei dir zu Hause kocht.',
    seconds: 60,
    scene: 'cucina',
    guideDe: ['Wo sind die Personen?', 'Wer sind sie vielleicht?', 'Was machen sie?', 'Wer kocht bei dir? Was hast du zuletzt gekocht?'],
    helpfulPhrases: [
      { it: 'Forse è …', de: 'Vielleicht ist das …' },
      { it: 'Secondo me stanno preparando …', de: 'Ich glaube, sie bereiten gerade … zu' },
      { it: 'Da me cucina di solito …', de: 'Bei mir kocht normalerweise …' },
    ],
    sampleIt:
      'Vedo una cucina. Un uomo con la barba sta cucinando: davanti a lui, sui fornelli, c’è una pentola. Forse è il padre. Vicino a lui una bambina con il vestito viola è in piedi accanto al tavolo e lo aiuta. Sul tavolo ci sono dei pomodori, del pane e una bottiglia. Secondo me stanno preparando la pasta al pomodoro. Da me di solito cucino io, perché mi rilassa. Ieri ho fatto un risotto con le zucchine ed è venuto molto bene.',
    sampleDe:
      'Ich sehe eine Küche. Ein Mann mit Bart kocht gerade: Vor ihm auf dem Herd steht ein Topf. Vielleicht ist er der Vater. Neben ihm steht ein Mädchen im lila Kleid am Tisch und hilft ihm. Auf dem Tisch sind Tomaten, Brot und eine Flasche. Ich glaube, sie kochen Nudeln mit Tomatensoße. Bei mir koche normalerweise ich, weil es mich entspannt. Gestern habe ich ein Risotto mit Zucchini gemacht, und es ist sehr gut geworden.',
    checklistDe: ['Vermutungen geäußert (forse, secondo me)', 'Gegenstände auf dem Tisch genannt', 'Von dir selbst erzählt'],
  },
  // B1
  {
    id: 'sp-b1-1',
    level: 'B1',
    kind: 'monologue',
    titleDe: 'Stadt oder Land?',
    promptDe: 'Lebt man besser in der Stadt oder auf dem Land? Sag deine Meinung und begründe sie.',
    seconds: 120,
    guideDe: ['Deine Meinung in einem Satz', 'Zwei Vorteile', 'Ein Nachteil oder Gegenargument', 'Ein Beispiel aus deinem Leben', 'Schlussfolgerung'],
    helpfulPhrases: [
      { it: 'Penso che vivere in … sia …', de: 'Ich denke, dass das Leben in … ist' },
      { it: 'Da un lato …, dall’altro …', de: 'Einerseits …, andererseits …' },
      { it: 'Per concludere …', de: 'Zum Schluss …' },
    ],
    sampleIt:
      'Penso che vivere in campagna sia più sano, ma che la città offra più possibilità. Da un lato in campagna si respira aria pulita, gli affitti sono più bassi e i vicini si conoscono. Dall’altro lato bisogna prendere la macchina per tutto e spesso i giovani se ne vanno perché non trovano lavoro. Io sono cresciuto in un piccolo paese: da bambino mi piaceva moltissimo, ma a diciotto anni mi annoiavo. Adesso vivo in città da dieci anni. Mi piacciono i teatri e i mezzi pubblici, anche se a volte il rumore mi dà fastidio. Se avessi dei figli, forse tornerei in campagna. Per concludere, credo che dipenda dall’età e da quello che si cerca nella vita.',
    sampleDe:
      'Ich denke, dass das Leben auf dem Land gesünder ist, die Stadt aber mehr Möglichkeiten bietet. Einerseits atmet man auf dem Land saubere Luft, die Mieten sind niedriger und die Nachbarn kennen sich. Andererseits braucht man für alles das Auto, und oft gehen die jungen Leute weg, weil sie keine Arbeit finden. Ich bin in einem kleinen Dorf aufgewachsen: Als Kind gefiel es mir sehr, aber mit achtzehn habe ich mich gelangweilt. Jetzt lebe ich seit zehn Jahren in der Stadt. Ich mag die Theater und die öffentlichen Verkehrsmittel, auch wenn mich der Lärm manchmal stört. Wenn ich Kinder hätte, würde ich vielleicht aufs Land zurückkehren. Zum Schluss glaube ich, dass es vom Alter abhängt und davon, was man im Leben sucht.',
    checklistDe: ['Meinung mit penso che oder secondo me', 'Vor- und Nachteil genannt', 'Ein eigenes Beispiel erzählt'],
  },
  {
    id: 'sp-b1-2',
    level: 'B1',
    kind: 'picture',
    titleDe: 'Auf dem Wochenmarkt',
    promptDe: 'Beschreibe das Bild. Sprich dann über das Thema: Markt oder Supermarkt?',
    seconds: 120,
    scene: 'mercato',
    guideDe: ['Situation und Personen', 'Was könnte gerade passieren?', 'Vorteile des Marktes', 'Wo kaufst du ein und warum?'],
    helpfulPhrases: [
      { it: 'Mi sembra che …', de: 'Mir scheint, dass …' },
      { it: 'Rispetto al supermercato …', de: 'Im Vergleich zum Supermarkt …' },
      { it: 'Di solito faccio la spesa …', de: 'Normalerweise kaufe ich … ein' },
    ],
    sampleIt:
      'La foto è stata fatta probabilmente in un mercato all’aperto. Dietro il banco c’è una venditrice con il grembiule che offre frutta e verdura: vedo arance, mele e insalata. Davanti al banco c’è un cliente anziano con gli occhiali e una borsa. Mi sembra che stiano parlando, forse lui le chiede un consiglio. Secondo me è proprio questo il bello del mercato: si parla con le persone e i prodotti sono più freschi. Inoltre si usa meno plastica. Rispetto al supermercato, però, gli orari sono più scomodi per chi lavora. Io di solito faccio la spesa al supermercato durante la settimana, ma il sabato vado volentieri al mercato, perché ormai conosco i venditori e mi piace l’atmosfera.',
    sampleDe:
      'Das Bild ist wahrscheinlich auf einem Markt im Freien entstanden. Hinter dem Stand ist eine Verkäuferin mit Schürze, die Obst und Gemüse anbietet: Ich sehe Orangen, Äpfel und Salat. Vor dem Stand steht ein älterer Kunde mit Brille und einer Tasche. Mir scheint, dass sie sich unterhalten, vielleicht bittet er sie um einen Rat. Genau das ist meiner Meinung nach das Schöne am Markt: Man redet mit den Leuten, und die Produkte sind frischer. Außerdem verbraucht man weniger Plastik. Im Vergleich zum Supermarkt sind die Öffnungszeiten aber für Berufstätige unpraktischer. Ich kaufe unter der Woche normalerweise im Supermarkt ein, aber samstags gehe ich gern auf den Markt, weil ich die Verkäufer inzwischen kenne und die Stimmung mag.',
    checklistDe: ['Bild geordnet beschrieben', 'Vermutung mit Congiuntivo', 'Vergleich und eigene Gewohnheit'],
  },
  {
    id: 'sp-b1-3',
    level: 'B1',
    kind: 'roleplay',
    titleDe: 'Beim Arzt',
    promptDe: 'Du hast seit Tagen Rückenschmerzen und sprichst mit der Ärztin.',
    seconds: 120,
    scene: 'medico',
    guideDe: ['Beschreibe genau, seit wann und wo es weh tut.', 'Frage nach, wenn etwas unklar ist.'],
    helpfulPhrases: [
      { it: 'Mi fa male la schiena.', de: 'Mir tut der Rücken weh.' },
      { it: 'È cominciato quando …', de: 'Es hat angefangen, als …' },
      { it: 'Ogni quanto devo prenderla?', de: 'Wie oft muss ich sie nehmen?' },
    ],
    turns: [
      { partnerIt: 'Buongiorno, si accomodi. Che cosa Le è successo?', partnerDe: 'Guten Tag, nehmen Sie Platz. Was ist passiert?', yourTaskDe: 'Beschreibe deine Beschwerden und seit wann du sie hast.', sampleIt: 'Buongiorno, dottoressa. Da quattro giorni mi fa male la schiena, soprattutto quando mi alzo la mattina.' },
      { partnerIt: 'Ha fatto qualche sforzo particolare?', partnerDe: 'Haben Sie sich besonders angestrengt?', yourTaskDe: 'Erzähle, wie es passiert ist.', sampleIt: 'Sì, sabato ho aiutato un amico a traslocare. Mentre portavamo un divano, ho sentito un dolore forte.' },
      { partnerIt: 'Capisco. Prende già delle medicine?', partnerDe: 'Verstehe. Nehmen Sie schon Medikamente?', yourTaskDe: 'Sag, was du versucht hast und ob du Allergien hast.', sampleIt: 'Ho messo una crema, ma non è servita a niente. Non prendo altre medicine e non sono allergico.' },
      { partnerIt: 'Le prescrivo delle compresse. Per una settimana non sollevi pesi e, se può, cammini un po’ ogni giorno.', partnerDe: 'Ich verschreibe Ihnen Tabletten. Heben Sie eine Woche nichts Schweres und gehen Sie jeden Tag etwas spazieren.', yourTaskDe: 'Frage, wie oft du sie nehmen sollst und ob du arbeiten darfst.', sampleIt: 'Va bene. Ogni quanto devo prenderle? E secondo Lei posso andare al lavoro? Sto seduto tutto il giorno.' },
      { partnerIt: 'Due volte al giorno, dopo i pasti. Al lavoro si alzi ogni mezz’ora. Se tra una settimana non sta meglio, torni da me.', partnerDe: 'Zweimal täglich nach dem Essen. Stehen Sie bei der Arbeit alle halbe Stunde auf. Wenn es in einer Woche nicht besser ist, kommen Sie wieder.', yourTaskDe: 'Fasse zusammen, was du tun sollst, und bedanke dich.', sampleIt: 'Allora, due compresse al giorno dopo i pasti, niente pesi, e se non passa torno tra una settimana. La ringrazio, dottoressa.' },
    ],
    checklistDe: ['Beschwerden genau beschrieben', 'Eigene Fragen gestellt', 'Anweisungen am Ende wiederholt'],
  },
  {
    id: 'sp-b1-4',
    level: 'B1',
    kind: 'roleplay',
    titleDe: 'Gemeinsam ein Fest planen',
    promptDe: 'Eine Kollegin geht in Rente. Du planst mit Matteo die Feier. Ihr seid nicht immer einer Meinung.',
    seconds: 120,
    guideDe: ['Mach Vorschläge und reagiere auf Einwände.', 'Findet am Ende eine Lösung.'],
    helpfulPhrases: [
      { it: 'Che ne dici se …?', de: 'Was hältst du davon, wenn …?' },
      { it: 'Hai ragione, però …', de: 'Du hast recht, aber …' },
      { it: 'Allora facciamo così: …', de: 'Dann machen wir es so: …' },
    ],
    turns: [
      { partnerIt: 'Allora, Carla va in pensione venerdì. Dobbiamo organizzare qualcosa. Tu che idea hai?', partnerDe: 'Also, Carla geht am Freitag in Rente. Wir müssen etwas organisieren. Was für eine Idee hast du?', yourTaskDe: 'Schlage einen Ort und eine Uhrzeit vor.', sampleIt: 'Che ne dici se facciamo un aperitivo nel cortile dell’ufficio, verso le cinque? Così possono venire tutti.' },
      { partnerIt: 'Non so, e se piove? Io prenoterei un ristorante.', partnerDe: 'Ich weiß nicht, und wenn es regnet? Ich würde ein Restaurant reservieren.', yourTaskDe: 'Widersprich höflich und nenne einen Grund.', sampleIt: 'Capisco, ma il ristorante è caro e siamo in trenta. Se dovesse piovere, potremmo usare la sala riunioni.' },
      { partnerIt: 'Mmm, va bene. E per il regalo? Avevo pensato a un orologio.', partnerDe: 'Hm, gut. Und das Geschenk? Ich hatte an eine Uhr gedacht.', yourTaskDe: 'Schlage etwas Persönlicheres vor und erkläre, warum.', sampleIt: 'Secondo me sarebbe meglio qualcosa di più personale. A Carla piace viaggiare: potremmo regalarle un fine settimana a Napoli.' },
      { partnerIt: 'Bella idea! Ma chi raccoglie i soldi e chi compra da mangiare?', partnerDe: 'Schöne Idee! Aber wer sammelt das Geld und wer kauft das Essen?', yourTaskDe: 'Teile die Aufgaben auf.', sampleIt: 'Dei soldi me ne occupo io. Tu potresti comprare da bere, e chiediamo ai colleghi di portare qualcosa da mangiare.' },
      { partnerIt: 'Perfetto. Scrivi tu la mail a tutti?', partnerDe: 'Perfekt. Schreibst du die Mail an alle?', yourTaskDe: 'Sag zu und fasse die Entscheidung zusammen.', sampleIt: 'Sì, la scrivo oggi. Allora facciamo così: venerdì alle cinque in cortile, ognuno porta qualcosa, e non dite niente a Carla!' },
    ],
    checklistDe: ['Eigene Vorschläge gemacht', 'Höflich widersprochen', 'Eine gemeinsame Lösung formuliert'],
  },
  {
    id: 'sp-b1-5',
    level: 'B1',
    kind: 'monologue',
    titleDe: 'Ein Film oder Buch',
    promptDe: 'Erzähle von einem Film oder Buch, das dir gefallen hat, und empfiehl es weiter.',
    seconds: 120,
    guideDe: ['Titel und Art', 'Worum geht es? (Präsens)', 'Was hat dir gefallen?', 'Was weniger?', 'Wem würdest du es empfehlen?'],
    helpfulPhrases: [
      { it: 'Parla di …', de: 'Es handelt von …' },
      { it: 'Mi ha colpito …', de: 'Mich hat … beeindruckt' },
      { it: 'Lo consiglierei a chi …', de: 'Ich würde es allen empfehlen, die …' },
    ],
    sampleIt:
      'Vorrei parlare di un film che ho visto il mese scorso. È una commedia italiana e parla di quattro amici che, dopo vent’anni, si ritrovano nella casa al mare dove passavano le vacanze da ragazzi. All’inizio tutti fanno finta di essere felici, ma piano piano vengono fuori i problemi: uno ha perso il lavoro, un’altra sta per divorziare. Mi ha colpito il fatto che si possa ridere anche di cose serie. Gli attori sono bravissimi e la musica è perfetta. L’unica cosa che mi è piaciuta meno è il finale, che secondo me è un po’ troppo lungo. Lo consiglierei a chi ama le storie di amicizia e vuole ascoltare un italiano naturale, magari con i sottotitoli.',
    sampleDe:
      'Ich möchte über einen Film sprechen, den ich letzten Monat gesehen habe. Es ist eine italienische Komödie über vier Freunde, die sich nach zwanzig Jahren im Haus am Meer wiedersehen, wo sie als Jugendliche die Ferien verbrachten. Am Anfang tun alle so, als wären sie glücklich, aber nach und nach kommen die Probleme heraus: Einer hat die Arbeit verloren, eine andere lässt sich gerade scheiden. Mich hat beeindruckt, dass man auch über ernste Dinge lachen kann. Die Schauspieler sind großartig und die Musik ist perfekt. Weniger gefallen hat mir nur das Ende, das meiner Meinung nach etwas zu lang ist. Ich würde ihn allen empfehlen, die Geschichten über Freundschaft lieben und natürliches Italienisch hören wollen, vielleicht mit Untertiteln.',
    checklistDe: ['Inhalt kurz erzählt', 'Meinung mit Gründen gesagt', 'Eine Empfehlung ausgesprochen'],
  },
];
