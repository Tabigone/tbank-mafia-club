import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Т-Мафия — клуб спортивной мафии",
  description: "Игры, люди и история клуба спортивной мафии Т-Банка.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className="antialiased">{children}</body>
    </html>
  );
}
