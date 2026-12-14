import {
  useLayoutEffect,
  useRef,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  animate,
  useIsPresent,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import * as m from "motion/react-m";
import { X } from "lucide-react";

export function Sheet({
  title,
  close,
  children,
  layout = "",
  heading = true,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  layout?: string;
  heading?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const gesture = useRef<{ id: number; start: number; offset: number } | null>(
    null,
  );
  const dragged = useRef(false);
  const lift = useMotionValue(0);
  const reduced = useReducedMotion();
  const present = useIsPresent();

  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function startDrag(e: PointerEvent<HTMLButtonElement>) {
    if (!present || !e.isPrimary || e.button !== 0) return;
    dragged.current = false;
    lift.stop();
    gesture.current = { id: e.pointerId, start: e.clientY, offset: lift.get() };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function moveDrag(e: PointerEvent<HTMLButtonElement>) {
    const active = gesture.current;
    if (active?.id !== e.pointerId) return;
    const distance = e.clientY - active.start;
    if (Math.abs(distance) > 5) dragged.current = true;
    if (!reduced) lift.set(Math.max(0, active.offset + distance));
  }

  function endDrag(e: PointerEvent<HTMLButtonElement>) {
    const active = gesture.current;
    if (active?.id !== e.pointerId) return;
    gesture.current = null;
    const distance = active.offset + e.clientY - active.start;
    if (
      e.type === "pointerup" &&
      (distance > 64 || (distance > 20 && lift.getVelocity() > 550))
    ) {
      dragged.current = true;
      close();
      return;
    }
    if (!reduced)
      animate(lift, 0, { type: "spring", stiffness: 500, damping: 38 });
  }

  return (
    <m.dialog
      className={"sheet " + layout}
      ref={ref}
      aria-label={title}
      data-exiting={!present}
      initial={{ y: reduced ? "0%" : "100%", opacity: reduced ? 1 : 0.5 }}
      animate={{ y: "0%", opacity: 1 }}
      transition={{ duration: reduced ? 0 : 0.34, ease: [0.2, 0.76, 0.24, 1] }}
      exit={{
        y: reduced ? "0%" : "100%",
        opacity: reduced ? 1 : 0.35,
        transition: {
          duration: reduced ? 0 : 0.21,
          ease: [0.42, 0, 0.85, 0.65],
        },
      }}
      onCancel={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (present) close();
      }}
      onClick={(e) => {
        if (present && e.target === ref.current) close();
      }}
    >
      <m.div className="sheet-surface" style={{ y: lift }} inert={!present}>
        <button
          className="handle"
          onClick={(e) => {
            if ((e.detail === 0 || !dragged.current) && present) close();
          }}
          aria-label="Закрыть"
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <span />
        </button>
        <div className="sheet-inner">
          {heading && (
            <header className="sheet-head">
              <h2>{title}</h2>
              <button
                className="icon"
                aria-label="Закрыть окно"
                onClick={close}
              >
                <X size={18} />
              </button>
            </header>
          )}
          {children}
        </div>
      </m.div>
    </m.dialog>
  );
}
