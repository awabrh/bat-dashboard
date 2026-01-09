import { cn } from "@/lib/utils";

type BatLogoProps = {
  className?: string;
  label?: string;
};

export function BatLogo({ className, label = "BAT" }: BatLogoProps) {
  return (
    <div
      className={cn(
        "flex h-10 w-10 items-center justify-center rounded-full bg-primary text-[11px] font-semibold uppercase tracking-[0.3em] text-primary-foreground shadow-sm",
        className,
      )}
      aria-label={label}
      role="img"
    >
      {label}
    </div>
  );
}
