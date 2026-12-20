import { formatPercentage, getText, type Language } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type BiasMeterProps = {
  language: Language;
  /** Percentages from 0 to 100; the three must total 100. */
  left: number;
  center: number;
  right: number;
  compact?: boolean;
  showScale?: boolean;
  /** Use an initial for the left label, to fit narrow cards. */
  shortLeft?: boolean;
  whiteCenter?: boolean;
  className?: string;
};

/** Segment widths from which names fit beside the number. */
const nameWidths: Record<Language, Record<"initial" | "right" | "full", string>> =
  {
    en: {
      initial: "@min-[2.25rem]:inline",
      right: "@min-[3.5rem]:inline",
      full: "@min-[4.25rem]:inline",
    },
    fr: {
      initial: "@min-[2.75rem]:inline",
      right: "@min-[4.5rem]:inline",
      full: "@min-[4.5rem]:inline",
    },
  };

export function BiasMeter({
  language,
  left,
  center,
  right,
  compact = false,
  showScale = false,
  shortLeft = false,
  whiteCenter = false,
  className,
}: BiasMeterProps) {
  const text = getText(language).analysis;
  const widths = nameWidths[language];
  const segments = [
    {
      key: "left",
      label: text.framings.left,
      shortLabel: shortLeft ? text.leftInitial : undefined,
      value: left,
      color: "bg-bias-left text-raised",
    },
    {
      key: "center",
      label: text.framings.center,
      value: center,
      color: whiteCenter ? "bg-raised text-ink" : "bg-bias-center text-ink",
    },
    {
      key: "right",
      label: text.framings.right,
      value: right,
      color: "bg-bias-right text-raised",
    },
  ];
  const summary = segments
    .map(({ label, value }) => `${label} ${formatPercentage(value, language)}`)
    .join(", ");

  return (
    <div className={className}>
      <div
        role="img"
        aria-label={`${text.estimatedFramingIs} ${summary}`}
        className={cn(
          "flex w-full overflow-hidden rounded-sm text-caption font-medium",
          compact ? "h-5" : "h-6.5",
        )}
      >
        {segments
          .filter(({ value }) => value > 0)
          .map(({ key, label, shortLabel, value, color }) => (
            // Container queries drop the name, then the number, as space runs out.
            <div
              key={key}
              style={{ width: `${value}%` }}
              className={cn(
                "@container flex items-center justify-center overflow-hidden whitespace-nowrap",
                color,
              )}
            >
              <span
                className={cn(
                  "hidden",
                  shortLabel ? "@min-[1.5rem]:inline" : "@min-[2rem]:inline",
                )}
              >
                <span
                  className={cn(
                    "hidden",
                    shortLabel
                      ? widths.initial
                      : shortLeft && key === "right"
                        ? widths.right
                        : widths.full,
                  )}
                >
                  {shortLabel ?? label}{" "}
                </span>
                {formatPercentage(value, language)}
              </span>
            </div>
          ))}
      </div>
      {showScale && (
        <div
          aria-hidden="true"
          className="mt-2 flex justify-between text-caption text-muted"
        >
          <span>{formatPercentage(0, language)}</span>
          <span>{formatPercentage(50, language)}</span>
          <span>{formatPercentage(100, language)}</span>
        </div>
      )}
    </div>
  );
}
