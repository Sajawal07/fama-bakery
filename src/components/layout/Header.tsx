import { useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { CloseIcon, WhatsAppIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/Modal";
import { business } from "@/config/bakery.config";
import { useActiveSection } from "@/hooks/useActiveSection";
import { formatPhone } from "@/lib/format";
import { generalEnquiry } from "@/lib/whatsapp";
import { useOrder } from "@/order/OrderContext";
import { cn } from "@/utils/cn";
import { Wordmark } from "./Wordmark";

export const NAV_LINKS = [
  { id: "menu", label: "Menu" },
  { id: "best-sellers", label: "Best Sellers" },
  { id: "why", label: "Why Us" },
  { id: "story", label: "Our Story" },
  { id: "reviews", label: "Reviews" },
  { id: "gallery", label: "Gallery" },
] as const;

const SECTION_IDS = [...NAV_LINKS.map((l) => l.id), "order"];

export function Header() {
  const { count } = useOrder();
  const active = useActiveSection(SECTION_IDS);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollY } = useScroll();

  const update = (y: number) => setSolid(y > Math.min(window.innerHeight, 1152) - 90);
  useMotionValueEvent(scrollY, "change", update);
  useEffect(() => update(window.scrollY), []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-[background-color,color,box-shadow] duration-500",
        solid ? "bg-malai text-chocolate shadow-[0_1px_0_rgb(42_19_11/0.1)]" : "text-malai",
      )}
    >
      <a
        href="#menu"
        className="absolute left-4 top-3 z-10 -translate-y-24 rounded-full bg-chocolate px-5 py-3 text-malai focus:translate-y-0"
      >
        Skip to the menu
      </a>
      <div className="mx-auto flex h-[4.5rem] max-w-[96rem] items-center justify-between gap-6 px-5 sm:px-8 lg:h-20 lg:px-14">
        <a href="#top" aria-label={`${business.name}, back to top`} className="-m-2 p-2">
          <Wordmark className="text-[1.65rem] lg:text-[1.85rem]" />
        </a>

        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center gap-8">
            {NAV_LINKS.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={active === id ? "true" : undefined}
                  className="relative block py-2 text-[1.0625rem] after:absolute after:inset-x-0 after:bottom-1 after:h-[1.5px] after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-500 after:ease-out-soft hover:after:scale-x-100 aria-[current]:after:scale-x-100"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <ButtonLink href="#order" variant={solid ? "chocolate" : "cream"} className="min-h-11 px-5 text-base">
            Order
            {count > 0 && (
              <span
                className={cn(
                  "-mr-1.5 grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-sm tabular-nums",
                  solid ? "bg-gold text-chocolate" : "bg-chocolate text-malai",
                )}
              >
                {count}
                <span className="sr-only">{count === 1 ? " item" : " items"} on your slip</span>
              </span>
            )}
          </ButtonLink>
          <button
            type="button"
            aria-label="Open navigation"
            aria-expanded={open}
            onClick={() => setOpen(true)}
            className="-mr-2 grid size-11 place-items-center rounded-full xl:hidden"
          >
            <span aria-hidden className="grid w-6 gap-[7px]">
              <i className="h-[2px] rounded-full bg-current" />
              <i className="h-[2px] w-4 justify-self-end rounded-full bg-current" />
            </span>
          </button>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} label="Navigation" className="h-dvh w-full sm:ml-auto sm:max-w-md">
        <div className="flex h-full flex-col overflow-y-auto bg-malai px-6 pb-8 text-chocolate sm:px-8">
          <div className="flex h-[4.5rem] shrink-0 items-center justify-between">
            <Wordmark className="text-[1.65rem]" />
            <button type="button" aria-label="Close navigation" onClick={() => setOpen(false)} className="-mr-2 grid size-11 place-items-center rounded-full">
              <CloseIcon className="size-7" />
            </button>
          </div>
          <ul className="my-auto grid gap-1 py-6">
            {[...NAV_LINKS, { id: "order", label: "Order" }].map(({ id, label }) => (
              <li key={id}>
                <a href={`#${id}`} onClick={() => setOpen(false)} className="block py-1.5 font-display text-[2.35rem] leading-tight">
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <ButtonLink href={generalEnquiry()} external size="lg">
            <WhatsAppIcon className="size-5 text-[#3ddc74]" />
            {formatPhone(business.whatsappNumber)}
          </ButtonLink>
        </div>
      </Modal>
    </header>
  );
}
