import { MealPlans } from "@/components/meal-plans";
import { listMealPlans } from "@/lib/content";
export default async function Page() { return <MealPlans plans={await listMealPlans()} />; }
