import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { type CSSProperties, useRef } from "react";
import { Heading, Reveal } from "@/components/ui/Reveal";
import { asset } from "@/lib/asset";
import { cn } from "@/utils/cn";
import cake from "./cakeLayers.json";

/** Top to bottom, one reason for each layer of the slice. */
const REASONS = [
  {
    title: "Fresh Ingredients",
    text: "Real butter, eggs and good chocolate, bought for the orders we have that week.",
    /** Where the pointer line meets the layer, as a fraction of its own height. */
    meets: 0.6,
  },
  {
    title: "Homemade Quality",
    text: "Every patty is folded and every swirl is piped by hand, in a home kitchen.",
    meets: 0.55,
  },
  {
    title: "Freshly Baked",
    text: "Your order comes out of the oven on the day you get it, not the day before.",
    meets: 0.55,
  },
  {
    title: "Made to Order",
    text: "We start when you message us. Want less sugar, or a name on the cupcakes? Just ask.",
    meets: 0.55,
  },
];

/** Space opened between two layers, in the same units as cakeLayers.json. */
const GAP = 148;
const TOTAL = cake.height + GAP * 3;
const pct = (value: number, of: number) => `${(value / of) * 100}%`;

export function WhyChoose() {
  const stageRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ["start 0.92", "center 0.56"] });
  const open = useTransform(scrollYProgress, [0.18, 1], reduced ? [1, 1] : [0, 1], { clamp: true });
  const labels = useTransform(scrollYProgress, [0.62, 1], reduced ? [1, 1] : [0, 1]);
  const line = useTransform(scrollYProgress, [0.55, 0.95], reduced ? [1, 1] : [0, 1]);

  return (
    <section id="why" aria-labelledby="why-heading" className="overflow-x-clip bg-butter py-24 sm:py-28 lg:py-32">
      <div className="mx-auto max-w-[84rem] px-5 sm:px-8">
        <div className="flex flex-col lg:items-center lg:text-center">
          <Heading id="why-heading" className="lg:max-w-[16ch]">
            Why Choose Fama’s Bakery
          </Heading>
          <Reveal>
            <p className="mt-4 max-w-[30rem] text-xl leading-[1.5] text-cocoa">Four layers. Leave one out and it isn’t the same cake.</p>
          </Reveal>
        </div>

        {/* Desktop: the slice opens as you scroll and each layer gets its label */}
        <div ref={stageRef} className="mt-12 hidden lg:grid lg:grid-cols-[1fr_auto_1fr]" style={{ height: "min(54rem, 96vh)" }}>
          <Labels side="left" opacity={labels} line={line} />
          <motion.div
            aria-hidden
            className="relative h-full"
            style={{ aspectRatio: `${cake.width} / ${TOTAL}`, containerType: "size", "--open": open } as unknown as CSSProperties}
          >
            <div className="absolute inset-x-[4%] bottom-[-1.5%] h-[7%] rounded-[50%] bg-cocoa/35 blur-xl" />
            {cake.layers.map((layer, i) => (
              <img
                key={layer.id}
                src={asset(`images/story/${layer.id}.webp`)}
                alt=""
                width={layer.w}
                height={layer.h}
                loading="lazy"
                decoding="async"
                className="absolute max-w-none"
                style={{
                  zIndex: 4 - i,
                  left: pct(layer.x, cake.width),
                  top: pct(layer.y, TOTAL),
                  width: pct(layer.w, cake.width),
                  transform: `translateY(calc((1.5 + ${i - 1.5} * var(--open)) * ${(GAP / TOTAL) * 100}cqh))`,
                }}
              />
            ))}
          </motion.div>
          <Labels side="right" opacity={labels} line={line} />
        </div>

        {/* Phones and tablets: the same slice, one layer per row */}
        <ul className="mt-10 grid gap-2 lg:hidden">
          {REASONS.map((reason, i) => {
            const layer = cake.layers[i];
            return (
              <li key={reason.title}>
                <Reveal className="grid grid-cols-[38%_1fr] items-center gap-5 sm:grid-cols-[14rem_1fr] sm:gap-10">
                  <img src={asset(`images/story/${layer.id}.webp`)} alt="" width={layer.w} height={layer.h} loading="lazy" decoding="async" className="h-auto w-full" />
                  <div>
                    <h3 className="text-[1.75rem] leading-[1.1] sm:text-[2.2rem]">{reason.title}</h3>
                    <p className="mt-1.5 max-w-[26rem] leading-[1.45] text-cocoa sm:text-lg">{reason.text}</p>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

type Progress = ReturnType<typeof useTransform<number, number>>;

function Labels({ side, opacity, line }: { side: "left" | "right"; opacity: Progress; line: Progress }) {
  const left = side === "left";
  return (
    <motion.ul style={{ opacity }} className="relative">
      {REASONS.map((reason, i) => {
        if ((i % 2 === 0) !== left) return null;
        const layer = cake.layers[i];
        const top = pct(layer.y + layer.h * reason.meets + i * GAP, TOTAL);
        return (
          <li key={reason.title} className={cn("absolute inset-x-0", left ? "pr-[9.5rem] text-right" : "pl-[9.5rem]")} style={{ top }}>
            <motion.span
              aria-hidden
              style={{ scaleX: line }}
              className={cn("absolute top-0 h-[1.5px] w-32 bg-toffee/60", left ? "right-1 origin-right" : "left-1 origin-left")}
            />
            <div className={cn("-translate-y-6 max-w-[21rem]", left && "ml-auto")}>
              <h3 className="text-[2.35rem] leading-[1.05]">{reason.title}</h3>
              <p className="mt-2 text-lg leading-[1.5] text-cocoa">{reason.text}</p>
            </div>
          </li>
        );
      })}
    </motion.ul>
  );
}
