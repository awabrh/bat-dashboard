import Link from "next/link";
import { Button } from "./ui/button";
import { createClient } from "@/lib/supabase/server";
import { LogoutButton } from "./logout-button";
import { getI18n } from "@/lib/i18n/server";

export async function AuthButton() {
  const { t } = await getI18n();
  const supabase = await createClient();

  const { data } = await supabase.auth.getUser();
  const user = data.user;

  return user ? (
    <div className="flex items-center gap-3">
      <div className="hidden sm:flex flex-col leading-tight">
        <span className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          {t("common.signedIn")}
        </span>
        <span className="text-sm font-semibold">
          {user.email ?? t("common.authenticatedUser")}
        </span>
      </div>
      <Button asChild size="sm" variant="outline">
        <Link href="/dashboard">{t("nav.dashboard")}</Link>
      </Button>
      <LogoutButton size="sm" variant="ghost" />
    </div>
  ) : (
    <div className="flex gap-2">
      <Button asChild size="sm" variant={"outline"}>
        <Link href="/auth/login">{t("auth.actions.signIn")}</Link>
      </Button>
      <Button asChild size="sm" variant={"default"}>
        <Link href="/auth/sign-up">{t("auth.actions.signUp")}</Link>
      </Button>
    </div>
  );
}
