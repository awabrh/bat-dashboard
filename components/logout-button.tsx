"use client";

import { createClient } from "@/lib/supabase/client";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useRouter } from "next/navigation";

type LogoutButtonProps = Pick<ButtonProps, "className" | "size" | "variant"> & {
  label?: string;
};

export function LogoutButton({
  className,
  size,
  variant,
  label = "Sign out",
}: LogoutButtonProps) {
  const router = useRouter();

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
      {label}
    </Button>
  );
}
