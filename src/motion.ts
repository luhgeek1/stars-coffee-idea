import type { Variants } from "motion/react";

export const reveal: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

export const appear = {
  variants: reveal,
  initial: "hidden",
  animate: "visible",
  exit: "hidden",
} as const;
