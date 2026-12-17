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
        "inline-flex items-center gap-2 rounded-full bg-brand-primary px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-white shadow-sm shadow-brand-primary/25",
        className
      )}
    >
      {children}
    </span>
  );
}
