"use client";

/* 21st.dev „Pricing“ (ravikatiyar162). Abweichungen vom Original: keine Preise, Umschalter für
   Kundengruppen statt Monat/Jahr, WIRIDA-W statt Stern im Abzeichen, Sterne in Teal,
   Farben über die Projekt-Tokens (globals.css). Mausposition läuft als MotionValue, damit
   Zeigerbewegungen keine 150 Sterne neu rendern. */

import { motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring, type MotionValue } from "motion/react";
import { createContext, useContext, useId, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import confetti from "canvas-confetti";
import Link from "next/link";
import { Check } from "lucide-react";
import { cva } from "class-variance-authority";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { W_MARK } from "@/components/site/logo-paths";
import type { ServicePackage } from "@/content/packages";

// --- UTILITY FUNCTIONS ---

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const m = matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => matchMedia(query).matches,
    () => false,
  );
}

// --- BASE UI COMPONENTS (BUTTON) ---

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

// --- INTERACTIVE STARFIELD ---

type Mouse = { x: number | null; y: number | null };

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

function InteractiveStarfield({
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

// --- PRICING COMPONENT LOGIC ---

type PackageGroup = { id: string; label: string; packages: ServicePackage[] };

interface PricingSectionProps {
  id: string;
  groups: PackageGroup[];
  initialGroup?: number;
  title: string;
  description: string;
}

// Context for state management
const PricingContext = createContext<{
  groups: PackageGroup[];
  active: number;
  setActive: (value: number) => void;
}>({ groups: [], active: 0, setActive: () => {} });

// Main PricingSection Component
export function PricingSection({ id, groups, initialGroup = 0, title, description }: PricingSectionProps) {
  const [active, setActive] = useState(initialGroup);
  const containerRef = useRef<HTMLDivElement>(null);
  const mousePosition = useMotionValue<Mouse>({ x: null, y: null });

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const { clientX, clientY } = event;
    mousePosition.set({ x: clientX, y: clientY });
  };

  return (
    <PricingContext.Provider value={{ groups, active, setActive }}>
      <section
        ref={containerRef}
        aria-labelledby={id}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => mousePosition.set({ x: null, y: null })}
        className="relative w-full bg-background py-20 sm:py-24"
      >
        <InteractiveStarfield
          mousePosition={mousePosition}
          containerRef={containerRef}
        />
        <div className="relative z-10 container mx-auto px-4 md:px-6">
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-12">
            <h2 id={id} className="text-4xl font-bold tracking-tighter sm:text-5xl text-foreground">
              {title}
            </h2>
            <p className="text-muted-foreground text-lg whitespace-pre-line">
              {description}
            </p>
          </div>
          <PricingToggle />
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 items-start gap-8">
            {groups[active].packages.map((plan, index) => (
              <PricingCard key={plan.id} plan={plan} index={index} />
            ))}
          </div>
        </div>
      </section>
    </PricingContext.Provider>
  );
}

// Pricing Toggle Component
function PricingToggle() {
  const { groups, active, setActive } = useContext(PricingContext);
  const pillId = useId();

  const handleToggle = (index: number, button: HTMLButtonElement) => {
    if (active === index) return;
    setActive(index);

    if (index > 0) {
      const rect = button.getBoundingClientRect();
      confetti({
        particleCount: 80,
        spread: 80,
        origin: {
          x: (rect.left + rect.width / 2) / window.innerWidth,
          y: (rect.top + rect.height / 2) / window.innerHeight,
        },
        colors: ["#16c8bd", "#f4f5f7", "#8d9096"],
        ticks: 300,
        gravity: 1.2,
        decay: 0.94,
        startVelocity: 30,
        disableForReducedMotion: true,
      });
    }
  };

  return (
    <div className="flex justify-center">
      <div role="group" aria-label="Pakete für" className="relative flex w-fit items-center rounded-full bg-muted p-1">
        {groups.map((g, i) => (
          <button
            key={g.id}
            type="button"
            aria-pressed={i === active}
            onClick={(e) => handleToggle(i, e.currentTarget)}
            data-cta={`pakete-${g.id}`}
            className={cn(
              "relative min-h-11 rounded-full px-4 sm:px-6 py-2 text-sm font-medium transition-colors",
              i === active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {i === active && (
              <motion.span
                layoutId={pillId}
                className="absolute inset-0 rounded-full bg-primary"
                transition={{ type: "spring", stiffness: 500, damping: 40 }}
              />
            )}
            <span className="relative z-10">{g.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// Pricing Card Component
function PricingCard({ plan, index }: { plan: ServicePackage; index: number }) {
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  return (
    <motion.div
      initial={{ y: 50, opacity: 0 }}
      whileInView={{
        y: plan.featured && isDesktop ? -20 : 0,
        opacity: 1,
      }}
      viewport={{ once: true }}
      transition={{
        duration: 0.6,
        type: "spring",
        stiffness: 100,
        damping: 20,
        delay: index * 0.15,
      }}
      className={cn(
        "rounded-2xl p-8 flex flex-col relative bg-background/70 backdrop-blur-sm",
        plan.featured
          ? "border-2 border-primary shadow-xl"
          : "border border-border",
      )}
    >
      {plan.featured && (
        <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2">
          <div className="bg-primary py-1.5 px-4 rounded-full flex items-center gap-1.5">
            <svg viewBox="18 22 500 200" aria-hidden className="w-6 fill-current text-primary-foreground">
              <path d={W_MARK} />
            </svg>
            <span className="text-primary-foreground text-sm font-semibold">
              Empfohlen
            </span>
          </div>
        </div>
      )}
      <div className="flex-1 flex flex-col text-center">
        <h3 className="text-xl font-semibold text-foreground">{plan.name}</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          {plan.text}
        </p>
        {plan.items.length > 0 ? (
          <ul
            role="list"
            className="mt-8 space-y-3 text-sm leading-6 text-left text-muted-foreground"
          >
            {plan.items.map((feature) => (
              <li key={feature} className="flex gap-x-3">
                <Check
                  className="h-6 w-5 flex-none text-primary"
                  aria-hidden="true"
                />
                {feature}
              </li>
            ))}
          </ul>
        ) : (
          // Platz für vier Punkte, solange noch keine Inhalte vorliegen
          <div aria-hidden className="mt-8 h-33" />
        )}

        <div className="mt-auto pt-8">
          <Link
            href={plan.href}
            data-cta={`paket-${plan.id}`}
            aria-label={`${plan.cta}: ${plan.name}`}
            className={cn(
              buttonVariants({
                variant: plan.featured ? "default" : "outline",
                size: "lg",
              }),
              "w-full",
            )}
          >
            {plan.cta}
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
