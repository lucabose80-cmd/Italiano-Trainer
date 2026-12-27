import { ORDER_MODIFIERS } from '../data/defaultCafeMenu';
import {
  CafeMenuItem,
  CefrLevel,
  OrderExercise,
  OrderLine,
  OrderModifier,
  OrderPlace,
} from '../types/italian';

const PLACE_LABELS: Record<OrderPlace, { it: string; de: string; phraseDe: string }> = {
  al_banco: { it: 'al banco', de: 'An der Theke', phraseDe: 'an der Theke' },
  al_tavolo: { it: 'al tavolo', de: 'Am Tisch', phraseDe: 'am Tisch' },
  da_portare_via: { it: 'da portare via', de: 'Zum Mitnehmen', phraseDe: 'zum Mitnehmen' },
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

/** Nur Sonderwünsche zulassen, die zum Getränk passen (kein „sehr heißer“ kalter Macchiato). */
export function isModifierSensible(item: CafeMenuItem, modifierId: string): boolean {
  const name = item.nameIt.toLowerCase();
  const isMilkCoffee = name.includes('cappuccino') || name.includes('macchiato');
  const isCold = name.includes('fredd') || name.includes('shakerato');
  const hasTemperature = isCold || name.includes('caldo');
  switch (modifierId) {
    case 'decaffeinato':
      return !name.includes('decaffeinato');
    case 'molto-caldo':
      return !hasTemperature;
    case 'tiepido':
      return isMilkCoffee && !hasTemperature;
    case 'poca-schiuma':
    case 'tanta-schiuma':
      return isMilkCoffee && !isCold;
    case 'latte-avena':
    case 'senza-lattosio':
      return isMilkCoffee;
    default:
      return false;
  }
}

export function generateOrderExercise(
  menu: CafeMenuItem[],
  difficulty: CefrLevel = 'A1',
): OrderExercise {
  const active = menu.filter((m) => m.active);
  const pool = active.length > 0 ? active : menu;
  const coffees = pool.filter((m) => m.category === 'kaffee');
  const extras = pool.filter((m) => m.category === 'gebaeck' || m.category === 'snack');

  const firstItem = coffees.length > 0 ? pickRandom(coffees) : pickRandom(pool);
  const lines: OrderLine[] = [];

  const firstMods: OrderModifier[] = [];
  const modChance = difficulty === 'A1' ? 0.5 : difficulty === 'A2' ? 0.8 : 0.95;
  if (firstItem.category === 'kaffee' && Math.random() < modChance) {
    const a1Mods = ['latte-avena', 'senza-lattosio', 'decaffeinato'];
    const allowed = ORDER_MODIFIERS.filter((mod) => {
      if (difficulty === 'A1' && !a1Mods.includes(mod.id)) return false;
      return isModifierSensible(firstItem, mod.id);
    });
    if (allowed.length > 0) {
      firstMods.push(pickRandom(allowed));
    }
  }
  lines.push({ item: firstItem, modifiers: firstMods });

  if (difficulty !== 'A1' && extras.length > 0 && (difficulty === 'B1' || difficulty === 'B2' || Math.random() < 0.85)) {
    const secondItem = pickRandom(extras);
    const secondMods: OrderModifier[] = [];
    if (Math.random() < 0.35) {
      const gf = ORDER_MODIFIERS.find((m) => m.id === 'senza-glutine');
      if (gf) secondMods.push(gf);
    }
    lines.push({ item: secondItem, modifiers: secondMods });
  }

  const place: OrderPlace = pickRandom(['al_banco', 'al_tavolo', 'da_portare_via']);
  // B2 nutzt durchgehend Lei-Formen, dazu passt kein „Ciao!“.
  const greeting = pickRandom(difficulty === 'B2' ? GREETINGS.filter((g) => g !== 'Ciao!') : GREETINGS);
  const register = greeting === 'Ciao!' ? 'tu' : 'lei';

  const partsIt = lines.map((line) => {
    const mods = line.modifiers.map((m) => m.labelIt).join(' ');
    return mods ? `${line.item.nameIt} ${mods}` : line.item.nameIt;
  });
  const partsDe = lines.map((line) => {
    const mods = line.modifiers.map((m) => m.labelDe.charAt(0).toLowerCase() + m.labelDe.slice(1)).join(', ');
    return mods ? `${line.item.nameDe} (${mods})` : line.item.nameDe;
  });

  const joinedIt = partsIt.length === 2 ? `${partsIt[0]} e ${partsIt[1]}` : partsIt[0];
  const joinedDe = partsDe.length === 2 ? `${partsDe[0]} und ${partsDe[1]}` : partsDe[0];

  let leadIt = 'Vorrei';
  let leadDe = 'Ich hätte gern';
  let closingIt = register === 'tu' ? 'Grazie!' : 'Grazie mille!';
  let closingDe = register === 'tu' ? 'Danke!' : 'Vielen Dank!';

  if (difficulty === 'A2' && register === 'lei') {
    closingIt = 'Quanto viene in tutto?';
    closingDe = 'Was macht das zusammen?';
  } else if (difficulty === 'B1') {
    leadIt = 'Se possibile, vorrei';
    leadDe = 'Wenn möglich, hätte ich gern';
    closingIt = 'Posso pagare con la carta?';
    closingDe = 'Kann ich mit Karte zahlen?';
  } else if (difficulty === 'B2') {
    leadIt = 'Senza fretta, mi farebbe';
    leadDe = 'Lassen Sie sich ruhig Zeit, ich hätte gern';
    if (place === 'al_tavolo') {
      closingIt = 'E poi, quando ha un attimo, mi porta il conto?';
      closingDe = 'Und wenn Sie kurz Zeit haben, bringen Sie mir bitte die Rechnung?';
    } else {
      closingIt = 'E poi vorrei pagare subito, se possibile.';
      closingDe = 'Und dann würde ich gern gleich zahlen, wenn möglich.';
    }
  }

  const spokenScriptIt = `${greeting} ${leadIt} ${joinedIt}, ${PLACE_LABELS[place].it}. ${closingIt}`;
  const spokenScriptDe = `${greeting} ${leadDe}: ${joinedDe}, ${PLACE_LABELS[place].phraseDe}. ${closingDe}`;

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
