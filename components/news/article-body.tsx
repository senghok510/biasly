import { Info } from "lucide-react";
import Image from "next/image";
import { BiasMeter } from "@/components/news/bias-meter";
import type { ArticleDetails } from "@/lib/article-details";
import { getText } from "@/lib/i18n";

type ArticleBodyProps = Pick<
  ArticleDetails,
  "language" | "image" | "imageCaption" | "framing" | "source" | "body"
>;

export function ArticleBody({
  language,
  image,
  imageCaption,
  framing,
  source,
  body,
}: ArticleBodyProps) {
  const text = getText(language);
  const paragraphs = body.split(/\n\s*\n/).filter((paragraph) => paragraph.trim());

  return (
    <>
      <figure className="mt-4">
        <div className="relative aspect-video overflow-hidden rounded-md bg-subtle">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            loading="eager"
            sizes="(min-width: 1280px) 795px, (min-width: 1024px) 64vw, 100vw"
            // See CardImage: publisher hosts are not known in advance.
            unoptimized={image.src.startsWith("http")}
            className="object-cover"
          />
        </div>
        {imageCaption && (
          <figcaption className="mt-3 text-caption text-muted">
            {imageCaption}
          </figcaption>
        )}
      </figure>

      <section className="mt-6 rounded-md border border-line p-4 text-caption">
        <h2 className="mb-3 flex items-center gap-2 text-body-sm font-medium">
          {text.article.biasDistribution}
          <Info size={16} />
        </h2>
        <BiasMeter
          language={language}
          whiteCenter
          left={framing.left}
          center={framing.center}
          right={framing.right}
        />
        <p className="mt-3 flex flex-wrap justify-between gap-x-4">
          <span className="font-medium">{source}</span>
          <span className="text-muted">{text.analysis.estimatedFraming}</span>
        </p>
      </section>

      <div className="mt-8 space-y-4 text-body-lg wrap-break-word">
        {paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
    </>
  );
}
