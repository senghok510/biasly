import { Logo } from "@/components/brand/logo";

/**
 * Shown while the session is checked. The article's language is not known yet,
 * so the bars are empty. Sizes match the article page.
 */
export default function LoadingStory() {
  return (
    <>
      <div className="min-h-8.5 bg-ink" />
      <div className="border-b border-line">
        <div className="page-container flex h-18 items-center pl-19.5 md:pl-21.5">
          <Logo />
        </div>
      </div>

      <main className="page-container py-10">
        <p role="status" className="sr-only">
          Loading story <span lang="fr">Chargement de l’article</span>
        </p>
        <div
          aria-hidden
          className="grid gap-x-10 gap-y-8 lg:grid-cols-[2fr_1fr]"
        >
          <div className="min-w-0 space-y-6">
            <div className="h-20 rounded-md bg-line" />
            <div className="aspect-video rounded-md bg-line" />
            <div className="h-40 rounded-md bg-line" />
          </div>
          <div className="h-80 rounded-md bg-line" />
        </div>
      </main>
    </>
  );
}
