/* Small local files in public/media, already the right size; the image optimizer would only add cost. */
/* eslint-disable @next/next/no-img-element */
import { FOOD, photoOfWorkout } from "@/lib/media";
import type { Workout, WorkoutType } from "@/lib/types";

/** Decorative photo of a woman training. The text beside it always names the workout. */
export const Cover = ({ name, className = "" }: { name: WorkoutType; className?: string }) => (
  <img src={name === "machines" ? "/media/moves/Leg_Press.jpg" : `/media/cover/${name}.jpg`} alt="" className={`w-full bg-blush object-cover ${name === "pilates" || name === "postnatal" ? "object-[50%_85%]" : "object-[50%_25%]"} ${className}`} />
);

/** Every workout has its own photo, usually one of its exercises. */
export const WorkoutPhoto = ({ w, className = "" }: { w: Pick<Workout, "_id" | "type" | "items">; className?: string }) => {
  return <MovePhoto id={photoOfWorkout(w)} type={w.type} className={className} />;
};
export const MovePhoto = ({ id, type, className = "" }: { id?: string; type: WorkoutType; className?: string }) =>
  id ? <img src={`/media/moves/${id}.jpg`} alt="" className={`w-full bg-blush object-cover ${className}`} /> : <Cover name={type} className={className} />;

/** Photo of a dish. Recipes added later without a photo show nothing. */
export const Food = ({ id, className = "", eager }: { id?: string; className?: string; /** For a photo at the top of a page. */ eager?: boolean }) =>
  id && FOOD.has(id) ? <img src={`/media/food/${id}.jpg`} alt="" loading={eager ? "eager" : "lazy"} className={`bg-sand object-cover ${className}`} /> : null;
