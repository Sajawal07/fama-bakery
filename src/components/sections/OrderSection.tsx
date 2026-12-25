import { type ReactNode, useState } from "react";
import { Wordmark } from "@/components/layout/Wordmark";
import { ButtonLink } from "@/components/ui/Button";
import { FloatingSprite } from "@/components/ui/FloatingSprite";
import { WhatsAppIcon } from "@/components/ui/icons";
import { Wall, WindowLight } from "@/components/ui/PlasterWall";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { Heading, Reveal } from "@/components/ui/Reveal";
import { business, products } from "@/config/bakery.config";
import { formatPhone, formatPrice } from "@/lib/format";
import { generalEnquiry, type OrderDetails, orderLink } from "@/lib/whatsapp";
import { useOrder } from "@/order/OrderContext";
import { cn } from "@/utils/cn";

const field =
  "w-full rounded-xl border-0 bg-chocolate/[0.06] px-4 py-3 text-chocolate placeholder:text-cocoa/75 focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-caramel";

export function OrderSection() {
  const { lines, count, total, quantityOf, setQuantity, clear } = useOrder();
  const [details, setDetails] = useState<OrderDetails>({});
  const update = (key: keyof OrderDetails) => (event: { target: { value: string } }) =>
    setDetails((current) => ({ ...current, [key]: event.target.value }));

  const empty = count === 0;

  return (
    <section id="order" aria-labelledby="order-heading" className="relative isolate overflow-hidden bg-toffee py-24 text-malai sm:py-28 lg:py-32">
      <Wall />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <WindowLight className="left-[2%] top-[42%] h-[60%] w-[110%] opacity-[0.14] lg:-top-[8%] lg:left-[48%] lg:h-[112%] lg:w-[52%] lg:opacity-[0.17]" />
      </div>
      <FloatingSprite name="bar" className="left-[39%] top-14 hidden w-44 xl:block" drift={90} />
      <FloatingSprite name="cookie" className="-left-20 bottom-4 hidden w-56 xl:block" drift={60} turn={24} />
      <FloatingSprite name="curl" className="bottom-20 left-[36%] hidden w-28 xl:block" drift={130} turn={40} />

      <div className="relative mx-auto grid max-w-[96rem] gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_minmax(0,29rem)] xl:grid-cols-[1fr_minmax(0,37rem)] lg:gap-14 xl:gap-16 lg:px-14">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Heading id="order-heading" className="max-w-[12ch]">
            Send Us Your Order
          </Heading>
          <Reveal>
            <p className="mt-4 max-w-[29rem] text-xl leading-[1.5]">
              Fill in the slip and press send. WhatsApp opens with your order already written, and we reply to confirm the time.
            </p>
            <p className="mt-4 max-w-[29rem] text-lg leading-[1.5] text-malai/90">{business.notice}</p>
          </Reveal>

          <Reveal delay={0.08}>
            <dl className="mt-10 max-w-[29rem] divide-y divide-malai/25 border-y border-malai/25 text-lg">
              <Row term="WhatsApp">
                <a href={generalEnquiry()} target="_blank" rel="noopener noreferrer" className="underline decoration-malai/40 underline-offset-4 transition-colors hover:decoration-malai">
                  {formatPhone(business.whatsappNumber)}
                </a>
              </Row>
              <Row term="Open">{business.hours}</Row>
              <Row term="Delivery">{business.delivery}</Row>
            </dl>
          </Reveal>
        </div>

        {/* The order slip */}
        <Reveal className="drop-shadow-[0_34px_40px_rgb(42_19_11/0.45)]">
          <form
            aria-label="Order slip"
            onSubmit={(event) => event.preventDefault()}
            className="slip bg-[#fffaf1] px-5 pb-14 pt-9 text-chocolate sm:px-9 sm:pb-16 sm:pt-11"
          >
            <div className="flex items-baseline justify-between gap-4 border-b-[1.5px] border-dashed border-chocolate/30 pb-5">
              <Wordmark className="text-[1.75rem]" />
              <p className="text-lg text-cocoa">Order slip</p>
            </div>

            <ul className="py-3">
              {products.map((product) => {
                const quantity = quantityOf(product.id);
                return (
                  <li key={product.id} className="flex items-center justify-between gap-3 py-1.5">
                    <div className="min-w-0 leading-snug">
                      <p className={cn("text-[1.0625rem] transition-[font-weight]", quantity > 0 && "font-semibold")}>{product.name}</p>
                      <p className="text-[0.95rem] tabular-nums text-cocoa">
                        {quantity > 0 ? formatPrice(product.price * quantity) : `${formatPrice(product.price)}, ${product.unit}`}
                      </p>
                    </div>
                    <QuantityStepper label={product.name} value={quantity} onChange={(value) => setQuantity(product.id, value)} className="shrink-0" />
                  </li>
                );
              })}
            </ul>

            <div className="grid gap-3 border-t-[1.5px] border-dashed border-chocolate/30 pt-6 sm:grid-cols-2">
              <Field label="Your name">
                <input className={field} autoComplete="name" value={details.name ?? ""} onChange={update("name")} />
              </Field>
              <Field label="When do you need it?">
                <input className={field} placeholder="Friday, 5 pm" value={details.when ?? ""} onChange={update("when")} />
              </Field>
              <Field label="Anything else?" className="sm:col-span-2">
                <textarea className={cn(field, "resize-none")} rows={2} placeholder="Less sugar, a name on top, your area" value={details.note ?? ""} onChange={update("note")} />
              </Field>
            </div>

            <div className="mt-6 flex items-baseline justify-between gap-4">
              <p className="text-lg">
                Total
                {!empty && (
                  <button type="button" onClick={clear} className="ml-3 py-2 text-base text-cocoa underline decoration-cocoa/40 underline-offset-4 hover:decoration-cocoa">
                    Clear slip
                  </button>
                )}
              </p>
              <p className="text-[2.1rem] font-medium leading-none tabular-nums" aria-live="polite">
                {formatPrice(total)}
              </p>
            </div>

            <ButtonLink href={empty ? generalEnquiry() : orderLink(lines, details)} external size="lg" className="mt-5 w-full">
              <WhatsAppIcon className="size-5 text-[#3ddc74]" />
              {empty ? "Ask Us on WhatsApp" : "Send Order on WhatsApp"}
            </ButtonLink>
            <p className="mt-3 text-center text-[0.98rem] text-cocoa">
              {empty ? "Use the plus buttons to add to your slip." : "You can still change anything in the chat."}
            </p>
          </form>
        </Reveal>
      </div>
    </section>
  );
}

const Row = ({ term, children }: { term: string; children: ReactNode }) => (
  <div className="grid grid-cols-[6.5rem_1fr] gap-4 py-4 leading-snug">
    <dt className="text-malai/85">{term}</dt>
    <dd>{children}</dd>
  </div>
);

const Field = ({ label, children, className }: { label: string; children: ReactNode; className?: string }) => (
  <label className={cn("grid gap-1.5 text-[1rem] text-cocoa", className)}>
    {label}
    {children}
  </label>
);
