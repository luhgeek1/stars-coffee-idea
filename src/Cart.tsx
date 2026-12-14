import { useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { appear } from "./motion";
import { ItemPhoto } from "./ItemPhoto";
import {
  ArrowRight,
  ChevronRight,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
} from "lucide-react";
import {
  asset,
  byId,
  cafes,
  choicesForDrink,
  keyOf,
  money,
  optionsText,
  subtotal,
  unit,
  type Item,
  type Line,
  type State,
} from "./data";
export function Cart({
  s,
  change,
  upgrade,
  place,
  chooseCafe,
  back,
}: {
  s: State;
  change: (l: Line, d: number) => void;
  upgrade: (l: Line, p: Item) => void;
  place: (redeem: boolean) => void;
  chooseCafe: () => void;
  back: () => void;
}) {
  const [redeem, setRedeem] = useState(false);
  const sum = subtotal(s.lines);
  const spent = redeem ? Math.min(s.stars, sum) : 0;
  const drink =
    s.lines.length && s.lines.every((l) => byId[l.id].group === "Кофе")
      ? s.lines.find((line) => choicesForDrink(line.id)?.length)
      : null;
  const pair = drink && choicesForDrink(drink.id)?.[0];
  return (
    <AnimatePresence initial={false} mode="wait">
      {!s.lines.length ? (
        <m.div key="empty" className="empty" {...appear}>
          <ShoppingBag />
          <h3>Пока пусто</h3>
          <p>Выберите кофе или комбо из меню.</p>
          <button className="primary" onClick={back}>
            В меню <ArrowRight />
          </button>
        </m.div>
      ) : (
        <m.div key="filled" {...appear}>
          <button className="branch-row" onClick={chooseCafe}>
            <MapPin />
            <span>
              <small>Самовывоз</small>
              {cafes[s.cafe]}
            </span>
            <ChevronRight />
          </button>
          <ul className="lines">
            <AnimatePresence initial={false} mode="popLayout">
              {s.lines.map((l) => (
                <m.li key={keyOf(l)} {...appear}>
                  <span className="line-photo">
                    <ItemPhoto item={byId[l.id]} />
                  </span>
                  <div className="line-info">
                    <b>{byId[l.id].name}</b>
                    <small>{optionsText(l)}</small>
                    <div className="qty">
                      <button
                        onClick={() => change(l, -1)}
                        aria-label={"Уменьшить " + byId[l.id].name}
                      >
                        <Minus size={14} />
                      </button>
                      <span className="value-update" key={l.qty}>
                        {l.qty}
                      </span>
                      <button
                        disabled={l.qty >= 99}
                        onClick={() => change(l, 1)}
                        aria-label={"Увеличить " + byId[l.id].name}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                  <strong className="value-update" key={"price-" + l.qty}>
                    {money(unit(l) * l.qty)}
                  </strong>
                </m.li>
              ))}
            </AnimatePresence>
          </ul>
          <AnimatePresence initial={false}>
            {drink && pair && (
              <m.div key={pair.id} className="offer" {...appear}>
                <img src={asset(byId[pair.food!].image)} alt="" />
                <div>
                  <small>К вашему напитку</small>
                  <h3>{byId[pair.food!].name}</h3>
                  <p>
                    Добавить за {money(pair.price - byId[drink.id].price)} ·
                    выгода{" "}
                    {money(
                      byId[drink.id].price +
                        byId[pair.food!].price -
                        pair.price,
                    )}
                  </p>
                  <button onClick={() => upgrade(drink, pair)}>
                    Собрать комбо за {money(unit({ ...drink, id: pair.id }))}{" "}
                    <ArrowRight size={15} />
                  </button>
                </div>
              </m.div>
            )}
          </AnimatePresence>
          {s.stars > 0 && (
            <label className="redeem">
              <input
                type="checkbox"
                checked={redeem}
                onChange={(e) => setRedeem(e.target.checked)}
              />
              Списать звёзды <b>−{money(Math.min(s.stars, sum))}</b>
            </label>
          )}
          <div className="total">
            <span>Итого</span>
            <b className="value-update" key={sum - spent}>
              {money(sum - spent)}
            </b>
          </div>
          <button className="primary full" onClick={() => place(redeem)}>
            Оформить демо-заказ <ArrowRight />
          </button>
          <p className="footnote">Учебный заказ без списания денег.</p>
        </m.div>
      )}
    </AnimatePresence>
  );
}
