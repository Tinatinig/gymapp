import { estimateMinutes } from "../lib/duration.ts";
import type { L, Program, Workout, WorkoutItem } from "../lib/types.ts";
import { hold, reps } from "./dose.ts";
import { exercises } from "./exercises.ts";

/* Workouts and programs for pregnancy and the time after birth. lib/mama.ts says for which weeks each one is made. */
type Text = [en: string, ka: string, es: string];
const l = ([en, ka, es]: Text): L => ({ en, ka, es });
const w = (_id: string, type: "prenatal" | "postnatal", premium: boolean, muscles: string[], title: Text, summary: Text, items: WorkoutItem[], level: Workout["level"] = "beginner"): Workout => ({
  _id, type, level, muscles, premium, items, title: l(title), summary: l(summary), minutes: estimateMinutes(items),
  equipment: [...new Set(items.flatMap((i) => {
    const e = exercises.find((e) => e._id === i.exercise);
    if (!e) throw new Error(`${_id}: unknown exercise ${i.exercise}`);
    return e.equipment;
  }))],
});

export const mamaWorkouts: Workout[] = [
  // Free
  w("prenatal-gentle", "prenatal", false, ["fullbody"],
    ["Gentle pregnancy movement", "ნაზი მოძრაობა ორსულობისას", "Movimiento suave en el embarazo"],
    ["Easy standing moves and a good stretch, for any week.", "მსუბუქი მოძრაობები დგომით და სასიამოვნო გაჭიმვა, ნებისმიერი კვირისთვის.", "Movimientos fáciles de pie y un buen estiramiento, para cualquier semana."],
    [hold("Mama_March", 2, 45, 20), reps("Mama_Chair_Squat", 2, 10, 30), reps("Mama_Wall_Pushup", 2, 8, 30), reps("Mama_Standing_Leg_Lift", 2, 16, 30), hold("Mama_Cat_Cow", 2, 45, 15), hold("Mama_Side_Stretch", 1, 60, 0)]),
  w("prenatal-pelvic-floor", "prenatal", false, ["core", "hips"],
    ["Breath and pelvic floor", "სუნთქვა და მენჯის ფსკერი", "Respiración y suelo pélvico"],
    ["Daily practice for your pelvic floor, with calm stretches around it.", "ყოველდღიური ვარჯიში მენჯის ფსკერისთვის, მშვიდ გაჭიმვასთან ერთად.", "Práctica diaria para el suelo pélvico, con estiramientos tranquilos."],
    [hold("Mama_Breathing", 3, 60, 20), hold("Mama_Cat_Cow", 2, 45, 15), hold("Mama_Rock_Back", 2, 45, 15), hold("Mama_Butterfly", 1, 60, 10), hold("Mama_Side_Stretch", 1, 60, 0)]),
  w("postnatal-reconnect", "postnatal", false, ["core"],
    ["Postnatal reconnect", "აღდგენა მშობიარობის შემდეგ", "Reconecta después del parto"],
    ["Small movements to find your core and pelvic floor again.", "მცირე მოძრაობები, რომ მუცელი და მენჯის ფსკერი ისევ იგრძნოთ.", "Movimientos pequeños para volver a sentir el abdomen y el suelo pélvico."],
    [hold("Post_Breathing", 3, 60, 20), reps("Post_Knee_Fallout", 2, 12, 25), reps("Post_Heel_Slide", 2, 12, 25), hold("Cat_Stretch", 1, 45, 15), hold("Post_Chest_Opener", 1, 60, 0)]),
  w("postnatal-posture", "postnatal", false, ["back", "shoulders"],
    ["Neck and shoulders after feeding", "კისერი და მხრები კვების შემდეგ", "Cuello y hombros después de dar de comer"],
    ["Loosen what gets stiff from feeding and carrying your baby.", "მოადუნეთ ის, რაც კვებისა და ბავშვის ტარებისგან იძაბება.", "Suelta lo que se tensa al dar de comer y llevar al bebé."],
    [hold("Shoulder_Circles", 2, 45, 15), hold("Post_Chest_Opener", 2, 45, 15), hold("Side_Neck_Stretch", 1, 60, 10), hold("Cat_Stretch", 2, 45, 15), hold("Post_Breathing", 1, 90, 0)]),

  // First trimester
  w("mama-t1-strength", "prenatal", true, ["fullbody"],
    ["First trimester strength", "ძალა პირველ ტრიმესტრში", "Fuerza en el primer trimestre"],
    ["Legs, back and deep core with light dumbbells. Keep the strength you have.", "ფეხები, ზურგი და მუცლის ღრმა კუნთები მსუბუქი ჰანტელებით. შეინარჩუნეთ თქვენი ძალა.", "Piernas, espalda y abdomen profundo con mancuernas ligeras. Conserva tu fuerza."],
    [hold("Mama_March", 2, 60, 20), reps("Mama_Chair_Squat", 3, 12, 40), reps("Mama_Row", 3, 20, 40), reps("Mama_Wall_Pushup", 3, 10, 40), reps("Mama_Bird_Dog", 2, 12, 30), hold("Mama_Side_Plank", 2, 30, 30), hold("Mama_Cat_Cow", 1, 60, 10), hold("Mama_Side_Stretch", 1, 60, 0)]),
  w("mama-t1-energy", "prenatal", true, ["legs", "fullbody"],
    ["Gentle energy", "მსუბუქი ენერგია", "Energía suave"],
    ["Light cardio without jumps, for tired days in the first months.", "მსუბუქი კარდიო ხტუნვის გარეშე, პირველი თვეების დაღლილი დღეებისთვის.", "Cardio ligero sin saltos, para los días de cansancio de los primeros meses."],
    [hold("Mama_March", 3, 60, 25), hold("Mama_Side_Step", 3, 60, 25), reps("Mama_Wide_Squat", 2, 10, 30), reps("Mama_Calf_Raise", 2, 12, 25), hold("Mama_Side_Stretch", 1, 60, 0)]),
  // Second trimester
  w("mama-t2-lower", "prenatal", true, ["legs", "glutes", "hips"],
    ["Strong legs and hips", "ძლიერი ფეხები და თეძოები", "Piernas y caderas fuertes"],
    ["Glutes and hips carry the extra weight. This session prepares them.", "დამატებით წონას დუნდულები და თეძოები ატარებს. ეს ვარჯიში მათ ამზადებს.", "Glúteos y caderas llevan el peso extra. Esta sesión los prepara."],
    [hold("Mama_March", 2, 60, 20), reps("Mama_Wide_Squat", 3, 12, 40), reps("Mama_Standing_Leg_Lift", 2, 20, 30), reps("Mama_Clam", 2, 24, 25), reps("Mama_Side_Leg_Lift", 2, 20, 25), reps("Mama_Calf_Raise", 2, 15, 25), hold("Mama_Butterfly", 1, 60, 0)]),
  w("mama-t2-upper", "prenatal", true, ["back", "shoulders", "arms"],
    ["Back and arms", "ზურგი და ხელები", "Espalda y brazos"],
    ["A strong upper back means less ache as your belly and breasts grow.", "ძლიერი ზურგი ნაკლებ ტკივილს ნიშნავს, როცა მუცელი და მკერდი იზრდება.", "Una espalda fuerte duele menos cuando crecen la barriga y el pecho."],
    [hold("Mama_March", 2, 45, 20), reps("Mama_Row", 3, 20, 40), reps("Mama_Press", 3, 10, 40), reps("Mama_Curl", 2, 12, 35), reps("Mama_Wall_Pushup", 2, 10, 35), reps("Mama_Bird_Dog", 2, 12, 30), hold("Mama_Cat_Cow", 1, 60, 0)]),
  w("mama-t2-cardio", "prenatal", true, ["fullbody", "legs"],
    ["Walk without leaving home", "სეირნობა სახლიდან გაუსვლელად", "Camina sin salir de casa"],
    ["Low-impact cardio at a pace at which you can still talk.", "მსუბუქი კარდიო ტემპით, რომლის დროსაც ლაპარაკი შეგიძლიათ.", "Cardio de bajo impacto a un ritmo que te permite hablar."],
    [hold("Mama_March", 3, 90, 25), hold("Mama_Side_Step", 3, 90, 25), reps("Mama_Chair_Squat", 2, 10, 35), hold("Mama_Side_Step", 2, 60, 20), hold("Mama_Side_Stretch", 1, 60, 0)]),
  // Third trimester
  w("mama-t3-steady", "prenatal", true, ["fullbody"],
    ["Steady and strong", "მყარად და ძლიერად", "Estable y fuerte"],
    ["Supported moves for the last months, with longer rests.", "მოძრაობები საყრდენით ბოლო თვეებისთვის, უფრო გრძელი დასვენებით.", "Movimientos con apoyo para los últimos meses, con más descanso."],
    [hold("Mama_Breathing", 1, 60, 15), hold("Mama_March", 2, 45, 30), reps("Mama_Chair_Squat", 2, 10, 50), reps("Mama_Wall_Pushup", 2, 8, 45), reps("Mama_Clam", 2, 20, 40), reps("Mama_Calf_Raise", 2, 12, 30), hold("Mama_Side_Stretch", 1, 60, 0)]),
  w("mama-t3-arms", "prenatal", true, ["arms", "shoulders", "back"],
    ["Ready to carry your baby", "მზად ბავშვის ტარებისთვის", "Lista para llevar a tu bebé"],
    ["Seated strength for arms, shoulders and back.", "ვარჯიში ჯდომით ხელების, მხრებისა და ზურგისთვის.", "Fuerza sentada para brazos, hombros y espalda."],
    [hold("Mama_Breathing", 1, 60, 15), reps("Mama_Curl", 3, 10, 45), reps("Mama_Press", 2, 8, 45), reps("Mama_Row", 2, 20, 45), hold("Mama_Cat_Cow", 2, 45, 15), hold("Mama_Side_Stretch", 1, 60, 0)]),
  w("mama-t3-open", "prenatal", true, ["hips", "back"],
    ["Open hips, easy back", "გახსნილი თეძოები, მსუბუქი ზურგი", "Caderas abiertas, espalda ligera"],
    ["Slow mobility when everything feels heavy.", "ნელი მოძრაობები, როცა ყველაფერი მძიმედ გეჩვენებათ.", "Movilidad lenta para cuando todo pesa."],
    [hold("Mama_Cat_Cow", 2, 60, 15), hold("Mama_Rock_Back", 2, 60, 15), reps("Mama_Side_Leg_Lift", 2, 16, 35), hold("Mama_Butterfly", 2, 45, 15), hold("Mama_Breathing", 2, 60, 0)]),
  // Getting ready for birth
  w("mama-birth-ready", "prenatal", true, ["hips", "core"],
    ["Breathe and let go", "ისუნთქეთ და მოდუნდით", "Respira y suelta"],
    ["Practise relaxing the pelvic floor on a long, slow breath out.", "ივარჯიშეთ მენჯის ფსკერის მოდუნებაში გრძელი, ნელი ამოსუნთქვისას.", "Practica cómo relajar el suelo pélvico con una exhalación larga y lenta."],
    [hold("Mama_Breathing", 3, 90, 20), hold("Mama_Rock_Back", 2, 60, 20), hold("Mama_Butterfly", 2, 60, 20), hold("Mama_Cat_Cow", 1, 60, 0)]),
  w("mama-birth-moves", "prenatal", true, ["hips", "legs"],
    ["Positions for labour", "პოზები მშობიარობისთვის", "Posturas para el parto"],
    ["Upright and hands-and-knees positions that you can use during contractions.", "პოზები დგომით და ოთხზე, რომლებიც შეკუმშვების დროს გამოგადგებათ.", "Posturas de pie y a cuatro patas que puedes usar durante las contracciones."],
    [hold("Mama_March", 2, 60, 25), hold("Mama_Side_Step", 2, 45, 25), hold("Mama_Deep_Squat", 3, 30, 40), hold("Mama_Cat_Cow", 2, 60, 20), hold("Mama_Rock_Back", 2, 60, 20), hold("Mama_Breathing", 1, 90, 0)]),
  // Relief, for any week of pregnancy
  w("mama-back-relief", "prenatal", true, ["back"],
    ["Back relief", "ზურგის შვება", "Alivio para la espalda"],
    ["For a tired lower back.", "დაღლილი წელისთვის.", "Para una zona lumbar cansada."],
    [hold("Mama_Cat_Cow", 2, 60, 15), hold("Mama_Rock_Back", 2, 60, 15), reps("Mama_Bird_Dog", 2, 10, 30), hold("Mama_Side_Stretch", 2, 60, 0)]),
  w("mama-legs-relief", "prenatal", true, ["legs"],
    ["Light legs", "მსუბუქი ფეხები", "Piernas ligeras"],
    ["For heavy, swollen legs at the end of the day.", "დღის ბოლოს დამძიმებული და შეშუპებული ფეხებისთვის.", "Para piernas pesadas e hinchadas al final del día."],
    [hold("Mama_March", 2, 60, 20), reps("Mama_Calf_Raise", 3, 15, 25), hold("Mama_Side_Step", 2, 45, 20), hold("Mama_Butterfly", 1, 60, 10), hold("Mama_Breathing", 1, 60, 0)]),
  w("mama-sleep", "prenatal", true, ["back", "hips"],
    ["Before sleep", "ძილის წინ", "Antes de dormir"],
    ["Slow stretches and breathing to settle down for the night.", "ნელი გაჭიმვა და სუნთქვა მშვიდი ღამისთვის.", "Estiramientos lentos y respiración para una noche tranquila."],
    [hold("Mama_Side_Stretch", 1, 60, 10), hold("Mama_Butterfly", 1, 90, 10), hold("Mama_Cat_Cow", 1, 60, 10), hold("Mama_Rock_Back", 2, 60, 10), hold("Mama_Breathing", 2, 90, 0)]),

  // After a caesarean
  w("mama-csection-start", "postnatal", true, ["core"],
    ["Caesarean: first steps", "საკეისრო: პირველი ნაბიჯები", "Cesárea: primeros pasos"],
    ["Breathing and small leg slides that do not pull on the scar.", "სუნთქვა და ფეხის მცირე მოძრაობები, რომლებიც ნაწიბურს არ ჭიმავს.", "Respiración y deslizamientos pequeños que no tiran de la cicatriz."],
    [hold("Post_Breathing", 3, 60, 20), reps("Post_Heel_Slide", 2, 8, 30), reps("Post_Knee_Fallout", 2, 8, 30), hold("Shoulder_Circles", 2, 45, 0)]),
  w("mama-csection-posture", "postnatal", true, ["back", "shoulders"],
    ["Caesarean: stand tall again", "საკეისრო: ისევ გამართულად", "Cesárea: erguida otra vez"],
    ["Undo the hunch that comes from protecting your belly.", "გაისწორეთ მხრები, რომლებიც მუცლის დაცვისას წინ იხრება.", "Corrige la postura encogida de proteger la barriga."],
    [hold("Shoulder_Circles", 2, 45, 15), hold("Post_Chest_Opener", 2, 45, 20), hold("Side_Neck_Stretch", 1, 60, 10), reps("Post_Heel_Slide", 2, 10, 25), hold("Post_Breathing", 2, 60, 0)]),
  // From week 6
  w("mama-rebuild-core", "postnatal", true, ["core", "glutes"],
    ["Rebuild your core", "მუცლის აღდგენა", "Recupera tu abdomen"],
    ["Deep core and pelvic floor work, also for separated tummy muscles.", "მუცლის ღრმა კუნთები და მენჯის ფსკერი, მათ შორის მუცლის კუნთების დაშორებისას.", "Abdomen profundo y suelo pélvico, también con diástasis."],
    [hold("Post_Breathing", 2, 60, 15), reps("Post_Heel_Slide", 2, 16, 25), reps("Butt_Lift_Bridge", 3, 12, 30), reps("Post_Toe_Tap", 2, 12, 30), reps("Post_Bird_Dog", 2, 12, 30), reps("Post_Clam", 2, 24, 25), hold("Cat_Stretch", 1, 60, 0)]),
  w("mama-rebuild-body", "postnatal", true, ["fullbody"],
    ["Everyday strength", "ყოველდღიური ძალა", "Fuerza para el día a día"],
    ["Get up, lift and carry with less effort.", "ადექით, აიღეთ და ატარეთ ნაკლები ძალისხმევით.", "Levántate, coge y lleva peso con menos esfuerzo."],
    [hold("Shoulder_Circles", 1, 45, 10), reps("Post_Chair_Squat", 3, 12, 35), reps("Post_Wall_Pushup", 3, 10, 35), reps("Glute_Kickback", 2, 20, 30), reps("Post_Clam", 2, 24, 25), hold("Post_Side_Plank", 2, 30, 30), hold("Post_Open_Book", 1, 60, 0)]),
  // From week 12
  w("mama-strong-lower", "postnatal", true, ["legs", "glutes"],
    ["Legs and glutes again", "ფეხები და დუნდულები თავიდან", "Piernas y glúteos otra vez"],
    ["Real strength training with dumbbells, one step at a time.", "ნამდვილი ძალის ვარჯიში ჰანტელებით, ნაბიჯ-ნაბიჯ.", "Entrenamiento de fuerza de verdad con mancuernas, paso a paso."],
    [hold("Standing_Hip_Circles", 1, 45, 10), reps("Goblet_Squat", 3, 12, 45), reps("Split_Squats", 3, 16, 45), reps("Butt_Lift_Bridge", 3, 15, 30), reps("Post_Clam", 2, 24, 25), hold("Post_Side_Plank", 2, 30, 30), hold("Kneeling_Hip_Flexor", 1, 60, 0)]),
  w("mama-strong-upper", "postnatal", true, ["back", "arms", "core"],
    ["Upper body and core", "ზედა ტანი და მუცელი", "Tren superior y abdomen"],
    ["A strong back and arms for a baby who gets heavier every week.", "ძლიერი ზურგი და ხელები ბავშვისთვის, რომელიც ყოველ კვირა მძიმდება.", "Espalda y brazos fuertes para un bebé que pesa más cada semana."],
    [hold("Arm_Circles", 1, 45, 10), reps("Bent_Over_Two-Dumbbell_Row", 3, 12, 45), reps("Standing_Dumbbell_Press", 3, 10, 45), reps("Dumbbell_Bicep_Curl", 2, 12, 35), reps("Dead_Bug", 3, 12, 30), reps("Post_Bird_Dog", 2, 12, 30), hold("Post_Open_Book", 1, 60, 0)]),
  w("mama-strong-cardio", "postnatal", true, ["fullbody"],
    ["Cardio without jumps", "კარდიო ხტუნვის გარეშე", "Cardio sin saltos"],
    ["Raise your heart rate and keep your pelvic floor safe.", "აიმაღლეთ პულსი და დაიცავით მენჯის ფსკერი.", "Sube las pulsaciones y cuida tu suelo pélvico."],
    [hold("Arm_Circles", 1, 45, 10), hold("Shadow_Boxing", 3, 45, 30), reps("Bodyweight_Squat", 3, 12, 30), hold("Shadow_Boxing", 3, 45, 30), reps("Butt_Lift_Bridge", 2, 15, 30), hold("Post_Open_Book", 1, 60, 0)]),
];

