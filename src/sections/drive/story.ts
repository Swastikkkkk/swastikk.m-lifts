/* The thirteen chapters, word for word from the old site's JOURNEY and slStory.
   Only dashes, arrows and middots were turned into plain punctuation. */
export interface StoryPhoto {
  src: string;
  /** short caption, as in the story bible */
  cap: string;
  /** width / height */
  ar: number;
  /** what the picture shows, for screen readers */
  alt: string;
  /** object-position when the photo has to be cropped */
  pos: string;
}
export interface Chapter {
  /** 1..13 */
  n: number;
  name: string;
  /** his bodyweight in this chapter */
  kg: number;
  /** the big line, in his own voice */
  hook: string;
  line2: string;
  stat: string;
  pr?: string;
  prName?: string;
  /** the longer telling, used by the reader */
  story: string;
  /** main photo. Chapter 13 has none: it is the visitor's. */
  photo?: string;
  photos: StoryPhoto[];
}
const gp = (i: number, ar: number, cap: string, alt: string, pos = "50% 30%"): StoryPhoto => ({
  src: `/assets/img/gp${i}.jpg`, ar, cap, alt, pos,
});

const DATA: Omit<Chapter, "photo">[] = [
  {
    n: 1, name: "The joke", kg: 68,
    hook: "Nobody asked how I was. They just told me how I looked.",
    line2: "Badminton till 6:30. Then a relative, in front of everyone: look at your face and arms.",
    stat: "~68 kg, 11th standard, post mid-terms",
    story: "Eleventh standard, just after mid-terms, around 68 kg. He'd been playing badminton till 6:30 every evening. Then a relative, in front of everyone, told him to look at his face and his arms. Nobody asked how he was. That line stayed.",
    photos: [gp(1, 0.549, "11th standard", "Swastik at 68 kg, sitting on a plastic chair in a blue sleeveless shirt", "50% 9%")],
  },
  {
    n: 2, name: "The first rep", kg: 68, pr: "120 kg", prName: "First deadlift PR",
    hook: "Bad form. Borrowed courage. One rep that started everything.",
    line2: "Absolute rubbish at first. Then another beginner taught him the compound lifts.",
    stat: "First deadlift PR, 120 kg",
    story: "He walked into a gym and was absolutely rubbish at first. Bad form, borrowed courage. Then another beginner showed him the compound lifts, and one rep turned into a habit. His first deadlift PR: 120 kg.",
    photos: [
      gp(11, 0.562, "First sessions", "Swastik in a mask on a leg press loaded with coloured plates", "50% 0%"),
      gp(17, 0.565, "The gym buddy", "Two lifters flexing next to a rack in the mirror", "50% 8%"),
    ],
  },
  {
    n: 3, name: "The squat", kg: 81, pr: "140 kg", prName: "Second deadlift PR",
    hook: "Less taunts. More 'you look in shape, man.'",
    line2: "First competition, 140 kg. Then a senior repped 180 for three like it was nothing.",
    stat: "140 kg PR, 180 kg x 3 witnessed, 81 kg at college",
    story: "The taunts got quieter. People started saying he looked in shape. At his first competition he pulled 140 kg, then watched a senior rep 180 for three like it was nothing. He was 81 kg by college.",
    photos: [
      gp(16, 0.549, "Club gym", "Swastik holding a loaded deadlift in the mirror of a small club gym", "50% 30%"),
      gp(18, 0.566, "Mask on", "Swastik resting on a machine seat with a mask on", "50% 20%"),
      gp(7, 0.562, "First flight", "Swastik from behind, one arm flexed and the other stretched out", "50% 25%"),
    ],
  },
  {
    n: 4, name: "The ego", kg: 81,
    hook: "High ego. Higher expectations. About to meet both.",
    line2: "A senior asked him to fill a slot. He said yes, certain he was the best in the room.",
    stat: "81 kg, Abhivrata, powerlifting",
    story: "At 81 kg, a senior asked him to fill a slot at Abhivrata, the college powerlifting meet. He said yes without thinking, sure he was the best in the room. High ego, higher expectations. He was about to meet both.",
    photos: [gp(5, 1.772, "Competition day", "Swastik locking out a deadlift at the college meet with a crowd behind him", "50% 40%")],
  },
  {
    n: 5, name: "The reality check", kg: 81,
    hook: "My third attempt was their warm-up.",
    line2: "100 kg was their warm-up weight. He failed 80 on the bench and watched 120 fly.",
    stat: "Squat 100 vs 225 kg. Bench failed 80 vs 120 kg",
    story: "The meet humbled him. His 100 kg squat was their warm-up; the top lifters squatted 225. On the bench he failed 80 and watched 120 fly. His third attempt was their warm-up.",
    photos: [
      gp(14, 0.565, "Squats first", "Swastik under the bar in a squat rack at the meet", "50% 62%"),
      gp(12, 0.562, "Then bench", "Swastik on the bench at the meet with a crowd watching", "50% 45%"),
    ],
  },
  {
    n: 6, name: "The pull hill", kg: 81, pr: "242.5 kg", prName: "All-time record, witnessed",
    hook: "242.5kg came off that floor. My ego didn't survive the pull.",
    line2: "It broke something and rebuilt it better. Strength was the game. Muscle was the byproduct.",
    stat: "155 kg failed, 242.5 kg witnessed",
    story: "He failed 155 on the deadlift. Then he watched someone pull 242.5 kg off the floor. It broke something in him and rebuilt it better. Strength became the game, and muscle was just the byproduct.",
    photos: [
      gp(13, 0.564, "His attempt", "Swastik standing with a loaded bar at the meet", "50% 35%"),
      gp(19, 0.566, "242.5 off the floor", "Another lifter at the bar with 242.5 kg while the crowd watches", "50% 75%"),
    ],
  },
  {
    n: 7, name: "The arms they laughed at", kg: 94,
    hook: "Same arms. Different sentence.",
    line2: "The direct answer to chapter 01. Full circle, without a word said back.",
    stat: "81 kg to 94 kg",
    story: "His first real bulk, in fourth year: 81 kg to 94. The same arms people once laughed at, in the same doorway, now said something else. The answer to chapter 01, without a word said back.",
    photos: [
      gp(4, 0.562, "Same doorway", "Swastik flexing one arm in a grey sleeveless top", "50% 35%"),
      gp(20, 0.561, "Front double biceps", "Swastik in a front double biceps pose", "50% 15%"),
      gp(2, 0.461, "Before", "Swastik years earlier, thin, in a white T-shirt in front of a door", "50% 40%"),
    ],
  },
  {
    n: 8, name: "102 kg", kg: 102, pr: "225 kg", prName: "Deadlift at 102 kg",
    hook: "The scale went up. So did my mistakes. Then I actually learned something.",
    line2: "The number on the scale means nothing without the work behind it.",
    stat: "94 to 100 unfocused, 100 to 102 informed. Squat 150, deadlift 225, bench 100",
    story: "94 to 100 kg came fast and unfocused, with plenty of mistakes. 100 to 102 was informed, and the lifts showed it: squat 150, deadlift 225, bench 100. The number on the scale means nothing without the work behind it.",
    photos: [
      gp(10, 0.562, "94 to 100, unfocused", "Swastik taking a mirror photo with one arm raised", "50% 5%"),
      gp(9, 0.562, "100 to 102, informed", "Swastik's shoulders and arms in a dark gym mirror", "50% 10%"),
    ],
  },
  {
    n: 9, name: "The reps nobody saw", kg: 102,
    hook: "I trained for a record while my own body was working against me.",
    line2: "Close to the record. All of it gone in one decision made for his health, not his goals.",
    stat: "Infection 10 months. Surgery, 6th sem. Recovery 5 months",
    story: "For ten months he trained through an infection nobody saw. Surgery came in sixth semester, then five months of recovery. He was close to the record, and all of it went in one decision made for his health, not his goals.",
    photos: [
      gp(15, 0.665, "Through the prep", "Swastik mid deadlift with a heavily loaded bar, head thrown back", "50% 20%"),
      gp(8, 0.555, "Carrying it quietly", "Swastik from the side in an empty gym, one arm flexed", "50% 20%"),
    ],
  },
  {
    n: 10, name: "The platform", kg: 102, pr: "230 kg", prName: "All-time conventional deadlift record",
    hook: "Four months back from surgery. New record. My name on it.",
    line2: "Rebuilt from close to nothing, and the heaviest conventional pull the place has seen.",
    stat: "230 kg, 4 months after surgery",
    story: "Four months after surgery, rebuilt from close to nothing, he pulled 230 kg on the platform. A new record, with his name on it, and the heaviest conventional deadlift the place had seen.",
    photos: [{ src: "/assets/img/heroImg.jpg", ar: 1.78, cap: "The record", alt: "Swastik locking out a heavy deadlift while a crowd watches", pos: "50% 50%" }],
  },
  {
    n: 11, name: "Same gym floor", kg: 102,
    hook: "I've cried on this floor twice. Once from pain. Once from joy.",
    line2: "Four weeks after the record he crawled out of the gym. Same gym. Same floor. Different person.",
    stat: "145 kg x 3, lower back. 6 months rehab",
    story: "Four weeks after the record, 145 kg for three hurt his lower back, and he crawled out of the gym. Six months of physio and rehab, done properly. Same gym, same floor, a different person. He has cried on it twice: once from pain, once from joy.",
    photos: [gp(21, 0.748, "Doing the rehab properly", "Round marks across Swastik's back, seen in a bathroom mirror", "50% 60%")],
  },
  {
    n: 12, name: "Now", kg: 102,
    hook: "Fifteen kilos away. This time, for good.",
    line2: "More caution, more recovery, more respect. Make it exist first, make it better later.",
    stat: "230 kg held, 242.5 kg target",
    story: "Today he holds 230 and is chasing 242.5, fifteen kilos away. This time it's with more caution, more recovery and more respect. Make it exist first, make it better later.",
    photos: [
      gp(6, 0.561, "Now", "Swastik in a front double biceps pose in a grey tank", "50% 15%"),
      gp(3, 0.555, "Still under the bar", "Swastik curling a heavy dumbbell in a dark gym", "50% 10%"),
    ],
  },
  {
    n: 13, name: "Your chapter", kg: 102,
    hook: "This was mine. What's yours?",
    line2: "The finish line is the start line. Chapter 01 is waiting.",
    stat: "The finish line is the start line",
    story: "That was his story. The finish line is the start line, and chapter 01 is waiting for you. What's yours going to be?",
    photos: [],
  },
];
const curl = (s: string) => s.replace(/(^|\s)'/g, "$1\u2018").replace(/'/g, "\u2019");
export const CHAPTERS: Chapter[] = DATA.map((c) => ({
  ...c, hook: curl(c.hook), story: curl(c.story), photo: c.photos[0]?.src,
}));
