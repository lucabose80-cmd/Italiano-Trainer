import { CafeMenuItem, OrderModifier } from '../types/italian';

export const DEFAULT_CAFE_MENU: CafeMenuItem[] = [
  { id: 'menu-espresso', nameDe: 'Espresso', nameIt: 'un espresso', priceEur: 2.2, category: 'kaffee', active: true, notes: 'Klassisch kurz' },
  { id: 'menu-doppio', nameDe: 'Doppelter Espresso', nameIt: 'un espresso doppio', priceEur: 3.4, category: 'kaffee', active: true },
  { id: 'menu-ristretto', nameDe: 'Ristretto', nameIt: 'un ristretto', priceEur: 2.2, category: 'kaffee', active: true, notes: 'Sehr kurz & intensiv' },
  { id: 'menu-lungo', nameDe: 'Lungo / Verlängerter', nameIt: 'un caffè lungo', priceEur: 2.4, category: 'kaffee', active: true },
  { id: 'menu-americano', nameDe: 'Americano', nameIt: 'un americano', priceEur: 2.9, category: 'kaffee', active: true },
  { id: 'menu-macchiato-caldo', nameDe: 'Espresso Macchiato (warm)', nameIt: 'un macchiato caldo', priceEur: 2.5, category: 'kaffee', active: true, allergens: 'Milch' },
  { id: 'menu-macchiato-freddo', nameDe: 'Espresso Macchiato (kalt)', nameIt: 'un macchiato freddo', priceEur: 2.5, category: 'kaffee', active: true, allergens: 'Milch' },
  { id: 'menu-cappuccino', nameDe: 'Cappuccino', nameIt: 'un cappuccino', priceEur: 3.6, category: 'kaffee', active: true, allergens: 'Milch' },
  { id: 'menu-latte-macchiato', nameDe: 'Latte Macchiato', nameIt: 'un latte macchiato', priceEur: 4.1, category: 'kaffee', active: true, allergens: 'Milch' },
  { id: 'menu-corretto', nameDe: 'Caffè corretto (mit Grappa)', nameIt: 'un caffè corretto', priceEur: 4.2, category: 'kaffee', active: true, notes: 'Mit Schuss' },
  { id: 'menu-deca', nameDe: 'Entkoffeinierter Kaffee', nameIt: 'un caffè decaffeinato', priceEur: 2.5, category: 'kaffee', active: true },
  { id: 'menu-shakerato', nameDe: 'Caffè shakerato (Eiskaffee)', nameIt: 'un caffè shakerato', priceEur: 3.9, category: 'getraenk', active: true, notes: 'Kalt geschüttelt' },
  { id: 'menu-wasser-natur', nameDe: 'Wasser still', nameIt: "un'acqua naturale", priceEur: 2.0, category: 'getraenk', active: true },
  { id: 'menu-wasser-sprudel', nameDe: 'Wasser sprudelnd', nameIt: "un'acqua frizzante", priceEur: 2.0, category: 'getraenk', active: true },
  { id: 'menu-orangensaft', nameDe: 'Frischer Orangensaft', nameIt: "una spremuta d'arancia", priceEur: 4.2, category: 'getraenk', active: true },
  { id: 'menu-tee', nameDe: 'Tee (Zitrone/Kamille)', nameIt: 'un tè caldo', priceEur: 3.0, category: 'getraenk', active: true },
  { id: 'menu-cornetto', nameDe: 'Cornetto (natur)', nameIt: 'un cornetto semplice', priceEur: 2.3, category: 'gebaeck', active: true, allergens: 'Gluten, Ei, Milch' },
  { id: 'menu-cornetto-pistacchio', nameDe: 'Cornetto Pistazie', nameIt: 'un cornetto al pistacchio', priceEur: 2.9, category: 'gebaeck', active: true, allergens: 'Gluten, Nüsse, Milch' },
  { id: 'menu-cornetto-crema', nameDe: 'Cornetto Vanillecreme', nameIt: 'un cornetto alla crema', priceEur: 2.7, category: 'gebaeck', active: true, allergens: 'Gluten, Ei, Milch' },
  { id: 'menu-panino', nameDe: 'Panino Schinken & Käse', nameIt: 'un panino prosciutto e formaggio', priceEur: 5.5, category: 'snack', active: true, allergens: 'Gluten, Milch' },
  { id: 'menu-tramezzino', nameDe: 'Tramezzino', nameIt: 'un tramezzino', priceEur: 4.5, category: 'snack', active: true, allergens: 'Gluten, Milch' },
  { id: 'menu-tiramisu', nameDe: 'Tiramisù', nameIt: 'un tiramisù', priceEur: 4.8, category: 'gebaeck', active: true, allergens: 'Gluten, Ei, Milch' },
];

export const ORDER_MODIFIERS: OrderModifier[] = [
  { id: 'latte-avena', labelDe: 'Hafermilch', labelIt: "con latte d'avena", shortIt: 'Avena' },
  { id: 'senza-lattosio', labelDe: 'Laktosefrei', labelIt: 'senza lattosio', shortIt: 'Senza lattosio' },
  { id: 'decaffeinato', labelDe: 'Entkoffeiniert', labelIt: 'decaffeinato', shortIt: 'Deca' },
  { id: 'poca-schiuma', labelDe: 'Wenig Schaum', labelIt: 'con poca schiuma', shortIt: 'Poca schiuma' },
  { id: 'tanta-schiuma', labelDe: 'Viel Schaum', labelIt: 'con tanta schiuma', shortIt: 'Tanta schiuma' },
  { id: 'molto-caldo', labelDe: 'Sehr heiß', labelIt: 'molto caldo', shortIt: 'Molto caldo' },
  { id: 'tiepido', labelDe: 'Lauwarm', labelIt: 'tiepido', shortIt: 'Tiepido' },
  { id: 'senza-glutine', labelDe: 'Glutenfrei', labelIt: 'senza glutine', shortIt: 'Senza glutine' },
];
