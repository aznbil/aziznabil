/**
 * Server-side Supabase client using service_role key.
 * Only import from server routes (src/pages/api/*, src/pages/admin/*) or build-time loaders.
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let _client: SupabaseClient | null = null;

/**
 * Returns a singleton Supabase client configured with the service_role key.
 * Throws at runtime if required env vars are missing.
 */
export function getSupabaseServiceClient(): SupabaseClient {
  if (_client) return _client;

  const url =
    import.meta.env.PUBLIC_SUPABASE_URL || process.env.PUBLIC_SUPABASE_URL;
  const serviceKey =
    import.meta.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      "Missing Supabase environment variables. Set PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
    );
  }

  _client = createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return _client;
}

/**
 * Returns a Supabase client using the anon key for public read-only queries.
 */
export function getSupabaseAnonClient(): SupabaseClient {
  const url =
    import.meta.env.PUBLIC_SUPABASE_URL || process.env.PUBLIC_SUPABASE_URL;
  const anonKey =
    import.meta.env.PUBLIC_SUPABASE_ANON_KEY ||
    process.env.PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Missing Supabase environment variables. Set PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_ANON_KEY.",
    );
  }

  return createClient(url, anonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Approved comment shape returned to the public (excludes email and ip_hash).
 */
export interface ApprovedComment {
  id: string;
  post_slug: string;
  name: string;
  body: string;
  created_at: string;
}

/**
 * Fetches approved comments for a specific post slug using explicit public columns.
 */
export async function getApprovedComments(
  postSlug: string,
): Promise<ApprovedComment[]> {
  const supabase = getSupabaseAnonClient();

  const { data, error } = await supabase
    .from("comments")
    .select("id, post_slug, name, body, created_at")
    .eq("post_slug", postSlug)
    .eq("status", "approved")
    .order("created_at", { ascending: true });

  if (error) {
    console.error(
      `[supabase] Error fetching comments for "${postSlug}":`,
      error.message,
    );
    return [];
  }

  return (data as ApprovedComment[]) || [];
}
