import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { WhatsAppIcon } from "@/components/ui/icons";
import { formatPrice } from "@/lib/format";
import { generalEnquiry } from "@/lib/whatsapp";
import { useOrder } from "@/order/OrderContext";

/**
 * Stays in reach between the hero and the ordering section: the running total, or a direct
 * WhatsApp button. On phones the button is left out, because it would cover "Order Now" on the cards.
 */
export function OrderBar() {
  const { count, total } = useOrder();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const seen = new Map<Element, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => seen.set(entry.target, entry.isIntersecting));
        setVisible(![...seen.values()].some(Boolean));
      },
      // a section only counts once it reaches the middle of the screen
      { rootMargin: "-32% 0px -32% 0px" },
    );
    ["top", "order", "footer"].forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

  const motionProps = {
    initial: { opacity: 0, y: 40 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 40 },
    transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const },
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-end p-4 sm:p-6">
      <AnimatePresence mode="wait">
        {visible &&
          (count > 0 ? (
            <motion.a
              key="slip"
              {...motionProps}
              href="#order"
              className="pointer-events-auto flex min-h-14 w-full items-center justify-between gap-6 rounded-full bg-chocolate pl-6 pr-2 text-malai shadow-[0_18px_40px_-14px_rgb(42_19_11/0.8)] transition-colors hover:bg-cocoa sm:w-auto"
            >
              <span className="tabular-nums">
                <span className="font-medium">{count === 1 ? "1 item" : `${count} items`}</span>, {formatPrice(total)}
              </span>
              <span className="rounded-full bg-gold px-5 py-2.5 font-medium text-chocolate">Review Order</span>
            </motion.a>
          ) : (
            <motion.a
              key="chat"
              {...motionProps}
              href={generalEnquiry()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with us on WhatsApp"
              className="pointer-events-auto hidden size-15 place-items-center rounded-full bg-chocolate text-[#3ddc74] shadow-[0_18px_40px_-14px_rgb(42_19_11/0.8)] transition-colors hover:bg-cocoa sm:grid"
            >
              <WhatsAppIcon className="size-7" />
            </motion.a>
          ))}
      </AnimatePresence>
    </div>
  );
}
