import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "بحث عن التضخم",
  description: "بحث منظم مع صور حول التضخم مع إمكانية تنزيله بصيغة PDF.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
