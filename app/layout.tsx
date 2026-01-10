import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { Suspense } from "react";
import { I18nProvider } from "@/components/i18n-provider";
import { getI18n } from "@/lib/i18n/server";
import { defaultLocale, getLocaleConfig } from "@/lib/i18n/config";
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { dir: defaultDir } = getLocaleConfig(defaultLocale);

  return (
    <html lang={defaultLocale} dir={defaultDir} suppressHydrationWarning>
      <body className="font-sans antialiased">
        <Suspense fallback={<div className="min-h-screen" />}>
          <I18nShell>{children}</I18nShell>
        </Suspense>
      </body>
    </html>
  );
}

async function I18nShell({ children }: { children: React.ReactNode }) {
  const { locale, dictionary, dir } = await getI18n();

  return (
    <I18nProvider locale={locale} dictionary={dictionary}>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        <div lang={locale} dir={dir}>
          {children}
        </div>
      </ThemeProvider>
    </I18nProvider>
  );
}
