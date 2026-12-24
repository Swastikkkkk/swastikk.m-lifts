import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa6";
import { cn } from "@/lib/utils";

type Look = {
  children: ReactNode;
  /** ink on light modules, tile on dark ones, line for the quieter second action */
  tone?: "ink" | "tile" | "line" | "line-ink";
  size?: "md" | "lg";
  icon?: "arrow" | "out" | "whatsapp" | "none";
};
const base =
  "group/btn inline-flex items-center justify-center gap-2.5 rounded-full font-semibold tracking-[-0.02em] whitespace-nowrap select-none transition-[background-color,color,box-shadow,scale] duration-200 active:scale-[.97] disabled:opacity-40 disabled:pointer-events-none";
const tones = {
  ink: "bg-ink text-tile hover:bg-ink-3",
  tile: "bg-tile text-ink hover:bg-tile-2",
  line: "text-ink shadow-[inset_0_0_0_1.5px_var(--color-line)] hover:shadow-[inset_0_0_0_1.5px_var(--color-ink)]",
  "line-ink": "text-tile shadow-[inset_0_0_0_1.5px_rgb(255_255_255/.28)] hover:shadow-[inset_0_0_0_1.5px_#fff]",
};
const sizes = { md: "h-12 px-5 text-[16px]", lg: "h-14 px-7 text-[17px]" };
const icons = { arrow: FiArrowRight, out: FiArrowUpRight, whatsapp: FaWhatsapp, none: null };

function Inner({ children, icon = "arrow" }: Look) {
  const Icon = icons[icon];
  return (
    <>
      <span>{children}</span>
      {Icon && <Icon className="size-[1.15em] transition-transform duration-300 ease-rack group-hover/btn:translate-x-0.5" aria-hidden="true" />}
    </>
  );
}
const cls = ({ tone = "ink", size = "md" }: Look, extra?: string) => cn(base, tones[tone], sizes[size], extra);

export function Button({ children, tone, size, icon, className, ...rest }: Look & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={cls({ children, tone, size }, className)} {...rest}>
      <Inner icon={icon}>{children}</Inner>
    </button>
  );
}
/** Same button as a link. Pass `icon="out"` or "whatsapp" for external targets; they open in a new tab. */
export function LinkButton({ children, tone, size, icon, className, href, ...rest }: Look & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const ext = !!href && /^https?:/.test(href);
  return (
    <a href={href} className={cls({ children, tone, size }, className)} {...(ext ? { target: "_blank", rel: "noopener" } : {})} {...rest}>
      <Inner icon={icon}>{children}</Inner>
    </a>
  );
}
