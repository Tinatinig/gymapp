export type Lang = "en" | "ka" | "es";
export type L = { en: string; ka: string; es: string };
export type LL = { en: string[]; ka: string[]; es: string[] };
export type Level = "beginner" | "intermediate" | "advanced";
export type WorkoutType =
  | "pilates" | "yoga" | "weights" | "cardio" | "stretching" | "home" | "prenatal" | "postnatal";

export type Exercise = {
  _id: string; name: L; steps: LL; level: Level;
  muscles: string[]; equipment: string[]; images: string[];
};
export type WorkoutItem = {
  exercise: string; sets: number;
  /** Exactly one of reps / secs is above zero. */
  reps: number; secs: number; rest: number;
};
export type Workout = {
  _id: string; title: L; summary: L; type: WorkoutType; level: Level; minutes: number;
  equipment: string[]; muscles: string[]; premium: boolean; items: WorkoutItem[];
};
export type Program = {
  _id: string; title: L; summary: L; type: WorkoutType; level: Level;
  weeks: number; premium: boolean; week: string[];
};
export type Recipe = {
  _id: string; title: L; kcal: number; protein: number; carbs: number; fat: number; minutes: number;
  diet: "any" | "vegetarian" | "vegan"; allergens: string[]; ingredients: LL; steps: LL;
  /** Id of the closest food photo, for dishes made by Claude. */
  photo?: string;
};
export type MealDay = { breakfast: string; lunch: string; dinner: string; snack: string };
export type MealPlan = {
  _id: string; title: L; summary: L; goal: "lose" | "maintain" | "gain";
  diet: Recipe["diet"]; portion: number; premium: boolean; days: MealDay[];
};
export type Collections = {
  exercises: Exercise; workouts: Workout; programs: Program; recipes: Recipe; mealPlans: MealPlan;
};
export type CollectionName = keyof Collections;

export const LEVELS: Level[] = ["beginner", "intermediate", "advanced"];
export const TYPES: WorkoutType[] = ["pilates", "yoga", "weights", "cardio", "stretching", "home", "prenatal", "postnatal"];
export const MUSCLES = ["fullbody", "legs", "glutes", "core", "back", "chest", "shoulders", "arms", "hips"];
export const EQUIPMENT = ["mat", "dumbbells", "bench", "chair"];
export const ALLERGENS = ["dairy", "eggs", "gluten", "nuts", "fish", "soy", "sesame"];
export const DIETS: Recipe["diet"][] = ["any", "vegetarian", "vegan"];
export const GOALS: MealPlan["goal"][] = ["lose", "maintain", "gain"];
export type Meal = keyof MealDay;
export const MEALS: Meal[] = ["breakfast", "lunch", "dinner", "snack"];
