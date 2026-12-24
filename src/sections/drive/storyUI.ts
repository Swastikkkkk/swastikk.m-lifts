import { createStore } from "@/lib/store";
/** Which full-screen way of telling the story is open: lift through it, read it, or neither. */
export const storyUI = createStore<null | "lift" | "read">(null);
