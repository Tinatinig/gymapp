import type { MealDay, MealPlan, Recipe } from "../lib/types.ts";
import { withSpanish } from "./es.ts";

/** Nutrition values are estimates for one portion. */
const r = (
  _id: string, en: string, ka: string, [kcal, protein, carbs, fat]: [number, number, number, number], minutes: number,
  diet: Recipe["diet"], allergens: string[], ingEn: string[], ingKa: string[], stepsEn: string[], stepsKa: string[],
): Recipe => withSpanish({
  _id, title: { en, ka }, kcal, protein, carbs, fat, minutes, diet, allergens,
  ingredients: { en: ingEn, ka: ingKa }, steps: { en: stepsEn, ka: stepsKa },
} as Recipe);

export const recipes: Recipe[] = [
  // Breakfast
  r("oats-berries", "Oats with berries and walnuts", "შვრია კენკრითა და ნიგვზით", [390, 14, 50, 15], 10, "vegetarian", ["dairy", "gluten", "nuts"],
    ["50 g oats", "200 ml milk", "80 g berries", "15 g walnuts"], ["50 გ შვრია", "200 მლ რძე", "80 გ კენკრა", "15 გ ნიგოზი"],
    ["Simmer the oats in the milk for 5 minutes.", "Top with berries and walnuts."], ["შვრია რძეში 5 წუთი ადუღეთ.", "მოაყარეთ კენკრა და ნიგოზი."]),
  r("matsoni-bowl", "Matsoni bowl with honey and seeds", "მაწონი თაფლითა და თესლებით", [350, 14, 43, 14], 5, "vegetarian", ["dairy"],
    ["250 g matsoni", "1 banana", "15 g pumpkin seeds", "1 tsp honey"], ["250 გ მაწონი", "1 ბანანი", "15 გ გოგრის თესლი", "1 ჩ/კ თაფლი"],
    ["Slice the banana over the matsoni.", "Add the seeds and honey."], ["მაწონს დაჭრილი ბანანი დაუმატეთ.", "მოაყარეთ თესლი და მოასხით თაფლი."]),
  r("egg-toast", "Eggs and tomato on rye", "კვერცხი და პომიდორი ჭვავის პურზე", [380, 21, 32, 18], 10, "vegetarian", ["eggs", "gluten"],
    ["2 eggs", "2 slices rye bread", "1 tomato", "1 tsp olive oil"], ["2 კვერცხი", "2 ნაჭერი ჭვავის პური", "1 პომიდორი", "1 ჩ/კ ზეითუნის ზეთი"],
    ["Fry the eggs gently in the oil.", "Serve on toast with sliced tomato."], ["კვერცხი ზეთში მსუბუქად შეწვით.", "მიირთვით მოხალულ პურზე, პომიდორთან ერთად."]),
  r("chia-oats", "Overnight oats with chia", "ღამის შვრია ჩიასთან", [380, 13, 56, 12], 5, "vegan", ["gluten", "soy"],
    ["50 g oats", "15 g chia seeds", "200 ml soy drink", "1 small apple"], ["50 გ შვრია", "15 გ ჩიას თესლი", "200 მლ სოიოს სასმელი", "1 პატარა ვაშლი"],
    ["Mix the oats, chia and soy drink and chill overnight.", "Grate the apple on top."], ["შეურიეთ შვრია, ჩია და სოიოს სასმელი და ღამით მაცივარში დადგით.", "ზემოდან გახეხილი ვაშლი მოაყარეთ."]),
  // Lunch
  r("chicken-bulgur", "Chicken and bulgur salad", "სალათი ქათმითა და ბულგურით", [470, 39, 45, 14], 25, "any", ["gluten"],
    ["130 g chicken breast", "55 g dry bulgur", "Cucumber, tomato and herbs", "2 tsp olive oil"], ["130 გ ქათმის ფილე", "55 გ მშრალი ბულგური", "კიტრი, პომიდორი და მწვანილი", "2 ჩ/კ ზეითუნის ზეთი"],
    ["Cook the bulgur and grill the chicken through.", "Chop the vegetables and mix everything with the oil."], ["ბულგური მოხარშეთ, ქათამი ბოლომდე შეწვით.", "ბოსტნეული დაჭერით და ყველაფერი ზეთთან ერთად აურიეთ."]),
  r("lobio-bowl", "Lobio with pickled cabbage", "ლობიო მჟავე კომბოსტოთი", [440, 22, 64, 11], 20, "vegan", [],
    ["250 g cooked red beans", "1 small onion", "2 tsp oil", "Coriander, garlic", "100 g pickled cabbage"], ["250 გ მოხარშული წითელი ლობიო", "1 პატარა ხახვი", "2 ჩ/კ ზეთი", "ქინძი, ნიორი", "100 გ მჟავე კომბოსტო"],
    ["Fry the onion, add the beans and mash lightly.", "Season with coriander and garlic and serve with cabbage."], ["ხახვი მოშუშეთ, დაუმატეთ ლობიო და ოდნავ დასრისეთ.", "შეანელეთ ქინძითა და ნივრით, მიირთვით კომბოსტოსთან."]),
  r("lentil-soup", "Red lentil soup", "წითელი ოსპის სუპი", [420, 23, 62, 9], 30, "vegan", [],
    ["90 g red lentils", "1 carrot", "1 onion", "2 tsp olive oil", "Lemon"], ["90 გ წითელი ოსპი", "1 სტაფილო", "1 ხახვი", "2 ჩ/კ ზეითუნის ზეთი", "ლიმონი"],
    ["Soften the vegetables in the oil.", "Add the lentils and water, simmer 20 minutes and finish with lemon."], ["ბოსტნეული ზეთში მოშუშეთ.", "დაუმატეთ ოსპი და წყალი, ხარშეთ 20 წუთი და მოასხით ლიმონი."]),
  r("tuna-potato", "Tuna and potato salad", "თინუსისა და კარტოფილის სალათი", [450, 33, 43, 16], 25, "any", ["fish", "eggs"],
    ["1 tin tuna in water", "250 g potatoes", "1 egg", "Green beans", "2 tsp olive oil"], ["1 ქილა თინუსი წყალში", "250 გ კარტოფილი", "1 კვერცხი", "მწვანე ლობიო", "2 ჩ/კ ზეითუნის ზეთი"],
    ["Boil the potatoes, egg and beans.", "Slice, add the tuna and dress with oil."], ["კარტოფილი, კვერცხი და ლობიო მოხარშეთ.", "დაჭერით, დაუმატეთ თინუსი და მოასხით ზეთი."]),
  // Dinner
  r("salmon-vegetables", "Baked salmon with vegetables", "გამომცხვარი ორაგული ბოსტნეულით", [510, 34, 32, 27], 30, "any", ["fish"],
    ["140 g salmon", "200 g broccoli", "150 g potatoes", "1 tsp olive oil"], ["140 გ ორაგული", "200 გ ბროკოლი", "150 გ კარტოფილი", "1 ჩ/კ ზეითუნის ზეთი"],
    ["Roast the potatoes at 200°C for 15 minutes.", "Add the salmon and broccoli and bake 12–15 minutes more."], ["კარტოფილი 200°C-ზე 15 წუთი გამოაცხვეთ.", "დაუმატეთ ორაგული და ბროკოლი და კიდევ 12–15 წუთი აცხვეთ."]),
  r("chicken-buckwheat", "Chicken stew with buckwheat", "ქათმის ჩაშუშული წიწიბურით", [500, 42, 50, 14], 35, "any", [],
    ["140 g chicken thigh, skinless", "60 g dry buckwheat", "Tomatoes, onion and herbs", "1 tsp oil"], ["140 გ უკანო ბარკალი კანის გარეშე", "60 გ მშრალი წიწიბურა", "პომიდორი, ხახვი და მწვანილი", "1 ჩ/კ ზეთი"],
    ["Brown the chicken, add the vegetables and simmer 25 minutes.", "Serve with cooked buckwheat."], ["ქათამი შეწვით, დაუმატეთ ბოსტნეული და 25 წუთი შუშეთ.", "მიირთვით მოხარშულ წიწიბურასთან."]),
  r("tofu-rice", "Tofu and vegetable rice", "ტოფუ ბოსტნეულითა და ბრინჯით", [490, 24, 62, 16], 25, "vegan", ["soy", "gluten"],
    ["150 g firm tofu", "65 g dry rice", "Pepper, carrot and peas", "1 tbsp soy sauce", "1 tsp oil"], ["150 გ მკვრივი ტოფუ", "65 გ მშრალი ბრინჯი", "წიწაკა, სტაფილო და ბარდა", "1 ს/კ სოიოს სოუსი", "1 ჩ/კ ზეთი"],
    ["Cook the rice and fry the tofu until golden.", "Stir in the vegetables and soy sauce."], ["ბრინჯი მოხარშეთ, ტოფუ ოქროსფრად შეწვით.", "დაუმატეთ ბოსტნეული და სოიოს სოუსი."]),
  r("ajapsandali-chickpeas", "Ajapsandali with chickpeas", "აჯაფსანდალი მუხუდოთი", [460, 16, 62, 17], 40, "vegan", [],
    ["1 aubergine", "1 pepper", "2 tomatoes", "150 g cooked chickpeas", "1 tbsp oil", "Herbs and garlic"], ["1 ბადრიჯანი", "1 წიწაკა", "2 პომიდორი", "150 გ მოხარშული მუხუდო", "1 ს/კ ზეთი", "მწვანილი და ნიორი"],
    ["Stew the vegetables in the oil for 25 minutes.", "Add the chickpeas, herbs and garlic and warm through."], ["ბოსტნეული ზეთში 25 წუთი შუშეთ.", "დაუმატეთ მუხუდო, მწვანილი და ნიორი და გააცხელეთ."]),
  r("paneer-peppers", "Baked peppers with cheese and rice", "წიწაკა ყველითა და ბრინჯით", [480, 21, 58, 18], 40, "vegetarian", ["dairy"],
    ["2 large peppers", "60 g dry rice", "70 g Imeretian cheese", "Tomato and herbs", "1 tsp oil"], ["2 დიდი წიწაკა", "60 გ მშრალი ბრინჯი", "70 გ იმერული ყველი", "პომიდორი და მწვანილი", "1 ჩ/კ ზეთი"],
    ["Cook the rice and mix with cheese, tomato and herbs.", "Fill the peppers and bake at 190°C for 25 minutes."], ["ბრინჯი მოხარშეთ და შეურიეთ ყველი, პომიდორი და მწვანილი.", "ჩატენეთ წიწაკაში და 190°C-ზე 25 წუთი აცხვეთ."]),
  // Snacks
  r("apple-almonds", "Apple and almonds", "ვაშლი და ნუში", [210, 5, 27, 11], 2, "vegan", ["nuts"],
    ["1 apple", "20 g almonds"], ["1 ვაშლი", "20 გ ნუში"], ["Slice the apple and serve with the almonds."], ["ვაშლი დაჭერით და ნუშთან ერთად მიირთვით."]),
  r("cottage-cheese-fruit", "Cottage cheese and fruit", "ხაჭო ხილით", [190, 19, 19, 5], 3, "vegetarian", ["dairy"],
    ["150 g cottage cheese", "1 peach or pear"], ["150 გ ხაჭო", "1 ატამი ან მსხალი"], ["Chop the fruit and stir it in."], ["ხილი დაჭერით და ხაჭოს შეურიეთ."]),
  r("hummus-carrots", "Hummus and vegetables", "ჰუმუსი ბოსტნეულით", [200, 7, 21, 10], 5, "vegan", ["sesame"],
    ["60 g hummus", "2 carrots", "1 cucumber"], ["60 გ ჰუმუსი", "2 სტაფილო", "1 კიტრი"], ["Cut the vegetables into sticks and dip."], ["ბოსტნეული ჩხირებად დაჭერით და ჰუმუსთან მიირთვით."]),
];

