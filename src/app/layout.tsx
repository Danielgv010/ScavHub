import { getI18n } from "@/features/i18n/server";
import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import { I18nProvider } from "@/features/i18n/provider";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });
export const metadata: Metadata = { title: "Tripmates" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const i18n = await getI18n();
  return (
    <html lang={i18n.locale} className={manrope.variable} suppressHydrationWarning>
      <body className="min-h-dvh font-sans antialiased">
        <ThemeProvider attribute="class">
          <I18nProvider {...i18n}>{children}</I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
