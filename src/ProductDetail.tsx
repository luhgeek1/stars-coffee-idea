import { useState } from "react";
import { Check, Milk, Plus } from "lucide-react";
import { AnimatePresence } from "motion/react";
import {
  asset,
  basic,
  byId,
  choicesForDrink,
  drinkSizes,
  money,
  unit,
  type Item,
  type Line,
  type Options,
} from "./data";
import { Sheet } from "./Sheet";
import { ItemPhoto } from "./ItemPhoto";
const descriptions: Record<string, string> = {
  "author-1": "Нежный горячий напиток на основе молока и цикория.",
  "author-0": "Горячий цикорий с молоком и сливочной карамелью.",
  latte: "Эспрессо, горячее молоко и тонкий слой молочной пены.",
  cap: "Эспрессо со взбитым молоком и плотной молочной пеной.",
  croissant: "Слоёный круассан с миндальной начинкой и лепестками миндаля.",
  cheese: "Классический сливочный чизкейк на тонкой песочной основе.",
  "dark-sandwich":
    "Ароматный тёмный хлеб с семенами, нежная индейка су-вид и пикантные соусы создают насыщенную вкусовую палитру. Свежие помидоры, хрустящий салат романо и сливочный сыр гауда дополняют вкусы.",
  divage: "Латте с вишней, мятой и шапкой из взбитых сливок.",
};
const nutrients: Record<string, string[]> = {
  "author-1": ["Ккал: 151", "Белки: 8", "Жиры: 6"],
  "dark-sandwich": ["Ккал: 563", "Белки: 17", "Жиры: 27"],
};
export function ProductDetail({
  item,
  add,
  close,
}: {
  item: Item;
  add: (l: Line) => void;
  close: () => void;
}) {
  const [opt, setOpt] = useState<Options>({
      ...basic,
      menuServing: item.id === "latte" || item.id === "cap",
    }),
    [mods, setMods] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const choices = choicesForDrink(item.id);
  const selected = choices?.find((choice) => choice.id === selectedId);
  const drink = item.group === "Кофе" || item.group === "Комбо",
    line = { ...opt, id: selected?.id ?? item.id, qty: 1 },
    value = unit(line),
    sizes = drink ? drinkSizes(item, !!opt.menuServing) : [];
  const milk = [
    "latte",
    "cap",
    "author-1",
    "author-0",
    "divage",
    "item-43",
    "item-49",
    "item-47",
    "mocha",
    "item-45",
  ].includes(item.drink ?? item.id);
  const text = item.detail || descriptions[item.id];
  const nutrition = nutrients[item.id];
  return (
    <Sheet
      title={item.name}
      layout={choices ? "product-sheet with-food" : "product-sheet"}
      close={close}
      heading={false}
    >
      <div className="detail-scroll">
        <div className="detail-hero">
          <ItemPhoto item={item} alt={item.name} />
        </div>
        <div className="detail-copy">
          <h2>{item.name}</h2>
          {drink && (
            <div className="sizes" aria-label="Объём напитка">
              {sizes.map((size, i) => (
                <button
                  key={size}
                  aria-pressed={i === (opt.xl ? 2 : opt.large ? 1 : 0)}
                  onClick={() =>
                    setOpt({ ...opt, large: i === 1, xl: i === 2 })
                  }
                >
                  {size} мл
                </button>
              ))}
            </div>
          )}
          {choices && (
            <section className="food-selection" aria-label="Еда к кофе">
              <h3>Еда к кофе</h3>
              <p>В паре скидка 10% на еду</p>
              <div className="food-options">
                {choices.map((choice) => {
                  const food = byId[choice.food!];
                  const chosen = selectedId === choice.id;
                  return (
                    <button key={choice.id} aria-pressed={chosen}
                      onClick={() => setSelectedId(chosen ? null : choice.id)}>
                      <ItemPhoto item={food} />
                      <span>{food.name}<strong>+{money(choice.price - item.price)}</strong></span>
                      {chosen ? <Check size={18} /> : <Plus size={18} />}
                    </button>
                  );
                })}
              </div>
              <button className="coffee-only" aria-pressed={!selected} onClick={() => setSelectedId(null)}>
                Только кофе
              </button>
            </section>
          )}
          {nutrition ? (
            <>
              <div className="nutrients">
                {nutrition.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
              <small className="nutrition-note">
                Пищевая ценность на порцию
              </small>
            </>
          ) : (
            <p className="portion">
              {item.food ? "В составе комбо" : "Порция"} · {item.portion}
            </p>
          )}
          {text && <p className="description">{text}</p>}
          {item.food && (
            <p className="saving">
              Выгода{" "}
              {money(
                byId[item.drink!].price + byId[item.food].price - item.price,
              )}{" "}
              на паре
            </p>
          )}
          {drink && (
            <>
              <h3 className="add-title">Можно добавить</h3>
              <button
                className="add-tile"
                onClick={() => setMods(true)}
                aria-label="Выбрать добавки"
              >
                <Plus />
                {[
                  opt.oat && "Овсяное молоко",
                  opt.syrup && "Карамель",
                  opt.shot && "Эспрессо",
                ]
                  .filter(Boolean)
                  .join(", ")}
              </button>
            </>
          )}
        </div>
      </div>
      <div className="detail-footer">
        <p className="detail-reward">
          {selected ? <>Экономия на еде <b>{money(item.price + byId[selected.food!].price - selected.price)}</b></> :
            <>Баллы за покупку <b>+{Math.floor(value * 0.03)}</b></>}
        </p>
        <button
          aria-label={"Добавить в корзину за " + money(value)}
          onClick={() => add(line)}
        >
          <span>В корзину</span>
          <b className="value-update" key={value}>
            {money(value)}
          </b>
        </button>
      </div>
      <AnimatePresence propagate>
        {mods && (
          <Sheet
            key="modifiers"
            title="Можно добавить"
            layout="modifier-sheet"
            close={() => setMods(false)}
          >
            <div className="modifier-grid">
              {(
                [
                  {
                    key: "syrup",
                    name: "Карамельный сироп",
                    price: 35,
                    img: "modifier-caramel",
                  },
                  {
                    key: "shot",
                    name: "Шот эспрессо",
                    price: 50,
                    img: "modifier-espresso",
                  },
                  { key: "oat", name: "Овсяное молоко", price: 40, img: "" },
                ] as const
              )
                .filter((m) => milk || m.key !== "oat")
                .map((m) => {
                  const selected = !!opt[m.key];
                  return (
                    <button
                      key={m.key}
                      className={
                        m.img
                          ? "modifier-choice"
                          : "modifier-choice modifier-choice-row"
                      }
                      aria-pressed={selected}
                      onClick={() =>
                        setOpt((current) => ({
                          ...current,
                          [m.key]: !current[m.key],
                        }))
                      }
                    >
                      {m.img ? (
                        <img
                          className="modifier-photo"
                          src={asset(m.img)}
                          alt=""
                        />
                      ) : (
                        <span className="modifier-icon" aria-hidden="true">
                          <Milk size={21} />
                        </span>
                      )}
                      <span className="modifier-copy">
                        <span>{m.name}</span>
                        <b>+{money(m.price)}</b>
                      </span>
                      <span className="modifier-check" aria-hidden="true">
                        {selected && <Check size={15} />}
                      </span>
                    </button>
                  );
                })}
            </div>
            <button className="primary full" onClick={() => setMods(false)}>
              Готово
            </button>
          </Sheet>
        )}
      </AnimatePresence>
    </Sheet>
  );
}
