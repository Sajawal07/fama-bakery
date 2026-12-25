import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon, WhatsAppIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/Modal";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import type { Product } from "@/config/bakery.config";
import { formatPrice } from "@/lib/format";
import { isDark, photoOf, surfaceOf } from "@/lib/products";
import { productLink } from "@/lib/whatsapp";
import { useOrder } from "@/order/OrderContext";
import { cn } from "@/utils/cn";

interface ProductDialogProps {
  product: Product | null;
  /** Products the arrows step through, in the order shown on the page. */
  list: Product[];
  onChange: (product: Product) => void;
  onClose: () => void;
}

export function ProductDialog({ product, list, onChange, onClose }: ProductDialogProps) {
  const step = (by: number) => {
    if (!product) return;
    const index = list.findIndex((p) => p.id === product.id);
    onChange(list[(index + by + list.length) % list.length]);
  };

  return (
    <Modal
      open={product !== null}
      onClose={onClose}
      label={product ? `${product.name} details` : "Product details"}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") step(1);
        if (event.key === "ArrowLeft") step(-1);
      }}
      className="max-h-[94dvh] w-full max-w-[66rem] overflow-y-auto overscroll-contain rounded-t-[1.75rem] bg-malai text-chocolate sm:mx-6 sm:rounded-[1.75rem]"
    >
      {product && <Details product={product} onStep={step} onClose={onClose} />}
    </Modal>
  );
}

function Details({ product, onStep, onClose }: { product: Product; onStep: (by: number) => void; onClose: () => void }) {
  const { add, quantityOf } = useOrder();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setQuantity(1);
    setAdded(false);
  }, [product.id]);

  const onSlip = quantityOf(product.id);
  const round = cn(
    "grid size-12 place-items-center rounded-full transition-colors",
    isDark(product) ? "bg-malai/90 text-chocolate hover:bg-malai" : "bg-chocolate/90 text-malai hover:bg-chocolate",
  );

  const close = "grid size-11 shrink-0 place-items-center rounded-full transition-colors";

  return (
    <div className="grid md:grid-cols-[1.06fr_1fr]">
      {/* stays in the corner while the sheet scrolls on a phone */}
      <div className="sticky top-0 z-20 h-0 md:hidden">
        <button type="button" aria-label="Close details" onClick={onClose} className={cn(close, "absolute right-4 top-4 bg-malai shadow-[0_6px_16px_-6px_rgb(42_19_11/0.5)]")}>
          <CloseIcon className="size-6" />
        </button>
      </div>
      <div className="relative min-h-[17rem] overflow-hidden transition-colors duration-500 max-md:aspect-[1/0.8] md:min-h-[38rem]" style={{ backgroundColor: surfaceOf(product) }}>
        <AnimatePresence initial={false}>
          <motion.img
            key={product.id}
            {...photoOf(product)}
            sizes="(min-width: 768px) 34rem, 100vw"
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </AnimatePresence>
        <div className="absolute bottom-4 left-4 flex gap-2">
          <button type="button" className={round} aria-label="Previous product" onClick={() => onStep(-1)}>
            <ArrowLeftIcon className="size-5" />
          </button>
          <button type="button" className={round} aria-label="Next product" onClick={() => onStep(1)}>
            <ArrowRightIcon className="size-5" />
          </button>
        </div>
      </div>

      <div className="flex flex-col px-6 pt-6 sm:px-9 md:pb-9 md:pt-9">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-[2.5rem] leading-[1.04] sm:text-[3rem]">{product.name}</h2>
          <button type="button" aria-label="Close details" onClick={onClose} className={cn(close, "-mr-2 -mt-1 hover:bg-chocolate/10 max-md:hidden")}>
            <CloseIcon className="size-6" />
          </button>
        </div>
        <p className="mt-3 text-[1.35rem] leading-tight">
          <span className="font-medium tabular-nums">{formatPrice(product.price)}</span>
          <span className="text-cocoa"> for a {product.unit}</span>
        </p>
        <p className="mt-5 text-lg leading-[1.55] text-cocoa">{product.details}</p>

        <dl className="mt-6 grid gap-4 border-t border-chocolate/15 pt-6">
          <div>
            <dt className="font-medium">How to serve it</dt>
            <dd className="text-cocoa">{product.serving}</dd>
          </div>
          <div>
            <dt className="font-medium">How long it keeps</dt>
            <dd className="text-cocoa">{product.keeps}</dd>
          </div>
        </dl>
        <p className="mt-5 leading-snug text-cocoa">Allergies? Tell us on WhatsApp before you order.</p>

        {/* always in reach on a phone */}
        <div className="z-10 mt-auto max-md:sticky max-md:bottom-0 max-md:-mx-6 max-md:mt-6 max-md:border-t max-md:border-chocolate/15 max-md:bg-malai max-md:px-6 max-md:pb-[max(1.1rem,env(safe-area-inset-bottom))] max-md:pt-4 sm:max-md:-mx-9 sm:max-md:px-9 md:pt-8">
          <div className="flex items-center justify-between gap-4">
            <QuantityStepper label={product.name} value={quantity} min={1} onChange={setQuantity} />
            <p className="text-[1.6rem] font-medium tabular-nums" aria-live="polite">
              {formatPrice(product.price * quantity)}
            </p>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2.5 md:mt-4 md:grid-cols-1 md:gap-3 lg:grid-cols-2">
            <ButtonLink href={productLink(product, quantity)} external size="lg" className="px-3 max-md:min-h-13 max-md:text-base">
              <WhatsAppIcon className="size-5 text-[#3ddc74]" />
              Order Now
            </ButtonLink>
            <Button
              variant="outline"
              size="lg"
              className="px-3 max-md:min-h-13 max-md:text-base"
              onClick={() => {
                add(product.id, quantity);
                setAdded(true);
              }}
            >
              {added ? `On your slip: ${onSlip}` : "Add to Order Slip"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
