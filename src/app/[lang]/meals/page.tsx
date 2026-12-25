import { MealPlans } from "@/components/meal-plans";
import { listDishes, listMealPlans } from "@/lib/content";
export default async function Page() {
  const [plans, dishes] = await Promise.all([listMealPlans(), listDishes()]);
  return <MealPlans plans={plans} dishes={dishes} />;
}
