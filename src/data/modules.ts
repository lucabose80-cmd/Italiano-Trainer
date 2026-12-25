import { ModuleMeta } from '../types/italian';

export const MODULES: ModuleMeta[] = [
  // Stufe A1 (6 Module)
  {
    id: 'a1-begrussung',
    title: 'Begrüßung & Vorstellen',
    subtitle: 'Ciao, Buongiorno & Lei/tu',
    level: 'A1',
    track: 'fundament',
    description: 'Höflich begrüßen, verabschieden, sich vorstellen und sicher zwischen Sie (Lei) und Du (tu) unterscheiden.',
  },
  {
    id: 'a1-kaffee-basis',
    title: 'Kaffeebar: Espresso & Milch',
    subtitle: 'Al banco, macchiato & schiuma',
    level: 'A1',
    track: 'kaffeebar',
    description: 'Alle wichtigen Kaffeespezialitäten, Milchalternativen, Temperaturen und ob hier oder zum Mitnehmen.',
  },
  {
    id: 'a1-zahlen-kasse',
    title: 'Zahlen, Uhrzeit & Kasse',
    subtitle: '0–1000, Quanto viene? & Bon',
    level: 'A1',
    track: 'kaffeebar',
    description: 'Zahlen, Preise, Uhrzeiten, Wochentage, Monate, Kartenzahlung, Wechselgeld und Trinkgeld.',
  },
  {
    id: 'a1-gebaeck-allergene',
    title: 'Gebäck, Snacks & Allergene',
    subtitle: 'Senza lattosio & glutine',
    level: 'A1',
    track: 'kaffeebar',
    description: 'Cornetti, Panini, Kuchen, Getränke, Sonderwünsche und klare Antworten zu Unverträglichkeiten.',
  },
  {
    id: 'a1-alltag-familie',
    title: 'Alltag, Familie & Zuhause',
    subtitle: 'Tagesablauf, Räume & Adjektive',
    level: 'A1',
    track: 'fundament',
    description: 'Über Familie, Wohnung, Farben, Tagesablauf und einfache Vorlieben sprechen.',
  },
  {
    id: 'a1-einkaufen-unterwegs',
    title: 'Essen, Einkaufen & Weg',
    subtitle: 'Supermarkt, Restaurant & Orte',
    level: 'A1',
    track: 'fundament',
    description: 'Lebensmittel, Einkaufen, wichtige Orte in der Stadt und einfache Wegbeschreibungen.',
  },

  // Stufe A2 (6 Module)
  {
    id: 'a2-smalltalk-gaeste',
    title: 'Smalltalk mit Gästen',
    subtitle: 'Stammkunden, Komplimente & Tipps',
    level: 'A2',
    track: 'smalltalk',
    description: 'Natürliche Gespräche mit Gästen und Stammkunden: Wochenende, Pläne, Empfehlungen und Rückfragen.',
  },
  {
    id: 'a2-reklamation-service',
    title: 'Reklamation & Service-Profis',
    subtitle: 'Höflich klären & lösen',
    level: 'A2',
    track: 'kaffeebar',
    description: 'Wenn etwas fehlt, kalt ist oder falsch gebracht wurde: ruhig, herzlich und souverän reagieren.',
  },
  {
    id: 'a2-wetter-reisen',
    title: 'Wetter, Urlaub & Reisen',
    subtitle: 'Unterwegs, Zug & Hotel',
    level: 'A2',
    track: 'smalltalk',
    description: 'Über Jahreszeiten, Wetter, Reisen, Bahnhof, Hotel und Erlebnisse plaudern.',
  },
  {
    id: 'a2-vergangenheit',
    title: 'Vergangenheit erzählen',
    subtitle: 'Passato prossimo & Imperfetto',
    level: 'A2',
    track: 'grammatik',
    description: 'Gestern, letztes Wochenende und früher: Handlungen und Gewohnheiten sicher ausdrücken.',
  },
  {
    id: 'a2-hoeflichkeit-zukunft',
    title: 'Höflichkeit, Pläne & Zukunft',
    subtitle: 'Condizionale & Futuro',
    level: 'A2',
    track: 'grammatik',
    description: 'Mit vorrei/potrebbe höflich bitten und mit Futuro über morgen und nächste Woche sprechen.',
  },
  {
    id: 'a2-meinung-alltag',
    title: 'Meinungen, Gesundheit & Alltag',
    subtitle: 'Vergleiche, Termine & Konnektoren',
    level: 'A2',
    track: 'smalltalk',
    description: 'Eigene Ansichten einfach begründen, Gefühle beschreiben, Vergleiche ziehen und Sätze verbinden.',
  },
];

export function getModuleById(id: string): ModuleMeta | undefined {
  return MODULES.find((m) => m.id === id);
}
