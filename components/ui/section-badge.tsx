import { cn } from "@/lib/utils";

export default function SectionBadge({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 bg-[var(--slip)] px-3 py-1 text-sm font-semibold text-[var(--home-ink)]",
        className
      )}
    >
      {children}
    </span>
  );
}
