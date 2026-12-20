import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { getText, type Language } from "@/lib/i18n";

/** Plain text until these pages exist. */
export function SiteFooter({ language = "en" }: { language?: Language }) {
  const text = getText(language).footer;

  return (
    <footer className="mt-auto bg-ink text-caption text-raised">
      <div className="page-container grid grid-cols-2 gap-8 py-8 md:grid-cols-[3fr_2fr_2fr_3fr]">
        <div>
          <Logo inverse />
          <p className="mt-4">
            {text.taglineStart}
            <br />
            {text.taglineEnd}
          </p>
        </div>

        {text.columns.map(({ title, items }) => (
          <div key={title}>
            <h2 className="font-semibold">{title}</h2>
            <ul className="mt-2 space-y-2">
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h2 className="font-semibold">{text.connect}</h2>
          <ul className="mt-2 flex gap-4">
            <SocialIcon name="X">
              <path d="M4 4l16 16M20 4L4 20" />
            </SocialIcon>
            <SocialIcon name="LinkedIn">
              <path d="M5 10v10M5 4.5v.01M11 20V10M11 14.5a4 4 0 0 1 8 0V20" />
            </SocialIcon>
            <SocialIcon name="Instagram">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <path d="M17 7v.01" />
            </SocialIcon>
            <SocialIcon name="YouTube">
              <rect x="2" y="5" width="20" height="14" rx="4" />
              <path d="M10 9.5v5l4.5-2.5z" fill="currentColor" />
            </SocialIcon>
          </ul>
        </div>
      </div>

      <div className="border-t border-raised/20">
        <p className="page-container py-3">{text.copyright}</p>
      </div>
    </footer>
  );
}

function SocialIcon({ name, children }: { name: string; children: ReactNode }) {
  return (
    <li>
      <svg
        role="img"
        aria-label={name}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4"
      >
        {children}
      </svg>
    </li>
  );
}
