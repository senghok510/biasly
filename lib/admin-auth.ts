import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

/** Also false when the server has no secret configured. */
export function hasAdminSecret(request: Request): boolean {
  const expected = process.env.BIASLY_ADMIN_SECRET;
  const received = request.headers.get("x-biasly-admin-secret");
  if (!expected || !received) return false;

  return timingSafeEqual(sha256(received), sha256(expected));
}

/** Gives both values the same length, which timingSafeEqual requires. */
function sha256(value: string) {
  return createHash("sha256").update(value).digest();
}
