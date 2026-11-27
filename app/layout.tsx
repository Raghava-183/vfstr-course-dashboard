import type { Metadata, Viewport } from "next";
import "./globals.css";
import Background from "@/components/Background";
import ChevronHeader from "@/components/ChevronHeader";

export const metadata: Metadata = {
  title: "Agentic Tools — Department of Computer Applications | VFSTR",
  description:
    "Unit-wise video demonstrations, primary topics, sample prompts and assignments for the Agentic Tools course.",
};

export const viewport: Viewport = {
  themeColor: "#042e78",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Background />
        <ChevronHeader />
        {children}
        <footer className="site">
          Department of Computer Applications &nbsp;·&nbsp; School of Computing &amp; Informatics
          &nbsp;·&nbsp; Vignan&apos;s Foundation for Science, Technology &amp; Research
        </footer>
      </body>
    </html>
  );
}
