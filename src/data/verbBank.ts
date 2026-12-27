import { VerbEntry, VerbPronoun } from '../types/italian';

type P6 = [string, string, string, string, string, string];
type P4 = [string, string, string, string];

function mkVerb(
  id: string,
  infinitive: string,
  meaningDe: string,
  level: VerbEntry['level'],
  irregular: boolean,
  pres: P6,
  aux: 'avere' | 'essere',
  participle: string,
  imp: P4,
  fut: P4,
  cond: P4,
  imper: [string, string, string],
  gerundio: string,
  congP: P4,
  congImp: [string, string, string],
  pr: [string, string],
  exampleIt: string,
  exampleDe: string,
): VerbEntry {
  const pMap = (a: P6): Record<VerbPronoun, string> => ({
    io: a[0], tu: a[1], lui_lei: a[2], noi: a[3], voi: a[4], loro: a[5],
  });
  const p4Map = (a: P4) => ({ io: a[0], tu: a[1], lui_lei: a[2], noi: a[3] });
  const ioAux = aux === 'avere' ? 'ho' : 'sono';
  const condAux = aux === 'avere' ? 'avrei' : 'sarei';
  const basePart = participle.split('/')[0];
  return {
    id,
    infinitive,
    meaningDe,
    level,
    irregular,
    presente: pMap(pres),
    passatoProssimo: { aux, participle, ioForm: `${ioAux} ${basePart}` },
    imperfetto: p4Map(imp),
    futuro: p4Map(fut),
    condizionale: p4Map(cond),
    imperativo: { tu: imper[0], lei: imper[1], noi: imper[2] },
    gerundio,
    congiuntivoPresente: p4Map(congP),
    condizionalePassatoIo: `${condAux} ${basePart}`,
    congiuntivoImperfetto: { io: congImp[0], lui_lei: congImp[1], noi: congImp[2] },
    passatoRemoto: { io: pr[0], lui_lei: pr[1] },
    exampleIt,
    exampleDe,
  };
}

/** Neben der Hauptform auch weibliche Partizipien und gleichwertige Nebenformen gelten lassen. */
export function getVerbAcceptedForms(verb: VerbEntry, form: string): string[] {
  const accepted = [form];
  if (verb.passatoProssimo.aux === 'essere' && form === verb.passatoProssimo.ioForm) {
    accepted.push(form.replace(/o$/, 'a'));
  }
  const variants: Record<string, string[]> = {
    dové: ['dovette'],
    poté: ['potette'],
    diede: ['dette'],
    devo: ['debbo'],
    devono: ['debbono'],
    debba: ['deva'],
  };
  return [...accepted, ...(variants[form] ?? [])];
}

