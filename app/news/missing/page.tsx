import { notFound } from "next/navigation";

/** Target for proxy.ts: prerendered, so the response has a real 404 status. */
export default function MissingStoryPage() {
  notFound();
}
