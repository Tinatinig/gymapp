import { redirect } from "next/navigation";
/** Programs live on the Workouts page. Older links and saved home-screen pages still lead there. */
export default async function Page({ params }: PageProps<"/[lang]/programs">) { redirect(`/${(await params).lang}/workouts`); }