const week = (b: string[], l: string[], d: string[], s: string[]): MealDay[] =>
  Array.from({ length: 7 }, (_, i) => ({ breakfast: b[i % b.length], lunch: l[i % l.length], dinner: d[i % d.length], snack: s[i % s.length] }));

const anyWeek = week(["oats-berries", "egg-toast", "matsoni-bowl"], ["chicken-bulgur", "lentil-soup", "tuna-potato", "lobio-bowl"], ["salmon-vegetables", "chicken-buckwheat", "ajapsandali-chickpeas", "paneer-peppers", "tofu-rice"], ["apple-almonds", "cottage-cheese-fruit", "hummus-carrots"]);
const vegetarianWeek = week(["matsoni-bowl", "oats-berries", "egg-toast"], ["lobio-bowl", "lentil-soup"], ["paneer-peppers", "tofu-rice", "ajapsandali-chickpeas"], ["cottage-cheese-fruit", "apple-almonds", "hummus-carrots"]);
const veganWeek = week(["chia-oats"], ["lentil-soup", "lobio-bowl"], ["tofu-rice", "ajapsandali-chickpeas"], ["hummus-carrots", "apple-almonds"]);

export const mealPlans: MealPlan[] = ([
  { _id: "balanced-week", goal: "maintain", diet: "any", portion: 1.25, premium: false, days: anyWeek,
    title: { en: "Balanced week", ka: "დაბალანსებული კვირა" }, summary: { en: "Seven varied days with familiar ingredients.", ka: "შვიდი მრავალფეროვანი დღე ნაცნობი ინგრედიენტებით." } },
  { _id: "gentle-loss", goal: "lose", diet: "any", portion: 1, premium: true, days: anyWeek,
    title: { en: "Steady and light", ka: "მსუბუქად და თანდათან" }, summary: { en: "A moderate plan with plenty of protein and fibre.", ka: "ზომიერი გეგმა, მდიდარი ცილითა და ბოჭკოთი." } },
  { _id: "vegetarian-week", goal: "maintain", diet: "vegetarian", portion: 1.25, premium: true, days: vegetarianWeek,
    title: { en: "Vegetarian week", ka: "ვეგეტარიანული კვირა" }, summary: { en: "Beans, dairy, eggs and vegetables.", ka: "ლობიო, რძის ნაწარმი, კვერცხი და ბოსტნეული." } },
  { _id: "vegan-week", goal: "maintain", diet: "vegan", portion: 1.25, premium: true, days: veganWeek,
    title: { en: "Vegan week", ka: "ვეგანური კვირა" }, summary: { en: "Fully plant-based and easy to shop for.", ka: "სრულად მცენარეული და მარტივად მოსამზადებელი." } },
  { _id: "build-strength", goal: "gain", diet: "any", portion: 1.5, premium: true, days: anyWeek,
    title: { en: "Fuel to build", ka: "ენერგია ძალისთვის" }, summary: { en: "Larger portions to support muscle gain.", ka: "უფრო დიდი პორციები კუნთის ზრდისთვის." } },
] as MealPlan[]).map(withSpanish);
