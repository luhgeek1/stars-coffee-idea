import { useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { appear } from "./motion";
import { LocateFixed, Minus, Plus, Search, X } from "lucide-react";
import { asset, cafes, locations, imageFile } from "./data";
export function Locations({ select }: { select: (n: number) => void }) {
  const [query, setQuery] = useState(""),
    [picked, pick] = useState<number | null>(null),
    [searching, search] = useState(false);
  const [zoom, setZoom] = useState(1.3),
    [offset, pan] = useState({ x: -15, y: -15 });
  const [panning, setPanning] = useState(false);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(
    null,
  );
  const fit = (n: number, lim: number) => Math.max(-lim, Math.min(lim, n));
  const selectZoom = (value: number) => {
    setZoom(value);
    pan({ x: 0, y: 0 });
  };
  const map = useRef<HTMLDivElement>(null);
  const [nearby, setNearby] = useState<number[]>([]);
  const groups: { x: number; y: number; ids: number[] }[] = [];
  const viewportWidth =
    map.current?.clientWidth || Math.min(window.innerWidth, 402);
  const viewportHeight = map.current?.clientHeight || window.innerHeight;
  const width = Math.max(viewportWidth, viewportHeight * 0.75);
  const height = Math.max(viewportHeight, viewportWidth / 0.75);
  for (const [id, loc] of locations.entries()) {
    const group = groups.find(
      (g) =>
        Math.hypot(
          ((g.x - loc.x) * width) / 100,
          ((g.y - loc.y) * height) / 100,
        ) *
          zoom <
        28,
    );
    if (group) group.ids.push(id);
    else groups.push({ x: loc.x, y: loc.y, ids: [id] });
  }
  return (
    <section className="locations" aria-label="Карта кофеен">
      <div
        className="map-viewport"
        ref={map}
        onPointerDown={(e) => {
          if ((e.target as Element).closest("button")) return;
          drag.current = {
            x: e.clientX,
            y: e.clientY,
            ox: offset.x,
            oy: offset.y,
          };
          setPanning(true);
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (d)
            pan({
              x: fit(
                d.ox + e.clientX - d.x,
                (width * zoom - e.currentTarget.clientWidth) / 2,
              ),
              y: fit(
                d.oy + e.clientY - d.y,
                (height * zoom - e.currentTarget.clientHeight) / 2,
              ),
            });
        }}
        onLostPointerCapture={() => {
          drag.current = null;
          setPanning(false);
        }}
      >
        <div
          className={"map-image" + (panning ? " panning" : "")}
          style={{
            transform: `translate(${offset.x}px,${offset.y}px) scale(${zoom})`,
            backgroundImage: `url("${asset("moscow-map")}")`,
          }}
        >
          {groups.map(({ x, y, ids }) => (
            <button
              key={ids[0]}
              className={"map-pin" + (ids.length > 1 ? " cluster" : "")}
              style={{
                left: x + "%",
                top: y + "%",
                transform: `translate(-50%,-90%) scale(${1 / zoom})`,
              }}
              aria-label={
                ids.length > 1 ? "Кофейни рядом: " + ids.length : cafes[ids[0]]
              }
              onClick={() => {
                setNearby(ids.length > 1 ? ids : []);
                pick(ids.length > 1 ? null : ids[0]);
                search(false);
              }}
            >
              {ids.length > 1 ? (
                ids.length
              ) : (
                <img src={imageFile("map-pin.png")} alt="" />
              )}
            </button>
          ))}
        </div>
      </div>
      <div className="map-zoom">
        <button
          aria-label="Приблизить карту"
          onClick={() => selectZoom(Math.min(3, zoom + 0.35))}
        >
          <Plus size={16} />
        </button>
        <button
          aria-label="Отдалить карту"
          onClick={() => selectZoom(Math.max(1, zoom - 0.35))}
        >
          <Minus size={16} />
        </button>
      </div>
      <div className="map-controls">
        <AnimatePresence mode="wait">
          {nearby.length > 0 && !searching && (
            <m.div key="nearby" className="map-results" {...appear}>
              {nearby.map((id) => (
                <button
                  key={id}
                  onClick={() => {
                    pick(id);
                    setNearby([]);
                  }}
                >
                  {cafes[id]}
                </button>
              ))}
            </m.div>
          )}
          {picked !== null && !searching && (
            <m.div key="pick" className="map-choice" {...appear}>
              <button
                className="icon dismiss"
                aria-label="Закрыть кофейню"
                onClick={() => pick(null)}
              >
                <X size={16} />
              </button>
              <b>Stars Coffee</b>
              <p>{cafes[picked]}</p>
              <button
                className="primary full"
                onClick={() => {
                  select(picked);
                  pick(null);
                }}
              >
                Выбрать кофейню
              </button>
            </m.div>
          )}
          {searching && (
            <m.div key="search" className="map-results" {...appear}>
              {cafes.map(
                (c, i) =>
                  c.toLowerCase().includes(query.trim().toLowerCase()) && (
                    <button
                      key={c}
                      onClick={() => {
                        pick(i);
                        search(false);
                        setQuery("");
                      }}
                    >
                      {c}
                    </button>
                  ),
              )}
              {!cafes.some((c) =>
                c.toLowerCase().includes(query.trim().toLowerCase()),
              ) && <p>Кофеен по этому запросу нет</p>}
            </m.div>
          )}
        </AnimatePresence>
        <div className="map-search">
          <label>
            <Search size={19} />
            <input
              value={query}
              placeholder="Поиск"
              aria-label="Поиск кофеен"
              onFocus={() => {
                search(true);
                setNearby([]);
              }}
              onChange={(e) => {
                setQuery(e.target.value);
                search(true);
              }}
            />
            {searching && (
              <button
                aria-label="Закрыть поиск"
                onClick={() => {
                  search(false);
                  setQuery("");
                }}
              >
                <X size={16} />
              </button>
            )}
          </label>
          <button
            className="locate"
            aria-label="Показать центр Москвы"
            onClick={() => {
              selectZoom(1.3);
              setNearby([]);
              pick(null);
              search(false);
            }}
          >
            <LocateFixed size={21} />
          </button>
        </div>
        <small className="map-credit">
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noreferrer"
          >
            © OpenStreetMap
          </a>
        </small>
      </div>
    </section>
  );
}
