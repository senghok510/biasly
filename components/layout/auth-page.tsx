import { Suspense, type ReactNode } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { UtilityBar } from "@/components/layout/utility-bar";

/** Frame for the Clerk forms, which read the URL and so need Suspense. */
export function AuthPage({ children }: { children: ReactNode }) {
  return (
    <>
      <UtilityBar />
      <SiteHeader />
      <main className="page-container flex flex-1 justify-center py-10 sm:py-16">
        <Suspense>{children}</Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