const p = (_id: string, type: "prenatal" | "postnatal", premium: boolean, weeks: number, week: string[], title: Text, summary: Text): Program => {
  for (const id of week) if (!mamaWorkouts.some((x) => x._id === id)) throw new Error(`${_id}: unknown workout ${id}`);
  return { _id, goal: "mother", type, level: "beginner", weeks, premium, week, title: l(title), summary: l(summary) };
};
export const mamaPrograms: Program[] = [
  p("prenatal-4-weeks", "prenatal", false, 4, ["prenatal-gentle", "prenatal-pelvic-floor", "prenatal-gentle"],
    ["Gentle pregnancy", "ნაზი ვარჯიში ორსულობისას", "Embarazo suave"],
    ["Two calm sessions in turn, three days a week. For any week of pregnancy.", "ორი მშვიდი ვარჯიში მონაცვლეობით, კვირაში სამი დღე. ორსულობის ნებისმიერი კვირისთვის.", "Dos sesiones tranquilas por turnos, tres días por semana. Para cualquier semana del embarazo."]),
  p("mama-t1", "prenatal", true, 9, ["mama-t1-strength", "mama-t1-energy", "mama-t1-strength"],
    ["First trimester", "პირველი ტრიმესტრი", "Primer trimestre"],
    ["Keep your strength, with an easy day for tiredness.", "შეინარჩუნეთ ძალა, დაღლილობისთვის კი მსუბუქი დღე გაქვთ.", "Conserva tu fuerza, con un día suave para el cansancio."]),
  p("mama-t2", "prenatal", true, 14, ["mama-t2-lower", "mama-t2-upper", "mama-t2-cardio", "mama-back-relief"],
    ["Second trimester", "მეორე ტრიმესტრი", "Segundo trimestre"],
    ["Legs, back, light cardio and back relief: four sessions a week.", "ფეხები, ზურგი, მსუბუქი კარდიო და ზურგის განტვირთვა: კვირაში ოთხი ვარჯიში.", "Piernas, espalda, cardio suave y alivio lumbar: cuatro sesiones por semana."]),
  p("mama-t3", "prenatal", true, 8, ["mama-t3-steady", "mama-t3-open", "mama-t3-arms"],
    ["Third trimester", "მესამე ტრიმესტრი", "Tercer trimestre"],
    ["Supported strength, open hips and arms ready for your baby.", "ძალა საყრდენით, გახსნილი თეძოები და ბავშვისთვის მზად მყოფი ხელები.", "Fuerza con apoyo, caderas abiertas y brazos listos para tu bebé."]),
  p("mama-birth", "prenatal", true, 5, ["mama-birth-ready", "mama-birth-moves", "mama-sleep"],
    ["Ready for birth", "მზადება მშობიარობისთვის", "Lista para el parto"],
    ["Breathing, relaxing and labour positions for the last weeks.", "სუნთქვა, მოდუნება და მშობიარობის პოზები ბოლო კვირებისთვის.", "Respirar, soltar y posturas para el parto en las últimas semanas."]),
  p("postnatal-4-weeks", "postnatal", false, 4, ["postnatal-reconnect", "postnatal-posture", "postnatal-reconnect"],
    ["Back to movement after birth", "დაბრუნება მოძრაობაში მშობიარობის შემდეგ", "Volver a moverte tras el parto"],
    ["Breathing, core and shoulders, three short sessions a week, when you feel ready.", "სუნთქვა, მუცელი და მხრები: კვირაში სამი მოკლე ვარჯიში, როცა მზად იქნებით.", "Respiración, abdomen y hombros: tres sesiones cortas por semana, cuando te sientas lista."]),
  p("mama-csection", "postnatal", true, 6, ["mama-csection-start", "mama-csection-posture", "mama-csection-start"],
    ["After a caesarean", "საკეისროს შემდეგ", "Después de una cesárea"],
    ["Six careful weeks around your scar, once your doctor agrees.", "ექვსი ფრთხილი კვირა ნაწიბურის გათვალისწინებით, ექიმის თანხმობის შემდეგ.", "Seis semanas con cuidado de la cicatriz, cuando tu médico te dé permiso."]),
  p("mama-rebuild", "postnatal", true, 6, ["mama-rebuild-core", "mama-rebuild-body", "mama-rebuild-core"],
    ["Core and pelvic floor", "მუცელი და მენჯის ფსკერი", "Abdomen y suelo pélvico"],
    ["Six weeks to rebuild from the inside out, after your check-up.", "ექვსი კვირა შიგნიდან აღდგენისთვის, ექიმთან შემოწმების შემდეგ.", "Seis semanas para recuperarte desde dentro, después de tu revisión."]),
  p("mama-strong", "postnatal", true, 12, ["mama-strong-lower", "mama-strong-upper", "mama-strong-cardio"],
    ["Strong mama", "ძლიერი დედა", "Mamá fuerte"],
    ["Twelve weeks back to full strength with dumbbells.", "თორმეტი კვირა ჰანტელებით სრულ ძალამდე დასაბრუნებლად.", "Doce semanas para recuperar toda tu fuerza con mancuernas."]),
];
