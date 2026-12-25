import { motion, type MotionValue, useReducedMotion, useTransform } from "motion/react";
import type { CSSProperties } from "react";
import { asset } from "@/lib/asset";
import { type Floater, FLOATERS, type HeroFrame, project, SLICE } from "@/three/heroLayout";
import stills from "@/three/heroStills.json";

type StillName = keyof typeof stills;

interface HeroStillProps {
  frame: HeroFrame;
  size: { width: number; height: number };
  scroll: MotionValue<number>;
  /** Off while this is only standing in for the live scene. */
  withFloaters: boolean;
}

/**
 * The hero without WebGL. Every layer is a render of the live scene, placed with
 * the same camera maths, and moved with transforms only so any phone can run it.
 */
export function HeroStill({ frame, size, scroll, withFloaters }: HeroStillProps) {
  const reduced = useReducedMotion();
  const layout = frame.compact ? "compact" : "wide";
  const cakeName: StillName = frame.compact ? "cake-compact" : "cake";
  const cake = stills[cakeName];
  const at = project([0, 0.52, 0], frame, size.width, size.height);
  const cakeY = useTransform(scroll, [0, 1], [0, reduced ? 0 : 60]);

  const floaters: Floater[] = [
    { ...SLICE[layout], id: "slice", asset: "Slice", bob: 0.06, speed: 0.52, lift: 1.6 },
    ...FLOATERS[layout].filter((f) => !f.rest),
  ];

  return (
    <>
      <motion.div
        className="absolute"
        style={{
          y: cakeY,
          left: at.left + cake.x * at.unit,
          top: at.top + cake.y * at.unit,
          width: cake.w * at.unit,
          height: cake.h * at.unit,
        }}
      >
        {/* Rises into place fully visible. A fade would hold back the largest paint on slow phones. */}
        <motion.img
          src={asset(`images/hero/${cakeName}.webp`)}
          alt=""
          width={cake.px[0]}
          height={cake.px[1]}
          fetchPriority="high"
          initial={reduced ? false : { y: 44, scale: 0.985 }}
          animate={{ y: 0, scale: 1 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className="h-full w-full max-w-none"
        />
      </motion.div>
      {withFloaters &&
        floaters.map((floater, index) => (
          <Sprite key={floater.id} floater={floater} index={index} frame={frame} size={size} scroll={scroll} still={reduced ?? false} />
        ))}
    </>
  );
}

interface SpriteProps {
  floater: Floater;
  index: number;
  frame: HeroFrame;
  size: { width: number; height: number };
  scroll: MotionValue<number>;
  still: boolean;
}

function Sprite({ floater, index, frame, size, scroll, still }: SpriteProps) {
  const name = floater.id as StillName;
  const image = stills[name];
  const at = project(floater.pos, frame, size.width, size.height);
  // sprites were captured at their desktop scale
  const captured = floater.id === "slice" ? SLICE.wide.scale : (FLOATERS.wide.find((f) => f.id === floater.id)?.scale ?? floater.scale);
  const unit = at.unit * (floater.scale / captured);
  const y = useTransform(scroll, [0, 1], [0, still ? 0 : -(floater.lift ?? 1) * at.unit]);
  const bob = (floater.bob ?? 0.05) * at.unit * 1.5;

  return (
    <motion.div
      className="absolute"
      style={{ y, left: at.left + image.x * unit, top: at.top + image.y * unit, width: image.w * unit, height: image.h * unit }}
    >
      <div className="bob h-full w-full" style={{ "--bob": `${bob}px`, "--bob-time": `${(Math.PI / (floater.speed ?? 0.5)).toFixed(2)}s` } as CSSProperties}>
        <motion.img
          src={asset(`images/hero/${name}.webp`)}
          alt=""
          width={image.px[0]}
          height={image.px[1]}
          className="h-full w-full"
          initial={still ? false : { opacity: 0, y: 130, rotate: 14 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 1.5, delay: 0.45 + index * 0.1, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </motion.div>
  );
}
