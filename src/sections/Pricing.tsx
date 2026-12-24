import { Heading, StopTag } from "@/components/system/Tile";
import { Picker } from "./pricing/Picker";
import { Stairs } from "./pricing/Stairs";

const Title = () => (
  <div className="flex flex-col gap-5">
    <div className="flex items-center text-[15px] font-medium tracking-[-0.015em] text-mute">
      <StopTag id="price" />
      <span>, online coaching</span>
    </div>
    <Heading>Three ways in.</Heading>
  </div>
);
const Intro = () => (
  <p className="lead">
    Three levels of personalization. Pick the one that matches where you're at. Skip a night out or a food-delivery order this month and put it here instead.
  </p>
);

export default function Pricing() {
  return (
    <section id="price" className="pt-[clamp(72px,9vw,150px)]">
      <div className="hidden lg:block">
        <Stairs heading={<Title />} intro={<Intro />} />
      </div>
      <div className="lg:hidden">
        <div className="flex max-w-[620px] flex-col gap-4 px-[var(--gut)] pb-6">
          <Title />
          <Intro />
        </div>
        <Picker />
      </div>
    </section>
  );
}
