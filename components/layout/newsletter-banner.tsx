import { Button } from "@/components/ui/button";
import { getText, type Language } from "@/lib/i18n";

/** Display-only: the field is disabled and nothing is collected. */
export function NewsletterBanner({ language }: { language: Language }) {
  const text = getText(language).newsletter;

  return (
    <section className="flex flex-col gap-4 rounded-md border border-line bg-raised p-6 sm:flex-row sm:items-center sm:justify-between lg:px-8">
      <div>
        <h2 className="text-h4 font-semibold">{text.title}</h2>
        <p className="mt-1 text-body-sm text-muted">
          {text.description}
        </p>
      </div>
      <div className="flex flex-col gap-4 sm:flex-row">
        <input
          type="email"
          disabled
          aria-label={text.emailLabel}
          placeholder={text.emailPlaceholder}
          className="h-12 min-w-0 rounded-sm border border-muted bg-raised px-4 text-body-sm placeholder:text-muted sm:w-48 lg:w-76"
        />
        <Button inactive className="h-12 text-body-sm sm:w-32 lg:w-44">
          {text.subscribe}
        </Button>
      </div>
    </section>
  );
}
