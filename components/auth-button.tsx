import Link from "next/link";
import { Button } from "./ui/button";
import { createClient } from "@/lib/supabase/server";
import { LogoutButton } from "./logout-button";

export async function AuthButton() {
  const supabase = await createClient();

  const { data } = await supabase.auth.getUser();
  const user = data.user;

  return user ? (
    <div className="flex items-center gap-3">
      <div className="hidden sm:flex flex-col leading-tight">
        <span className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          Signed in
        </span>
        <span className="text-sm font-semibold">
          {user.email ?? "Authenticated user"}
        </span>
      </div>
      <Button asChild size="sm" variant="outline">
        <Link href="/dashboard">Dashboard</Link>
      </Button>
      <LogoutButton size="sm" variant="ghost" />
    </div>
  ) : (
    <div className="flex gap-2">
      <Button asChild size="sm" variant={"outline"}>
        <Link href="/auth/login">Sign in</Link>
      </Button>
      <Button asChild size="sm" variant={"default"}>
        <Link href="/auth/sign-up">Sign up</Link>
      </Button>
    </div>
  );
}
