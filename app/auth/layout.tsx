import Link from "next/link";
import { BatLogo } from "@/components/bat-logo";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { getI18n } from "@/lib/i18n/server";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { t } = await getI18n();

  return (
    <div className="min-h-svh w-full">
      <header className="mx-auto flex w-full max-w-md flex-col gap-2 px-6 pt-8">
        <div className="flex justify-end">
          <LocaleSwitcher />
        </div>
        <Link href="/" className="flex items-center gap-3">
          <BatLogo />
          <div className="leading-tight">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">
              {t("brand.programName")}
            </p>
          </div>
        </Link>
        <p className="text-sm text-muted-foreground">
          {t("auth.layout.description")}
        </p>
      </header>
      <main className="flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
