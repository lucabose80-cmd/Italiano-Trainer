import { ORDER_MODIFIERS } from '../data/defaultCafeMenu';
import {
  CafeMenuItem,
  CoreCefrLevel,
  OrderExercise,
  OrderLine,
  OrderModifier,
  OrderPlace,
} from '../types/italian';

const PLACE_LABELS: Record<OrderPlace, { it: string; de: string }> = {
  al_banco: { it: 'al banco', de: 'An der Theke' },
  al_tavolo: { it: 'al tavolo', de: 'Am Tisch' },
  da_portare_via: { it: 'da portare via', de: 'Zum Mitnehmen' },
};

const GREETINGS = ['Buongiorno!', 'Buonasera!', 'Salve!', 'Ciao!'];

export function formatEur(amount: number): string {
  return `${amount.toFixed(2).replace('.', ',')} €`;
}

export function getPlaceLabel(place: OrderPlace): { it: string; de: string } {
  return PLACE_LABELS[place];
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateOrderExercise(
  menu: CafeMenuItem[],
  difficulty: CoreCefrLevel = 'A1',
): OrderExercise {
  const active = menu.filter((m) => m.active);
  const pool = active.length > 0 ? active : menu;
  const coffees = pool.filter((m) => m.category === 'kaffee');
  const extras = pool.filter((m) => m.category === 'gebaeck' || m.category === 'snack');

  const firstItem = coffees.length > 0 ? pickRandom(coffees) : pickRandom(pool);
  const lines: OrderLine[] = [];

  const firstMods: OrderModifier[] = [];
  const modChance = difficulty === 'A1' ? 0.55 : 0.85;
  if (firstItem.category === 'kaffee' && Math.random() < modChance) {
    const a1Mods = ['latte-avena', 'senza-lattosio', 'decaffeinato'];
    const allowed = ORDER_MODIFIERS.filter((mod) => {
      if (difficulty === 'A1' && !a1Mods.includes(mod.id)) return false;
      return firstItem.nameIt.includes('cappuccino') || firstItem.nameIt.includes('macchiato')
        ? mod.id !== 'senza-glutine'
        : mod.id === 'decaffeinato' || mod.id === 'molto-caldo';
    });
    if (allowed.length > 0) {
      firstMods.push(pickRandom(allowed));
    }
  }
  lines.push({ item: firstItem, modifiers: firstMods });

  if (difficulty === 'A2' && extras.length > 0 && Math.random() < 0.85) {
    const secondItem = pickRandom(extras);
    const secondMods: OrderModifier[] = [];
    if (Math.random() < 0.3) {
      const gf = ORDER_MODIFIERS.find((m) => m.id === 'senza-glutine');
      if (gf) secondMods.push(gf);
    }
    lines.push({ item: secondItem, modifiers: secondMods });
  }

  const place: OrderPlace = pickRandom(['al_banco', 'al_tavolo', 'da_portare_via']);
  const greeting = pickRandom(GREETINGS);
  const register = greeting === 'Ciao!' ? 'tu' : 'lei';

  const partsIt = lines.map((line) => {
    const mods = line.modifiers.map((m) => m.labelIt).join(' ');
    return mods ? `${line.item.nameIt} ${mods}` : line.item.nameIt;
  });
  const partsDe = lines.map((line) => {
    const mods = line.modifiers.map((m) => m.labelDe).join(', ');
    return mods ? `${line.item.nameDe} (${mods})` : line.item.nameDe;
  });

  const joinedIt = partsIt.length === 2 ? `${partsIt[0]} e ${partsIt[1]}` : partsIt[0];
  const joinedDe = partsDe.length === 2 ? `${partsDe[0]} und ${partsDe[1]}` : partsDe[0];
  const closingIt = register === 'tu' ? 'Grazie!' : difficulty === 'A2' ? 'Quanto viene in tutto?' : 'Grazie mille!';
  const closingDe = register === 'tu' ? 'Danke!' : difficulty === 'A2' ? 'Was macht das zusammen?' : 'Vielen Dank!';

  const spokenScriptIt = `${greeting} Vorrei ${joinedIt}, ${PLACE_LABELS[place].it}. ${closingIt}`;
  const spokenScriptDe = `${greeting} Ich hätte gern ${joinedDe}, ${PLACE_LABELS[place].de.toLowerCase()}. ${closingDe}`;

  const totalEur = Number(lines.reduce((sum, l) => sum + l.item.priceEur, 0).toFixed(2));
  const places: OrderPlace[] = ['al_banco', 'al_tavolo', 'da_portare_via'];

  return {
    id: `ord-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    difficulty,
    guestGreetingIt: greeting,
    spokenScriptIt,
    spokenScriptDe,
    place,
    lines,
    totalEur,
    register,
    comprehensionQuestionDe: 'Wo möchte der Gast die Bestellung genießen?',
    comprehensionChoices: places.map((p) => PLACE_LABELS[p].de),
    comprehensionAnswer: PLACE_LABELS[place].de,
  };
}
