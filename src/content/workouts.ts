import type { Level, Program, Workout, WorkoutItem, WorkoutType } from "../lib/types.ts";
import { estimateMinutes } from "../lib/duration.ts";
import { withSpanish } from "./es.ts";
import { exercises } from "./exercises.ts";

const reps = (exercise: string, sets: number, n: number, rest = 30): WorkoutItem => ({ exercise, sets, reps: n, secs: 0, rest });
const hold = (exercise: string, sets: number, secs: number, rest = 10): WorkoutItem => ({ exercise, sets, reps: 0, secs, rest });

const w = (
  _id: string, type: WorkoutType, level: Level, muscles: string[],
  en: [string, string], ka: [string, string], items: WorkoutItem[],
): Workout => {
  const used = items.map((i) => {
    const e = exercises.find((e) => e._id === i.exercise);
    if (!e) throw new Error(`${_id}: unknown exercise ${i.exercise}`);
    return e;
  });
  return withSpanish({
    _id, type, level, muscles, items, premium: false,
    title: { en: en[0], ka: ka[0] }, summary: { en: en[1], ka: ka[1] },
    equipment: [...new Set(used.flatMap((e) => e.equipment))], minutes: estimateMinutes(items),
  } as Workout);
};

export const workouts: Workout[] = [
  w("pilates-first-steps", "pilates", "beginner", ["core", "glutes"],
    ["Pilates first steps", "Slow, controlled basics for your core and hips."],
    ["პილატესის პირველი ნაბიჯები", "ნელი, კონტროლირებადი საბაზისო მოძრაობები მუცლისა და მენჯისთვის."],
    [hold("Cat_Stretch", 2, 45), reps("Pelvic_Tilt_Into_Bridge", 3, 10, 20), reps("Crunches", 2, 10, 20), reps("Rear_Leg_Raises", 2, 20, 20), reps("Glute_Kickback", 2, 20, 20), hold("Plank", 2, 20, 20), hold("Childs_Pose", 1, 60, 0)]),
  w("pilates-core", "pilates", "intermediate", ["core"],
    ["Pilates core", "A focused session for deep core strength."],
    ["პილატესი მუცლისთვის", "ვარჯიში მუცლის ღრმა კუნთების გასაძლიერებლად."],
    [hold("Cat_Stretch", 2, 40), reps("Crunches", 3, 14, 20), hold("Scissor_Kick", 3, 35, 20), hold("Side_Bridge", 3, 40, 20), reps("Air_Bike", 3, 20, 25), hold("Plank", 3, 40, 20), hold("Knee_Across_The_Body", 1, 60, 0)]),
  w("pilates-glutes", "pilates", "beginner", ["glutes", "hips"],
    ["Pilates for glutes", "Low-impact work for glutes and outer hips."],
    ["პილატესი დუნდულებისთვის", "რბილი დატვირთვა დუნდულებისა და თეძოებისთვის."],
    [reps("Pelvic_Tilt_Into_Bridge", 3, 12, 20), reps("Rear_Leg_Raises", 3, 24, 20), reps("Glute_Kickback", 3, 24, 20), reps("Side_Leg_Raises", 2, 24, 20), hold("Knee_Across_The_Body", 1, 60, 0)]),

  w("yoga-morning", "yoga", "beginner", ["fullbody"],
    ["Morning yoga", "Wake up your spine and open your hips."],
    ["დილის იოგა", "გააღვიძეთ ხერხემალი და გახსენით მენჯი."],
    [hold("Childs_Pose", 1, 60), hold("Cat_Stretch", 2, 60), hold("Upward_Stretch", 2, 30), hold("Standing_Lateral_Stretch", 2, 60), hold("Runners_Stretch", 2, 60), hold("Kneeling_Hip_Flexor", 2, 60), hold("Dancers_Stretch", 1, 60, 0)]),
  w("yoga-evening", "yoga", "beginner", ["back", "hips"],
    ["Evening unwind", "Quiet floor poses to finish the day."],
    ["საღამოს მოდუნება", "მშვიდი პოზები იატაკზე დღის დასასრულებლად."],
    [hold("Cat_Stretch", 2, 45), hold("Childs_Pose", 2, 75), hold("Seated_Floor_Hamstring_Stretch", 2, 80), hold("Dancers_Stretch", 2, 60), hold("Knee_Across_The_Body", 2, 80), hold("Hug_Knees_To_Chest", 1, 90, 0)]),
  w("yoga-strength-flow", "yoga", "intermediate", ["fullbody", "core"],
    ["Strong yoga flow", "Longer holds that build balance and strength."],
    ["ძალის იოგა", "ხანგრძლივი პოზები წონასწორობისა და ძალისთვის."],
    [hold("Runners_Stretch", 2, 60, 15), hold("Worlds_Greatest_Stretch", 3, 60, 15), hold("Plank", 3, 40, 20), hold("Superman", 3, 30, 20), hold("Side_Bridge", 2, 50, 20), hold("The_Straddle", 2, 60), hold("Childs_Pose", 1, 60, 0)]),

  w("weights-full-body", "weights", "beginner", ["fullbody"],
    ["Full body with dumbbells", "The simplest way to start lifting."],
    ["მთელი ტანი ჰანტელებით", "ძალის ვარჯიშის დასაწყებად ყველაზე მარტივი გზა."],
    [reps("Goblet_Squat", 3, 10, 60), hold("Superman", 3, 25, 45), reps("Standing_Dumbbell_Press", 3, 10, 60), reps("Butt_Lift_Bridge", 3, 12, 45), hold("Plank", 2, 30, 30)]),
  w("weights-legs-glutes", "weights", "intermediate", ["legs", "glutes"],
    ["Legs and glutes", "Squats, hinges and lunges with dumbbells."],
    ["ფეხები და დუნდულები", "ბუქნები, წევა და ჩაზნექები ჰანტელებით."],
    [reps("Goblet_Squat", 4, 10, 60), reps("Stiff-Legged_Dumbbell_Deadlift", 4, 10, 60), reps("Dumbbell_Lunges", 3, 16, 60), reps("Split_Squats", 3, 16, 45), reps("Single_Leg_Glute_Bridge", 2, 20, 30)]),
  w("weights-upper", "weights", "beginner", ["back", "shoulders", "arms"],
    ["Strong upper body", "Back, shoulders and arms with light dumbbells."],
    ["ძლიერი ზედა ტანი", "ზურგი, მხრები და ხელები მსუბუქი ჰანტელებით."],
    [hold("Superman", 3, 30, 45), reps("Standing_Dumbbell_Press", 3, 10, 60), reps("Side_Lateral_Raise", 3, 12, 45), reps("Dumbbell_Bicep_Curl", 3, 12, 45), reps("Standing_Dumbbell_Triceps_Extension", 3, 12, 45)]),
  w("weights-gym-push-pull", "weights", "intermediate", ["chest", "back", "arms"],
    ["Gym push and pull", "Bench work for chest and back."],
    ["მკერდი და ზურგი დარბაზში", "ვარჯიში სკამზე მკერდისა და ზურგისთვის."],
    [reps("Incline_Push-Up", 4, 10, 75), reps("One-Arm_Dumbbell_Row", 4, 20, 60), reps("Standing_Dumbbell_Press", 3, 10, 60), reps("Bench_Dips", 3, 10, 60), reps("Dumbbell_Bicep_Curl", 3, 12, 45)]),

  w("cardio-low-impact", "cardio", "beginner", ["fullbody"],
    ["Low-impact cardio", "Raise your pulse; every jump can be a step."],
    ["მსუბუქი კარდიო", "აიჩქარეთ პულსი; ყველა ნახტომი შეგიძლიათ ნაბიჯით შეცვალოთ."],
    [hold("Jumping_Jacks", 3, 35, 25), hold("Shadow_Boxing", 3, 40, 20), reps("Side_Leg_Raises", 2, 20, 25), hold("High_Knees", 3, 25, 35), reps("Bodyweight_Squat", 2, 12, 30)]),
  w("cardio-hiit", "cardio", "intermediate", ["fullbody"],
    ["HIIT 15", "Short, hard intervals with real rest."],
    ["HIIT 15", "მოკლე, ინტენსიური ინტერვალები სრული დასვენებით."],
    [hold("Jumping_Jacks", 2, 40, 20), hold("High_Knees", 3, 30, 30), hold("Bodyweight_Squat", 3, 30, 30), hold("Mountain_Climbers", 3, 30, 30), hold("Bodyweight_Walking_Lunge", 2, 30, 30), hold("Shadow_Boxing", 2, 45, 15)]),

  w("stretch-full-body", "stretching", "beginner", ["fullbody"],
    ["Full body stretch", "Good after a workout or a long day of sitting."],
    ["მთელი ტანის გაჭიმვა", "კარგია ვარჯიშის ან დიდხანს ჯდომის შემდეგ."],
    [hold("Side_Neck_Stretch", 1, 60), hold("Triceps_Stretch", 1, 60), hold("Standing_Lateral_Stretch", 1, 60), hold("Runners_Stretch", 2, 60), hold("Kneeling_Hip_Flexor", 2, 60), hold("Seated_Floor_Hamstring_Stretch", 1, 80), hold("Knee_Across_The_Body", 1, 80, 0)]),
  w("stretch-gentle", "stretching", "beginner", ["back", "hips"],
    ["Gentle comfort stretch", "Very light movement for low-energy days."],
    ["ნაზი გაჭიმვა", "ძალიან მსუბუქი მოძრაობა დაბალი ენერგიის დღეებისთვის."],
    [hold("Shoulder_Circles", 1, 45), hold("Cat_Stretch", 2, 60), hold("Childs_Pose", 2, 75), hold("Hug_Knees_To_Chest", 2, 60), hold("Knee_Across_The_Body", 1, 80, 0)]),
  w("mobility-hips-shoulders", "stretching", "beginner", ["hips", "shoulders"],
    ["Hip and shoulder mobility", "Loosen the joints that get stiff first."],
    ["მენჯისა და მხრების მობილობა", "მოადუნეთ სახსრები, რომლებიც პირველი იჭიმება."],
    [hold("Upward_Stretch", 2, 40), hold("Shoulder_Circles", 2, 45), hold("Kneeling_Hip_Flexor", 2, 60), hold("Worlds_Greatest_Stretch", 2, 60), hold("The_Straddle", 1, 60, 0)]),

  w("home-glutes", "home", "beginner", ["glutes", "legs"],
    ["Home glutes", "No equipment, just a mat."],
    ["დუნდულები სახლში", "ინვენტარის გარეშე, მხოლოდ ხალიჩა."],
    [reps("Bodyweight_Squat", 3, 15, 30), reps("Butt_Lift_Bridge", 3, 15, 30), reps("Split_Squats", 3, 16, 40), reps("Glute_Kickback", 3, 24, 20), reps("Single_Leg_Glute_Bridge", 2, 16, 30)]),
  w("home-core", "home", "beginner", ["core"],
    ["Home core", "A compact session for your abs."],
    ["მუცელი სახლში", "მოკლე ვარჯიში მუცლის კუნთებისთვის."],
    [reps("Crunches", 3, 15, 25), reps("Air_Bike", 3, 20, 25), hold("Side_Bridge", 2, 30, 25), hold("Plank", 3, 30, 25), reps("Russian_Twist", 2, 20, 25)]),
  w("home-full-body", "home", "intermediate", ["fullbody"],
    ["Home full body", "Strength and pulse with bodyweight only."],
    ["მთელი ტანი სახლში", "ძალა და პულსი მხოლოდ საკუთარი წონით."],
    [reps("Bodyweight_Walking_Lunge", 3, 20, 40), reps("Pushups", 3, 8, 45), hold("Mountain_Climbers", 3, 30, 30), reps("Butt_Lift_Bridge", 3, 18, 30), hold("Side_Bridge", 2, 40, 30)]),

  w("prenatal-gentle", "prenatal", "beginner", ["back", "hips"],
    ["Gentle pregnancy movement", "Upright and all-fours movement at an easy pace."],
    ["ნაზი მოძრაობა ორსულობისას", "მშვიდი მოძრაობები დგომით და ოთხზე."],
    [hold("Shoulder_Circles", 2, 45, 15), hold("Cat_Stretch", 2, 45, 20), reps("Side_Leg_Raises", 2, 16, 30), hold("Upward_Stretch", 2, 30, 20), hold("Standing_Lateral_Stretch", 2, 50, 15), hold("Side_Neck_Stretch", 1, 60, 0)]),
  w("postnatal-reconnect", "postnatal", "beginner", ["core", "hips"],
    ["Postnatal reconnect", "Small movements to find your core again."],
    ["აღდგენა მშობიარობის შემდეგ", "მცირე მოძრაობები მუცლის კუნთების თანდათან გასააქტიურებლად."],
    [hold("Shoulder_Circles", 2, 45, 15), hold("Upward_Stretch", 2, 30, 20), hold("Cat_Stretch", 2, 45, 20), reps("Pelvic_Tilt_Into_Bridge", 2, 8, 40), hold("Childs_Pose", 1, 60, 0)]),
];

