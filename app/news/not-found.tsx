import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { UtilityBar } from "@/components/layout/utility-bar";

const linkStyles =
  "mt-6 inline-block rounded-sm font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bias-right";

export default function StoryNotFound() {
  return (
    <>
      {/* Next.js does not apply route metadata to nested not-found pages. */}
      <title>Story not found | biasly News</title>
      <UtilityBar />
      <SiteHeader />
      <main className="page-container py-16 text-center">
        <h1 className="text-h1">Story not found</h1>
        <p className="mt-2 text-muted">
          This story may have been removed, or the link may be wrong.
        </p>
        <Link href="/" className={linkStyles}>
          Back to Top News
        </Link>

        {/* The reader's language is not known here, so both are shown. */}
        <div lang="fr" className="mt-10">
          <h2 className="text-h3">Article introuvable</h2>
          <p className="mt-2 text-muted">
            Cet article a peut-être été supprimé, ou le lien est incorrect.
          </p>
          <Link href="/fr" className={linkStyles}>
            Retour à la une
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
