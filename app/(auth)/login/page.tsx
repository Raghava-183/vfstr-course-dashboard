import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const user = await getSession();
  if (user) redirect(user.role === "admin" ? "/admin" : "/dashboard");
  return (
    <main className="auth-wrap">
      <LoginForm next={next ?? "/dashboard"} />
    </main>
  );
}
