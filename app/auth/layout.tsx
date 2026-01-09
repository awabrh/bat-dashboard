import Link from "next/link";
import { BatLogo } from "@/components/bat-logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-svh w-full">
      <header className="mx-auto flex w-full max-w-md flex-col gap-2 px-6 pt-8">
        <Link href="/" className="flex items-center gap-3">
          <BatLogo />
          <div className="leading-tight">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">
              Hadaf Incentive Program
            </p>
            <p className="text-sm font-semibold" dir="rtl" lang="ar">
              برنامج هدف للحوافز
            </p>
          </div>
        </Link>
        <p className="text-sm text-muted-foreground">
          Access your BAT dashboard and daily workflow.
        </p>
        <p className="text-sm text-muted-foreground" dir="rtl" lang="ar">
          ادخل إلى لوحة التحكم والمهام اليومية.
        </p>
      </header>
      <main className="flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
