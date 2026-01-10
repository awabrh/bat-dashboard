"use client";

import { useRouter } from "next/navigation";
import { Button, type ButtonProps } from "@/components/ui/button";
import { getLocaleConfig, localeCookie } from "@/lib/i18n/config";
import { useI18n } from "@/components/i18n-provider";
import { cn } from "@/lib/utils";

type LocaleSwitcherProps = Pick<ButtonProps, "size" | "variant"> & {
  className?: string;
};

export function LocaleSwitcher({
  className,
  size = "sm",
  variant = "ghost",
}: LocaleSwitcherProps) {
  const router = useRouter();
  const { locale } = useI18n();
  const nextLocale = locale === "ar" ? "en" : "ar";
  const label = getLocaleConfig(nextLocale).label;

  const handleSwitch = () => {
    document.cookie = `${localeCookie}=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  };

  return (
    <Button
      type="button"
      size={size}
      variant={variant}
      onClick={handleSwitch}
      className={cn("text-xs font-semibold", className)}
    >
      {label}
    </Button>
  );
}
