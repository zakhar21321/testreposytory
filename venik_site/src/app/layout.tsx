import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { readSiteData } from "@/lib/storage";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Venik",
  description: "Полноценный сайт на Next.js",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const data = await readSiteData();
  return (
    <html lang="ru">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <header className="border-b">
          <div className="max-w-6xl mx-auto p-4 flex items-center justify-between">
            <Link href="/" className="font-semibold">{data.settings.siteName}</Link>
            <nav className="flex gap-4">
              {data.menu.map((m) => (
                <Link key={m.id} href={m.href} className="hover:underline">
                  {m.label}
                </Link>
              ))}
              <Link href="/admin" className="hover:underline">Админ</Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="border-t mt-16">
          <div className="max-w-6xl mx-auto p-4 text-sm text-gray-600">
            {data.settings.footerText ?? "© Venik"}
          </div>
        </footer>
      </body>
    </html>
  );
}
