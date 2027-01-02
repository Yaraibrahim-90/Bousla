import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "بوصلة — تعلّم حاجة واحدة على قد وقتك",
  description:
    "اختار مجالك، حدد وقتك في اليوم، وابدأ درس واحد كل يوم لحد ما تخلص المسار.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="stylesheet" href="/fonts/noto-kufi.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
