import type { Metadata } from "next";
import { Cairo, Changa } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { I18nProvider } from "@/components/i18n-provider";
import { getI18n } from "@/lib/i18n/server";
import "./globals.css";

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "Hadaf Incentive Program | BAT Dashboard",
  description:
    "Mobile-first sales tracking and targets for BAT field operations in Riyadh.",
};

const cairo = Cairo({
  variable: "--font-sans",
  display: "swap",
  subsets: ["latin", "arabic"],
  weight: ["400", "500", "600", "700"],
});

const changa = Changa({
  variable: "--font-display",
  display: "swap",
  subsets: ["latin", "arabic"],
  weight: ["500", "600", "700"],
});

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { locale, dictionary, dir } = await getI18n();

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <body
        className={`${cairo.variable} ${changa.variable} font-sans antialiased`}
      >
        <I18nProvider locale={locale} dictionary={dictionary}>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            {children}
          </ThemeProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
