import catalog from "./catalog.json";
export type Item = {
  id: string;
  name: string;
  image: string;
  group: "Кофе" | "Еда" | "Комбо" | "Товар";
  category: string;
  detail: string;
  price: number;
  portion: string;
  drink?: string;
  food?: string;
};
export const menu = catalog as Item[];
const products = Object.fromEntries(menu.map((i) => [i.id, i]));
function combo(
  id: string,
  drinkId: string,
  foodId: string,
  name: string,
): Item {
  const drink = products[drinkId],
    food = products[foodId];
  return {
    id,
    name,
    category: "Комбо",
    group: "Комбо",
    drink: drinkId,
    food: foodId,
    image: "combos/" + id,
    price: drink.price + Math.round(food.price * 0.9),
    portion: drink.portion + " + " + food.portion,
    detail:
      drink.name +
      " и " +
      food.name.toLocaleLowerCase("ru") +
      ". В паре скидка 10% на еду.",
  };
}
export const pairs = [
  combo("almond", "latte", "croissant", "Латте + миндальный круассан"),
  combo("vanilla", "cap", "cheese", "Капучино + чизкейк"),
  combo(
    "americano-cheese-croissant",
    "americano",
    "item-146",
    "Американо + круассан с сыром",
  ),
  combo(
    "raf-blueberry-muffin",
    "item-43",
    "item-148",
    "Раф + черничный маффин",
  ),
  combo("flat-white-brownie", "item-47", "item-140", "Флэт уайт + брауни"),
  combo(
    "filter-chicken-sandwich",
    "filter",
    "item-161",
    "Фильтр-кофе + сэндвич с курицей",
  ),
];
export const items = [...menu, ...pairs];
const foodOptions = new Map<string, Item[]>();
for (const drink of menu) {
  const signature = pairs.find((pair) => pair.drink === drink.id);
  if (!signature && drink.category !== "Кофе") continue;
  const foodIds = new Set([signature?.food ?? "item-146", "item-146", "cheese"]);
  const choices = [...foodIds].map((foodId) => {
    if (signature?.food === foodId) return signature;
    const food = products[foodId];
    const choice = combo(
      `mix-${drink.id}-${foodId}`, drink.id, foodId,
      `${drink.name} + ${food.name.toLocaleLowerCase("ru")}`,
    );
    return { ...choice, image: food.image };
  });
  foodOptions.set(drink.id, choices);
}
export const choicesForDrink = (id: string) => foodOptions.get(id);
export const byId: Record<string, Item> = Object.fromEntries(
  [...items, ...[...foodOptions.values()].flat()].map((i) => [i.id, i]),
);
export const categories = [
  "STARS × Divage",
  "Новый год",
  "STARS × CHAKO LAB",
  "STARS × Гжель",
  "Комбо",
  "Кофе",
  "Авторские напитки",
  "Фраппе",
  "Чай",
  "Без кофе",
  "Выпечка",
  "Сэндвичи",
  "Салаты и боулы",
  "Десерты",
  "Завтраки",
];
const coffeeOrder = [
  "americano",
  "cap",
  "mocha",
  "item-45",
  "latte",
  "item-49",
  "item-48",
  "item-47",
  "espresso",
  "filter",
];
export const inCategory = (name: string) => {
  const rows = items.filter((i) => i.category === name);
  if (name !== "Кофе") return rows;
  const rank = (id: string) => {
    const i = coffeeOrder.indexOf(id);
    return i < 0 ? 100 : i;
  };
  return rows.sort((a, b) => rank(a.id) - rank(b.id));
};
export const asset = (name: string) =>
  import.meta.env.BASE_URL + "images/" + name + ".webp";
export const imageFile = (name: string) =>
  import.meta.env.BASE_URL + "images/" + name;
export const locations = [
  { name: "Лесная улица, 5", x: 55.03, y: 48.01 },
  { name: "Гашека, 6", x: 57.34, y: 52.77 },
  { name: "Новый Арбат, 15", x: 57.49, y: 62.93 },
  { name: "Тверская улица, 8", x: 63.6, y: 57.52 },
  { name: "Чистопрудный бульвар, 1А", x: 74.83, y: 55.75 },
  { name: "Арбат, 19", x: 57.65, y: 63.38 },
  { name: "Новослободская улица, 4", x: 60.68, y: 48.37 },
  { name: "Пресненская набережная, 2", x: 37.35, y: 63.38 },
  { name: "Комсомольский проспект, 28", x: 51.88, y: 75.66 },
  { name: "Таганская улица, 1с1", x: 81.05, y: 67.58 },
  { name: "Марксистская улица, 38", x: 85.56, y: 71.57 },
  { name: "Кутузовский проспект, 32", x: 34.21, y: 67.63 },
  { name: "Автозаводская улица, 18", x: 79.6, y: 85.21 },
  { name: "Ленинградский проспект, 39", x: 34.13, y: 40.68 },
  { name: "Ходынский бульвар, 3", x: 35.69, y: 43.06 },
  { name: "Площадь Киевского вокзала, 2", x: 47.37, y: 66.21 },
  { name: "Земляной Вал, 33", x: 82.56, y: 59.64 },
];
export const cafes = locations.map((l) => l.name);
export const money = (n: number) =>
  new Intl.NumberFormat("ru-RU").format(n) + " ₽";
