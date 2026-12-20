import { Info } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Panel({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "min-w-0 rounded-md border border-line bg-raised p-6 text-body-sm",
        className,
      )}
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-h4 font-semibold">{title}</h2>
        <Info size={18} className="shrink-0" />
      </div>
      {children}
    </section>
  );
}
