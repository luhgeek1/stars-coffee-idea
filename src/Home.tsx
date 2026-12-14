import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { reveal } from "./motion";
import { ItemPhoto } from "./ItemPhoto";
import {
  asset,
  categories,
  imageFile,
  inCategory,
  listPrice,
  money,
  pairs,
  type Item,
} from "./data";

const comboStartingPrice = Math.min(...pairs.map((pair) => pair.price));

export function BonusCard({
  stars,
  paidToDate,
  open,
}: {
  stars: number;
  paidToDate: number;
  open: () => void;
}) {
  return (
    <button
      className="bonus-card"
      style={{ backgroundImage: `url("${asset("card-red")}")` }}
      onClick={open}
      aria-label="Открыть бонусную карту"
    >
      <span className="card-about">о карте</span>
      <b>МОЯ КАРТА STARS</b>
      <small>Кэшбек 3%</small>
      <strong>
        {stars}
        <sup>★</sup>
      </strong>
      <span className="level-track">
        <i style={{ width: Math.min(100, paidToDate / 70) + "%" }} />
      </span>
      <span className="level-text">
        {Math.max(0, 7000 - paidToDate)}₽ до следующего уровня
      </span>
      <img alt="" src={imageFile("demo-code.svg")} />
    </button>
  );
}
export type HomeAction =
  | "card"
  | "coupons"
  | "gifts"
  | "story0"
  | "story1"
  | "divage"
  | "season"
  | "combo"
  | "promo"
  | "notices";
export function Home({
  stars,
  paidToDate,
  action,
}: {
  stars: number;
  paidToDate: number;
  action: (a: HomeAction) => void;
}) {
  return (
    <>
      <header className="brand-head">
        <img
          className="brand-title"
          src={imageFile("wordmark.png")}
          alt="Stars Coffee"
        />
        <button
          className="round"
          onClick={() => action("notices")}
          aria-label="Мои уведомления"
        >
          <Bell size={20} fill="currentColor" />
        </button>
      </header>
      <section className="cards-block" aria-label="Моя карта Stars">
        <BonusCard
          paidToDate={paidToDate}
          stars={stars}
          open={() => action("card")}
        />
        <div className="card-links">
          {(
            ["Бонусная карта", "Купоны", "Сертификаты", "Все карты"] as const
          ).map((l, i) => (
            <button
              key={l}
              onClick={() =>
                action((["card", "coupons", "gifts", "card"] as const)[i])
              }
            >
              {l}
            </button>
          ))}
        </div>
      </section>
      <div className="stories">
        {["Знакомый вкус праздника", "Время согреться"].map((l, i) => (
          <button key={l} onClick={() => action(i ? "story1" : "story0")}>
            <span>
              <img alt="" src={asset("story-" + i)} />
            </span>
            {l}
          </button>
        ))}
      </div>
      <section className="banner-rail" aria-label="Предложения Stars Coffee">
        <button
          className="campaign"
          onClick={() => action("divage")}
          aria-label="STARS × Divage"
        >
          <img src={asset("divage-banner")} alt="Stars Coffee × Divage" />
        </button>
        <button
          className="campaign combo-banner"
          onClick={() => action("combo")}
        >
          <span>
            <em>Кофе</em>
            <b>в паре</b>
            <small>Комбо от {money(comboStartingPrice)}</small>
          </span>
          <img
            src={asset("combo-campaign")}
            alt="Латте и миндальный круассан"
          />
        </button>
        <button
          className="campaign season-banner"
          onClick={() => action("season")}
          aria-label="Знакомый вкус праздника"
        >
          <img src={asset("official-season-0")} alt="Знакомый вкус праздника" />
        </button>
      </section>
      <section className="promos">
        <h1>Акции и скидки</h1>
        <button
          onClick={() => action("promo")}
          aria-label="6-я чашка кофе в подарок"
        >
          <img src={asset("gift-banner")} alt="6-я чашка кофе в подарок" />
        </button>
      </section>
    </>
  );
}
export function jumpCategory(name: string, animate = false) {
  const index = categories.indexOf(name);
  document.getElementById("section-" + index)?.scrollIntoView({
    block: "start",
    behavior:
      animate && !matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "smooth"
        : "instant",
  });
}
export function Catalogue({
  open,
  city,
}: {
  open: (i: Item) => void;
  city: () => void;
}) {
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const nav = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      if (!nav.current) return;
      const threshold = nav.current.getBoundingClientRect().bottom + 12;
      let current = 0;
      for (let i = 1; i < categories.length; i++) {
        const el = document.getElementById("section-" + i);
        if (el && el.getBoundingClientRect().top <= threshold) current = i;
        else break;
      }
      setActive(current);
    };
    const scroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    window.addEventListener("scroll", scroll, { passive: true });
    check();
    return () => {
      window.removeEventListener("scroll", scroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  useEffect(() => {
    const rail = nav.current;
    const pill = rail?.children[active] as HTMLElement | undefined;
    if (rail && pill)
      rail.scrollTo({
        left: pill.offsetLeft - (rail.clientWidth - pill.offsetWidth) / 2,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  }, [active]);
  return (
    <section className="catalogue" aria-label="Меню Stars Coffee">
      <h1>Меню</h1>
      <p className="city">
        Цены для города: <button onClick={city}>Москва</button>
      </p>
      <div className="chips" ref={nav} aria-label="Категории меню">
        {categories.map((c, i) => (
          <button
            key={c}
            aria-pressed={i === active}
            onClick={() => jumpCategory(c, true)}
          >
            {c.replace("×", "х")}
          </button>
        ))}
      </div>
      {categories.map((c, i) => (
        <section
          className="category"
          id={"section-" + i}
          key={c}
          aria-label={c}
        >
          {i > 0 && <h2>{c.replace("×", "х")}</h2>}
          <m.div
            className="grid"
            variants={reveal}
            initial={reduced ? false : "hidden"}
            whileInView="visible"
            viewport={{ once: true, margin: "0px 0px 40px 0px" }}
          >
            {inCategory(c).map((item) => (
              <button
                className={
                  "product" + (item.group === "Комбо" ? " pair-product" : "")
                }
                key={item.id}
                onClick={() => open(item)}
              >
                <span className="photo">
                  <ItemPhoto item={item} loading="lazy" />
                </span>
                <span className="product-name">{item.name}</span>
                <b>{money(listPrice(item))}</b>
              </button>
            ))}
          </m.div>
        </section>
      ))}
    </section>
  );
}
