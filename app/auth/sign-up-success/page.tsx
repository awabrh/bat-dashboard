import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getI18n } from "@/lib/i18n/server";

export default async function Page() {
  const { t } = await getI18n();

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">{t("auth.success.title")}</CardTitle>
          <CardDescription>{t("auth.success.description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {t("auth.success.message")}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
