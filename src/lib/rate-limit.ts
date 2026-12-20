/**
 * Postgres-backed IP rate limiting (stateless serverless).
 * Rejects if >= 3 comments from the same ip_hash within 10 minutes.
 */

import { createHash } from "node:crypto";
import { getSupabaseServiceClient } from "./supabase";

/**
 * Hashes a raw IP address with SHA-256 and IP_HASH_SECRET salt.
 */
export function hashIP(rawIP: string): string {
  const secret =
    import.meta.env.IP_HASH_SECRET || process.env.IP_HASH_SECRET || "";

  if (!secret) {
    console.warn(
      "[rate-limit] IP_HASH_SECRET is not set. Using unsalted hash (insecure).",
    );
  }

  return createHash("sha256")
    .update(secret + rawIP)
    .digest("hex");
}

/**
 * Checks whether the given ip_hash has exceeded the rate limit.
 * Returns true if the request should be REJECTED (rate limited).
 *
 * Query: SELECT count(*) FROM comments
 *        WHERE ip_hash = $1 AND created_at > now() - interval '10 minutes'
 */
export async function isRateLimited(ipHash: string): Promise<boolean> {
  const supabase = getSupabaseServiceClient();

  const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();

  const { count, error } = await supabase
    .from("comments")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", tenMinutesAgo);

  if (error) {
    // Fail open: if the rate-limit check itself fails, log it and allow the request
    // rather than silently blocking legitimate users. The honeypot and time check
    // still provide baseline protection.
    console.error("[rate-limit] Error checking rate limit:", error.message);
    return false;
  }

  return (count ?? 0) >= 3;
}
