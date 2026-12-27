/* Every seventh day is for recovery. Only free workouts, so a challenge never leads to a second lock. */
const repeat = (week: string[], n: number) => Array.from({ length: n }, (_, i) => week[i % week.length]);
const stages = (...weeks: string[][]) => (n: number) => Array.from({ length: n }, (_, i) => weeks[Math.floor((i * weeks.length) / n)][i % 7]);

/** The workout of each day, by challenge. Challenges without workouts have none. */
export const challengeDays: Record<string, string[]> = {
  "strong-28": stages(
    ["home-glutes", "home-core", "cardio-low-impact", "pilates-first-steps", "home-burn", "yoga-morning", "stretch-full-body"],
    ["home-glutes", "pilates-core", "home-burn", "home-core", "home-full-body", "yoga-strength-flow", "stretch-gentle"],
    ["home-full-body", "pilates-core", "cardio-hiit", "home-glutes", "home-burn", "yoga-strength-flow", "mobility-hips-shoulders"],
    ["home-full-body", "home-core", "cardio-hiit", "pilates-glutes", "home-burn", "yoga-strength-flow", "stretch-full-body"])(28),
  "strong-75": stages(
    ["weights-full-body", "home-core", "cardio-low-impact", "weights-upper", "home-glutes", "yoga-morning", "stretch-full-body"],
    ["weights-legs-glutes", "pilates-core", "home-burn", "weights-upper", "home-full-body", "yoga-strength-flow", "mobility-hips-shoulders"],
    ["weights-legs-glutes", "home-core", "cardio-hiit", "weights-upper", "home-full-body", "yoga-strength-flow", "stretch-full-body"])(75),
  "pilates-14": repeat(["pilates-first-steps", "pilates-glutes", "pilates-first-steps", "stretch-gentle", "pilates-glutes", "pilates-first-steps", "stretch-full-body"], 14),
  "stretch-7": ["stretch-full-body", "mobility-hips-shoulders", "yoga-evening", "stretch-gentle", "yoga-morning", "mobility-hips-shoulders", "stretch-full-body"],
};
