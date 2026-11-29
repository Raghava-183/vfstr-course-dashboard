import Navbar from "@/components/Navbar";
import ChatWidget from "@/components/ChatWidget";
import { requireUser } from "@/lib/guards";
import { getSubjects } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  let subjects: { slug: string; name: string; handbookUrl: string | null; handbookLabel: string }[] = [];
  try {
    subjects = (await getSubjects()).map((s) => ({
      slug: s.slug,
      name: s.name,
      handbookUrl: s.handbookUrl,
      handbookLabel: s.handbookLabel,
    }));
  } catch {
    subjects = [];
  }
  return (
    <>
      <Navbar user={user} subjects={subjects} />
      {children}
      <ChatWidget subjects={subjects} />
    </>
  );
}
