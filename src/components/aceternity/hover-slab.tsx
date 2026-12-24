/* After Aceternity's Card Hover Effect: one slab that slides between the items of a
   group to whichever is hovered or picked. Render it inside a relative, isolated item. */
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export function HoverSlab({ show, group, className }: { show: boolean; group: string; className?: string }) {
  const still = useReducedMotion();
  if (!show) return null;
  return (
    <motion.span
      layoutId={group}
      className={cn("absolute inset-0 -z-10", className)}
      transition={still ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 40, mass: 0.8 }}
      aria-hidden="true"
    />
  );
}
