import { Menu } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { HeaderAuth } from "@/components/layout/header-auth";
import { Button } from "@/components/ui/button";
import { getText, homePath, type Language } from "@/lib/i18n";
import { cn } from "@/lib/utils";

// French labels are longer, so tablets get smaller gaps.
const gapStyles: Record<Language, string> = {
  en: "md:gap-6",
  fr: "lg:gap-6",
};

const actionSize = "h-10.5 text-body-sm";

export function SiteHeader({
  language = "en",
  current,
}: {
  language?: Language;
  current?: "home";
}) {
  const { home, header: text } = getText(language);
  const homeHref = homePath(language);
  const isHome = current === "home";

  return (
    <header className="border-b border-line">
      <div
        className={cn(
          "page-container flex h-18 items-center gap-4",
          gapStyles[language],
        )}
      >
        <button
          type="button"
          popoverTarget="site-menu"
          aria-label={text.menu}
          className="-ml-2.5 flex size-11 cursor-pointer items-center justify-center rounded-sm focus-visible:outline-2 focus-visible:outline-bias-right"
        >
          <Menu size={20} />
        </button>

        <Link
          href={homeHref}
          className="-ml-2 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bias-right"
        >
          <Logo />
        </Link>

        <nav
          aria-label={text.mainNavigation}
          className={cn(
            "hidden h-full items-center gap-4 text-body-sm font-medium whitespace-nowrap md:flex",
            gapStyles[language],
          )}
        >
          <Link
            href={homeHref}
            aria-current={isHome ? "page" : undefined}
            className={cn(
              "-mb-px flex h-full items-center border-y-2 border-transparent focus-visible:outline-2 focus-visible:outline-bias-right",
              isHome && "border-b-ink",
            )}
          >
            {home}
          </Link>
          <UpcomingSections language={language} />
        </nav>

        <div className="ml-auto flex gap-2">
          <Button
            inactive
            className={cn("hidden w-28 sm:inline-flex lg:w-32", actionSize)}
          >
            {text.subscribe}
          </Button>
          <HeaderAuth language={language} />
        </div>
      </div>

      <div
        id="site-menu"
        popover="auto"
        className="inset-auto top-27 left-6 w-56 rounded-md border border-line bg-raised p-4 text-ink shadow-lg"
      >
        <nav
          aria-label={text.menu}
          className="flex flex-col gap-4 text-body font-medium"
        >
          {isHome ? (
            <span aria-current="page" className="font-semibold">
              {home}
            </span>
          ) : (
            <Link
              href={homeHref}
              className="w-fit rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bias-right"
            >
              {home}
            </Link>
          )}
          <UpcomingSections language={language} />
        </nav>
        <Button inactive className={cn("mt-4 w-full sm:hidden", actionSize)}>
          {text.subscribe}
        </Button>
      </div>
    </header>
  );
}

/** Plain text until these sections have pages to link to. */
function UpcomingSections({ language }: { language: Language }) {
  const text = getText(language).header;
  const sections = [
    { label: text.forYou, isNew: true },
    { label: text.local, isNew: false },
    { label: text.blindspot, isNew: false },
  ];

  return sections.map(({ label, isNew }) => (
    <span key={label} className="relative w-fit">
      {label}
      {isNew && (
        <span className="absolute -top-0.5 -right-2 size-1.5 rounded-full bg-bias-left" />
      )}
    </span>
  ));
}
