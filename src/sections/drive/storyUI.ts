import { createStore } from "@/lib/store";
/** Which full-screen way of telling the story is open: watch it, read it, or neither. */
export const storyUI = createStore<null | "film" | "read">(null);
