import { cn } from "@/utils/cn";

/** Sunlight through a paned window, falling across a plaster wall. Shared by the hero and the ordering section. */
export function WindowLight({ className }: { className?: string }) {
  return (
    <div className={cn("window-light absolute", className)}>
      {Array.from({ length: 6 }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  );
}

/** The caramel wall itself. Isolated, so the texture only blends with the wall and nothing in front of it. */
export const Wall = ({ className }: { className?: string }) => (
  <div aria-hidden className={cn("hero-wall pointer-events-none absolute inset-0 isolate -z-10", className)}>
    <div className="plaster absolute inset-0" />
  </div>
);
