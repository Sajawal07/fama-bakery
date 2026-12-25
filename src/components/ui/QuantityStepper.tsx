import { MAX_QUANTITY } from "@/order/OrderContext";
import { cn } from "@/utils/cn";
import { MinusIcon, PlusIcon } from "./icons";

interface QuantityStepperProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  className?: string;
}

const button =
  "grid size-11 shrink-0 place-items-center rounded-full text-chocolate transition-colors duration-200 hover:bg-chocolate hover:text-malai disabled:pointer-events-none disabled:opacity-30";

export function QuantityStepper({ label, value, onChange, min = 0, className }: QuantityStepperProps) {
  return (
    <div role="group" aria-label={`Quantity of ${label}`} className={cn("inline-flex items-center rounded-full bg-chocolate/[0.07]", className)}>
      <button type="button" className={button} aria-label={`Remove one ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}>
        <MinusIcon className="size-5" />
      </button>
      <output aria-live="polite" className="w-7 text-center text-lg font-medium tabular-nums">
        {value}
      </output>
      <button type="button" className={button} aria-label={`Add one ${label}`} disabled={value >= MAX_QUANTITY} onClick={() => onChange(value + 1)}>
        <PlusIcon className="size-5" />
      </button>
    </div>
  );
}
