import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { asset } from "@/lib/asset";
import { cn } from "@/utils/cn";

/** Cut from the hero scene without its wall shadow. */
const SPRITES = {
  cookie: [394, 357],
  bar: [404, 199],
  curl: [187, 164],
} as const;

interface FloatingSpriteProps {
  name: keyof typeof SPRITES;
  /** Position and width classes. */
  className: string;
  /** Pixels it drifts while its section scrolls past. */
  drift?: number;
  turn?: number;
}

/** A piece of the hero scene that wanders further down the page and drifts gently as you scroll. */
export function FloatingSprite({ name, className, drift = 120, turn = 16 }: FloatingSpriteProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [drift, -drift]);
  const rotate = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [-turn / 2, turn / 2]);
  const [width, height] = SPRITES[name];
  return (
    <div ref={ref} aria-hidden className={cn("pointer-events-none absolute", className)}>
      <motion.img
        src={asset(`images/hero/float-${name}.webp`)}
        alt=""
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        style={{ y, rotate }}
        className="h-auto w-full drop-shadow-[0_30px_24px_rgb(42_19_11/0.3)]"
      />
    </div>
  );
}
