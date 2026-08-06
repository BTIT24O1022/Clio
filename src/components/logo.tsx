import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  showWordmark = true,
  size = 28,
}: {
  className?: string;
  showWordmark?: boolean;
  size?: number;
}) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-2.5", className)}>
      <div 
        className="flex items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-transform duration-300 group-hover:rotate-[-6deg] shrink-0 font-bold font-display"
        style={{ width: size, height: size, fontSize: Math.max(12, Math.round(size * 0.55)) }}
      >
        C
      </div>
      {showWordmark && (
        <span className="font-display text-[18px] font-semibold tracking-tight text-foreground select-none">
          Clio
        </span>
      )}
    </Link>
  );
}
