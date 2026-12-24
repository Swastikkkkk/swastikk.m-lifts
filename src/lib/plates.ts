/* The plate system. Every coloured thing on the site is one of these. */
export type Kg = 25 | 20 | 15 | 10 | 5 | 2.5;

export interface PlateSpec {
  kg: Kg;
  /** css colour of the rubber */
  color: string;
  /** text on top of that colour */
  on: string;
  /** height relative to a 25 (1 = full size), for edge-on drawings */
  h: number;
  /** thickness relative to a 25 */
  w: number;
}

export const PLATE: Record<Kg, PlateSpec> = {
  25: { kg: 25, color: "#d01f2d", on: "#ffffff", h: 1, w: 1 },
  20: { kg: 20, color: "#1d4fc4", on: "#ffffff", h: 0.92, w: 0.86 },
  15: { kg: 15, color: "#f4b400", on: "#0f1013", h: 0.82, w: 0.72 },
  10: { kg: 10, color: "#1c8748", on: "#ffffff", h: 0.7, w: 0.6 },
  5: { kg: 5, color: "#f7f7f5", on: "#0f1013", h: 0.52, w: 0.5 },
  2.5: { kg: 2.5, color: "#2a2c31", on: "#ffffff", h: 0.42, w: 0.42 },
};

export const BAR_KG = 20;

/* Each stop on the page is a pair of plates. 20 kg bar + 2 x 105 = 230 kg,
   the deadlift the whole site is about. The order is the order on the page. */
export interface Stop {
  id: string;
  kg: Kg;
  name: string;
}
export const STOPS: Stop[] = [
  { id: "drive", kg: 25, name: "The story" },
  { id: "trans", kg: 25, name: "The proof" },
  { id: "work", kg: 20, name: "The work" },
  { id: "offer", kg: 15, name: "What you get" },
  { id: "price", kg: 10, name: "The price" },
  { id: "results", kg: 5, name: "Results" },
  { id: "nope", kg: 2.5, name: "Read this first" },
  { id: "apply", kg: 2.5, name: "Apply" },
];
export const FULL_KG = BAR_KG + STOPS.reduce((n, s) => n + s.kg * 2, 0); // 230

export const totalFor = (loaded: number) =>
  BAR_KG + STOPS.slice(0, loaded).reduce((n, s) => n + s.kg * 2, 0);
