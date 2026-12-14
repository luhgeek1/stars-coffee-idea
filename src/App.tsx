import {
  useEffect,
  useLayoutEffect,
  useState,
  type CSSProperties,
} from "react";
import { flushSync } from "react-dom";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { appear } from "./motion";
import {
  Bell,
  Check,
  ChevronRight,
  Gift,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Ticket,
  UserRound,
} from "lucide-react";
import {
  adjust,
  asset,
  byId,
  cafes,
  imageFile,
  keyOf,
  load,
  money,
  optionsText,
  save,
  subtotal,
  type Item,
  type Line,
} from "./data";
import {
  BonusCard,
  Catalogue,
  Home,
  jumpCategory,
  type HomeAction,
} from "./Home";
import { Cart } from "./Cart";
import { Sheet } from "./Sheet";
import { Locations } from "./Locations";
import { ProductDetail } from "./ProductDetail";
import { WelcomePromo } from "./WelcomePromo";
type Page = "home" | "menu" | "combo" | "cafes" | "profile";
type Panel =
  | "card"
  | "cart"
  | "receipt"
  | "choose"
  | "city"
  | "story0"
  | "story1"
  | "promo"
  | "notices"
  | "support"
  | "review"
  | "logout"
  | "delete"
  | "cardInfo"
  | null;
