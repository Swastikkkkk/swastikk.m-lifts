import { forwardRef, useImperativeHandle, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";
import { Photo } from "@/components/system/Photo";
import { IMG, type ImgName } from "@/lib/images";
import { useGSAP } from "@/lib/motion";
import { cn } from "@/lib/utils";

/* Aceternity's Compare, rebuilt for this page: instead of a line sliding over two photos,
   the frame is cut into slats that turn over one by one from the floor up. A turned slat is
   also wider, so the "after" physically takes up more of the frame.
   Drawn on one canvas (two photos x 34 slats as DOM layers is too much for a phone). */
export interface CompareHandle {
  /** 0 = all before, 1 = all after */
  set: (p: number) => void;
}
/** x: focal point across the photo. top: where the crop starts, given the share of the photo it shows. */
interface Crop { name: ImgName; x: number; top: (shown: number) => number }
interface Props {
  before: Crop;
  after: Crop;
  slats: number;
  /** width of an unturned slat relative to a turned one */
  narrow: number;
  label: string;
  min: number;
  max: number;
  valueText: (p: number) => string;
  handleText: (p: number) => string;
  onInput: (p: number) => void;
  well?: ReactNode;
  children?: ReactNode;
  sizes?: string;
  className?: string;
}
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const OVERLAP = 3.4; // slats in the air at the same time

function cropRect(c: Crop, w: number, h: number) {
  const m = IMG[c.name];
  const s = Math.max(w / m.w, h / m.h);
  const vw = w / s, vh = h / s;
  return { x: clamp(c.x * m.w - vw / 2, 0, m.w - vw), y: clamp(c.top(vh / m.h) * m.h, 0, m.h - vh), s, vh };
}

export const Compare = forwardRef<CompareHandle, Props>(function Compare(
  { before, after, slats, narrow, label, min, max, valueText, handleText, onInput, well, children, sizes, className },
  ref
) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const pics = useRef<HTMLDivElement>(null);
  const st = useRef<{ p: number; w: number; h: number; dpr: number; bmp: ImageBitmap[] }>({ p: 1, w: 0, h: 0, dpr: 1, bmp: [] });

  const draw = () => {
    const { p, w, h, dpr, bmp } = st.current;
    const cv = canvas.current, g = cv?.getContext("2d");
    const [aImg, bImg] = bmp;
    if (!cv || !g || !bImg || !w) return;
    const a = cropRect(after, w, h), bw = w * narrow, b = cropRect(before, bw, h);
    const ka = aImg.width / IMG[after.name].w, kb = bImg.width / IMG[before.name].w;
    const r = parseFloat(getComputedStyle(root.current!).borderTopLeftRadius) || 0;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const sh = h / slats, u = p * (slats + OVERLAP);
    const turned = Math.min(slats, Math.floor(u)), untouched = clamp(Math.floor(u - OVERLAP), 0, slats);
    // resting slats are drawn as one piece so no hairlines show between them
    const strip = (img: ImageBitmap, c: typeof a, k: number, x: number, bwid: number, y0: number, y1: number, dy: number, dh: number, sxOff = 0) => {
      if (y1 <= y0 || dh <= 0 || bwid <= 0) return;
      g.drawImage(img, (c.x + sxOff / c.s) * k, (c.y + y0 / c.s) * k, (bwid / c.s) * k, ((y1 - y0) / c.s) * k, x, dy, bwid, dh);
    };
    const topH = h - Math.min(slats, Math.ceil(u)) * sh;
    if (topH > 0.5) {
      g.save();
      g.beginPath();
      g.roundRect(w - bw, 0, bw, turned || u > 0 ? topH : h, u > 0 ? [r, 0, 0, 0] : [r, 0, 0, r]);
      g.clip();
      strip(bImg, b, kb, w - bw, bw, 0, topH, 0, topH);
      g.restore();
    }
    if (untouched > 0) strip(aImg, a, ka, 0, w, h - untouched * sh, h, h - untouched * sh, untouched * sh);
    for (let i = untouched; i < Math.min(slats, Math.ceil(u)); i++) {
      const t = clamp((u - i) / OVERLAP);
      const cos = Math.cos(t * Math.PI), y = h - (i + 1) * sh, dh = Math.max(0.6, sh * Math.abs(cos)), dy = y + (sh - dh) / 2;
      g.fillStyle = "#0f1013";
      if (cos > 0) {
        g.fillRect(w - bw, y, bw, sh);
        strip(bImg, b, kb, w - bw, bw, y, y + sh, dy, dh);
        g.fillStyle = `rgb(15 16 19 / ${0.6 * Math.sin(t * Math.PI)})`;
        g.fillRect(w - bw, dy, bw, dh);
      } else {
        // once face up it slides out to full width, like a plate finding the collar
        const e = 1 - Math.pow(1 - clamp((t - 0.5) * 2), 3), x = (w - bw) * (1 - e);
        g.fillRect(x, y, w - x, sh);
        strip(aImg, a, ka, x, w - x, y, y + sh, dy, dh, x);
        g.fillStyle = `rgb(255 255 255 / ${0.34 * Math.sin(t * Math.PI)})`;
        g.fillRect(x, dy, w - x, dh);
      }
    }
  };

  const place = () => {
    const { p, h } = st.current;
    if (!handle.current || !h) return;
    handle.current.style.transform = `translateY(${clamp(h * (1 - p), 32, h - 32)}px)`;
    handle.current.setAttribute("aria-valuenow", (min + (max - min) * p).toFixed(1));
    handle.current.setAttribute("aria-valuetext", valueText(p));
    text.current!.textContent = handleText(p);
  };

  useImperativeHandle(ref, () => ({
    set(p) {
      st.current.p = clamp(p);
      place();
      draw();
    },
  }));

  useGSAP(() => {
    let dead = false;
    const size = () => {
      const r = root.current!, cv = canvas.current!;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      Object.assign(st.current, { w: r.clientWidth, h: r.clientHeight, dpr });
      cv.width = Math.round(r.clientWidth * dpr);
      cv.height = Math.round(r.clientHeight * dpr);
      place();
      draw();
    };
    const ro = new ResizeObserver(size);
    ro.observe(root.current!);
    const imgs = [...pics.current!.querySelectorAll("img")];
    const loaded = (i: HTMLImageElement) => new Promise<void>((ok) => (i.complete && i.naturalWidth ? ok() : i.addEventListener("load", () => ok(), { once: true })));
    // bitmaps, because an <img> picked from a srcset reports density-corrected pixels
    Promise.all(imgs.map((i) => loaded(i).then(() => createImageBitmap(i)))).then((bmp) => {
      if (dead) return bmp.forEach((b) => b.close());
      st.current.bmp = bmp;
      draw();
      pics.current!.style.opacity = "0"; // stays in the accessibility tree for its alt text
    }).catch(() => {});
    return () => {
      dead = true;
      ro.disconnect();
    };
  }, { scope: root });

  /* Mouse: the edge follows the pointer. Finger: sideways on the photo (so the page can still
     scroll), or up and down on the handle. */
  const drag = useRef<{ x: number; p: number; mode: "y" | "x" } | null>(null);
  const down = (e: PointerEvent, onHandle: boolean) => {
    if (e.button) return;
    e.stopPropagation();
    const mode = onHandle || e.pointerType === "mouse" ? "y" : "x";
    drag.current = { x: e.clientX, p: st.current.p, mode };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    if (!onHandle && mode === "y") move(e);
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const r = root.current!.getBoundingClientRect();
    onInput(clamp(d.mode === "y" ? 1 - (e.clientY - r.top) / r.height : d.p + (e.clientX - d.x) / r.width));
  };
  const up = () => (drag.current = null);
  const key = (e: KeyboardEvent) => {
    const one = 1 / (max - min), p = st.current.p;
    const to = { ArrowUp: p + one, ArrowRight: p + one, ArrowDown: p - one, ArrowLeft: p - one, PageUp: p + one * 5, PageDown: p - one * 5, Home: 0, End: 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    onInput(clamp(to));
  };

  return (
    <div
      ref={root}
      className={cn("relative cursor-ns-resize touch-pan-y overflow-clip rounded-tile bg-tile-2 select-none", className)}
      onPointerDown={(e) => down(e, false)}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      {well}
      <div ref={pics} className="absolute inset-0">
        <Photo name={after.name} sizes={sizes} draggable={false} className="absolute inset-0 z-1 size-full object-cover object-[50%_42%]" />
        <Photo name={before.name} sizes={sizes} draggable={false} className="absolute inset-y-0 right-0 h-full object-cover object-top" style={{ width: `${narrow * 100}%` }} />
      </div>
      <canvas ref={canvas} className="pointer-events-none absolute inset-0 size-full" aria-hidden="true" />
      {children}
      <div
        ref={handle}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-orientation="vertical"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={max}
        className="absolute top-0 left-2.5 -mt-[22px] flex h-11 cursor-grab touch-none items-center gap-2 rounded-in bg-ink pr-4 pl-3 text-tile shadow-[0_6px_20px_rgb(15_16_19/.28)] outline-offset-2 focus-visible:outline-white active:cursor-grabbing"
        onPointerDown={(e) => down(e, true)}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      >
        <span className="flex flex-col text-fog" aria-hidden="true">
          <FiChevronUp className="size-4 -mb-0.5" />
          <FiChevronDown className="size-4 -mt-0.5" />
        </span>
        <span ref={text} className="tnum text-[17px] font-semibold tracking-[-0.03em]">{handleText(1)}</span>
      </div>
    </div>
  );
});