export type Options = {
  large: boolean;
  oat: boolean;
  xl?: boolean;
  syrup?: boolean;
  shot?: boolean;
  menuServing?: boolean;
};
export type Line = Options & { id: string; qty: number };
export const basic: Options = { large: false, oat: false };
export const keyOf = (l: Line) =>
  [l.id, l.large, l.oat, !!l.xl, !!l.syrup, !!l.shot, !!l.menuServing].join(
    "-",
  );
const menuPremium = (i: Item) => ({ latte: 10, cap: 25 })[i.drink || i.id] ?? 0;
export const listPrice = (i: Item) =>
  i.price + (i.group === "Кофе" ? menuPremium(i) : 0);
export const unit = (l: Line) =>
  byId[l.id].price +
  (l.menuServing ? menuPremium(byId[l.id]) : 0) +
  (l.xl ? 100 : l.large ? 60 : 0) +
  (l.oat ? 40 : 0) +
  (l.syrup ? 35 : 0) +
  (l.shot ? 50 : 0);
export const drinkSizes = (i: Item, menuServing: boolean = false) => {
  const base =
    parseInt(byId[i.drink || i.id].portion, 10) +
    (menuServing && menuPremium(i) ? 50 : 0);
  return [base, base + 100, base + 200];
};
export const optionsText = (l: Line) => {
  const i = byId[l.id];
  if (i.group !== "Кофе" && i.group !== "Комбо") return i.portion;
  return [
    drinkSizes(i, !!l.menuServing)[l.xl ? 2 : l.large ? 1 : 0] + " мл",
    l.oat ? "овсяное молоко" : "",
    l.syrup ? "карамель" : "",
    l.shot ? "шот эспрессо" : "",
  ]
    .filter(Boolean)
    .join(" · ");
};
export type Receipt = {
  stage: "accepted" | "ready" | "collected";
  no: number;
  cafe: number | null;
  lines: Line[];
  total: number;
  spent: number;
  earned: number;
};
export type State = {
  lines: Line[];
  cafe: number;
  stars: number;
  paidToDate: number;
  last: Receipt | null;
};
const initial: State = {
  lines: [],
  cafe: 0,
  stars: 0,
  paidToDate: 0,
  last: null,
};
const storageKey = "stars-combo-local-v2";
const legacyStorageKey = "stars-combo-local-v1";
const natural = (x: unknown) => Number.isSafeInteger(x) && Number(x) >= 0;
function restoreCafe(value: unknown, legacy: boolean) {
  if (!natural(value)) return undefined;
  const index = Number(value);
  // The old list started with the removed branch.
  if (legacy && index === 0) return null;
  const cafe = legacy ? index - 1 : index;
  return cafe < cafes.length ? cafe : undefined;
}
function validLines(x: unknown): x is Line[] {
  return (
    Array.isArray(x) &&
    x.every(
      (l) =>
        l &&
        Object.hasOwn(byId, l.id) &&
        natural(l.qty) &&
        l.qty > 0 &&
        l.qty <= 99 &&
        typeof l.large === "boolean" &&
        typeof l.oat === "boolean" &&
        (l.menuServing === undefined || typeof l.menuServing === "boolean") &&
        (l.xl === undefined || typeof l.xl === "boolean") &&
        (l.syrup === undefined || typeof l.syrup === "boolean") &&
        (l.shot === undefined || typeof l.shot === "boolean"),
    )
  );
}
export function load(): State {
  try {
    const stored = localStorage.getItem(storageKey);
    const legacy = stored === null;
    const s = JSON.parse(
      stored ?? localStorage.getItem(legacyStorageKey) ?? "null",
    );
    const cafe = restoreCafe(s?.cafe, legacy);
    if (!s || !validLines(s.lines) || cafe === undefined || !natural(s.stars))
      return initial;
    const r = s.last;
    const receiptCafe = r?.cafe === null ? null : restoreCafe(r?.cafe, legacy);
    const receiptValid =
      r &&
      validLines(r.lines) &&
      receiptCafe !== undefined &&
      [r.no, r.spent, r.earned, r.total].every(natural);
    return {
      lines: s.lines,
      cafe: cafe ?? initial.cafe,
      stars: s.stars,
      paidToDate: natural(s.paidToDate)
        ? s.paidToDate
        : receiptValid
          ? r.total
          : 0,
      last: receiptValid
        ? {
            ...r,
            cafe: receiptCafe,
            stage: ["ready", "collected"].includes(r.stage)
              ? r.stage
              : "accepted",
          }
        : null,
    };
  } catch {
    return initial;
  }
}
export function save(s: State) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(s));
  } catch {
    /* Browser-local memory still works. */
  }
}
export function adjust(lines: Line[], line: Line, delta: number): Line[] {
  const key = keyOf(line);
  if (!lines.some((l) => keyOf(l) === key))
    return delta > 0
      ? [...lines, { ...line, qty: Math.min(delta, 99) }]
      : lines;
  return lines
    .map((l) =>
      keyOf(l) === key ? { ...l, qty: Math.min(99, l.qty + delta) } : l,
    )
    .filter((l) => l.qty > 0);
}
export const subtotal = (lines: Line[]) =>
  lines.reduce((sum, l) => sum + l.qty * unit(l), 0);
