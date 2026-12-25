import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import type { PointerEvent } from "react";
import { ButtonLink } from "@/components/ui/Button";
import type { Product } from "@/config/bakery.config";
import { formatPrice } from "@/lib/format";
import { isDark, photoOf, surfaceOf } from "@/lib/products";
import { productLink } from "@/lib/whatsapp";
import { cn } from "@/utils/cn";

interface ProductCardProps {
  product: Product;
  onOpen: () => void;
}

const spring = { stiffness: 170, damping: 22, mass: 0.6 };

/**
 * The card continues the colour of the photo's set, so photo and text read as one
 * solid piece. With a mouse it tilts, and the food shifts inside its frame.
 */
export function ProductCard({ product, onOpen }: ProductCardProps) {
  const reduced = useReducedMotion();
  const px = useSpring(useMotionValue(0), spring);
  const py = useSpring(useMotionValue(0), spring);
  const rotateX = useTransform(py, [-0.5, 0.5], [5.5, -5.5]);
  const rotateY = useTransform(px, [-0.5, 0.5], [-6.5, 6.5]);
  const photoX = useTransform(px, [-0.5, 0.5], ["1.8%", "-1.8%"]);
  const photoY = useTransform(py, [-0.5, 0.5], ["1.8%", "-1.8%"]);

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (reduced || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - box.left) / box.width - 0.5);
    py.set((event.clientY - box.top) / box.height - 0.5);
  };
  const onPointerLeave = () => {
    px.set(0);
    py.set(0);
  };

  const dark = isDark(product);

  return (
    <article className="h-full [perspective:1100px]" onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
      <motion.div
        style={{ rotateX, rotateY, backgroundColor: surfaceOf(product) }}
        className={cn(
          "group relative flex h-full flex-col overflow-hidden rounded-[1.35rem] shadow-[0_22px_34px_-26px_rgb(42_19_11/0.7)] transition-shadow duration-500 hover:shadow-[0_44px_56px_-30px_rgb(42_19_11/0.75)]",
          dark ? "text-malai" : "text-chocolate",
        )}
      >
        <div className="relative aspect-[1/0.94] overflow-hidden [mask-image:linear-gradient(#000_80%,transparent)]">
          <motion.img
            {...photoOf(product)}
            sizes="(min-width: 1280px) 21rem, (min-width: 768px) 45vw, 92vw"
            width={800}
            height={800}
            loading="lazy"
            decoding="async"
            style={{ x: photoX, y: photoY }}
            className="absolute -left-[3%] -top-[4%] w-[106%] max-w-none transition-[scale] duration-[1100ms] ease-out-soft group-focus-within:scale-[1.07] group-hover:scale-[1.07]"
          />
        </div>

        <div className="flex flex-1 flex-col px-5 pb-5 sm:px-6 sm:pb-6">
          <h3 className="text-[1.7rem] leading-[1.1]">
            {/* stretched over the whole card */}
            <button type="button" onClick={onOpen} aria-label={`${product.name}, see details`} className="text-left after:absolute after:inset-0 after:rounded-[1.35rem] focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-gold">
              {product.name}
            </button>
          </h3>
          <p className={cn("mt-2 text-[1.0625rem] leading-[1.45]", dark && "text-malai/85")}>{product.description}</p>
          <div className="mt-auto flex items-end justify-between gap-3 pt-5">
            <p className="leading-tight">
              <span className="block text-[1.4rem] font-medium tabular-nums">{formatPrice(product.price)}</span>
              <span className={cn("text-[0.95rem]", dark && "text-malai/85")}>{product.unit}</span>
            </p>
            <ButtonLink
              href={productLink(product)}
              external
              variant={dark ? "cream" : "chocolate"}
              aria-label={`Order ${product.name} on WhatsApp, ${formatPrice(product.price)} for a ${product.unit}`}
              className="relative z-10 px-5"
            >
              Order Now
            </ButtonLink>
          </div>
        </div>
      </motion.div>
    </article>
  );
}