type Wallet = "Бонусная карта" | "Купоны" | "Сертификаты";
const pages = ["home", "menu", "combo", "cafes", "profile"];
const readPage = (): Page => {
  const h = location.hash.slice(1);
  return pages.includes(h) ? (h as Page) : "home";
};
const welcomeKey = "stars-welcome-combos-seen";
function showWelcomeOnEntry() {
  if (readPage() !== "home") return false;
  try {
    return sessionStorage.getItem(welcomeKey) !== "1";
  } catch {
    return true;
  }
}
const navItems = [
  { key: "home", label: "Главная", art: 0 },
  { key: "menu", label: "Меню", art: 1 },
  { key: "card", label: "Карта", art: 2 },
  { key: "cafes", label: "Кофейни", art: 3 },
  { key: "profile", label: "Профиль", art: 4 },
] as const;
function feedbackRead() {
  try {
    return localStorage.getItem("stars-feedback-demo") || "";
  } catch {
    return "";
  }
}
function canAnimatePage() {
  return (
    typeof document.startViewTransition === "function" &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !document.querySelector("dialog[open]")
  );
}
function changePage(update: () => void) {
  if (canAnimatePage()) document.startViewTransition(() => flushSync(update));
  else update();
}
export function App() {
  const [s, set] = useState(load),
    [page, setPage] = useState<Page>(readPage),
    [panel, show] = useState<Panel>(null),
    [product, open] = useState<Item | null>(null);
  const [wallet, setWallet] = useState<Wallet>("Бонусная карта"),
    [toast, setToast] = useState<{ message: string; id: number } | null>(null),
    [feedback, writeFeedback] = useState(feedbackRead),
    [guest, setGuest] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(showWelcomeOnEntry);
  useEffect(() => save(s), [s]);
  useEffect(() => {
    const sync = () => {
      const next = readPage();
      changePage(() => {
        setPage(next);
        open(null);
        show(null);
        if (next !== "home") setWelcomeOpen(false);
      });
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  useLayoutEffect(() => {
    if (page === "combo") jumpCategory("Комбо");
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [page]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 1800);
    return () => clearTimeout(t);
  }, [toast]);
  const say = (message: string) =>
    setToast((previous) => ({ message, id: (previous?.id ?? 0) + 1 }));
  const navigate = (p: Page) => {
    open(null);
    show(null);
    if (readPage() === p) {
      if (p === "combo") jumpCategory("Комбо", true);
      else
        window.scrollTo({
          top: 0,
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        });
    } else {
      history.pushState(null, "", "#" + p);
      changePage(() => setPage(p));
    }
  };
  const dismissWelcome = () => {
    setWelcomeOpen(false);
    try {
      sessionStorage.setItem(welcomeKey, "1");
    } catch {
      // The promotion can still be dismissed when session storage is blocked.
    }
  };
  const showWallet = (tab: Wallet) => {
    setWallet(tab);
    show("card");
  };
  const action = (a: HomeAction) => {
    switch (a) {
      case "divage":
        open(byId.divage);
        break;
      case "season":
        jumpCategory("Новый год", true);
        break;
      case "combo":
        navigate("combo");
        break;
      case "coupons":
        showWallet("Купоны");
        break;
      case "gifts":
        showWallet("Сертификаты");
        break;
      case "card":
        showWallet("Бонусная карта");
        break;
      default:
        show(a);
    }
  };
  const change = (line: Line, n: number) =>
    set((prev) => ({ ...prev, lines: adjust(prev.lines, line, n) }));
  const add = (l: Line) => {
    if ((s.lines.find((row) => keyOf(row) === keyOf(l))?.qty ?? 0) >= 99) {
      say("В корзине уже 99 таких позиций");
      return;
    }
    change(l, 1);
    open(null);
    say("Добавлено в корзину");
  };
  const upgrade = (l: Line, p: Item) => {
    set((prev) => {
      const next = { ...l, id: p.id };
      if (
        !prev.lines.some((row) => keyOf(row) === keyOf(l)) ||
        prev.lines.some((row) => keyOf(row) === keyOf(next) && row.qty >= 99)
      )
        return prev;
      return { ...prev, lines: adjust(adjust(prev.lines, l, -1), next, 1) };
    });
  };
  function place(redeem: boolean) {
    set((prev) => {
      if (!prev.lines.length) return prev;
      const sum = subtotal(prev.lines),
        spent = redeem ? Math.min(prev.stars, sum) : 0,
        earned = Math.floor((sum - spent) * 0.03);
      return {
        ...prev,
        lines: [],
        stars: prev.stars - spent + earned,
        paidToDate: prev.paidToDate + sum - spent,
        last: {
          no: (prev.last?.no ?? 100) + 1,
          stage: "accepted",
          cafe: prev.cafe,
          lines: prev.lines,
          total: sum - spent,
          spent,
          earned,
        },
      };
    });
    show("receipt");
  }
  const count = s.lines.reduce((n, l) => n + l.qty, 0),
    receipt = s.last;
  const activeTab =
    panel === "card" || panel === "cardInfo"
      ? "card"
      : page === "combo"
        ? "menu"
        : page;
  const activeIndex = navItems.findIndex(({ key }) => key === activeTab);
  const profileActions = [
    { label: "История покупок", icon: ShoppingBag, fn: () => show("receipt") },
    { label: "Мои уведомления", icon: Bell, fn: () => show("notices") },
    {
      label: "Подарочные карты",
      icon: Ticket,
      fn: () => showWallet("Сертификаты"),
    },
    { label: "Служба поддержки", icon: ShieldCheck, fn: () => show("support") },
    { label: "Оставить отзыв", icon: MessageCircle, fn: () => show("review") },
  ] as const;
  return (
    <>
      <AnimatePresence>
        {welcomeOpen && page === "home" && (
          <WelcomePromo
            close={dismissWelcome}
            seeCombos={() => {
              dismissWelcome();
              navigate("combo");
            }}
          />
        )}
      </AnimatePresence>
      <div className="app-shell">
        <main
          className="page-content"
          data-page-transition={
            typeof document.startViewTransition === "function"
          }
          key={page}
        >
          {page === "home" && (
            <Home paidToDate={s.paidToDate} stars={s.stars} action={action} />
          )}
          {(page === "home" || page === "menu" || page === "combo") && (
            <div className={page === "home" ? "" : "standalone-menu"}>
              <Catalogue open={open} city={() => show("city")} />
            </div>
          )}
          {page === "cafes" && (
            <Locations
              select={(i) => {
                set((prev) => ({ ...prev, cafe: i }));
                say("Для самовывоза выбрана кофейня: " + cafes[i]);
              }}
            />
          )}
          {page === "profile" && (
            <section className="profile">
              <div className="avatar">
                <UserRound fill="currentColor" strokeWidth={1} />
              </div>
              <h2>{guest ? "Гость" : "Демо-профиль"}</h2>
              <AnimatePresence initial={false} mode="wait">
                {guest ? (
                  <m.button
                    key="guest"
                    {...appear}
                    className="primary full"
                    onClick={() => setGuest(false)}
                  >
                    Войти в демо-профиль
                  </m.button>
                ) : (
                  <m.div key="member" {...appear}>
                    <div className="personal">
                      <span>Учебная бонусная карта</span>
                      <span>Заказы сохраняются только в этом браузере</span>
                    </div>
                    <div className="profile-rows">
                      {profileActions.map(({ label, icon: Icon, fn }, i) => (
                        <button
                          key={label}
                          className={i === 3 ? "break-group" : ""}
                          onClick={fn}
                        >
                          <Icon size={21} />
                          {label}
                        </button>
                      ))}
                    </div>
                    <div className="account">
                      <button onClick={() => show("delete")}>
                        Удалить аккаунт
                      </button>
                      <button onClick={() => show("logout")}>Выйти</button>
                    </div>
                  </m.div>
                )}
              </AnimatePresence>
              <img
                className="profile-brand"
                src={imageFile("wordmark.png")}
                alt="Stars Coffee"
              />
            </section>
          )}
        </main>
        <AnimatePresence>
          {count > 0 && page !== "cafes" && (
            <m.button
              key="basket"
              {...appear}
              className="floating-cart"
              aria-label={"Корзина, позиций " + count}
              onClick={() => show("cart")}
            >
              <ShoppingBag size={18} />
              <span className="value-update" key={count}>
                Корзина · {count}
              </span>
              <b className="value-update" key={"total-" + subtotal(s.lines)}>
                {money(subtotal(s.lines))}
              </b>
            </m.button>
          )}
        </AnimatePresence>
        <nav className="bottom-nav" aria-label="Основная навигация">
          <span
            aria-hidden="true"
            className="nav-highlight"
            style={{ "--active-index": activeIndex } as CSSProperties}
          />
          {navItems.map(({ key, label, art }) => {
            const active = key === activeTab;
            return (
              <button
                key={key}
                className={active ? "active" : ""}
                aria-current={active ? "page" : undefined}
                onClick={() =>
                  key === "card" ? showWallet("Бонусная карта") : navigate(key)
                }
              >
                <img src={imageFile("nav-" + art + ".png")} alt="" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>
      <AnimatePresence mode="wait">
        {product && (
          <ProductDetail
            key={"product-" + product.id}
            item={product}
            add={add}
            close={() => open(null)}
          />
        )}
        {panel === "cart" && (
          <Sheet key="cart" title="Корзина" close={() => show(null)}>
            <Cart
              s={s}
              change={change}
              upgrade={upgrade}
              place={place}
              chooseCafe={() => show("choose")}
              back={() => navigate("menu")}
            />
          </Sheet>
        )}
        {panel === "choose" && (
          <Sheet
            key="choose"
            title="Кофейня для самовывоза"
            close={() => show(count ? "cart" : null)}
          >
            <div className="option-list">
              {cafes.map((c, i) => (
                <button
                  key={c}
                  onClick={() => {
                    set((p) => ({ ...p, cafe: i }));
                    show(count ? "cart" : null);
                  }}
                >
                  {c}
                  {i === s.cafe ? <Check /> : <ChevronRight />}
                </button>
              ))}
            </div>
          </Sheet>
        )}
        {panel === "city" && (
          <Sheet key="city" title="Ваш город" close={() => show(null)}>
            <button className="list-row" onClick={() => show(null)}>
              Москва <Check />
            </button>
          </Sheet>
        )}
        {panel === "card" && (
          <Sheet
            key="card"
            title="Моя карта Stars"
            layout="wallet-sheet"
            heading={false}
            close={() => show(null)}
          >
            <BonusCard
              paidToDate={s.paidToDate}
              stars={s.stars}
              open={() => show("cardInfo")}
            />
            <div className="wallet-tabs">
              {(["Бонусная карта", "Купоны", "Сертификаты"] as const).map(
                (tab) => (
                  <button
                    key={tab}
                    aria-pressed={wallet === tab}
                    onClick={() => setWallet(tab)}
                  >
                    {tab}
                  </button>
                ),
              )}
              <button onClick={() => show("cardInfo")}>О карте</button>
            </div>
            <AnimatePresence initial={false} mode="wait">
              {wallet === "Бонусная карта" ? (
                <m.div key={wallet} {...appear}>
                  <div className="scan">
                    <img
                      src={imageFile("demo-bars.svg")}
                      alt="Демонстрационный штрихкод"
                    />
                  </div>
                  <p className="code-caption">000000012</p>
                </m.div>
              ) : (
                <m.div key={wallet} className="wallet-empty" {...appear}>
                  <Gift />
                  <p>
                    {wallet === "Купоны"
                      ? "Активных купонов пока нет"
                      : "Подарочных сертификатов пока нет"}
                  </p>
                </m.div>
              )}
            </AnimatePresence>
          </Sheet>
        )}
        {panel === "cardInfo" && (
          <Sheet
            key="cardInfo"
            title="О карте Stars"
            close={() => show("card")}
          >
            <p>
              Показывайте карту при заказе. На демо-счёт вернутся 3% от суммы
              после списания звёзд.
            </p>
            <button className="primary full" onClick={() => show("card")}>
              К карте
            </button>
          </Sheet>
        )}
        {(panel === "story0" || panel === "story1") && (
          <Sheet
            key={panel}
            title={
              panel === "story0" ? "Знакомый вкус праздника" : "Время согреться"
            }
            layout="story-sheet"
            close={() => show(null)}
          >
            <img
              className="story-art"
              src={asset(
                panel === "story0" ? "official-season-0" : "official-season-1",
              )}
              alt="Сезонное предложение Stars Coffee"
            />
            <button
              className="primary full"
              onClick={() => {
                show(null);
                jumpCategory("Новый год", true);
              }}
            >
              Смотреть в меню
            </button>
          </Sheet>
        )}
        {panel === "promo" && (
          <Sheet
            key="promo"
            title="6-я чашка кофе в подарок"
            close={() => show(null)}
          >
            <img className="wide-art" src={asset("gift-banner")} alt="" />
            <p>
              Покажите бонусную карту при покупке кофе. После пяти отметок
              шестая чашка будет в подарок.
            </p>
            <button
              className="primary full"
              onClick={() => showWallet("Бонусная карта")}
            >
              Показать карту
            </button>
          </Sheet>
        )}
        {panel === "receipt" && (
          <Sheet
            key="receipt"
            title={receipt ? "Заказ № " + receipt.no : "История покупок"}
            close={() => show(null)}
          >
            {receipt ? (
              <>
                <p className="receipt-status value-update" key={receipt.stage}>
                  {
                    {
                      accepted: "Заказ принят",
                      ready: "Готов к выдаче",
                      collected: "Заказ получен",
                    }[receipt.stage]
                  }
                </p>
                <p>
                  Самовывоз ·{" "}
                  {receipt.cafe === null
                    ? "Кофейня недоступна"
                    : cafes[receipt.cafe]}
                </p>
                <ul className="receipt-lines">
                  {receipt.lines.map((l) => (
                    <li key={keyOf(l)}>
                      <b>
                        {byId[l.id].name} × {l.qty}
                      </b>
                      <small>{optionsText(l)}</small>
                    </li>
                  ))}
                </ul>
                <p>
                  Итого <b>{money(receipt.total)}</b> · Начислено{" "}
                  {receipt.earned} ★
                </p>
                {receipt.stage !== "collected" && (
                  <button
                    className="primary full"
                    onClick={() =>
                      set((p) => ({
                        ...p,
                        last: p.last && {
                          ...p.last,
                          stage:
                            p.last.stage === "accepted" ? "ready" : "collected",
                        },
                      }))
                    }
                  >
                    {receipt.stage === "accepted"
                      ? "Показать готовность"
                      : "Подтвердить получение"}
                  </button>
                )}
              </>
            ) : (
              <p>Здесь появится ваш первый демо-заказ.</p>
            )}
          </Sheet>
        )}
        {panel === "notices" && (
          <Sheet key="notices" title="Мои уведомления" close={() => show(null)}>
            {receipt ? (
              <button className="list-row" onClick={() => show("receipt")}>
                Заказ № {receipt.no}
                <ChevronRight />
              </button>
            ) : (
              <p>Новых уведомлений пока нет.</p>
            )}
          </Sheet>
        )}
        {panel === "support" && (
          <Sheet
            key="support"
            title="Служба поддержки"
            close={() => show(null)}
          >
            <p>
              Если возник вопрос о демо-заказе, откройте его карточку. Там
              указаны выбранная кофейня, состав и статус.
            </p>
            <button className="primary full" onClick={() => show("receipt")}>
              История покупок
            </button>
          </Sheet>
        )}
        {panel === "review" && (
          <Sheet key="review" title="Оставить отзыв" close={() => show(null)}>
            <label className="feedback">
              Как прошёл заказ?
              <textarea
                value={feedback}
                onChange={(e) => writeFeedback(e.target.value)}
                placeholder="Ваш отзыв"
              />
            </label>
            <button
              className="primary full"
              disabled={!feedback.trim()}
              onClick={() => {
                try {
                  localStorage.setItem("stars-feedback-demo", feedback);
                } catch {}
                show(null);
                say("Отзыв сохранён на этом устройстве");
              }}
            >
              Сохранить отзыв
            </button>
          </Sheet>
        )}
        {(panel === "logout" || panel === "delete") && (
          <Sheet
            key={panel}
            title={
              panel === "logout"
                ? "Выйти из демо-профиля?"
                : "Очистить демо-профиль?"
            }
            close={() => show(null)}
          >
            {panel === "delete" && (
              <p>
                Корзина, последний заказ, отзыв и звёзды будут удалены с этого
                устройства.
              </p>
            )}
            <button
              className="primary full"
              onClick={() => {
                if (panel === "delete") {
                  set({
                    lines: [],
                    cafe: 0,
                    stars: 0,
                    paidToDate: 0,
                    last: null,
                  });
                  writeFeedback("");
                  try {
                    localStorage.removeItem("stars-feedback-demo");
                  } catch {}
                }
                setGuest(true);
                show(null);
              }}
            >
              {panel === "logout" ? "Выйти" : "Очистить"}
            </button>
          </Sheet>
        )}
      </AnimatePresence>
      <AnimatePresence mode="wait">
        {toast && (
          <m.div key={toast.id} {...appear} className="toast" role="status">
            {toast.message}
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
