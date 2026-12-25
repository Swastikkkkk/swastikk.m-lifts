import { Heading } from "@/components/system/Tile";
import { Picker } from "./pricing/Picker";
import { Stairs } from "./pricing/Stairs";

export default function Pricing() {
  return (
    <section id="price" className="pt-[clamp(56px,7vw,120px)]">
      <div className="hidden lg:block">
        <Stairs heading={<Heading size="xl">Plans</Heading>} />
      </div>
      <div className="lg:hidden">
        <div className="px-[var(--gut)] pb-6"><Heading size="xl">Plans</Heading></div>
        <Picker />
      </div>
    </section>
  );
}
