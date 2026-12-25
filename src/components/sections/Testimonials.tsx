import { useRef } from "react";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/ui/icons";
import { Heading, Reveal } from "@/components/ui/Reveal";
import { testimonials } from "@/config/bakery.config";
import { isDark, photoOf, productById, surfaceOf } from "@/lib/products";
import { cn } from "@/utils/cn";

/** Each review sits on the colour of the thing they ordered. */
export function Testimonials() {
  const rowRef = useRef<HTMLUListElement>(null);

  const slide = (direction: 1 | -1) => {
    const row = rowRef.current;
    const card = row?.firstElementChild;
    if (!row || !card) return;
    row.scrollBy({ left: direction * (card.clientWidth + 20), behavior: "smooth" });
  };

  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="overflow-x-clip py-24 sm:py-28 lg:py-32">
      <div className="mx-auto flex max-w-[96rem] items-end justify-between gap-6 px-5 sm:px-8 lg:px-14">
        <Heading id="reviews-heading">What Customers Say</Heading>
        <div className="mb-3 hidden gap-2 sm:flex">
          {([-1, 1] as const).map((direction) => (
            <button
              key={direction}
              type="button"
              aria-label={direction === 1 ? "Next review" : "Previous review"}
              onClick={() => slide(direction)}
              className="grid size-13 place-items-center rounded-full text-chocolate ring-[1.5px] ring-inset ring-chocolate/30 transition-colors duration-300 hover:bg-chocolate hover:text-malai"
            >
              {direction === 1 ? <ArrowRightIcon className="size-5" /> : <ArrowLeftIcon className="size-5" />}
            </button>
          ))}
        </div>
      </div>

      <Reveal className="mt-8 lg:mt-10">
        <ul
          ref={rowRef}
          tabIndex={0}
          aria-label="Customer reviews, scrolls sideways"
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-5 px-5 pb-6 [scrollbar-width:none] sm:scroll-px-8 sm:px-8 lg:scroll-px-[max(3.5rem,calc((100vw-96rem)/2+3.5rem))] lg:px-[max(3.5rem,calc((100vw-96rem)/2+3.5rem))] [&::-webkit-scrollbar]:hidden"
        >
          {testimonials.map((review) => {
            const product = productById(review.productId);
            const dark = isDark(product);
            return (
              <li key={review.name} className="w-[86vw] shrink-0 snap-start sm:w-[37rem] lg:w-[46rem]">
                <figure
                  style={{ backgroundColor: surfaceOf(product) }}
                  className={cn(
                    "relative flex h-full min-h-[29rem] flex-col overflow-hidden rounded-[1.35rem] p-6 sm:min-h-[23rem] sm:p-9 lg:min-h-[26rem]",
                    dark ? "text-malai" : "text-chocolate",
                  )}
                >
                  <img
                    {...photoOf(product)}
                    alt=""
                    sizes="(min-width: 640px) 26rem, 86vw"
                    width={800}
                    height={800}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-x-0 bottom-0 h-[52%] w-full object-cover [mask-image:linear-gradient(transparent,#000_42%)] sm:inset-y-0 sm:left-auto sm:right-0 sm:h-full sm:w-[52%] sm:object-[56%_50%] sm:[mask-image:linear-gradient(90deg,transparent,#000_40%)]"
                  />
                  <blockquote className="relative font-display text-[1.7rem] leading-[1.18] sm:max-w-[54%] sm:text-[1.75rem] lg:max-w-[53%] lg:text-[2.1rem]">
                    “{review.quote}”
                  </blockquote>
                  <figcaption className="relative mt-5 leading-snug sm:mt-auto sm:pt-6">
                    <span className="block text-lg font-medium">{review.name}</span>
                    <span className={dark ? "text-malai/85" : "text-chocolate/85"}>
                      {review.city}, ordered {product.name}
                    </span>
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ul>
      </Reveal>
    </section>
  );
}
