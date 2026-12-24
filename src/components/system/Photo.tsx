import type { ImgHTMLAttributes } from "react";
import { IMG, jpg, srcSet, type ImgName } from "@/lib/images";

/** One of the site photos, served as webp with the original jpg as fallback. */
export function Photo({ name, sizes = "100vw", priority, alt, ...rest }: { name: ImgName; priority?: boolean } & ImgHTMLAttributes<HTMLImageElement>) {
  const m = IMG[name];
  return (
    <picture className="contents">
      <source type="image/webp" srcSet={srcSet(name)} sizes={sizes} />
      <img src={jpg(name)} width={m.w} height={m.h} alt={alt ?? m.alt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async" {...rest} />
    </picture>
  );
}
