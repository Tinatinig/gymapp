import { AuthForm } from "@/components/auth-form";
export default function Page() { return <AuthForm mode="in" google={!!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)} />; }
