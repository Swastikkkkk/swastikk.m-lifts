/* One place for every value the site and the game read. */
export const SL_CFG = {
  /* Google Apps Script web app (backend/code.gs). Applications and lap times go here. */
  SCRIPT_URL:
    "https://script.google.com/macros/s/AKfycbwzQj7jvxkgZ4wqC4fYJNolGjxlTEfYJhnBjCIv06mkjaRA2Fxyg45Lf1jGgs1vFZpE/exec",
  /* Shared with code.gs so strangers can't write junk rows. Public by nature. */
  SECRET_KEY: "swastik-lifts-form-v1-2026",
  WHATSAPP: "917384221979",
  EMAIL: "swastikdutt@gmail.com",
  PRICE: "\u20b9699",
  INSTAGRAM: "swastikk.m",
};
export const BACKEND_ON = /^https:\/\//.test(SL_CFG.SCRIPT_URL) && !/PASTE_/.test(SL_CFG.SCRIPT_URL);

export const waLink = (text: string) => `https://wa.me/${SL_CFG.WHATSAPP}?text=${encodeURIComponent(text)}`;
export const WA_DEFAULT = waLink(
  "Hi Swastik! I saw the swastikk.m site and want to join your powerbuilding coaching. How do I start the trial?"
);
export const waPlan = (plan: string, price: string) =>
  waLink(`Hi Swastik! I saw the swastikk.m site and want to join the ${plan} plan (${price}/month). How do I start?`);
export const IG_URL = `https://instagram.com/${SL_CFG.INSTAGRAM}`;
