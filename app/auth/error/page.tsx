import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Suspense } from "react";
import { getI18n } from "@/lib/i18n/server";

async function ErrorContent({
  searchParams,
}: {
  searchParams: Promise<{ error: string }>;
}) {
  const params = await searchParams;
  const { t } = await getI18n();

  return (
    <>
      {params?.error ? (
        <p className="text-sm text-muted-foreground">
          {t("auth.error.code", { code: params.error })}
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">
          {t("auth.error.unspecified")}
        </p>
      )}
    </>
  );
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ error: string }>;
}) {
  const { t } = await getI18n();

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">{t("auth.error.title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense>
            <ErrorContent searchParams={searchParams} />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
