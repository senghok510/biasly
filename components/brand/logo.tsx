import { cn } from "@/lib/utils";

type LogoProps = {
  inverse?: boolean;
  /** Set a font size here to scale the whole mark. */
  className?: string;
};

export function Logo({ inverse = false, className }: LogoProps) {
  return (
    <span
      role="img"
      aria-label="biasly News"
      className={cn(
        "inline-flex flex-col items-end text-[32px] font-bold tracking-[-0.05em]",
        inverse ? "text-raised" : "text-ink",
        className,
      )}
    >
      <span className="leading-none">biasly</span>
      <span
        className={cn(
          "mr-[1.4em] -mt-[0.1em] text-[0.4em] leading-none font-semibold tracking-[-0.02em]",
          !inverse && "text-muted",
        )}
      >
        News
      </span>
    </span>
  );
}
