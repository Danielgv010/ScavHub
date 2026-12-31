import { getI18n } from "@/features/i18n/server";
import type { Metadata } from "next";
import { Instrument_Sans, Newsreader } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import { I18nProvider } from "@/features/i18n/provider";

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument" });
const serif = Newsreader({ subsets: ["latin"], variable: "--font-newsreader" });
export const metadata: Metadata = { title: "ScavHub" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const i18n = await getI18n();
  return (
    <html lang={i18n.locale} className={`${sans.variable} ${serif.variable}`} suppressHydrationWarning>
      <body className="min-h-dvh font-sans antialiased">
        <ThemeProvider attribute="class">
          <I18nProvider {...i18n}>{children}</I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
