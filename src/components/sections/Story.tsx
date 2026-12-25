import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { Heading, Reveal } from "@/components/ui/Reveal";
import { Signature } from "@/components/ui/Signature";
import { story } from "@/config/bakery.config";
import { asset, srcSet } from "@/lib/asset";

export function Story() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduced ? ["0%", "0%"] : ["-6%", "6%"]);

  return (
    <section id="story" ref={ref} aria-labelledby="story-heading" className="grid bg-chocolate text-malai lg:grid-cols-[1.08fr_1fr]">
      <div className="relative aspect-[1/1.05] overflow-hidden sm:aspect-[1/0.9] lg:aspect-auto lg:min-h-[54rem]">
        <motion.img
          src={asset("images/story/kitchen-1000.webp")}
          srcSet={srcSet("images/story/kitchen", [640, 1000, 1500])}
          sizes="(min-width: 1024px) 52vw, 100vw"
          alt={story.imageAlt}
          width={1500}
          height={1876}
          loading="lazy"
          decoding="async"
          style={{ y }}
          className="absolute -top-[7%] left-0 h-[114%] w-full object-cover object-[50%_62%]"
        />
      </div>

      <div className="flex flex-col justify-center px-5 pb-20 pt-14 sm:px-8 sm:pb-24 lg:px-[clamp(3rem,6vw,7rem)] lg:py-28">
        <Heading id="story-heading" className="max-w-[11ch]">
          {story.heading}
        </Heading>
        <div className="mt-6 grid max-w-[33rem] gap-5 text-xl leading-[1.55] text-malai/90">
          {story.paragraphs.map((paragraph, index) => (
            <Reveal key={paragraph} delay={index * 0.06}>
              <p className={index === story.paragraphs.length - 1 ? "font-display text-[1.75rem] leading-[1.25] text-malai" : undefined}>{paragraph}</p>
            </Reveal>
          ))}
        </div>
        <Signature className="mt-9 h-24 w-auto self-start text-gold" />
      </div>
    </section>
  );
}