export const VERB_BANK: VerbEntry[] = [
  // A1 (10)
  mkVerb('vb-essere', 'essere', 'sein', 'A1', true, ['sono', 'sei', 'è', 'siamo', 'siete', 'sono'], 'essere', 'stato/a', ['ero', 'eri', 'era', 'eravamo'], ['sarò', 'sarai', 'sarà', 'saremo'], ['sarei', 'saresti', 'sarebbe', 'saremmo'], ['sii', 'sia', 'siamo'], 'essendo', ['sia', 'sia', 'sia', 'siamo'], ['fossi', 'fosse', 'fossimo'], ['fui', 'fu'], 'Sono pronto per aprire il bar.', 'Ich bin bereit, die Kaffeebar zu öffnen.'),
  mkVerb('vb-avere', 'avere', 'haben', 'A1', true, ['ho', 'hai', 'ha', 'abbiamo', 'avete', 'hanno'], 'avere', 'avuto', ['avevo', 'avevi', 'aveva', 'avevamo'], ['avrò', 'avrai', 'avrà', 'avremo'], ['avrei', 'avresti', 'avrebbe', 'avremmo'], ['abbi', 'abbia', 'abbiamo'], 'avendo', ['abbia', 'abbia', 'abbia', 'abbiamo'], ['avessi', 'avesse', 'avessimo'], ['ebbi', 'ebbe'], 'Abbiamo latte d’avena e senza lattosio.', 'Wir haben Hafermilch und laktosefreie Milch.'),
  mkVerb('vb-fare', 'fare', 'machen / tun', 'A1', true, ['faccio', 'fai', 'fa', 'facciamo', 'fate', 'fanno'], 'avere', 'fatto', ['facevo', 'facevi', 'faceva', 'facevamo'], ['farò', 'farai', 'farà', 'faremo'], ['farei', 'faresti', 'farebbe', 'faremmo'], ['fai', 'faccia', 'facciamo'], 'facendo', ['faccia', 'faccia', 'faccia', 'facciamo'], ['facessi', 'facesse', 'facessimo'], ['feci', 'fece'], 'Faccio subito un cappuccino caldo.', 'Ich mache sofort einen warmen Cappuccino.'),
  mkVerb('vb-andare', 'andare', 'gehen / fahren', 'A1', true, ['vado', 'vai', 'va', 'andiamo', 'andate', 'vanno'], 'essere', 'andato/a', ['andavo', 'andavi', 'andava', 'andavamo'], ['andrò', 'andrai', 'andrà', 'andremo'], ['andrei', 'andresti', 'andrebbe', 'andremmo'], ['vai', 'vada', 'andiamo'], 'andando', ['vada', 'vada', 'vada', 'andiamo'], ['andassi', 'andasse', 'andassimo'], ['andai', 'andò'], 'Domani vado al mercato presto.', 'Morgen gehe ich früh auf den Markt.'),
  mkVerb('vb-venire', 'venire', 'kommen / kosten', 'A1', true, ['vengo', 'vieni', 'viene', 'veniamo', 'venite', 'vengono'], 'essere', 'venuto/a', ['venivo', 'venivi', 'veniva', 'venivamo'], ['verrò', 'verrai', 'verrà', 'verremo'], ['verrei', 'verresti', 'verrebbe', 'verremmo'], ['vieni', 'venga', 'veniamo'], 'venendo', ['venga', 'venga', 'venga', 'veniamo'], ['venissi', 'venisse', 'venissimo'], ['venni', 'venne'], 'Quanto viene in tutto?', 'Was macht das zusammen?'),
  mkVerb('vb-volere', 'volere', 'wollen / möchten', 'A1', true, ['voglio', 'vuoi', 'vuole', 'vogliamo', 'volete', 'vogliono'], 'avere', 'voluto', ['volevo', 'volevi', 'voleva', 'volevamo'], ['vorrò', 'vorrai', 'vorrà', 'vorremo'], ['vorrei', 'vorresti', 'vorrebbe', 'vorremmo'], ['vogli', 'voglia', 'vogliamo'], 'volendo', ['voglia', 'voglia', 'voglia', 'vogliamo'], ['volessi', 'volesse', 'volessimo'], ['volli', 'volle'], 'Vorrei un macchiato caldo, per favore.', 'Ich hätte gern einen warmen Macchiato, bitte.'),
  mkVerb('vb-potere', 'potere', 'können / dürfen', 'A1', true, ['posso', 'puoi', 'può', 'possiamo', 'potete', 'possono'], 'avere', 'potuto', ['potevo', 'potevi', 'poteva', 'potevamo'], ['potrò', 'potrai', 'potrà', 'potremo'], ['potrei', 'potresti', 'potrebbe', 'potremmo'], ['-', 'possa', 'possiamo'], 'potendo', ['possa', 'possa', 'possa', 'possiamo'], ['potessi', 'potesse', 'potessimo'], ['potei', 'poté'], 'Posso pagare con la carta?', 'Kann ich mit Karte zahlen?'),
  mkVerb('vb-dovere', 'dovere', 'müssen / sollen', 'A1', true, ['devo', 'devi', 'deve', 'dobbiamo', 'dovete', 'devono'], 'avere', 'dovuto', ['dovevo', 'dovevi', 'doveva', 'dovevamo'], ['dovrò', 'dovrai', 'dovrà', 'dovremo'], ['dovrei', 'dovresti', 'dovrebbe', 'dovremmo'], ['-', 'debba', 'dobbiamo'], 'dovendo', ['debba', 'debba', 'debba', 'dobbiamo'], ['dovessi', 'dovesse', 'dovessimo'], ['dovei', 'dové'], 'Oggi devo lavorare fino alle diciotto.', 'Heute muss ich bis achtzehn Uhr arbeiten.'),
  mkVerb('vb-bere', 'bere', 'trinken', 'A1', true, ['bevo', 'bevi', 'beve', 'beviamo', 'bevete', 'bevono'], 'avere', 'bevuto', ['bevevo', 'bevevi', 'beveva', 'bevevamo'], ['berrò', 'berrai', 'berrà', 'berremo'], ['berrei', 'berresti', 'berrebbe', 'berremmo'], ['bevi', 'beva', 'beviamo'], 'bevendo', ['beva', 'beva', 'beva', 'beviamo'], ['bevessi', 'bevesse', 'bevessimo'], ['bevvi', 'bevve'], 'Di mattina bevo sempre un caffè.', 'Morgens trinke ich immer einen Espresso.'),
  mkVerb('vb-prendere', 'prendere', 'nehmen / bestellen', 'A1', true, ['prendo', 'prendi', 'prende', 'prendiamo', 'prendete', 'prendono'], 'avere', 'preso', ['prendevo', 'prendevi', 'prendeva', 'prendevamo'], ['prenderò', 'prenderai', 'prenderà', 'prenderemo'], ['prenderei', 'prenderesti', 'prenderebbe', 'prenderemmo'], ['prendi', 'prenda', 'prendiamo'], 'prendendo', ['prenda', 'prenda', 'prenda', 'prendiamo'], ['prendessi', 'prendesse', 'prendessimo'], ['presi', 'prese'], 'Prendo un espresso al banco.', 'Ich nehme einen Espresso an der Theke.'),

  // A2 (10)
  mkVerb('vb-parlare', 'parlare', 'sprechen', 'A2', false, ['parlo', 'parli', 'parla', 'parliamo', 'parlate', 'parlano'], 'avere', 'parlato', ['parlavo', 'parlavi', 'parlava', 'parlavamo'], ['parlerò', 'parlerai', 'parlerà', 'parleremo'], ['parlerei', 'parleresti', 'parlerebbe', 'parleremmo'], ['parla', 'parli', 'parliamo'], 'parlando', ['parli', 'parli', 'parli', 'parliamo'], ['parlassi', 'parlasse', 'parlassimo'], ['parlai', 'parlò'], 'Sto imparando a parlare italiano.', 'Ich lerne gerade Italienisch sprechen.'),
  mkVerb('vb-lavorare', 'lavorare', 'arbeiten', 'A2', false, ['lavoro', 'lavori', 'lavora', 'lavoriamo', 'lavorate', 'lavorano'], 'avere', 'lavorato', ['lavoravo', 'lavoravi', 'lavorava', 'lavoravamo'], ['lavorerò', 'lavorerai', 'lavorerà', 'lavoreremo'], ['lavorerei', 'lavoreresti', 'lavorerebbe', 'lavoreremmo'], ['lavora', 'lavori', 'lavoriamo'], 'lavorando', ['lavori', 'lavori', 'lavori', 'lavoriamo'], ['lavorassi', 'lavorasse', 'lavorassimo'], ['lavorai', 'lavorò'], 'Lavoro al bar dei miei genitori.', 'Ich arbeite in der Kaffeebar meiner Eltern.'),
  mkVerb('vb-pagare', 'pagare', 'bezahlen', 'A2', false, ['pago', 'paghi', 'paga', 'paghiamo', 'pagate', 'pagano'], 'avere', 'pagato', ['pagavo', 'pagavi', 'pagava', 'pagavamo'], ['pagherò', 'pagherai', 'pagherà', 'pagheremo'], ['pagherei', 'pagheresti', 'pagherebbe', 'pagheremmo'], ['paga', 'paghi', 'paghiamo'], 'pagando', ['paghi', 'paghi', 'paghi', 'paghiamo'], ['pagassi', 'pagasse', 'pagassimo'], ['pagai', 'pagò'], 'Può pagare qui alla cassa.', 'Sie können hier an der Kasse zahlen.'),
  mkVerb('vb-preparare', 'preparare', 'zubereiten', 'A2', false, ['preparo', 'prepari', 'prepara', 'prepariamo', 'preparate', 'preparano'], 'avere', 'preparato', ['preparavo', 'preparavi', 'preparava', 'preparavamo'], ['preparerò', 'preparerai', 'preparerà', 'prepareremo'], ['preparerei', 'prepareresti', 'preparerebbe', 'prepareremmo'], ['prepara', 'prepari', 'prepariamo'], 'preparando', ['prepari', 'prepari', 'prepari', 'prepariamo'], ['preparassi', 'preparasse', 'preparassimo'], ['preparai', 'preparò'], 'Glielo preparo subito caldo.', 'Ich bereite es Ihnen sofort warm zu.'),
  mkVerb('vb-capire', 'capire', 'verstehen', 'A2', true, ['capisco', 'capisci', 'capisce', 'capiamo', 'capite', 'capiscono'], 'avere', 'capito', ['capivo', 'capivi', 'capiva', 'capivamo'], ['capirò', 'capirai', 'capirà', 'capiremo'], ['capirei', 'capiresti', 'capirebbe', 'capiremmo'], ['capisci', 'capisca', 'capiamo'], 'capendo', ['capisca', 'capisca', 'capisca', 'capiamo'], ['capissi', 'capisse', 'capissimo'], ['capii', 'capì'], 'Scusi, non ho capito bene.', 'Entschuldigung, ich habe es nicht gut verstanden.'),
  mkVerb('vb-preferire', 'preferire', 'bevorzugen', 'A2', true, ['preferisco', 'preferisci', 'preferisce', 'preferiamo', 'preferite', 'preferiscono'], 'avere', 'preferito', ['preferivo', 'preferivi', 'preferiva', 'preferivamo'], ['preferirò', 'preferirai', 'preferirà', 'preferiremo'], ['preferirei', 'preferiresti', 'preferirebbe', 'preferiremmo'], ['preferisci', 'preferisca', 'preferiamo'], 'preferendo', ['preferisca', 'preferisca', 'preferisca', 'preferiamo'], ['preferissi', 'preferisse', 'preferissimo'], ['preferii', 'preferì'], 'Preferisce il panino caldo o freddo?', 'Möchten Sie das Panino lieber warm oder kalt?'),
  mkVerb('vb-mangiare', 'mangiare', 'essen', 'A2', false, ['mangio', 'mangi', 'mangia', 'mangiamo', 'mangiate', 'mangiano'], 'avere', 'mangiato', ['mangiavo', 'mangiavi', 'mangiava', 'mangiavamo'], ['mangerò', 'mangerai', 'mangerà', 'mangeremo'], ['mangerei', 'mangeresti', 'mangerebbe', 'mangeremmo'], ['mangia', 'mangi', 'mangiamo'], 'mangiando', ['mangi', 'mangi', 'mangi', 'mangiamo'], ['mangiassi', 'mangiasse', 'mangiassimo'], ['mangiai', 'mangiò'], 'A pranzo mangio un tramezzino.', 'Mittags esse ich ein Tramezzino.'),
  mkVerb('vb-dormire', 'dormire', 'schlafen', 'A2', false, ['dormo', 'dormi', 'dorme', 'dormiamo', 'dormite', 'dormono'], 'avere', 'dormito', ['dormivo', 'dormivi', 'dormiva', 'dormivamo'], ['dormirò', 'dormirai', 'dormirà', 'dormiremo'], ['dormirei', 'dormiresti', 'dormirebbe', 'dormiremmo'], ['dormi', 'dorma', 'dormiamo'], 'dormendo', ['dorma', 'dorma', 'dorma', 'dormiamo'], ['dormissi', 'dormisse', 'dormissimo'], ['dormii', 'dormì'], 'Domenica dormo un po’ di più.', 'Sonntags schlafe ich etwas länger.'),
  mkVerb('vb-aprire', 'aprire', 'öffnen', 'A2', true, ['apro', 'apri', 'apre', 'apriamo', 'aprite', 'aprono'], 'avere', 'aperto', ['aprivo', 'aprivi', 'apriva', 'aprivamo'], ['aprirò', 'aprirai', 'aprirà', 'apriremo'], ['aprirei', 'apriresti', 'aprirebbe', 'apriremmo'], ['apri', 'apra', 'apriamo'], 'aprendo', ['apra', 'apra', 'apra', 'apriamo'], ['aprissi', 'aprisse', 'aprissimo'], ['aprii', 'aprì'], 'Apriamo alle sette di mattina.', 'Wir öffnen um sieben Uhr morgens.'),
  mkVerb('vb-chiudere', 'chiudere', 'schließen', 'A2', true, ['chiudo', 'chiudi', 'chiude', 'chiudiamo', 'chiudete', 'chiudono'], 'avere', 'chiuso', ['chiudevo', 'chiudevi', 'chiudeva', 'chiudevamo'], ['chiuderò', 'chiuderai', 'chiuderà', 'chiuderemo'], ['chiuderei', 'chiuderesti', 'chiuderebbe', 'chiuderemmo'], ['chiudi', 'chiuda', 'chiudiamo'], 'chiudendo', ['chiuda', 'chiuda', 'chiuda', 'chiudiamo'], ['chiudessi', 'chiudesse', 'chiudessimo'], ['chiusi', 'chiuse'], 'Chiudiamo alle diciotto.', 'Wir schließen um achtzehn Uhr.'),

  // B1 (10)
  mkVerb('vb-dire', 'dire', 'sagen', 'B1', true, ['dico', 'dici', 'dice', 'diciamo', 'dite', 'dicono'], 'avere', 'detto', ['dicevo', 'dicevi', 'diceva', 'dicevamo'], ['dirò', 'dirai', 'dirà', 'diremo'], ['direi', 'diresti', 'direbbe', 'diremmo'], ['di’', 'dica', 'diciamo'], 'dicendo', ['dica', 'dica', 'dica', 'diciamo'], ['dicessi', 'dicesse', 'dicessimo'], ['dissi', 'disse'], 'A dire il vero, hai ragione.', 'Ehrlich gesagt hast du recht.'),
  mkVerb('vb-vedere', 'vedere', 'sehen', 'B1', true, ['vedo', 'vedi', 'vede', 'vediamo', 'vedete', 'vedono'], 'avere', 'visto', ['vedevo', 'vedevi', 'vedeva', 'vedevamo'], ['vedrò', 'vedrai', 'vedrà', 'vedremo'], ['vedrei', 'vedresti', 'vedrebbe', 'vedremmo'], ['vedi', 'veda', 'vediamo'], 'vedendo', ['veda', 'veda', 'veda', 'vediamo'], ['vedessi', 'vedesse', 'vedessimo'], ['vidi', 'vide'], 'Non vedo l’ora di partire!', 'Ich kann es kaum erwarten loszufahren!'),
  mkVerb('vb-sapere', 'sapere', 'wissen / können', 'B1', true, ['so', 'sai', 'sa', 'sappiamo', 'sapete', 'sanno'], 'avere', 'saputo', ['sapevo', 'sapevi', 'sapeva', 'sapevamo'], ['saprò', 'saprai', 'saprà', 'sapremo'], ['saprei', 'sapresti', 'saprebbe', 'sapremmo'], ['sappi', 'sappia', 'sappiamo'], 'sapendo', ['sappia', 'sappia', 'sappia', 'sappiamo'], ['sapessi', 'sapesse', 'sapessimo'], ['seppi', 'seppe'], 'Non so se è ancora aperto.', 'Ich weiß nicht, ob es noch offen ist.'),
  mkVerb('vb-dare', 'dare', 'geben', 'B1', true, ['do', 'dai', 'dà', 'diamo', 'date', 'danno'], 'avere', 'dato', ['davo', 'davi', 'dava', 'davamo'], ['darò', 'darai', 'darà', 'daremo'], ['darei', 'daresti', 'darebbe', 'daremmo'], ['dai', 'dia', 'diamo'], 'dando', ['dia', 'dia', 'dia', 'diamo'], ['dessi', 'desse', 'dessimo'], ['diedi', 'diede'], 'Mi dai una mano?', 'Hilfst du mir kurz?'),
  mkVerb('vb-stare', 'stare', 'bleiben / gehen (Befinden)', 'B1', true, ['sto', 'stai', 'sta', 'stiamo', 'state', 'stanno'], 'essere', 'stato/a', ['stavo', 'stavi', 'stava', 'stavamo'], ['starò', 'starai', 'starà', 'staremo'], ['starei', 'staresti', 'starebbe', 'staremmo'], ['stai', 'stia', 'stiamo'], 'stando', ['stia', 'stia', 'stia', 'stiamo'], ['stessi', 'stesse', 'stessimo'], ['stetti', 'stette'], 'Sto preparando il suo caffè.', 'Ich bereite gerade Ihren Kaffee zu.'),
  mkVerb('vb-uscire', 'uscire', 'hinausgehen', 'B1', true, ['esco', 'esci', 'esce', 'usciamo', 'uscite', 'escono'], 'essere', 'uscito/a', ['uscivo', 'uscivi', 'usciva', 'uscivamo'], ['uscirò', 'uscirai', 'uscirà', 'usciremo'], ['uscirei', 'usciresti', 'uscirebbe', 'usciremmo'], ['esci', 'esca', 'usciamo'], 'uscendo', ['esca', 'esca', 'esca', 'usciamo'], ['uscissi', 'uscisse', 'uscissimo'], ['uscii', 'uscì'], 'Esco con gli amici stasera.', 'Ich gehe heute Abend mit Freunden aus.'),
  mkVerb('vb-scrivere', 'scrivere', 'schreiben', 'B1', true, ['scrivo', 'scrivi', 'scrive', 'scriviamo', 'scrivete', 'scrivono'], 'avere', 'scritto', ['scrivevo', 'scrivevi', 'scriveva', 'scrivevamo'], ['scriverò', 'scriverai', 'scriverà', 'scriveremo'], ['scriverei', 'scriveresti', 'scriverebbe', 'scriveremmo'], ['scrivi', 'scriva', 'scriviamo'], 'scrivendo', ['scriva', 'scriva', 'scriva', 'scriviamo'], ['scrivessi', 'scrivesse', 'scrivessimo'], ['scrissi', 'scrisse'], 'Le scrivo riguardo all’ordine.', 'Ich schreibe Ihnen bezüglich der Bestellung.'),
  mkVerb('vb-leggere', 'leggere', 'lesen', 'B1', true, ['leggo', 'leggi', 'legge', 'leggiamo', 'leggete', 'leggono'], 'avere', 'letto', ['leggevo', 'leggevi', 'leggeva', 'leggevamo'], ['leggerò', 'leggerai', 'leggerà', 'leggeremo'], ['leggerei', 'leggeresti', 'leggerebbe', 'leggeremmo'], ['leggi', 'legga', 'leggiamo'], 'leggendo', ['legga', 'legga', 'legga', 'leggiamo'], ['leggessi', 'leggesse', 'leggessimo'], ['lessi', 'lesse'], 'Ogni mattina legge il giornale al bar.', 'Jeden Morgen liest er die Zeitung in der Bar.'),
  mkVerb('vb-chiedere', 'chiedere', 'fragen / bitten um', 'B1', true, ['chiedo', 'chiedi', 'chiede', 'chiediamo', 'chiedete', 'chiedono'], 'avere', 'chiesto', ['chiedevo', 'chiedevi', 'chiedeva', 'chiedevamo'], ['chiederò', 'chiederai', 'chiederà', 'chiederemo'], ['chiederei', 'chiederesti', 'chiederebbe', 'chiederemmo'], ['chiedi', 'chieda', 'chiediamo'], 'chiedendo', ['chieda', 'chieda', 'chieda', 'chiediamo'], ['chiedessi', 'chiedesse', 'chiedessimo'], ['chiesi', 'chiese'], 'Chiedo scusa per il ritardo.', 'Ich entschuldige mich für die Verspätung.'),
  mkVerb('vb-scegliere', 'scegliere', 'auswählen', 'B1', true, ['scelgo', 'scegli', 'sceglie', 'scegliamo', 'scegliete', 'scelgono'], 'avere', 'scelto', ['sceglievo', 'sceglievi', 'sceglieva', 'sceglievamo'], ['sceglierò', 'sceglierai', 'sceglierà', 'sceglieremo'], ['sceglierei', 'sceglieresti', 'sceglierebbe', 'sceglieremmo'], ['scegli', 'scelga', 'scegliamo'], 'scegliendo', ['scelga', 'scelga', 'scelga', 'scegliamo'], ['scegliessi', 'scegliesse', 'scegliessimo'], ['scelsi', 'scelse'], 'Ho scelto il cornetto alla crema.', 'Ich habe das Vanillecreme-Croissant gewählt.'),

  // B2 (10)
  mkVerb('vb-tenere', 'tenere', 'halten / behalten', 'B2', true, ['tengo', 'tieni', 'tiene', 'teniamo', 'tenete', 'tengono'], 'avere', 'tenuto', ['tenevo', 'tenevi', 'teneva', 'tenevamo'], ['terrò', 'terrai', 'terrà', 'terremo'], ['terrei', 'terresti', 'terrebbe', 'terremmo'], ['tieni', 'tenga', 'teniamo'], 'tenendo', ['tenga', 'tenga', 'tenga', 'teniamo'], ['tenessi', 'tenesse', 'tenessimo'], ['tenni', 'tenne'], 'Ci tengo molto alla qualità.', 'Qualität ist mir sehr wichtig.'),
  mkVerb('vb-rimanere', 'rimanere', 'bleiben', 'B2', true, ['rimango', 'rimani', 'rimane', 'rimaniamo', 'rimanete', 'rimangono'], 'essere', 'rimasto/a', ['rimanevo', 'rimanevi', 'rimaneva', 'rimanevamo'], ['rimarrò', 'rimarrai', 'rimarrà', 'rimarremo'], ['rimarrei', 'rimarresti', 'rimarrebbe', 'rimarremmo'], ['rimani', 'rimanga', 'rimaniamo'], 'rimanendo', ['rimanga', 'rimanga', 'rimanga', 'rimaniamo'], ['rimanessi', 'rimanesse', 'rimanessimo'], ['rimasi', 'rimase'], 'È rimasto a bocca aperta.', 'Er war sprachlos.'),
  mkVerb('vb-mettere', 'mettere', 'stellen / legen / brauchen', 'B2', true, ['metto', 'metti', 'mette', 'mettiamo', 'mettete', 'mettono'], 'avere', 'messo', ['mettevo', 'mettevi', 'metteva', 'mettevamo'], ['metterò', 'metterai', 'metterà', 'metteremo'], ['metterei', 'metteresti', 'metterebbe', 'metteremmo'], ['metti', 'metta', 'mettiamo'], 'mettendo', ['metta', 'metta', 'metta', 'mettiamo'], ['mettessi', 'mettesse', 'mettessimo'], ['misi', 'mise'], 'Ci metto solo cinque minuti.', 'Ich brauche nur fünf Minuten.'),
  mkVerb('vb-rispondere', 'rispondere', 'antworten', 'B2', true, ['rispondo', 'rispondi', 'risponde', 'rispondiamo', 'rispondete', 'rispondono'], 'avere', 'risposto', ['rispondevo', 'rispondevi', 'rispondeva', 'rispondevamo'], ['risponderò', 'risponderai', 'risponderà', 'risponderemo'], ['risponderei', 'risponderesti', 'risponderebbe', 'risponderemmo'], ['rispondi', 'risponda', 'rispondiamo'], 'rispondendo', ['risponda', 'risponda', 'risponda', 'rispondiamo'], ['rispondessi', 'rispondesse', 'rispondessimo'], ['risposi', 'rispose'], 'Rispondo subito alla sua email.', 'Ich antworte sofort auf Ihre E-Mail.'),
  mkVerb('vb-proporre', 'proporre', 'vorschlagen', 'B2', true, ['propongo', 'proponi', 'propone', 'proponiamo', 'proponete', 'propongono'], 'avere', 'proposto', ['proponevo', 'proponevi', 'proponeva', 'proponevamo'], ['proporrò', 'proporrai', 'proporrà', 'proporremo'], ['proporrei', 'proporresti', 'proporrebbe', 'proporremmo'], ['proponi', 'proponga', 'proponiamo'], 'proponendo', ['proponga', 'proponga', 'proponga', 'proponiamo'], ['proponessi', 'proponesse', 'proponessimo'], ['proposi', 'propose'], 'Le propongo una soluzione semplice.', 'Ich schlage Ihnen eine einfache Lösung vor.'),
  mkVerb('vb-sostenere', 'sostenere', 'vertreten / unterstützen', 'B2', true, ['sostengo', 'sostieni', 'sostiene', 'sosteniamo', 'sostenete', 'sostengono'], 'avere', 'sostenuto', ['sostenevo', 'sostenevi', 'sosteneva', 'sostenevamo'], ['sosterrò', 'sosterrai', 'sosterrà', 'sosterremo'], ['sosterrei', 'sosterresti', 'sosterrebbe', 'sosterremmo'], ['sostieni', 'sostenga', 'sosteniamo'], 'sostenendo', ['sostenga', 'sostenga', 'sostenga', 'sosteniamo'], ['sostenessi', 'sostenesse', 'sostenessimo'], ['sostenni', 'sostenne'], 'Sostengo questa iniziativa locale.', 'Ich unterstütze diese lokale Initiative.'),
  mkVerb('vb-riconoscere', 'riconoscere', 'erkennen / anerkennen', 'B2', true, ['riconosco', 'riconosci', 'riconosce', 'riconosciamo', 'riconoscete', 'riconoscono'], 'avere', 'riconosciuto', ['riconoscevo', 'riconoscevi', 'riconosceva', 'riconoscevamo'], ['riconoscerò', 'riconoscerai', 'riconoscerà', 'riconosceremo'], ['riconoscerei', 'riconosceresti', 'riconoscerebbe', 'riconosceremmo'], ['riconosci', 'riconosca', 'riconosciamo'], 'riconoscendo', ['riconosca', 'riconosca', 'riconosca', 'riconosciamo'], ['riconoscessi', 'riconoscesse', 'riconoscessimo'], ['riconobbi', 'riconobbe'], 'Ho riconosciuto subito il suo profumo.', 'Ich habe den Duft sofort erkannt.'),
  mkVerb('vb-decidere', 'decidere', 'entscheiden', 'B2', true, ['decido', 'decidi', 'decide', 'decidiamo', 'decidete', 'decidono'], 'avere', 'deciso', ['decidevo', 'decidevi', 'decideva', 'decidevamo'], ['deciderò', 'deciderai', 'deciderà', 'decideremo'], ['deciderei', 'decideresti', 'deciderebbe', 'decideremmo'], ['decidi', 'decida', 'decidiamo'], 'decidendo', ['decida', 'decida', 'decida', 'decidiamo'], ['decidessi', 'decidesse', 'decidessimo'], ['decisi', 'decise'], 'Abbiamo deciso di ampliare il menu.', 'Wir haben beschlossen, die Karte zu erweitern.'),
  mkVerb('vb-offrire', 'offrire', 'anbieten / ausgeben', 'B2', true, ['offro', 'offri', 'offre', 'offriamo', 'offrite', 'offrono'], 'avere', 'offerto', ['offrivo', 'offrivi', 'offriva', 'offrivamo'], ['offrirò', 'offrirai', 'offrirà', 'offriremo'], ['offrirei', 'offriresti', 'offrirebbe', 'offriremmo'], ['offri', 'offra', 'offriamo'], 'offrendo', ['offra', 'offra', 'offra', 'offriamo'], ['offrissi', 'offrisse', 'offrissimo'], ['offrii', 'offrì'], 'Questo caffè lo offre la casa.', 'Dieser Kaffee geht aufs Haus.'),
  mkVerb('vb-riuscire', 'riuscire', 'schaffen / gelingen', 'B2', true, ['riesco', 'riesci', 'riesce', 'riusciamo', 'riuscite', 'riescono'], 'essere', 'riuscito/a', ['riuscivo', 'riuscivi', 'riusciva', 'riuscivamo'], ['riuscirò', 'riuscirai', 'riuscirà', 'riusciremo'], ['riuscirei', 'riusciresti', 'riuscirebbe', 'riusciremmo'], ['riesci', 'riesca', 'riusciamo'], 'riuscendo', ['riesca', 'riesca', 'riesca', 'riusciamo'], ['riuscissi', 'riuscisse', 'riuscissimo'], ['riuscii', 'riuscì'], 'Riesco a parlare con molta sicurezza.', 'Es gelingt mir, sehr sicher zu sprechen.'),
];
