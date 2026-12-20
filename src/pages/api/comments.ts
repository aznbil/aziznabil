import type { APIContext } from "astro";
import { z } from "astro/zod";
import { getSupabaseServiceClient } from "../../lib/supabase";
import { hashIP, isRateLimited } from "../../lib/rate-limit";

/**
 * POST /api/comments — Server-side comment submission endpoint.
 * Writes via service_role and returns { ok: true } without exposing email or ip_hash.
 */
export const prerender = false;

const commentSchema = z.object({
  post_slug: z.string().min(1),
  name: z.string().min(1).max(50),
  email: z.string().email().max(254),
  body: z.string().min(2).max(2000),
  _hp: z.string().max(0).optional(), // honeypot: must be empty
  _ts: z.string().min(1), // signed timestamp
});

/**
 * Ensures at least 2 seconds have passed since form render.
 */
function isTimestampValid(tsValue: string): boolean {
  try {
    const renderTime = parseInt(tsValue, 10);
    if (isNaN(renderTime)) return false;
    const elapsed = Date.now() - renderTime;
    // Reject if submitted in under 2 seconds (likely a bot)
    return elapsed >= 2000;
  } catch {
    return false;
  }
}

export async function POST(context: APIContext) {
  try {
    // Parse body
    let rawBody: Record<string, unknown>;
    const contentType = context.request.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      rawBody = await context.request.json();
    } else if (
      contentType.includes("application/x-www-form-urlencoded") ||
      contentType.includes("multipart/form-data")
    ) {
      const formData = await context.request.formData();
      rawBody = Object.fromEntries(formData.entries()) as Record<
        string,
        unknown
      >;
    } else {
      return new Response(
        JSON.stringify({ ok: false, error: "Unsupported content type." }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    // Honeypot check
    if (rawBody._hp && String(rawBody._hp).length > 0) {
      return new Response(
        JSON.stringify({ ok: false, error: "Submission rejected." }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    // Minimum render-to-submit delay check
    if (!rawBody._ts || !isTimestampValid(String(rawBody._ts))) {
      return new Response(
        JSON.stringify({
          ok: false,
          error: "Submission rejected. Please wait a moment and try again.",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    // Input validation
    const parsed = commentSchema.safeParse(rawBody);
    if (!parsed.success) {
      return new Response(
        JSON.stringify({
          ok: false,
          error: "Invalid input. Please check your submission.",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    const { post_slug, name, email, body } = parsed.data;

    // IP hash rate limiting
    const clientIP =
      context.request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      context.request.headers.get("x-real-ip") ||
      "unknown";
    const ipHash = hashIP(clientIP);

    const rateLimited = await isRateLimited(ipHash);
    if (rateLimited) {
      return new Response(
        JSON.stringify({
          ok: false,
          error: "Too many submissions. Please try again later.",
        }),
        { status: 429, headers: { "Content-Type": "application/json" } },
      );
    }

    // Insert as pending via service_role
    const supabase = getSupabaseServiceClient();
    const { error: insertError } = await supabase.from("comments").insert({
      post_slug,
      name,
      email,
      body,
      status: "pending",
      ip_hash: ipHash,
    });

    if (insertError) {
      console.error("[api/comments] Insert error:", insertError.message);
      return new Response(
        JSON.stringify({
          ok: false,
          error: "Failed to submit comment. Please try again.",
        }),
        { status: 500, headers: { "Content-Type": "application/json" } },
      );
    }

    // Return minimal response without inserted row
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[api/comments] Unexpected error:", err);
    return new Response(
      JSON.stringify({ ok: false, error: "An unexpected error occurred." }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
}
