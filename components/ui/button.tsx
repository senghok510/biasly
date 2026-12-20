import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex min-h-7 cursor-pointer items-center justify-center gap-2 rounded-sm border border-transparent px-4 text-caption font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bias-right disabled:cursor-not-allowed pointer-coarse:min-h-11",
  {
    variants: {
      variant: {
        primary:
          "bg-ink text-raised enabled:hover:bg-ink-hover disabled:bg-line disabled:text-muted",
        secondary:
          "border-line bg-raised text-ink shadow-sm enabled:hover:bg-subtle disabled:bg-line disabled:text-muted disabled:shadow-none",
        outline:
          "border-line bg-raised text-ink enabled:hover:border-ink disabled:bg-line disabled:text-muted",
        text: "text-ink enabled:hover:text-bias-right disabled:text-muted",
      },
      /** Feature not built yet: disabled, but drawn in its normal colors. */
      inactive: { true: "disabled:cursor-default" },
    },
    compoundVariants: [
      {
        variant: "primary",
        inactive: true,
        className: "disabled:bg-ink disabled:text-raised",
      },
      {
        variant: ["secondary", "outline"],
        inactive: true,
        className: "disabled:bg-raised disabled:text-ink",
      },
      { variant: "text", inactive: true, className: "disabled:text-ink" },
    ],
    defaultVariants: { variant: "primary" },
  },
);

type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants>;

export function Button({
  className,
  variant,
  inactive,
  disabled,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || Boolean(inactive)}
      className={cn(buttonVariants({ variant, inactive }), className)}
      {...props}
    />
  );
}
