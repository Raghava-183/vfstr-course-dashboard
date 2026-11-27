import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import RegisterForm from "./RegisterForm";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const user = await getSession();
  if (user) redirect(user.role === "admin" ? "/admin" : "/dashboard");
  return (
    <main className="auth-wrap">
      <RegisterForm />
    </main>
  );
}
