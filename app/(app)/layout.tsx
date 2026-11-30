import Navbar from "@/components/Navbar";
import FloatingDock from "@/components/FloatingDock";
import { requireUser } from "@/lib/guards";
import { getSubjects, getPrismDocs } from "@/lib/db";
import type { PrismUnit } from "@/lib/db";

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

  let prism: PrismUnit[] = [];
  try {
    prism = await getPrismDocs();
  } catch {
    prism = [];
  }
  return (
    <>
      <Navbar user={user} subjects={subjects} />
      {children}
      <FloatingDock subjects={subjects} prism={prism} />
    </>
  );
}
