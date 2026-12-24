/* Dev only: /workbench.html?s=Hero,Load renders just those sections. Not part of the build. */
import { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
const mods = import.meta.glob<{ default: React.ComponentType }>("./sections/*.tsx");
const names = (new URLSearchParams(location.search).get("s") || "Hero").split(",");
const parts = names.map((n) => lazy(mods[`./sections/${n}.tsx`]));
createRoot(document.getElementById("root")!).render(
  <Suspense>
    <main id="top" className="flex flex-col gap-[var(--gap)]">
      {parts.map((P, i) => <P key={i} />)}
    </main>
  </Suspense>
);
