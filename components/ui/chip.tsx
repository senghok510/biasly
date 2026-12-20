import { Plus } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const chipStyles =
  "inline-flex min-h-7 items-center gap-2 rounded-md bg-line px-3 text-caption font-medium text-ink";

export function Chip({
  children,
  className,
  type = "button",
  ...props
}: ComponentProps<"button">) {
  return (
    <button
      type={type}
      className={cn(
        chipStyles,
        "cursor-pointer transition-colors hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bias-right disabled:cursor-not-allowed disabled:text-muted pointer-coarse:min-h-11",
        className,
      )}
      {...props}
    >
      {children}
      <Plus size={14} />
    </button>
  );
}

/** Display-only chip, for topics that cannot be selected yet. */
export function ChipLabel({
  children,
  className,
  ...props
}: ComponentProps<"span">) {
  return (
    <span className={cn(chipStyles, "whitespace-nowrap", className)} {...props}>
      {children}
      <Plus size={14} />
    </span>
  );
}
