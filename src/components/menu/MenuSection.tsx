import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import { FloatingSprite } from "@/components/ui/FloatingSprite";
import { Heading, Reveal } from "@/components/ui/Reveal";
import { type Category, type Product, products } from "@/config/bakery.config";
import { cn } from "@/utils/cn";
import { ProductCard } from "./ProductCard";
import { ProductDialog } from "./ProductDialog";

type Filter = "all" | Category;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "Everything" },
  { value: "sweet", label: "Sweet" },
  { value: "savoury", label: "Savoury" },
];

export function MenuSection() {
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<Product | null>(null);
  const reduced = useReducedMotion();
  const visible = useMemo(() => products.filter((p) => filter === "all" || p.category === filter), [filter]);

  return (
    <section id="menu" aria-labelledby="menu-heading" className="relative overflow-x-clip pb-20 pt-24 sm:pb-24 lg:pt-32">
      <FloatingSprite name="cookie" className="-right-14 -top-6 w-36 sm:-right-8 sm:w-44 lg:right-[5%] lg:top-6 lg:w-52" drift={70} turn={30} />

      <div className="relative mx-auto max-w-[96rem] px-5 sm:px-8 lg:px-14">
        <Heading id="menu-heading">Our Menu</Heading>
        <Reveal className="mt-4 flex flex-col gap-7 lg:mt-5 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-[34rem] text-xl leading-[1.5] text-cocoa">
            Eight things, baked well. Tap a photo to read more, or order straight away on WhatsApp.
          </p>
          <div role="group" aria-label="Filter the menu" className="-ml-1 flex gap-1">
            {FILTERS.map(({ value, label }) => {
              const selected = filter === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setFilter(value)}
                  className={cn("relative min-h-12 rounded-full px-5 text-[1.0625rem] font-medium transition-colors duration-300", selected ? "text-malai" : "text-chocolate hover:bg-chocolate/8")}
                >
                  {selected && (
                    <motion.span layoutId="menu-filter" className="absolute inset-0 rounded-full bg-chocolate" transition={{ type: "spring", stiffness: 380, damping: 34 }} />
                  )}
                  <span className="relative">{label}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        <motion.ul layout={!reduced} className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((product, index) => (
              <motion.li
                key={product.id}
                layout={!reduced}
                initial={reduced ? false : { opacity: 0, y: 44 }}
                whileInView={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.25 } }}
                viewport={{ once: true, margin: "0px 0px -8% 0px" }}
                transition={{ duration: 0.8, delay: (index % 4) * 0.07, ease: [0.16, 1, 0.3, 1], layout: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }}
              >
                <ProductCard product={product} onOpen={() => setOpen(product)} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </div>

      <ProductDialog product={open} list={visible} onChange={setOpen} onClose={() => setOpen(null)} />
    </section>
  );
}
