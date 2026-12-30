import { GrammarDrill } from '../types/italian';

/** Zusätzliche Übungen zu den Grundregeln, nach Regel-ID. */
export const EXTRA_DRILLS: Record<string, GrammarDrill[]> = {
  'g-aussprache': [
    { id: 'gd-aussprache-x1', grammarId: 'g-aussprache', type: 'cloze', promptDe: 'Wie klingt „gi“ in „giorno“?', sentenceIt: 'buongiorno', answer: 'dsch', choices: ['dsch', 'g', 'j', 'gh'], explanationDe: 'g vor e und i klingt weich wie „dsch“.' },
    { id: 'gd-aussprache-x2', grammarId: 'g-aussprache', type: 'cloze', promptDe: 'Wie klingt „sc“ in „uscita“ (vor i)?', sentenceIt: 'l’uscita', answer: 'sch', choices: ['sch', 'sk', 's', 'ts'], explanationDe: 'sc vor e und i klingt wie „sch“.' },
    { id: 'gd-aussprache-x3', grammarId: 'g-aussprache', type: 'cloze', promptDe: 'Wie klingt „gh“ in „spaghetti“?', sentenceIt: 'gli spaghetti', answer: 'g (hart)', choices: ['g (hart)', 'dsch', 'k', 'stumm'], explanationDe: 'Das h hält das g hart.' },
  ],
  'g-satzbau-basis': [
    { id: 'gd-satzbau-basis-x1', grammarId: 'g-satzbau-basis', type: 'builder', promptDe: 'Baue: „Hast du großen Hunger?“', answer: 'Hai molta fame', chunks: ['Hai', 'molta', 'fame'], explanationDe: 'Eine Frage hat dieselbe Wortstellung wie die Aussage.' },
    { id: 'gd-satzbau-basis-x2', grammarId: 'g-satzbau-basis', type: 'builder', promptDe: 'Baue: „Maria wohnt nicht in Rom.“', answer: 'Maria non abita a Roma', chunks: ['Maria', 'non', 'abita', 'a', 'Roma'], explanationDe: 'non steht direkt vor dem Verb.' },
    { id: 'gd-satzbau-basis-x3', grammarId: 'g-satzbau-basis', type: 'cloze', promptDe: '„Seid ihr müde?“ Welches Pronomen passt?', sentenceIt: '___ siete stanchi?', answer: 'Voi', choices: ['Voi', 'Noi', 'Loro', 'Tu'], explanationDe: 'siete gehört zu voi.' },
  ],
  'g-lei-tu': [
    { id: 'gd-lei-tu-x1', grammarId: 'g-lei-tu', type: 'cloze', promptDe: 'Höflich: „Woher kommen Sie?“', sentenceIt: 'Di dove ___?', answer: 'è', choices: ['è', 'sei', 'siete a', 'sono io'], explanationDe: 'Lei nimmt die 3. Person: è.' },
    { id: 'gd-lei-tu-x2', grammarId: 'g-lei-tu', type: 'cloze', promptDe: 'Locker: „Wohin gehst du?“', sentenceIt: 'Dove ___?', answer: 'vai', choices: ['vai', 'va', 'vado', 'andiamo'], explanationDe: 'tu: vai.' },
    { id: 'gd-lei-tu-x3', grammarId: 'g-lei-tu', type: 'cloze', promptDe: 'Höflich: „Wie heißen Sie?“', sentenceIt: 'Come si ___?', answer: 'chiama', choices: ['chiama', 'chiami', 'chiamo', 'chiamano'], explanationDe: 'Lei: si chiama.' },
  ],
  'g-plural': [
    { id: 'gd-plural-x1', grammarId: 'g-plural', type: 'cloze', promptDe: 'Plural von „il ristorante“:', sentenceIt: 'i ___', answer: 'ristoranti', choices: ['ristoranti', 'ristorante', 'ristoranta', 'ristoranto'], explanationDe: 'Nomen auf -e bilden den Plural auf -i.' },
    { id: 'gd-plural-x2', grammarId: 'g-plural', type: 'cloze', promptDe: 'Plural von „la lezione“:', sentenceIt: 'le ___', answer: 'lezioni', choices: ['lezioni', 'lezione', 'leziona', 'lezioni’'], explanationDe: 'Auch weibliche Nomen auf -e bekommen -i.' },
    { id: 'gd-plural-x3', grammarId: 'g-plural', type: 'cloze', promptDe: 'Plural von „il ragazzo“:', sentenceIt: 'i ___', answer: 'ragazzi', choices: ['ragazzi', 'ragazze', 'ragazza', 'ragazzo'], explanationDe: '-o wird zu -i.' },
  ],
  'g-artikel-bestimmt': [
    { id: 'gd-artikel-bestimmt-x1', grammarId: 'g-artikel-bestimmt', type: 'cloze', promptDe: 'Artikel für „studenti“ (Plural):', sentenceIt: '___ studenti studiano.', answer: 'Gli', choices: ['Gli', 'I', 'Le', 'Lo'], explanationDe: 'Vor s + Konsonant steht im Plural gli.' },
    { id: 'gd-artikel-bestimmt-x2', grammarId: 'g-artikel-bestimmt', type: 'cloze', promptDe: 'Artikel für „amica“:', sentenceIt: '___ amica di Lucia', answer: 'l’', choices: ['l’', 'la', 'lo', 'il'], explanationDe: 'Vor Vokal wird la zu l’.' },
    { id: 'gd-artikel-bestimmt-x3', grammarId: 'g-artikel-bestimmt', type: 'cloze', promptDe: 'Artikel für „finestre“ (Plural):', sentenceIt: 'Apro ___ finestre.', answer: 'le', choices: ['le', 'i', 'gli', 'la'], explanationDe: 'Weiblich Plural: le.' },
    { id: 'gd-artikel-bestimmt-x4', grammarId: 'g-artikel-bestimmt', type: 'cloze', promptDe: 'Artikel für „libro“:', sentenceIt: 'Dov’è ___ libro?', answer: 'il', choices: ['il', 'lo', 'la', 'l’'], explanationDe: 'Männlich vor normalem Konsonanten: il.' },
  ],
  'g-artikel-unbestimmt': [
    { id: 'gd-artikel-unbestimmt-x1', grammarId: 'g-artikel-unbestimmt', type: 'cloze', promptDe: 'Artikel für „studente“:', sentenceIt: 'È ___ studente.', answer: 'uno', choices: ['uno', 'un', 'una', 'un’'], explanationDe: 'Vor s + Konsonant: uno.' },
    { id: 'gd-artikel-unbestimmt-x2', grammarId: 'g-artikel-unbestimmt', type: 'cloze', promptDe: 'Artikel für „casa“:', sentenceIt: 'Cerco ___ casa.', answer: 'una', choices: ['una', 'un', 'uno', 'un’'], explanationDe: 'Weiblich vor Konsonant: una.' },
    { id: 'gd-artikel-unbestimmt-x3', grammarId: 'g-artikel-unbestimmt', type: 'cloze', promptDe: 'Artikel für „amico“ (männlich):', sentenceIt: 'Aspetto ___ amico.', answer: 'un', choices: ['un', 'un’', 'uno', 'una'], explanationDe: 'Männlich vor Vokal: un ohne Apostroph.' },
  ],
  'g-essere-avere': [
    { id: 'gd-essere-avere-x1', grammarId: 'g-essere-avere', type: 'cloze', promptDe: '„Wir sind aus Deutschland“:', sentenceIt: '___ tedeschi.', answer: 'Siamo', choices: ['Siamo', 'Abbiamo', 'Siete', 'Sono io'], explanationDe: 'essere: noi siamo.' },
    { id: 'gd-essere-avere-x2', grammarId: 'g-essere-avere', type: 'cloze', promptDe: '„Wie alt bist du?“ (avere):', sentenceIt: 'Quanti anni ___?', answer: 'hai', choices: ['hai', 'sei', 'ha', 'ho'], explanationDe: 'Das Alter steht mit avere.' },
    { id: 'gd-essere-avere-x3', grammarId: 'g-essere-avere', type: 'cloze', promptDe: '„Sie haben zwei Kinder“:', sentenceIt: '___ due figli.', answer: 'Hanno', choices: ['Hanno', 'Ha', 'Sono', 'Avete'], explanationDe: 'avere: loro hanno.' },
  ],
  'g-adjektive': [
    { id: 'gd-adjektive-x1', grammarId: 'g-adjektive', type: 'cloze', promptDe: '„Die Straßen sind lang“ (lungo):', sentenceIt: 'Le strade sono ___.', answer: 'lunghe', choices: ['lunghe', 'lunghi', 'lunga', 'lungo'], explanationDe: 'le strade: weiblich Plural.' },
    { id: 'gd-adjektive-x2', grammarId: 'g-adjektive', type: 'cloze', promptDe: '„Das Zimmer ist groß“:', sentenceIt: 'La camera è ___.', answer: 'grande', choices: ['grande', 'granda', 'grando', 'grandi'], explanationDe: 'Adjektive auf -e haben im Singular nur eine Form.' },
    { id: 'gd-adjektive-x3', grammarId: 'g-adjektive', type: 'cloze', promptDe: '„Die Jungen sind nett“ (gentile):', sentenceIt: 'I ragazzi sono ___.', answer: 'gentili', choices: ['gentili', 'gentile', 'gentile e', 'gentila'], explanationDe: '-e wird im Plural zu -i.' },
  ],
  'g-presente': [
    { id: 'gd-presente-x1', grammarId: 'g-presente', type: 'cloze', promptDe: 'scrivere für „voi“ (ihr):', sentenceIt: 'Voi ___ una lettera.', answer: 'scrivete', choices: ['scrivete', 'scrivate', 'scrivono', 'scriviamo'], explanationDe: '-ere: voi -ete.' },
    { id: 'gd-presente-x2', grammarId: 'g-presente', type: 'cloze', promptDe: 'dormire für „loro“:', sentenceIt: 'I bambini ___.', answer: 'dormono', choices: ['dormono', 'dormano', 'dorme', 'dormite'], explanationDe: '-ire: loro -ono.' },
    { id: 'gd-presente-x3', grammarId: 'g-presente', type: 'cloze', promptDe: 'finire (-isc-) für „tu“:', sentenceIt: 'A che ora ___?', answer: 'finisci', choices: ['finisci', 'fini', 'finisce', 'finite'], explanationDe: 'finire: tu finisci.' },
    { id: 'gd-presente-x4', grammarId: 'g-presente', type: 'cloze', promptDe: 'abitare für „lui“:', sentenceIt: 'Marco ___ a Torino.', answer: 'abita', choices: ['abita', 'abito', 'abiti', 'abitano'], explanationDe: '-are: lui -a.' },
  ],
  'g-unregel-a1': [
    { id: 'gd-unregel-a1-x1', grammarId: 'g-unregel-a1', type: 'cloze', promptDe: '„Woher kommt ihr?“ (venire):', sentenceIt: 'Da dove ___?', answer: 'venite', choices: ['venite', 'vengono', 'vieni', 'veniamo'], explanationDe: 'venire: voi venite.' },
    { id: 'gd-unregel-a1-x2', grammarId: 'g-unregel-a1', type: 'cloze', promptDe: '„Sie gehen ins Kino“ (andare):', sentenceIt: '___ al cinema.', answer: 'Vanno', choices: ['Vanno', 'Vano', 'Andano', 'Va'], explanationDe: 'andare: loro vanno.' },
    { id: 'gd-unregel-a1-x3', grammarId: 'g-unregel-a1', type: 'cloze', promptDe: '„Was macht ihr heute?“ (fare):', sentenceIt: 'Cosa ___ oggi?', answer: 'fate', choices: ['fate', 'fatte', 'fai', 'facete'], explanationDe: 'fare: voi fate.' },
  ],
  'g-modalverben': [
    { id: 'gd-modalverben-x1', grammarId: 'g-modalverben', type: 'cloze', promptDe: '„Willst du mitkommen?“ (volere):', sentenceIt: '___ venire con noi?', answer: 'Vuoi', choices: ['Vuoi', 'Vuole', 'Voglio', 'Voli'], explanationDe: 'volere: tu vuoi.' },
    { id: 'gd-modalverben-x2', grammarId: 'g-modalverben', type: 'cloze', promptDe: '„Ihr könnt hier parken“ (potere):', sentenceIt: '___ parcheggiare qui.', answer: 'Potete', choices: ['Potete', 'Possono', 'Podete', 'Potere'], explanationDe: 'potere: voi potete.' },
    { id: 'gd-modalverben-x3', grammarId: 'g-modalverben', type: 'builder', promptDe: 'Baue: „Wir wollen nicht warten.“', answer: 'Non vogliamo aspettare', chunks: ['Non', 'vogliamo', 'aspettare'], explanationDe: 'non steht vor dem Modalverb.' },
  ],
  'g-fragen-uhrzeit': [
    { id: 'gd-fragen-uhrzeit-x1', grammarId: 'g-fragen-uhrzeit', type: 'cloze', promptDe: '„Es ist ein Uhr“:', sentenceIt: '___ l’una.', answer: 'È', choices: ['È', 'Sono', 'Fa', 'Ha'], explanationDe: 'Nur bei l’una, mezzogiorno und mezzanotte steht è.' },
    { id: 'gd-fragen-uhrzeit-x2', grammarId: 'g-fragen-uhrzeit', type: 'cloze', promptDe: '„Um wie viel Uhr beginnt der Kurs?“', sentenceIt: 'A ___ ora comincia il corso?', answer: 'che', choices: ['che', 'quale', 'quando', 'quanta'], explanationDe: 'a che ora = um wie viel Uhr.' },
    { id: 'gd-fragen-uhrzeit-x3', grammarId: 'g-fragen-uhrzeit', type: 'cloze', promptDe: '„Warum lernst du Italienisch?“', sentenceIt: '___ studi l’italiano?', answer: 'Perché', choices: ['Perché', 'Quando', 'Chi', 'Quale'], explanationDe: 'warum = perché.' },
    { id: 'gd-fragen-uhrzeit-x4', grammarId: 'g-fragen-uhrzeit', type: 'cloze', promptDe: '„Wer ist das?“', sentenceIt: '___ è?', answer: 'Chi', choices: ['Chi', 'Che', 'Quale', 'Come'], explanationDe: 'wer = chi.' },
  ],
  'g-praepositionen': [
    { id: 'gd-praepositionen-x1', grammarId: 'g-praepositionen', type: 'cloze', promptDe: '„Ich gehe mit Anna aus“:', sentenceIt: 'Esco ___ Anna.', answer: 'con', choices: ['con', 'di', 'in', 'da'], explanationDe: 'mit = con.' },
    { id: 'gd-praepositionen-x2', grammarId: 'g-praepositionen', type: 'cloze', promptDe: '„Das Buch von Marco“:', sentenceIt: 'il libro ___ Marco', answer: 'di', choices: ['di', 'da', 'a', 'con'], explanationDe: 'Besitz: di.' },
    { id: 'gd-praepositionen-x3', grammarId: 'g-praepositionen', type: 'cloze', promptDe: '„Ein Geschenk für dich“:', sentenceIt: 'un regalo ___ te', answer: 'per', choices: ['per', 'di', 'in', 'su'], explanationDe: 'für = per.' },
    { id: 'gd-praepositionen-x4', grammarId: 'g-praepositionen', type: 'cloze', promptDe: '„Uns gefällt die Stadt“:', sentenceIt: 'Ci ___ la città.', answer: 'piace', choices: ['piace', 'piacciono', 'piaciamo', 'piaci'], explanationDe: 'Eine Sache: piace.' },
  ],
  'g-preposizioni-articolate': [
    { id: 'gd-preposizioni-articolate-x1', grammarId: 'g-preposizioni-articolate', type: 'cloze', promptDe: 'in + il frigorifero =', sentenceIt: 'Il latte è ___ frigorifero.', answer: 'nel', choices: ['nel', 'in', 'al', 'sul'], explanationDe: 'in + il = nel.' },
    { id: 'gd-preposizioni-articolate-x2', grammarId: 'g-preposizioni-articolate', type: 'cloze', promptDe: 'da + la stazione =', sentenceIt: 'Torno ___ stazione.', answer: 'dalla', choices: ['dalla', 'della', 'alla', 'nella'], explanationDe: 'da + la = dalla.' },
    { id: 'gd-preposizioni-articolate-x3', grammarId: 'g-preposizioni-articolate', type: 'cloze', promptDe: 'a + gli amici =', sentenceIt: 'Scrivo ___ amici.', answer: 'agli', choices: ['agli', 'ai', 'alle', 'negli'], explanationDe: 'a + gli = agli.' },
    { id: 'gd-preposizioni-articolate-x4', grammarId: 'g-preposizioni-articolate', type: 'cloze', promptDe: 'di + i bambini =', sentenceIt: 'la stanza ___ bambini', answer: 'dei', choices: ['dei', 'degli', 'delle', 'ai'], explanationDe: 'di + i = dei.' },
  ],
  'g-reflexive': [
    { id: 'gd-reflexive-x1', grammarId: 'g-reflexive', type: 'cloze', promptDe: '„Wann stehst du auf?“ (alzarsi):', sentenceIt: 'A che ora ti ___?', answer: 'alzi', choices: ['alzi', 'alza', 'alzo', 'alzate'], explanationDe: 'tu ti alzi.' },
    { id: 'gd-reflexive-x2', grammarId: 'g-reflexive', type: 'cloze', promptDe: '„Die Kinder waschen sich“:', sentenceIt: 'I bambini ___ lavano.', answer: 'si', choices: ['si', 'ci', 'li', 'vi'], explanationDe: 'loro: si.' },
    { id: 'gd-reflexive-x3', grammarId: 'g-reflexive', type: 'cloze', promptDe: '„Ihr zieht euch an“ (vestirsi):', sentenceIt: 'Voi ___ vestite.', answer: 'vi', choices: ['vi', 'ci', 'si', 'ti'], explanationDe: 'voi: vi.' },
  ],
  'g-passato-avere': [
    { id: 'gd-passato-avere-x1', grammarId: 'g-passato-avere', type: 'cloze', promptDe: '„Wir haben einen Brief geschrieben“:', sentenceIt: 'Abbiamo ___ una lettera.', answer: 'scritto', choices: ['scritto', 'scrivuto', 'scriveto', 'scritta'], explanationDe: 'scrivere: scritto.' },
    { id: 'gd-passato-avere-x2', grammarId: 'g-passato-avere', type: 'cloze', promptDe: '„Hast du die Schlüssel gesehen?“', sentenceIt: 'Hai ___ le chiavi?', answer: 'visto', choices: ['visto', 'veduta', 'vedo', 'vista'], explanationDe: 'vedere: visto, mit nachgestelltem Objekt ohne Angleichung.' },
    { id: 'gd-passato-avere-x3', grammarId: 'g-passato-avere', type: 'cloze', promptDe: '„Sie haben die Tür geöffnet“ (aprire):', sentenceIt: 'Hanno ___ la porta.', answer: 'aperto', choices: ['aperto', 'aprito', 'apperto', 'aperta'], explanationDe: 'aprire: aperto.' },
    { id: 'gd-passato-avere-x4', grammarId: 'g-passato-avere', type: 'cloze', promptDe: '„Ihr habt die Rechnung bezahlt“:', sentenceIt: '___ pagato il conto.', answer: 'Avete', choices: ['Avete', 'Siete', 'Hanno', 'Avevi'], explanationDe: 'avere: voi avete.' },
  ],
  'g-passato-essere': [
    { id: 'gd-passato-essere-x1', grammarId: 'g-passato-essere', type: 'cloze', promptDe: '„Die Mädchen sind geblieben“ (rimanere):', sentenceIt: 'Le ragazze sono ___ a casa.', answer: 'rimaste', choices: ['rimaste', 'rimasti', 'rimasto', 'rimanute'], explanationDe: 'Weiblich Plural: rimaste.' },
    { id: 'gd-passato-essere-x2', grammarId: 'g-passato-essere', type: 'cloze', promptDe: '„Mein Großvater ist 1940 geboren“:', sentenceIt: 'Mio nonno è ___ nel 1940.', answer: 'nato', choices: ['nato', 'nasciuto', 'nata', 'nascato'], explanationDe: 'nascere: nato.' },
    { id: 'gd-passato-essere-x3', grammarId: 'g-passato-essere', type: 'cloze', promptDe: '„Ist der Zug schon abgefahren?“', sentenceIt: 'Il treno ___ già partito?', answer: 'è', choices: ['è', 'ha', 'sta', 'sono'], explanationDe: 'partire bildet mit essere.' },
  ],
  'g-imperfetto': [
    { id: 'gd-imperfetto-x1', grammarId: 'g-imperfetto', type: 'cloze', promptDe: '„Als Kind wohnten wir auf dem Land“:', sentenceIt: 'Da bambini ___ in campagna.', answer: 'abitavamo', choices: ['abitavamo', 'abitiamo', 'abiteremo', 'abitavano'], explanationDe: 'noi: -avamo.' },
    { id: 'gd-imperfetto-x2', grammarId: 'g-imperfetto', type: 'cloze', promptDe: '„Es waren viele Leute da“ (la gente, Singular):', sentenceIt: 'C’___ molta gente.', answer: 'era', choices: ['era', 'erano', 'è', 'eravate'], explanationDe: 'la gente steht im Singular: c’era.' },
    { id: 'gd-imperfetto-x3', grammarId: 'g-imperfetto', type: 'cloze', promptDe: '„Sie tranken jeden Tag Tee“ (bere):', sentenceIt: '___ il tè ogni giorno.', answer: 'Bevevano', choices: ['Bevevano', 'Berevano', 'Bevano', 'Bevono'], explanationDe: 'bere: bevevano.' },
  ],
  'g-pp-vs-imp': [
    { id: 'gd-pp-vs-imp-x1', grammarId: 'g-pp-vs-imp', type: 'cloze', promptDe: '„Jeden Sommer fuhren wir ans Meer“ (Gewohnheit):', sentenceIt: 'Ogni estate ___ al mare.', answer: 'andavamo', choices: ['andavamo', 'siamo andati', 'andiamo', 'andremo'], explanationDe: 'Gewohnheit: Imperfetto.' },
    { id: 'gd-pp-vs-imp-x2', grammarId: 'g-pp-vs-imp', type: 'cloze', promptDe: '„Während wir aßen, ging plötzlich das Licht aus“:', sentenceIt: 'Mentre mangiavamo, ___ la luce.', answer: 'è andata via', choices: ['è andata via', 'andava via', 'va via', 'andrà via'], explanationDe: 'Plötzliches Ereignis: Passato prossimo.' },
    { id: 'gd-pp-vs-imp-x3', grammarId: 'g-pp-vs-imp', type: 'cloze', promptDe: '„Während sie kochte, hörte sie Radio“ (zwei parallele Handlungen):', sentenceIt: 'Mentre cucinava, ___ la radio.', answer: 'ascoltava', choices: ['ascoltava', 'ha ascoltato', 'ascolta', 'ascolterà'], explanationDe: 'Zwei parallele Handlungen: Imperfetto.' },
  ],
  'g-futuro': [
    { id: 'gd-futuro-x1', grammarId: 'g-futuro', type: 'cloze', promptDe: '„Nächste Woche werde ich Zeit haben“:', sentenceIt: 'La settimana prossima ___ tempo.', answer: 'avrò', choices: ['avrò', 'averò', 'ho avuto', 'avrà'], explanationDe: 'avere: avrò.' },
    { id: 'gd-futuro-x2', grammarId: 'g-futuro', type: 'cloze', promptDe: '„Sie werden mit dem Zug kommen“:', sentenceIt: '___ in treno.', answer: 'Verranno', choices: ['Verranno', 'Veniranno', 'Verrano', 'Vengono stati'], explanationDe: 'venire: verranno.' },
    { id: 'gd-futuro-x3', grammarId: 'g-futuro', type: 'cloze', promptDe: '„Er wird wohl zu Hause sein“ (Vermutung):', sentenceIt: '___ a casa.', answer: 'Sarà', choices: ['Sarà', 'Era', 'Fosse', 'Sarò'], explanationDe: 'Das Futur drückt auch eine Vermutung aus.' },
  ],
  'g-condizionale': [
    { id: 'gd-condizionale-x1', grammarId: 'g-condizionale', type: 'cloze', promptDe: '„Du solltest mehr schlafen“ (dovere):', sentenceIt: '___ dormire di più.', answer: 'Dovresti', choices: ['Dovresti', 'Devi stato', 'Dovrebbe', 'Dovevi'], explanationDe: 'Ratschlag: dovresti.' },
    { id: 'gd-condizionale-x2', grammarId: 'g-condizionale', type: 'cloze', promptDe: '„Würdet ihr mir helfen?“ (aiutare):', sentenceIt: 'Mi ___?', answer: 'aiutereste', choices: ['aiutereste', 'aiuteresti', 'aiuterete', 'aiutaste'], explanationDe: 'voi: -ereste.' },
    { id: 'gd-condizionale-x3', grammarId: 'g-condizionale', type: 'cloze', promptDe: '„Wir würden gern ausgehen“ (piacere):', sentenceIt: 'Ci ___ uscire.', answer: 'piacerebbe', choices: ['piacerebbe', 'piacerebbero', 'piaceremmo', 'piacerei'], explanationDe: 'uscire ist das Subjekt: 3. Person Singular.' },
  ],
  'g-pronomen-direkt': [
    { id: 'gd-pronomen-direkt-x1', grammarId: 'g-pronomen-direkt', type: 'cloze', promptDe: '„Die Zeitungen? Ich lese sie abends“:', sentenceIt: 'I giornali? ___ leggo la sera.', answer: 'Li', choices: ['Li', 'Le', 'Gli', 'Lo'], explanationDe: 'i giornali: männlich Plural li.' },
    { id: 'gd-pronomen-direkt-x2', grammarId: 'g-pronomen-direkt', type: 'cloze', promptDe: '„Die Schuhe? Ich probiere sie an“:', sentenceIt: 'Le scarpe? ___ provo.', answer: 'Le', choices: ['Le', 'Li', 'La', 'Gli'], explanationDe: 'le scarpe: weiblich Plural le.' },
    { id: 'gd-pronomen-direkt-x3', grammarId: 'g-pronomen-direkt', type: 'cloze', promptDe: '„Ich will ihn sehen“ (den Film):', sentenceIt: 'Voglio ___.', answer: 'vederlo', choices: ['vederlo', 'vedergli', 'lo vedere', 'vederla'], explanationDe: 'Beim Infinitiv wird das Pronomen angehängt.' },
  ],
  'g-pronomen-indirekt': [
    { id: 'gd-pronomen-indirekt-x1', grammarId: 'g-pronomen-indirekt', type: 'cloze', promptDe: '„Ich schreibe Paolo. Ich schreibe ihm“:', sentenceIt: '___ scrivo.', answer: 'Gli', choices: ['Gli', 'Lo', 'Le', 'Li'], explanationDe: 'ihm = gli.' },
    { id: 'gd-pronomen-indirekt-x2', grammarId: 'g-pronomen-indirekt', type: 'cloze', promptDe: '„Gefällt es dir?“', sentenceIt: '___ piace?', answer: 'Ti', choices: ['Ti', 'Te', 'Tu', 'Lo'], explanationDe: 'dir = ti.' },
    { id: 'gd-pronomen-indirekt-x3', grammarId: 'g-pronomen-indirekt', type: 'cloze', promptDe: '„Ich habe ihr Blumen geschenkt“ (Anna):', sentenceIt: '___ ho regalato dei fiori.', answer: 'Le', choices: ['Le', 'La', 'Gli lo', 'Lei'], explanationDe: 'ihr = le.' },
  ],
  'g-komparativ': [
    { id: 'gd-komparativ-x1', grammarId: 'g-komparativ', type: 'cloze', promptDe: '„Der Zug ist langsamer als das Flugzeug“:', sentenceIt: 'Il treno è più lento ___ aereo.', answer: 'dell’', choices: ['dell’', 'che l’', 'dal', 'come'], explanationDe: 'di + l’ = dell’.' },
    { id: 'gd-komparativ-x2', grammarId: 'g-komparativ', type: 'cloze', promptDe: '„Der höchste Berg Italiens“:', sentenceIt: 'la montagna ___ alta d’Italia', answer: 'più', choices: ['più', 'molto', 'la più', 'meglio'], explanationDe: 'Relativer Superlativ: la montagna più alta.' },
    { id: 'gd-komparativ-x3', grammarId: 'g-komparativ', type: 'cloze', promptDe: '„Weniger teuer als“:', sentenceIt: 'Questo è ___ caro di quello.', answer: 'meno', choices: ['meno', 'poco', 'più poco', 'minore'], explanationDe: 'weniger = meno.' },
  ],
  'g-konnektoren-a2': [
    { id: 'gd-konnektoren-a2-x1', grammarId: 'g-konnektoren-a2', type: 'cloze', promptDe: '„Als ich klein war …“', sentenceIt: '___ ero piccolo, giocavo fuori.', answer: 'Quando', choices: ['Quando', 'Se', 'Perciò', 'Dopo'], explanationDe: 'als (Vergangenheit) = quando.' },
    { id: 'gd-konnektoren-a2-x2', grammarId: 'g-konnektoren-a2', type: 'cloze', promptDe: '„Zuerst dusche ich, dann frühstücke ich“:', sentenceIt: 'Prima faccio la doccia, ___ faccio colazione.', answer: 'poi', choices: ['poi', 'perché', 'mentre', 'però'], explanationDe: 'dann = poi.' },
    { id: 'gd-konnektoren-a2-x3', grammarId: 'g-konnektoren-a2', type: 'cloze', promptDe: '„Wenn du Zeit hast, komm vorbei“:', sentenceIt: '___ hai tempo, passa da noi.', answer: 'Se', choices: ['Se', 'Ma', 'Quindi', 'Mentre'], explanationDe: 'wenn (Bedingung) = se.' },
  ],
  'g-imperativo': [
    { id: 'gd-imperativo-x1', grammarId: 'g-imperativo', type: 'cloze', promptDe: 'voi: „Kommt herein, Kinder!“ (entrare)', sentenceIt: '___, ragazzi!', answer: 'Entrate', choices: ['Entrate', 'Entrano', 'Entriate', 'Entra'], explanationDe: 'voi: wie das Präsens.' },
    { id: 'gd-imperativo-x2', grammarId: 'g-imperativo', type: 'cloze', promptDe: 'Lei: „Nehmen Sie die erste Straße rechts!“ (prendere)', sentenceIt: '___ la prima a destra.', answer: 'Prenda', choices: ['Prenda', 'Prendi', 'Prende', 'Prendere'], explanationDe: '-ere: Lei -a.' },
    { id: 'gd-imperativo-x3', grammarId: 'g-imperativo', type: 'cloze', promptDe: 'noi: „Gehen wir!“ (andare)', sentenceIt: '___!', answer: 'Andiamo', choices: ['Andiamo', 'Andate', 'Andiamoci via', 'Vadano'], explanationDe: 'noi: wie das Präsens.' },
    { id: 'gd-imperativo-x4', grammarId: 'g-imperativo', type: 'cloze', promptDe: 'voi verneint: „Lauft nicht!“ (correre)', sentenceIt: 'Non ___!', answer: 'correte', choices: ['correte', 'correre voi', 'corrano', 'corra'], explanationDe: 'voi verneint: non + Präsensform.' },
  ],
  'g-gerundio': [
    { id: 'gd-gerundio-x1', grammarId: 'g-gerundio', type: 'cloze', promptDe: '„Was machst du gerade?“', sentenceIt: 'Che cosa stai ___?', answer: 'facendo', choices: ['facendo', 'fando', 'farendo', 'fatto'], explanationDe: 'fare: facendo.' },
    { id: 'gd-gerundio-x2', grammarId: 'g-gerundio', type: 'cloze', promptDe: '„Ich habe gerade geschlafen, als …“', sentenceIt: '___ dormendo quando hai suonato.', answer: 'Stavo', choices: ['Stavo', 'Ero', 'Sono', 'Ho stato'], explanationDe: 'Vergangenheit: stavo + gerundio.' },
    { id: 'gd-gerundio-x3', grammarId: 'g-gerundio', type: 'cloze', promptDe: '„Sie trinken gerade etwas“ (bere):', sentenceIt: 'Stanno ___ qualcosa.', answer: 'bevendo', choices: ['bevendo', 'berendo', 'bevando', 'bevuto'], explanationDe: 'bere: bevendo.' },
  ],
  'g-trapassato': [
    { id: 'gd-trapassato-x1', grammarId: 'g-trapassato', type: 'cloze', promptDe: '„Sie waren schon abgereist“:', sentenceIt: '___ già partiti.', answer: 'Erano', choices: ['Erano', 'Avevano', 'Sono', 'Saranno'], explanationDe: 'partire: erano partiti.' },
    { id: 'gd-trapassato-x2', grammarId: 'g-trapassato', type: 'cloze', promptDe: '„Ich hatte ihn noch nie gesehen“:', sentenceIt: 'Non lo avevo mai ___.', answer: 'visto', choices: ['visto', 'vedere', 'vista', 'vedevo'], explanationDe: 'avevo visto.' },
    { id: 'gd-trapassato-x3', grammarId: 'g-trapassato', type: 'cloze', promptDe: '„Lisa war müde, weil sie wenig geschlafen hatte“:', sentenceIt: 'Lisa era stanca perché ___ poco.', answer: 'aveva dormito', choices: ['aveva dormito', 'ha dormito', 'dormiva stata', 'era dormita'], explanationDe: 'Vorzeitig in der Vergangenheit: Trapassato.' },
  ],
  'g-pronomi-kombi': [
    { id: 'gd-pronomi-kombi-x1', grammarId: 'g-pronomi-kombi', type: 'cloze', promptDe: '„Das Buch? Ich gebe es dir“:', sentenceIt: 'Il libro? ___ do.', answer: 'Te lo', choices: ['Te lo', 'Ti lo', 'Me lo', 'Te la'], explanationDe: 'ti + lo = te lo.' },
    { id: 'gd-pronomi-kombi-x2', grammarId: 'g-pronomi-kombi', type: 'cloze', promptDe: '„Die Fotos? Sie schickt sie uns“:', sentenceIt: 'Le foto? ___ manda.', answer: 'Ce le', choices: ['Ce le', 'Ci le', 'Ve le', 'Ce li'], explanationDe: 'ci + le = ce le.' },
    { id: 'gd-pronomi-kombi-x3', grammarId: 'g-pronomi-kombi', type: 'cloze', promptDe: '„Ich habe Marco die Schlüssel gegeben“ → Ich habe sie ihm gegeben:', sentenceIt: '___ ho date.', answer: 'Gliele', choices: ['Gliele', 'Gli le', 'Glieli', 'Le gli'], explanationDe: 'gli + le = gliele, in einem Wort.' },
  ],
  'g-relativ': [
    { id: 'gd-relativ-x1', grammarId: 'g-relativ', type: 'cloze', promptDe: '„Die Freunde, denen ich schreibe“:', sentenceIt: 'gli amici ___ cui scrivo', answer: 'a', choices: ['a', 'di', 'con', 'da'], explanationDe: 'scrivere a: a cui.' },
    { id: 'gd-relativ-x2', grammarId: 'g-relativ', type: 'cloze', promptDe: '„Der Grund, warum ich hier bin“:', sentenceIt: 'il motivo ___ cui sono qui', answer: 'per', choices: ['per', 'in', 'da', 'su'], explanationDe: 'il motivo per cui.' },
    { id: 'gd-relativ-x3', grammarId: 'g-relativ', type: 'cloze', promptDe: '„Das Haus, von dem ich dir erzählt habe“:', sentenceIt: 'la casa di ___ ti ho parlato', answer: 'cui', choices: ['cui', 'che', 'chi', 'quale'], explanationDe: 'Nach Präposition: cui.' },
  ],
  'g-indefinit': [
    { id: 'gd-indefinit-x1', grammarId: 'g-indefinit', type: 'cloze', promptDe: '„Möchtest du etwas trinken?“', sentenceIt: 'Vuoi bere ___?', answer: 'qualcosa', choices: ['qualcosa', 'qualcuno', 'qualche', 'nessuno'], explanationDe: 'etwas = qualcosa.' },
    { id: 'gd-indefinit-x2', grammarId: 'g-indefinit', type: 'cloze', promptDe: '„Ich kenne niemanden hier“:', sentenceIt: 'Non conosco ___ qui.', answer: 'nessuno', choices: ['nessuno', 'niente', 'qualcosa', 'ogni'], explanationDe: 'niemand = nessuno.' },
    { id: 'gd-indefinit-x3', grammarId: 'g-indefinit', type: 'cloze', promptDe: '„Jeder hat seine Meinung“:', sentenceIt: '___ ha la sua opinione.', answer: 'Ognuno', choices: ['Ognuno', 'Ogni', 'Tutti', 'Qualche'], explanationDe: 'Ohne Nomen: ognuno.' },
  ],
  'g-congiuntivo-pres': [
    { id: 'gd-congiuntivo-pres-x1', grammarId: 'g-congiuntivo-pres', type: 'cloze', promptDe: '„Ich hoffe, dass sie bald ankommen“ (arrivare):', sentenceIt: 'Spero che ___ presto.', answer: 'arrivino', choices: ['arrivino', 'arrivano', 'arrivi', 'arrivassero'], explanationDe: 'loro: -ino.' },
    { id: 'gd-congiuntivo-pres-x2', grammarId: 'g-congiuntivo-pres', type: 'cloze', promptDe: '„Ihr müsst es unbedingt machen“ (bisogna che + fare):', sentenceIt: 'Bisogna che voi lo ___.', answer: 'facciate', choices: ['facciate', 'fate', 'facciano', 'facciamo'], explanationDe: 'voi: facciate.' },
    { id: 'gd-congiuntivo-pres-x3', grammarId: 'g-congiuntivo-pres', type: 'cloze', promptDe: '„Ich will, dass du gehst“ (andare):', sentenceIt: 'Voglio che tu ___.', answer: 'vada', choices: ['vada', 'vai', 'va', 'andassi'], explanationDe: 'andare: che tu vada.' },
  ],
  'g-cong-vs-ind': [
    { id: 'gd-cong-vs-ind-x1', grammarId: 'g-cong-vs-ind', type: 'cloze', promptDe: '„Es ist sicher, dass er kommt“ (sichere Tatsache):', sentenceIt: 'È sicuro che ___ domani: ha già il biglietto.', answer: 'viene', choices: ['viene', 'venga lui', 'venisse', 'verrebbe'], explanationDe: 'Tatsache: Indikativ.' },
    { id: 'gd-cong-vs-ind-x2', grammarId: 'g-cong-vs-ind', type: 'cloze', promptDe: '„Meiner Meinung nach ist er müde“:', sentenceIt: 'Secondo me ___ stanco.', answer: 'è', choices: ['è', 'sia', 'fosse', 'essere'], explanationDe: 'secondo me steht mit dem Indikativ.' },
    { id: 'gd-cong-vs-ind-x3', grammarId: 'g-cong-vs-ind', type: 'cloze', promptDe: '„Es scheint, dass sie keine Zeit haben“:', sentenceIt: 'Sembra che non ___ tempo.', answer: 'abbiano', choices: ['abbiano', 'hanno', 'avranno', 'avevano'], explanationDe: 'sembra che: Congiuntivo.' },
  ],
  'g-condizionale-passato': [
    { id: 'gd-condizionale-passato-x1', grammarId: 'g-condizionale-passato', type: 'cloze', promptDe: '„Wir hätten mehr lernen müssen“:', sentenceIt: 'Avremmo ___ studiare di più.', answer: 'dovuto', choices: ['dovuto', 'dovere', 'dovuti a', 'dovremmo'], explanationDe: 'avremmo dovuto.' },
    { id: 'gd-condizionale-passato-x2', grammarId: 'g-condizionale-passato', type: 'cloze', promptDe: '„Sie wäre früher gegangen“:', sentenceIt: 'Lei ___ andata via prima.', answer: 'sarebbe', choices: ['sarebbe', 'avrebbe', 'era', 'sia'], explanationDe: 'andare bildet mit essere.' },
    { id: 'gd-condizionale-passato-x3', grammarId: 'g-condizionale-passato', type: 'cloze', promptDe: '„Ich hätte es nie gedacht“:', sentenceIt: 'Non l’___ mai pensato.', answer: 'avrei', choices: ['avrei', 'sarei', 'avessi', 'ho'], explanationDe: 'pensare bildet mit avere.' },
  ],
  'g-periodo-1-2': [
    { id: 'gd-periodo-1-2-x1', grammarId: 'g-periodo-1-2', type: 'cloze', promptDe: 'Typ 2: „… würde ich mehr reisen“:', sentenceIt: 'Se fossi ricco, ___ di più.', answer: 'viaggerei', choices: ['viaggerei', 'viaggerò', 'viaggiassi', 'viaggiavo'], explanationDe: 'Hauptsatz: Condizionale.' },
    { id: 'gd-periodo-1-2-x2', grammarId: 'g-periodo-1-2', type: 'cloze', promptDe: 'Typ 1: „Wenn es morgen regnet, bleiben wir zu Hause“ (Futur):', sentenceIt: 'Se domani pioverà, ___ a casa.', answer: 'resteremo', choices: ['resteremo', 'resteremmo', 'restassimo', 'restavamo'], explanationDe: 'Typ 1: Futur und Futur.' },
    { id: 'gd-periodo-1-2-x3', grammarId: 'g-periodo-1-2', type: 'cloze', promptDe: 'Typ 2: „Wenn wir ein Auto hätten“:', sentenceIt: 'Se ___ una macchina, verremmo.', answer: 'avessimo', choices: ['avessimo', 'avremmo', 'abbiamo', 'avevamo avuto'], explanationDe: 'se + Congiuntivo imperfetto, nie Condizionale.' },
  ],
  'g-si-impersonale': [
    { id: 'gd-si-impersonale-x1', grammarId: 'g-si-impersonale', type: 'cloze', promptDe: '„Hier isst man gut“:', sentenceIt: 'Qui si ___ bene.', answer: 'mangia', choices: ['mangia', 'mangiano', 'mangi', 'mangiare'], explanationDe: 'Ohne Nomen: 3. Person Singular.' },
    { id: 'gd-si-impersonale-x2', grammarId: 'g-si-impersonale', type: 'cloze', promptDe: '„In diesem Geschäft verkauft man Bücher“:', sentenceIt: 'In questo negozio si ___ libri.', answer: 'vendono', choices: ['vendono', 'vende', 'vendere', 'venduti'], explanationDe: 'libri ist Plural: vendono.' },
    { id: 'gd-si-impersonale-x3', grammarId: 'g-si-impersonale', type: 'cloze', promptDe: '„Wenn man müde ist …“', sentenceIt: 'Quando si è ___ …', answer: 'stanchi', choices: ['stanchi', 'stanco', 'stanca di', 'stancare'], explanationDe: 'Adjektive stehen nach si è im Plural.' },
  ],
  'g-konnektoren-b1': [
    { id: 'gd-konnektoren-b1-x1', grammarId: 'g-konnektoren-b1', type: 'cloze', promptDe: '„Du kannst gehen, vorausgesetzt dass du anrufst“:', sentenceIt: 'Puoi andare, ___ tu telefoni.', answer: 'purché', choices: ['purché', 'benché', 'tuttavia', 'perciò'], explanationDe: 'vorausgesetzt = purché + Congiuntivo.' },
    { id: 'gd-konnektoren-b1-x2', grammarId: 'g-konnektoren-b1', type: 'cloze', promptDe: '„Einerseits … andererseits“:', sentenceIt: 'Da una parte mi piace, ___ è caro.', answer: 'dall’altra', choices: ['dall’altra', 'd’altronde che', 'dall’inizio', 'perché no'], explanationDe: 'da una parte … dall’altra.' },
    { id: 'gd-konnektoren-b1-x3', grammarId: 'g-konnektoren-b1', type: 'cloze', promptDe: '„Trotz des Regens sind wir ausgegangen“:', sentenceIt: '___ la pioggia siamo usciti.', answer: 'Nonostante', choices: ['Nonostante', 'Benché', 'Affinché', 'Purché'], explanationDe: 'Vor einem Nomen: nonostante.' },
  ],
};
