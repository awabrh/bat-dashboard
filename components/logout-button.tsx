"use client";

import { createClient } from "@/lib/supabase/client";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useI18n } from "@/components/i18n-provider";

type LogoutButtonProps = Pick<ButtonProps, "className" | "size" | "variant"> & {
  label?: string;
};

export function LogoutButton({
  className,
  size,
  variant,
  label,
}: LogoutButtonProps) {
  const router = useRouter();
  const { t } = useI18n();
  const resolvedLabel = label ?? t("auth.actions.signOut");

  const logout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
  };

  return (
    <Button
      onClick={logout}
      className={className}
      size={size}
      variant={variant}
    >
      {resolvedLabel}
    </Button>
  );
}
