/* The thirteen chapters as pages of a photo book. One short line each, the same
   facts as the film (film/script.ts), and no weights: the only number is in the film. */
export interface StoryPhoto {
  src: string;
  /** real pixels: nothing is shown much larger than this */
  w: number;
  h: number;
  /** what the picture shows, for screen readers */
  alt: string;
  /** object-position when the photo has to be cropped */
  pos: string;
}
export interface Chapter {
  /** 1..13 */
  n: number;
  name: string;
  /** the big line, in his own words */
  quote: string;
  story: string;
  photos: StoryPhoto[];
}
const pic = (file: string, w: number, h: number, alt: string, pos = "50% 30%"): StoryPhoto => ({ src: `/assets/img/${file}`, w, h, alt, pos });

export const CHAPTERS: Chapter[] = [
  {
    n: 1, name: "The joke",
    quote: "Nobody asked how I was.",
    story: "A relative, in front of everyone: look at your arms.",
    photos: [
      pic("bImg-900.webp", 900, 1637, "Swastik as a thin teenager, on a plastic chair in a blue sleeveless shirt", "50% 8%"),
      pic("gp2.jpg", 512, 1109, "Swastik, thin, in a white T-shirt in front of a door", "50% 45%"),
    ],
  },
  {
    n: 2, name: "The first rep",
    quote: "One rep that started everything.",
    story: "",
    photos: [
      pic("gp17.jpg", 512, 905, "Swastik and another beginner flexing next to a rack in the mirror", "60% 4%"),
      pic("gp11w.jpg", 911, 512, "Swastik in a mask on a leg press loaded with coloured plates", "16% 30%"),
    ],
  },
  {
    n: 3, name: "The squat",
    quote: "You look in shape, man.",
    story: "",
    photos: [
      pic("gp7.jpg", 512, 910, "Swastik from behind, one arm flexed and the other stretched out", "42% 22%"),
      pic("gp18.jpg", 351, 620, "Swastik resting on a machine seat with a mask on", "50% 30%"),
      pic("gp16.jpg", 512, 932, "Swastik holding a loaded deadlift in the mirror of a small club gym", "42% 36%"),
    ],
  },
  {
    n: 4, name: "The ego",
    quote: "High ego. Higher expectations.",
    story: "",
    photos: [pic("gp5.jpg", 512, 289, "Swastik locking out a deadlift at the college meet with a crowd behind him", "46% 40%")],
  },
  {
    n: 5, name: "The reality check",
    quote: "My third attempt was their warm-up.",
    story: "",
    photos: [
      pic("gp14.jpg", 512, 905, "Swastik under the bar in a squat rack at the meet", "44% 58%"),
      pic("gp12.jpg", 512, 910, "Swastik on the bench at the meet with a crowd watching", "50% 45%"),
    ],
  },
  {
    n: 6, name: "The pull hill",
    quote: "My ego didn’t survive the pull.",
    story: "",
    photos: [
      pic("gp13.jpg", 512, 908, "Swastik standing with a loaded bar at the meet", "50% 32%"),
      pic("gp19.jpg", 351, 620, "Another lifter pulling a record while the crowd watches", "50% 70%"),
    ],
  },
  {
    n: 7, name: "The arms they laughed at",
    quote: "Same arms. Different sentence.",
    story: "",
    photos: [
      pic("gp4.jpg", 512, 911, "Swastik flexing one arm in a grey sleeveless top", "50% 32%"),
      pic("gp20.jpg", 348, 620, "Swastik in a front double biceps pose", "50% 14%"),
    ],
  },
  {
    n: 8, name: "The turning point",
    quote: "The scale went up. So did my mistakes.",
    story: "",
    photos: [
      pic("gp9.jpg", 512, 911, "Swastik’s shoulders and arms in a dark gym mirror", "42% 12%"),
      pic("gp10.jpg", 512, 911, "Swastik taking a mirror photo with one arm raised", "50% 8%"),
    ],
  },
  {
    n: 9, name: "The reps nobody saw",
    quote: "My own body was working against me.",
    story: "For ten months he trained through an infection. Then came surgery. He started again from close to nothing.",
    photos: [
      pic("gp15.jpg", 512, 770, "Swastik mid deadlift with a heavily loaded bar, head thrown back", "50% 18%"),
      pic("gp8.jpg", 512, 923, "Swastik from the side in an empty gym, one arm flexed", "55% 20%"),
    ],
  },
  {
    n: 10, name: "The platform",
    quote: "New record. My name on it.",
    story: "",
    photos: [pic("heroImg-1600.webp", 1600, 900, "Swastik locking out a heavy deadlift while a crowd watches", "48% 30%")],
  },
  {
    n: 11, name: "Same gym floor",
    quote: "I’ve cried on this floor twice. Once from pain. Once from joy.",
    story: "Four weeks later, his lower back went.",
    photos: [pic("gp21.jpg", 464, 620, "Round cupping marks across Swastik’s back, seen in a bathroom mirror", "50% 60%")],
  },
  {
    n: 12, name: "Now",
    quote: "This time, for good.",
    story: "",
    photos: [
      pic("gDbb-898.webp", 898, 1599, "Swastik in a front double biceps pose in a grey tank", "50% 16%"),
      pic("gCurl-888.webp", 888, 1600, "Swastik curling a heavy dumbbell in a dark gym", "50% 10%"),
      pic("gTri-898.webp", 898, 1599, "Swastik in a side triceps pose", "60% 10%"),
    ],
  },
  {
    n: 13, name: "Your chapter",
    quote: "This was mine. What’s yours?",
    story: "",
    photos: [
      pic("bImg-900.webp", 900, 1637, "Then: Swastik as a thin teenager", "42% 4%"),
      pic("aImg-900.webp", 900, 1950, "Now: Swastik in a front double biceps pose in the gym", "50% 38%"),
    ],
  },
];
