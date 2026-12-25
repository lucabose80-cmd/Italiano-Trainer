import { ModuleMeta } from '../types/italian';

export const MODULES: ModuleMeta[] = [
  {
    id: 'm1-begrussung',
    title: 'Begrüßung & Vorstellen',
    subtitle: 'Ciao, Buongiorno & Lei/tu',
    level: 'A1',
    track: 'fundament',
    description: 'Höflich begrüßen, verabschieden, sich vorstellen und sicher zwischen Sie (Lei) und Du (tu) unterscheiden.',
  },
  {
    id: 'm2-kaffee-basis',
    title: 'Kaffeebar: Espresso & Milch',
    subtitle: 'Al banco, macchiato & schiuma',
    level: 'A1',
    track: 'kaffeebar',
    description: 'Alle wichtigen Kaffeespezialitäten, Milchalternativen, Temperaturen und ob hier oder zum Mitnehmen.',
  },
  {
    id: 'm3-zahlen-kasse',
    title: 'Zahlen, Preise & Kasse',
    subtitle: 'Quanto viene? & Trinkgeld',
    level: 'A1',
    track: 'kaffeebar',
    description: 'Preise verstehen und nennen, Uhrzeiten, Kartenzahlung, Wechselgeld und höfliches Verabschieden.',
  },
  {
    id: 'm4-gebaeck-allergene',
    title: 'Gebäck, Snacks & Allergene',
    subtitle: 'Senza lattosio & glutine',
    level: 'A1',
    track: 'kaffeebar',
    description: 'Cornetti, Panini, Kuchen, Sonderwünsche und klare Antworten zu Unverträglichkeiten.',
  },
  {
    id: 'm5-alltag-freizeit',
    title: 'Alltag & Freizeit',
    subtitle: 'Wochentage, Familie & Hobbys',
    level: 'A1',
    track: 'fundament',
    description: 'Über den Tagesablauf, Familie, Arbeit und freie Zeit sprechen.',
  },
  {
    id: 'm6-essen-einkaufen',
    title: 'Essen, Trinken & Einkaufen',
    subtitle: 'Bestellen & nachfragen',
    level: 'A2',
    track: 'fundament',
    description: 'Im Restaurant, auf dem Markt und beim Einkaufen sicher auftreten und Mengen nennen.',
  },
  {
    id: 'm7-smalltalk-gaeste',
    title: 'Smalltalk mit Gästen',
    subtitle: 'Wetter, Wochenende & Komplimente',
    level: 'A2',
    track: 'smalltalk',
    description: 'Kurze, natürliche Gespräche mit Stammkunden: Wetter, Pläne, Empfehlungen und nette Rückfragen.',
  },
  {
    id: 'm8-reklamation-service',
    title: 'Reklamation & Service-Profis',
    subtitle: 'Höflich klären & lösen',
    level: 'A2',
    track: 'kaffeebar',
    description: 'Wenn etwas fehlt, zu kalt ist oder falsch gebracht wurde: ruhig, herzlich und souverän reagieren.',
  },
  {
    id: 'm9-reisen-wetter',
    title: 'Wetter, Urlaub & Reisen',
    subtitle: 'Unterwegs & Geschichten',
    level: 'A2',
    track: 'smalltalk',
    description: 'Über Reisen, das Wetter und das letzte Wochenende plaudern — perfekt für das Café.',
  },
  {
    id: 'm10-meinungen-b1',
    title: 'Meinungen & Empfehlungen',
    subtitle: 'Secondo me & discussione',
    level: 'B1',
    track: 'smalltalk',
    description: 'Eigene Ansichten begründen, Empfehlungen aussprechen und Rückfragen flüssig beantworten.',
  },
  {
    id: 'm11-verben-zeiten',
    title: 'Verben & Zeiten',
    subtitle: 'Presente, Passato & Futuro',
    level: 'A2',
    track: 'grammatik',
    description: 'Die wichtigsten Zeiten im Alltag aktiv beherrschen — inkl. Imperfetto und höflichem Condizionale.',
  },
  {
    id: 'm12-grammatik-b1',
    title: 'B1-Feinschliff & Satzbau',
    subtitle: 'Pronomen & Konnektoren',
    level: 'B1',
    track: 'grammatik',
    description: 'Objektpronomen (lo/la/ne/glielo), höfliche Bitten und natürliche B1-Verbindungswörter.',
  },
];

export function getModuleById(id: string): ModuleMeta | undefined {
  return MODULES.find((m) => m.id === id);
}
