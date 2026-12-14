import { useLayoutEffect, useRef } from "react";
import { useIsPresent, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { ArrowRight, X } from "lucide-react";
import { asset, byId, imageFile, money, type Item } from "./data";
import "./welcome-promo.css";

function PromoOffer({ item, withFood }: { item: Item; withFood: string }) {
  const [drink] = item.name.split(" + ", 1);
  return (
    <div className="welcome-offer">
      <h2 className="welcome-offer-name">
        {drink}
        <span>{withFood}</span>
      </h2>
      <p className="welcome-offer-price">{money(item.price)}</p>
    </div>
  );
}

export function WelcomePromo({
  close,
  seeCombos,
}: {
  close: () => void;
  seeCombos: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const present = useIsPresent();
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    title.current?.focus({ preventScroll: true });
    return () => dialog.close();
  }, []);

  return (
    <m.dialog
      ref={ref}
      className="welcome-promo"
      aria-labelledby="welcome-title"
      data-exiting={!present}
      initial={reduced ? false : { opacity: 0, scale: 0.97, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 6 }}
      transition={{ duration: reduced ? 0 : 0.23 }}
      onCancel={(event) => {
        event.preventDefault();
        if (present) close();
      }}
      onClick={(event) => {
        if (present && event.target === ref.current) close();
      }}
    >
      <div className="welcome-content" inert={!present}>
        <section className="welcome-scene welcome-almond">
          <img className="welcome-photo" src={asset("welcome-almond")} alt="" />
          <header className="welcome-header">
            <img
              className="welcome-logo"
              src={imageFile("stars-logo.svg")}
              alt="Stars Coffee"
              width="33"
              height="33"
            />
            <button
              className="welcome-close"
              aria-label="Закрыть промо"
              onClick={close}
            >
              <X size={23} />
            </button>
          </header>
          <h1
            className="welcome-title"
            id="welcome-title"
            ref={title}
            tabIndex={-1}
          >
            Кофе и выпечка
          </h1>
          <PromoOffer item={byId.almond} withFood="с миндальным круассаном" />
        </section>
        <section className="welcome-scene welcome-berry">
          <img className="welcome-photo" src={asset("welcome-raf")} alt="" />
          <PromoOffer
            item={byId["raf-blueberry-muffin"]}
            withFood="с черничным маффином"
          />
        </section>
        <footer className="welcome-footer">
          <button className="welcome-action" onClick={seeCombos}>
            Все комбо <ArrowRight size={20} />
          </button>
        </footer>
      </div>
    </m.dialog>
  );
}
