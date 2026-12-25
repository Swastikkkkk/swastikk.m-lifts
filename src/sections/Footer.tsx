import { IG_URL, WA_DEFAULT } from "@/config";

const link = "flex h-11 items-center px-3 font-medium text-tile underline decoration-white/25 underline-offset-4 hover:decoration-white";

export default function Footer() {
  return (
    <footer className="mt-[var(--gap)] px-[var(--edge)] pb-[var(--edge)]">
      <div className="flex flex-col overflow-clip rounded-tile bg-ink text-tile">
        <p aria-hidden="true" className="display mt-[clamp(36px,5vw,80px)] -mb-[.13em] text-center text-[24.2vw] leading-[.95] whitespace-nowrap text-white/14 select-none">Swastik</p>
        <div className="relative flex flex-wrap items-center justify-between gap-x-6 bg-ink-2 px-[var(--pad)] py-2 text-[15px] text-fog">
          <p className="-mx-3 flex">
            <a href={IG_URL} target="_blank" rel="noopener" className={link}>Instagram</a>
            <a href={WA_DEFAULT} target="_blank" rel="noopener" className={link}>WhatsApp</a>
          </p>
          {/* the licence of the piano recording asks for this line */}
          <a href="/assets/drive/CREDITS.txt" target="_blank" rel="noopener" className="flex min-h-11 items-center text-[13px] hover:text-tile">Piano: Salamander Grand Piano, Alexander Holm, CC BY 3.0</a>
        </div>
      </div>
    </footer>
  );
}
