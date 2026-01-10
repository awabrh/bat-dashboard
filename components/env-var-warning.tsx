import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { getI18n } from "@/lib/i18n/server";

export async function EnvVarWarning() {
  const { t } = await getI18n();

  return (
    <div className="flex gap-4 items-center">
      <Badge variant={"outline"} className="font-normal">
        {t("env.supabaseRequired")}
      </Badge>
      <div className="flex gap-2">
        <Button size="sm" variant={"outline"} disabled>
          {t("auth.actions.signIn")}
        </Button>
        <Button size="sm" variant={"default"} disabled>
          {t("auth.actions.signUp")}
        </Button>
      </div>
    </div>
  );
}