const p = (
  _id: string, type: WorkoutType, level: Level, weeks: number, premium: boolean,
  en: [string, string], ka: [string, string], week: string[],
): Program => {
  for (const id of week) if (!workouts.some((x) => x._id === id)) throw new Error(`${_id}: unknown workout ${id}`);
  return withSpanish({ _id, type, level, weeks, premium, week, title: { en: en[0], ka: ka[0] }, summary: { en: en[1], ka: ka[1] } } as Program);
};

export const programs: Program[] = [
  p("pilates-4-weeks", "pilates", "beginner", 4, false,
    ["4-week beginner pilates", "Three calm sessions a week to build a strong centre."],
    ["პილატესი დამწყებთათვის, 4 კვირა", "კვირაში სამი მშვიდი ვარჯიში ძლიერი მუცლისა და ზურგისთვის."],
    ["pilates-first-steps", "pilates-glutes", "stretch-full-body"]),
  p("home-start-4-weeks", "home", "beginner", 4, false,
    ["Start at home", "Four weeks without equipment, three sessions a week."],
    ["დაიწყე სახლში", "ოთხი კვირა ინვენტარის გარეშე, კვირაში სამი ვარჯიში."],
    ["home-glutes", "home-core", "cardio-low-impact"]),
  p("strength-6-weeks", "weights", "beginner", 6, true,
    ["6-week first strength", "Learn the main lifts and add weight week by week."],
    ["პირველი ძალა, 6 კვირა", "ისწავლეთ მთავარი მოძრაობები და თანდათან მოუმატეთ წონას."],
    ["weights-full-body", "weights-upper", "weights-full-body", "stretch-full-body"]),
  p("glutes-8-weeks", "weights", "intermediate", 8, true,
    ["8-week glutes and legs", "Lower-body strength with one easy recovery day."],
    ["დუნდულები და ფეხები, 8 კვირა", "ქვედა ტანის ძალა და ერთი მსუბუქი აღდგენის დღე."],
    ["weights-legs-glutes", "pilates-glutes", "weights-legs-glutes", "mobility-hips-shoulders"]),
  p("yoga-flex-4-weeks", "yoga", "beginner", 4, true,
    ["4 weeks to flexible", "Short yoga and stretching most days."],
    ["მოქნილობა 4 კვირაში", "მოკლე იოგა და გაჭიმვა თითქმის ყოველდღე."],
    ["yoga-morning", "stretch-full-body", "yoga-evening", "mobility-hips-shoulders", "yoga-morning"]),
];
