/* Small local files in public/media, already the right size; the image optimizer would only add cost. */
/* eslint-disable @next/next/no-img-element */
import { FOOD } from "@/lib/media";
import type { WorkoutType } from "@/lib/types";

/** Decorative photo of a woman training. The text beside it always names the workout. */
export const Cover = ({ name, className = "" }: { name: WorkoutType | "welcome"; className?: string }) => (
  <img src={`/media/cover/${name}.jpg`} alt="" className={`w-full bg-blush object-cover ${name === "pilates" || name === "postnatal" ? "object-[50%_85%]" : "object-[50%_25%]"} ${className}`} />
);

/** Photo of a dish. Recipes added later without a photo show nothing. */
export const Food = ({ id, className = "" }: { id?: string; className?: string }) =>
  id && FOOD.has(id) ? <img src={`/media/food/${id}.jpg`} alt="" loading="lazy" className={`bg-sand object-cover ${className}`} /> : null;
