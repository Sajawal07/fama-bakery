import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon, InstagramIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/Modal";
import { Heading, Reveal } from "@/components/ui/Reveal";
import { business } from "@/config/bakery.config";
import { asset, srcSet } from "@/lib/asset";
import { cn } from "@/utils/cn";

const SHOTS = [
  { id: "brownie-melt", caption: "Brownies, still warm", big: true },
  { id: "chai", caption: "Tea cake and evening chai" },
  { id: "vanilla-swirl", caption: "Vanilla swirl, chocolate curls" },
  { id: "oven-tray", caption: "First tray of the day" },
  { id: "pizza-pull", caption: "Mini pizza, proper cheese pull" },
  { id: "bread-slices", caption: "Chicken bread, sliced", big: true },
  { id: "cookie-break", caption: "The best half of a cookie" },
  { id: "patties-open", caption: "Inside a chicken patty" },
  { id: "box", caption: "A mixed box, ready to go" },
  { id: "donut-bite", caption: "Somebody couldn’t wait" },
];

export function Gallery() {
  const [open, setOpen] = useState<number | null>(null);
  const step = (by: number) => setOpen((current) => (current === null ? null : (current + by + SHOTS.length) % SHOTS.length));
  const shot = open === null ? null : SHOTS[open];

  return (
    <section id="gallery" aria-labelledby="gallery-heading" className="pb-24 sm:pb-28 lg:pb-32">
      <div className="mx-auto max-w-[96rem] px-5 sm:px-8 lg:px-14">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Heading id="gallery-heading">From Our Kitchen</Heading>
            <Reveal>
              <p className="mt-3 text-xl text-cocoa">
                {business.social.instagram ? `More every week at ${business.instagramHandle}` : "A few recent bakes."}
              </p>
            </Reveal>
          </div>
          {business.social.instagram && (
            <ButtonLink href={business.social.instagram} external variant="outline" size="lg" className="self-start sm:self-auto">
              <InstagramIcon className="size-5" />
              Follow on Instagram
            </ButtonLink>
          )}
        </div>
      </div>

      <ul className="mx-auto mt-9 grid max-w-[104rem] grid-flow-dense grid-cols-2 gap-1.5 px-1.5 sm:grid-cols-4 sm:gap-2 sm:px-2 lg:mt-12">
        {SHOTS.map((item, index) => (
          <li key={item.id} className={cn(item.big && "col-span-2 row-span-2")}>
            <motion.button
              type="button"
              onClick={() => setOpen(index)}
              aria-label={`Open photo: ${item.caption}`}
              initial={{ opacity: 0, clipPath: "inset(12% 12% 12% 12% round 1rem)" }}
              whileInView={{ opacity: 1, clipPath: "inset(0% 0% 0% 0% round 0.6rem)" }}
              viewport={{ once: true, margin: "0px 0px -8% 0px" }}
              transition={{ duration: 1, delay: (index % 4) * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="group relative block aspect-square w-full overflow-hidden"
            >
              <img
                src={asset(`images/gallery/${item.id}-480.webp`)}
                srcSet={srcSet(`images/gallery/${item.id}`, [480, 1000])}
                sizes={item.big ? "(min-width: 640px) 50vw, 100vw" : "(min-width: 640px) 25vw, 50vw"}
                alt={item.caption}
                width={1000}
                height={1000}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-[scale] duration-[1200ms] ease-out-soft group-hover:scale-[1.07] group-focus-visible:scale-[1.07]"
              />
              <span
                aria-hidden
                className="absolute inset-x-0 bottom-0 translate-y-full bg-chocolate/90 px-4 py-3 text-left leading-tight text-malai transition-transform duration-500 ease-out-soft group-hover:translate-y-0 group-focus-visible:translate-y-0"
              >
                {item.caption}
              </span>
            </motion.button>
          </li>
        ))}
      </ul>

      <Modal
        open={shot !== null}
        onClose={() => setOpen(null)}
        label="Photo viewer"
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
        }}
        className="mx-3 my-auto w-full max-w-[min(94vw,calc(100dvh-8.5rem))]"
      >
        {shot && (
          <figure className="overflow-hidden rounded-[1.35rem] bg-chocolate text-malai">
            <div className="relative aspect-square">
              <AnimatePresence initial={false}>
                <motion.img
                  key={shot.id}
                  src={asset(`images/gallery/${shot.id}-1000.webp`)}
                  alt={shot.caption}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45 }}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </AnimatePresence>
            </div>
            <figcaption className="flex items-center justify-between gap-3 py-3 pl-5 pr-3">
              <span className="text-lg leading-tight">{shot.caption}</span>
              <span className="flex shrink-0">
                {[
                  { label: "Previous photo", icon: ArrowLeftIcon, run: () => step(-1) },
                  { label: "Next photo", icon: ArrowRightIcon, run: () => step(1) },
                  { label: "Close photo", icon: CloseIcon, run: () => setOpen(null) },
                ].map(({ label, icon: Icon, run }) => (
                  <button key={label} type="button" aria-label={label} onClick={run} className="grid size-12 place-items-center rounded-full transition-colors hover:bg-malai hover:text-chocolate">
                    <Icon className="size-5" />
                  </button>
                ))}
              </span>
            </figcaption>
          </figure>
        )}
      </Modal>
    </section>
  );
}
