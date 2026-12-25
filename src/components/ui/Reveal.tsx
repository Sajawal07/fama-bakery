import { motion, useReducedMotion, type Variants } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

const ease = [0.16, 1, 0.3, 1] as const;

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/** Fades a block up the first time it enters the screen. */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

interface HeadingProps {
  id?: string;
  children: string;
  className?: string;
}

const line: Variants = {
  hidden: { y: "108%", rotate: 2 },
  shown: { y: "0%", rotate: 0, transition: { duration: 1.05, ease } },
};

/**
 * Section heading that rises out of its own baseline, the same way the hero headline does.
 * The heading box is what gets observed: the text itself starts fully clipped, so it would never count as "in view".
 */
export function Heading({ id, children, className }: HeadingProps) {
  const reduced = useReducedMotion();
  return (
    <motion.h2
      id={id}
      className={cn("text-[clamp(2.7rem,6.2vw,5.4rem)] leading-[1.02] tracking-[-0.012em]", className)}
      initial={reduced ? false : "hidden"}
      whileInView="shown"
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
    >
      <span className="-mx-2 block overflow-hidden px-2 pb-[0.16em] pt-[0.05em]">
        <motion.span className="block origin-left" variants={line}>
          {children}
        </motion.span>
      </span>
    </motion.h2>
  );
}
