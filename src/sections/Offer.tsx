import { Photo } from "@/components/system/Photo";

const GET = ["A plan that’s yours", "Form checks on video", "Food you’ll eat", "Weekly check-ins", "Direct access to me"];

/** Five things, one line each. */
export default function Offer() {
  return (
    <section id="offer" aria-labelledby="offerH" className="rack lg:grid-cols-[minmax(0,40fr)_minmax(0,60fr)]">
      <h2 id="offerH" className="sr-only">What you get</h2>
      <div className="relative hidden min-h-[min(84svh,860px)] overflow-clip rounded-tile bg-ink lg:block">
        <Photo name="gCrowd" sizes="40vw" className="absolute inset-0 size-full object-cover object-[12%_40%]" />
      </div>
      <ul className="m-0 flex list-none flex-col justify-center rounded-tile bg-tile px-[var(--pad)] py-[clamp(28px,5vw,80px)]">
        {GET.map((t) => (
          <li key={t} className="display border-b border-line py-[clamp(17px,2.1vw,34px)] text-[clamp(31px,8.7vw,56px)] last:border-0 lg:text-[clamp(38px,4.3vw,86px)]">{t}</li>
        ))}
      </ul>
    </section>
  );
}
