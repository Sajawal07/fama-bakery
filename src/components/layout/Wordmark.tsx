import { cn } from "@/utils/cn";

/** Same lettering as the gold plaque on the cake. */
export const Wordmark = ({ className }: { className?: string }) => (
  <span className={cn("block whitespace-nowrap font-display leading-none", className)}>
    <span className="font-black">Fama’s</span> Bakery
  </span>
);
