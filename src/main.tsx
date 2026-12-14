import { createRoot } from "react-dom/client";
import {
  domAnimation,
  LazyMotion,
  MotionConfig,
  useReducedMotion,
} from "motion/react";
import { App } from "./App";
import "./styles.css";

function Root() {
  const reduceMotion = useReducedMotion();
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig
        reducedMotion="user"
        transition={{
          duration: reduceMotion ? 0 : 0.2,
          ease: [0.22, 0.8, 0.24, 1],
        }}
      >
        <App />
      </MotionConfig>
    </LazyMotion>
  );
}

createRoot(document.getElementById("root")!).render(<Root />);
