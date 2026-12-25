import { motion, type MotionValue, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/icons";
import { Heading, Reveal } from "@/components/ui/Reveal";
import { type BestSeller, bestSellers } from "@/config/bakery.config";
import { formatPrice } from "@/lib/format";
import { isDark, photoOf, productById, surfaceOf } from "@/lib/products";
import { productLink } from "@/lib/whatsapp";
import { useOrder } from "@/order/OrderContext";
import { cn } from "@/utils/cn";

/** Large panels that slide over one another like trays going onto a rack. */
export function BestSellers() {
  const stackRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: stackRef, offset: ["start start", "end end"] });

  return (
    <section id="best-sellers" aria-labelledby="best-sellers-heading" className="px-3 pb-16 sm:px-5 lg:pb-24">
      <div className="mx-auto mb-8 max-w-[96rem] px-2 sm:px-3 lg:mb-10 lg:px-9">
        <Heading id="best-sellers-heading">Best Sellers</Heading>
        <Reveal>
          <p className="mt-3 max-w-[34rem] text-xl leading-[1.5] text-cocoa">The three that end up in almost every box we pack.</p>
        </Reveal>
      </div>
      <ol ref={stackRef} className="mx-auto max-w-[104rem]">
        {bestSellers.map((item, index) => (
          <Tray key={item.productId} item={item} index={index} total={bestSellers.length} progress={scrollYProgress} />
        ))}
      </ol>
    </section>
  );
}

interface TrayProps {
  item: BestSeller;
  index: number;
  total: number;
  progress: MotionValue<number>;
}

function Tray({ item, index, total, progress }: TrayProps) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLLIElement>(null);
  const { add, quantityOf } = useOrder();
  const product = productById(item.productId);
  const dark = isDark(product);
  const onSlip = quantityOf(product.id);

  const shrink = (total - 1 - index) * 0.035;
  const scale = useTransform(progress, [index / total, 1], [1, reduced ? 1 : 1 - shrink]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const photoScale = useTransform(scrollYProgress, [0, 1], [reduced ? 1 : 1.16, 1]);

  return (
    <li ref={ref} className="pb-4 md:pb-5 md:tall:sticky lg:pb-7" style={{ top: `calc(5.25rem + ${index * 14}px)` }}>
      <motion.article
        style={{ scale, backgroundColor: surfaceOf(product) }}
        className={cn(
          "relative flex origin-top flex-col overflow-hidden rounded-[1.75rem] shadow-[0_-18px_40px_-28px_rgb(42_19_11/0.55)] md:min-h-[min(42rem,calc(100svh-8rem))] md:flex-row md:items-center lg:rounded-[2.25rem]",
          dark ? "text-malai" : "text-chocolate",
        )}
      >
        <div className="relative aspect-[1/0.82] w-full overflow-hidden [mask-image:linear-gradient(#000_78%,transparent)] md:absolute md:inset-y-0 md:right-0 md:aspect-auto md:h-full md:w-[66%] md:[mask-image:linear-gradient(90deg,transparent,#000_34%)]">
          <motion.img
            {...photoOf(product)}
            sizes="(min-width: 768px) 66vw, 100vw"
            width={1600}
            height={1600}
            loading="lazy"
            decoding="async"
            style={{ scale: photoScale }}
            className="absolute inset-0 h-full w-full object-cover object-[50%_55%] md:max-lg:object-[4%_55%]"
          />
        </div>

        <div className="relative px-6 pb-8 pt-1 sm:px-9 md:w-[52%] md:py-14 lg:px-16">
          <h3 className="text-[clamp(2.6rem,5.7vw,5.6rem)] leading-[0.98] tracking-[-0.01em]">{product.name}</h3>
          <p className="mt-4 max-w-[26rem] md:max-lg:max-w-[16.5rem] text-[1.45rem] font-medium leading-[1.25] lg:mt-6 lg:text-[1.7rem]">{item.headline}</p>
          <p className={cn("mt-2 max-w-[25rem] text-lg leading-[1.5] md:max-lg:max-w-[16.5rem]", dark ? "text-malai/85" : "text-chocolate/85")}>{item.reason}</p>
          <p className="mt-6 text-[1.35rem] leading-tight">
            <span className="font-medium tabular-nums">{formatPrice(product.price)}</span>
            <span className={dark ? "text-malai/80" : "text-chocolate/80"}> for a {product.unit}</span>
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href={productLink(product)} external variant={dark ? "cream" : "chocolate"} size="lg" aria-label={`Order ${product.name} on WhatsApp`}>
              <WhatsAppIcon className={cn("size-5", dark ? "text-[#128c4b]" : "text-[#3ddc74]")} />
              Order Now
            </ButtonLink>
            <Button variant={dark ? "outline-light" : "outline"} size="lg" onClick={() => add(product.id)} aria-label={`Add ${product.name} to your order slip`}>
              {onSlip > 0 ? `On your slip: ${onSlip}` : "Add to Order Slip"}
            </Button>
          </div>
        </div>
      </motion.article>
    </li>
  );
}
