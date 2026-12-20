import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isAnalyzedArticle } from "@/lib/supabase/queries/articles";

const ARTICLE_PATH = /^\/news\/([^/]+)\/?$/;

/**
 * Makes the Clerk session readable on the server, and sends a real 404 status
 * for unknown stories. With Cache Components the page has already started
 * responding with 200 by the time it calls notFound().
 *
 * Signed-out readers are redirected early so they skip the loading screen. This
 * is not what protects articles: private pages, route handlers, and server
 * functions must each call `auth.protect()` themselves.
 */
export default clerkMiddleware(async (auth, request) => {
  const id = ARTICLE_PATH.exec(request.nextUrl.pathname)?.[1];
  if (!id) return;

  if (!(await isAnalyzedArticle(id))) {
    return NextResponse.rewrite(new URL("/news/missing", request.url));
  }

  const { isAuthenticated, redirectToSignIn } = await auth();
  if (!isAuthenticated) return redirectToSignIn();
});

export const config = {
  matcher: [
    // Everything except Next.js internals and static files.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
    // Story ids always count, even ones that look like a file name.
    "/news/:id",
  ],
};
