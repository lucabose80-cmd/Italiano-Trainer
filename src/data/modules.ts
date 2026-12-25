import { ModuleMeta } from '../types/italian';

export const MODULES: ModuleMeta[] = [
  // A1 (6 Module)
  { id: 'a1-begrussung', title: 'Begrüßung & Vorstellen', subtitle: 'Ciao, Buongiorno & Lei/tu', level: 'A1', track: 'fundament', description: 'Höflich begrüßen, verabschieden, sich vorstellen und sicher zwischen Sie (Lei) und Du (tu) unterscheiden.' },
  { id: 'a1-kaffee-basis', title: 'Kaffeebar: Espresso & Milch', subtitle: 'Al banco, macchiato & schiuma', level: 'A1', track: 'kaffeebar', description: 'Alle wichtigen Kaffeespezialitäten, Milchalternativen, Temperaturen und ob hier oder zum Mitnehmen.' },
  { id: 'a1-zahlen-kasse', title: 'Zahlen, Uhrzeit & Kasse', subtitle: '0–1000, Quanto viene? & Bon', level: 'A1', track: 'kaffeebar', description: 'Zahlen, Preise, Uhrzeiten, Wochentage, Monate, Kartenzahlung, Wechselgeld und Trinkgeld.' },
  { id: 'a1-gebaeck-allergene', title: 'Gebäck, Snacks & Allergene', subtitle: 'Senza lattosio & glutine', level: 'A1', track: 'kaffeebar', description: 'Cornetti, Panini, Kuchen, Getränke, Sonderwünsche und klare Antworten zu Unverträglichkeiten.' },
  { id: 'a1-alltag-familie', title: 'Alltag, Familie & Zuhause', subtitle: 'Tagesablauf, Räume & Adjektive', level: 'A1', track: 'fundament', description: 'Über Familie, Wohnung, Farben, Tagesablauf und einfache Vorlieben sprechen.' },
  { id: 'a1-einkaufen-unterwegs', title: 'Essen, Einkaufen & Weg', subtitle: 'Supermarkt, Restaurant & Orte', level: 'A1', track: 'fundament', description: 'Lebensmittel, Einkaufen, wichtige Orte in der Stadt und einfache Wegbeschreibungen.' },

  // A2 (6 Module)
  { id: 'a2-smalltalk-gaeste', title: 'Smalltalk mit Gästen', subtitle: 'Stammkunden, Komplimente & Tipps', level: 'A2', track: 'smalltalk', description: 'Natürliche Gespräche mit Gästen und Stammkunden: Wochenende, Pläne, Empfehlungen und Rückfragen.' },
  { id: 'a2-reklamation-service', title: 'Reklamation & Service-Profis', subtitle: 'Höflich klären & lösen', level: 'A2', track: 'kaffeebar', description: 'Wenn etwas fehlt, kalt ist oder falsch gebracht wurde: ruhig, herzlich und souverän reagieren.' },
  { id: 'a2-wetter-reisen', title: 'Wetter, Urlaub & Reisen', subtitle: 'Unterwegs, Zug & Hotel', level: 'A2', track: 'smalltalk', description: 'Über Jahreszeiten, Wetter, Reisen, Bahnhof, Hotel und Erlebnisse plaudern.' },
  { id: 'a2-vergangenheit', title: 'Vergangenheit erzählen', subtitle: 'Passato prossimo & Imperfetto', level: 'A2', track: 'grammatik', description: 'Gestern, letztes Wochenende und früher: Handlungen und Gewohnheiten sicher ausdrücken.' },
  { id: 'a2-hoeflichkeit-zukunft', title: 'Höflichkeit, Pläne & Zukunft', subtitle: 'Condizionale & Futuro', level: 'A2', track: 'grammatik', description: 'Mit vorrei/potrebbe höflich bitten und mit Futuro über morgen und nächste Woche sprechen.' },
  { id: 'a2-gesundheit-alltag', title: 'Gesundheit, Freizeit & Alltag', subtitle: 'Termine, Vergleiche & Gefühle', level: 'A2', track: 'smalltalk', description: 'Eigene Ansichten einfach begründen, Gefühle und Arzttermine beschreiben, Vergleiche ziehen.' },

  // B1 (6 Module)
  { id: 'b1-meinungen-diskussion', title: 'Meinungen & Diskussionen', subtitle: 'Argumentieren & widersprechen', level: 'B1', track: 'smalltalk', description: 'Standpunkte klar vertreten, höflich zustimmen oder widersprechen und Gründe darlegen.' },
  { id: 'b1-arbeit-gastronomie', title: 'Arbeit, Team & Kaffeebar-Leitung', subtitle: 'Schichten, Lieferanten & Rechnungen', level: 'B1', track: 'kaffeebar', description: 'Berufsalltag im Café: Dienstpläne, Bestellungen beim Lieferanten, Qualität und Teamabsprachen.' },
  { id: 'b1-kultur-medien', title: 'Kultur, Medien & Gesellschaft', subtitle: 'Nachrichten, Film & Freizeit', level: 'B1', track: 'smalltalk', description: 'Über italienische Kultur, Filme, Bücher, soziale Medien und aktuelle Themen sprechen.' },
  { id: 'b1-erzaehlen-zeiten', title: 'Flüssig erzählen (Zeiten)', subtitle: 'Trapassato, Gerundio & Imperativo', level: 'B1', track: 'grammatik', description: 'Vorvergangenheit, Verlaufsformen, Aufforderungen und flüssige Erzählstrukturen.' },
  { id: 'b1-pronomi-satzbau', title: 'Pronomen & Relativsätze', subtitle: 'glielo, me ne, che & cui', level: 'B1', track: 'grammatik', description: 'Kombinierte Objektpronomen, Relativ- und Indefinitpronomen für natürlichen Satzbau.' },
  { id: 'b1-congiuntivo-einstieg', title: 'Congiuntivo-Einstieg & B1-Sätze', subtitle: 'Penso che sia… & Hypothesen', level: 'B1', track: 'grammatik', description: 'Den italienischen Konjunktiv bei Meinungen, Wünschen und Bedingungen sicher anwenden.' },

  // B2 (6 Module)
  { id: 'b2-nuancen-rhetorik', title: 'Nuancen & Diplomatie', subtitle: 'Höflich abwägen & überzeugen', level: 'B2', track: 'smalltalk', description: 'Feine Bedeutungsunterschiede, diplomatische Einwände und souveräne Gesprächsführung.' },
  { id: 'b2-hypothesen-konjunktiv', title: 'Hypothesen & Konjunktiv-Profi', subtitle: 'Periodo ipotetico & Zeitenfolge', level: 'B2', track: 'grammatik', description: 'Alle drei Bedingungssätze, Congiuntivo imperfetto/trapassato und Concordanza dei tempi.' },
  { id: 'b2-passiv-indirekt', title: 'Passiv & Indirekte Rede', subtitle: 'essere/venire & Discorso indiretto', level: 'B2', track: 'grammatik', description: 'Sachlich formulieren, Berichte wiedergeben und formelle Texte präzise verstehen.' },
  { id: 'b2-wirtschaft-gesellschaft', title: 'Wirtschaft, Tourismus & Nachhaltigkeit', subtitle: 'Kaffeebar-Trends & Business', level: 'B2', track: 'kaffeebar', description: 'Fachbegriffe für Gastronomie-Management, Nachhaltigkeit, Fairness, Tourismus und Wirtschaft.' },
  { id: 'b2-redewendungen-idiome', title: 'Redewendungen & Idiome', subtitle: 'Modi di dire aus dem echten Leben', level: 'B2', track: 'smalltalk', description: 'Authentische italienische Sprichwörter, Metaphern und Pronominalverben (farcela, cavarsela).' },
  { id: 'b2-feinschliff-texte', title: 'Stilistik, Formell & Texte', subtitle: 'Register, Passato remoto & Konnektoren', level: 'B2', track: 'grammatik', description: 'Sicheres Umschalten zwischen lockerem und formellem Stil sowie Verständnis von Passato remoto.' },
];

export function getModuleById(id: string): ModuleMeta | undefined {
  return MODULES.find((m) => m.id === id);
}
