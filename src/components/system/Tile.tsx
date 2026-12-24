import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { STOPS } from "@/lib/plates";
import { cn } from "@/lib/utils";
import { PlateFace } from "./Plate";

/** A module. The whole page is made of these, racked with var(--gap) between them. */
export const Tile = forwardRef<HTMLDivElement, { tone?: "tile" | "ink" | "well" | "bare"; pad?: boolean } & HTMLAttributes<HTMLDivElement>>(
  function Tile({ tone = "tile", pad = true, className, ...rest }, ref) {
    return (
      <div
        ref={ref}
        className={cn(
          "relative overflow-clip rounded-tile",
          pad && "p-[var(--pad)]",
          tone === "tile" && "bg-tile text-ink",
          tone === "ink" && "bg-ink text-tile",
          tone === "well" && "bg-tile-2 text-ink",
          className
        )}
        {...rest}
      />
    );
  }
);

/** Which plate this section adds to the bar. Replaces eyebrows and section numbers. */
export function StopTag({ id, dark, className }: { id: string; dark?: boolean; className?: string }) {
  const s = STOPS.find((x) => x.id === id);
  if (!s) return null;
  return (
    <div className={cn("flex items-center gap-3 text-[15px] font-medium tracking-[-0.015em]", dark ? "text-fog" : "text-mute", className)}>
      <PlateFace kg={s.kg} size={38} data-stop-plate />
      <span>{s.name}</span>
    </div>
  );
}

/** Section title. <em> inside is the quieter second voice (same weight, muted). */
export function Heading({ children, size = "lg", dark, className }: { children: ReactNode; size?: "xl" | "lg" | "md"; dark?: boolean; className?: string }) {
  return (
    <h2 className={cn(size === "md" ? "h-md" : "display", size === "xl" && "h-xl", size === "lg" && "h-lg", "[&_em]:not-italic", dark ? "[&_em]:text-fog" : "[&_em]:text-[#8b8f98]", className)}>
      {children}
    </h2>
  );
}
