import { createRoot, hydrateRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

/* The build pre-renders the page (scripts/prerender.mjs); in dev #root is empty. */
const root = document.getElementById("root")!;
if (root.firstElementChild) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);
