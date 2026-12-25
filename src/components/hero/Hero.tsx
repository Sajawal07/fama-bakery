import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/icons";
import { Wall, WindowLight } from "@/components/ui/PlasterWall";
import { generalEnquiry } from "@/lib/whatsapp";
import { type HeroFrame, heroFrame } from "@/three/heroLayout";
import { HeroStage } from "./HeroStage";

const ease = [0.16, 1, 0.3, 1] as const;

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const [size, setSize] = useState({ width: 0, height: 0 });
  const [frame, setFrame] = useState<HeroFrame | null>(null);

  // Fit the cake to the space the words leave free, whatever the screen size.
  useLayoutEffect(() => {
    const hero = heroRef.current;
    const intro = introRef.current;
    const actions = actionsRef.current;
    if (!hero || !intro || !actions) return;
    const measure = () => {
      const width = hero.clientWidth;
      const height = hero.clientHeight;
      setSize({ width, height });
      setFrame(
        heroFrame(width, height, {
          left: intro.offsetLeft + intro.offsetWidth,
          top: intro.offsetTop + intro.offsetHeight + 4,
          bottom: actions.offsetTop,
        }),
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(hero);
    observer.observe(intro);
    return () => observer.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const headingY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 150]);
  const lightY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 90]);

  const rise = (delay: number) => ({
    initial: reduced ? false : { opacity: 0, y: 26 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease },
  });
  const line = (delay: number) => ({
    initial: reduced ? false : { y: "112%", rotate: 2.5 },
    animate: { y: "0%", rotate: 0 },
    transition: { duration: 1.15, delay, ease },
  });

  return (
    <section
      ref={heroRef}
      id="top"
      className="relative isolate flex h-svh max-h-[72rem] min-h-[38rem] flex-col overflow-hidden bg-toffee text-malai"
    >
      <Wall className="hero-wall-top" />
      <motion.div
        aria-hidden
        style={{ y: lightY }}
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2.2, ease: "easeOut" }}
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <WindowLight className="left-[4%] top-[34%] h-[70%] w-[112%] opacity-[0.17] min-[56rem]:-top-[14%] min-[56rem]:left-[46%] min-[56rem]:h-[118%] min-[56rem]:w-[48%] min-[56rem]:opacity-20" />
      </motion.div>

      <div className="mx-auto flex w-full max-w-[96rem] flex-1 flex-col px-5 pb-5 pt-[4.9rem] sm:px-8 sm:pb-8 sm:pt-24 min-[56rem]:justify-center min-[56rem]:pb-10 min-[56rem]:pt-20 lg:px-14 [@media(min-height:46rem)]:max-sm:pt-24">
        <div ref={introRef} className="w-fit">
          {/* The headline sits behind the 3D stage, so real shadows fall across it. */}
          <motion.h1
            style={{ y: headingY }}
            className="text-[clamp(2.4rem,12.4vw,4.6rem)] leading-[0.98] tracking-[-0.012em] sm:text-[4.9rem] min-[56rem]:text-[clamp(3.4rem,6.2vw,6.7rem)]"
          >
            {["Freshly Baked.", "Made with Love."].map((text, i) => (
              <span key={text} className="-mx-2 block overflow-hidden px-2 pb-[0.16em] pt-[0.06em] [&:not(:first-child)]:-mt-[0.2em]">
                <motion.span className="block origin-left whitespace-nowrap" {...line(0.12 + i * 0.12)}>
                  {text}
                </motion.span>
              </span>
            ))}
          </motion.h1>
          <motion.p
            {...rise(0.55)}
            className="relative z-20 mt-3 max-w-[31rem] text-[1.075rem] leading-[1.45] text-malai sm:mt-4 sm:text-xl sm:leading-[1.55] min-[56rem]:mt-6 min-[56rem]:max-w-[24rem] xl:max-w-[31rem] xl:text-[1.3rem]"
          >
            Fama’s Bakery is a home kitchen in Pakistan. Brownies, patties, tea cake and more, made fresh for every order.
          </motion.p>
        </div>

        <motion.div
          ref={actionsRef}
          {...rise(0.72)}
          className="relative z-20 mt-auto flex flex-col gap-2.5 min-[430px]:flex-row min-[56rem]:mt-10 min-[56rem]:flex-col min-[56rem]:items-start min-[56rem]:gap-3 xl:flex-row"
        >
          <ButtonLink href="#menu" variant="cream" size="lg" className="max-sm:min-h-13 min-[430px]:flex-auto min-[430px]:max-sm:px-4 min-[56rem]:flex-none">
            Explore Our Menu
          </ButtonLink>
          <ButtonLink href={generalEnquiry()} external variant="chocolate" size="lg" className="max-sm:min-h-13 min-[430px]:flex-auto min-[430px]:max-sm:px-4 min-[56rem]:flex-none">
            <WhatsAppIcon className="size-5 text-[#3ddc74]" />
            Order on WhatsApp
          </ButtonLink>
        </motion.div>
      </div>

      <div className="absolute inset-0 z-10">
        <HeroStage frame={frame} size={size} scroll={scrollYProgress} />
      </div>
    </section>
  );
}
