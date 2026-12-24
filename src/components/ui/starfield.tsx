"use client";

/* Sternenfeld aus 21st.dev „Pricing“ (ravikatiyar162), Sterne in Teal, folgen leicht dem Zeiger. */

import { motion, useInView, useMotionValueEvent, useReducedMotion, useSpring, type MotionValue } from "motion/react";
import { useState, type RefObject } from "react";

export type Mouse = { x: number | null; y: number | null };

function Star({
  mousePosition,
  containerRef,
}: {
  mousePosition: MotionValue<Mouse>;
  containerRef: RefObject<HTMLDivElement | null>;
}) {
  const reduced = useReducedMotion();
  const [initialPos] = useState(() => ({
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    width: `${1 + Math.random() * 2}px`,
    height: `${1 + Math.random() * 2}px`,
    duration: 2 + Math.random() * 3,
    delay: Math.random() * 5,
  }));

  const springConfig = { stiffness: 100, damping: 15, mass: 0.1 };
  const springX = useSpring(0, springConfig);
  const springY = useSpring(0, springConfig);

  useMotionValueEvent(mousePosition, "change", (mouse) => {
    if (!containerRef.current || mouse.x === null || mouse.y === null) {
      springX.set(0);
      springY.set(0);
      return;
    }

    const containerRect = containerRef.current.getBoundingClientRect();
    const starX =
      containerRect.left +
      (parseFloat(initialPos.left) / 100) * containerRect.width;
    const starY =
      containerRect.top +
      (parseFloat(initialPos.top) / 100) * containerRect.height;

    const deltaX = mouse.x - starX;
    const deltaY = mouse.y - starY;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

    const radius = 600; // Radius of magnetic influence

    if (distance < radius) {
      const force = 1 - distance / radius;
      const pullX = deltaX * force * 0.5;
      const pullY = deltaY * force * 0.5;
      springX.set(pullX);
      springY.set(pullY);
    } else {
      springX.set(0);
      springY.set(0);
    }
  });

  return (
    <motion.div
      className="absolute bg-signal rounded-full"
      style={{
        top: initialPos.top,
        left: initialPos.left,
        width: initialPos.width,
        height: initialPos.height,
        x: springX,
        y: springY,
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: reduced ? 0.5 : [0, 1, 0] }}
      transition={{
        duration: initialPos.duration,
        repeat: reduced ? 0 : Infinity,
        delay: reduced ? 0 : initialPos.delay,
      }}
    />
  );
}

export function InteractiveStarfield({
  mousePosition,
  containerRef,
}: {
  mousePosition: MotionValue<Mouse>;
  containerRef: RefObject<HTMLDivElement | null>;
}) {
  // Zufallspositionen nur im Browser und nur, solange der Bereich sichtbar ist
  const inView = useInView(containerRef, { margin: "200px" });
  return (
    <div aria-hidden className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none">
      {inView &&
        Array.from({ length: 150 }).map((_, i) => (
          <Star
            key={`star-${i}`}
            mousePosition={mousePosition}
            containerRef={containerRef}
          />
        ))}
    </div>
  );
}
