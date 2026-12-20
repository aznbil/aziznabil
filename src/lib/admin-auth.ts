/**
 * Server-side admin authentication & Vercel deploy hook helpers.
 * Reuses Keystatic's GitHub OAuth cookie and verifies ADMIN_GITHUB_USER.
 */

import type { AstroCookies } from "astro";

export const KEYSTATIC_GH_TOKEN_COOKIE = "keystatic-gh-access-token";

export type AdminAuthResult =
  | { ok: true; username: string }
  | { ok: false; status: 401 | 403 | 503; error: string };

/**
 * Verifies the incoming request has a valid GitHub OAuth session matching ADMIN_GITHUB_USER.
 * Fails closed if env vars or cookies are missing or invalid.
 */
export async function verifyAdminSession(
  cookies: AstroCookies,
): Promise<AdminAuthResult> {
  const adminUser = (
    import.meta.env.ADMIN_GITHUB_USER ||
    process.env.ADMIN_GITHUB_USER ||
    ""
  ).trim();

  if (!adminUser) {
    return {
      ok: false,
      status: 503,
      error: "ADMIN_GITHUB_USER is not configured on the server.",
    };
  }

  const token = cookies.get(KEYSTATIC_GH_TOKEN_COOKIE)?.value;
  if (!token) {
    return {
      ok: false,
      status: 401,
      error:
        "Authentication required. Please sign in through Keystatic with GitHub first.",
    };
  }

  try {
    const res = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "aziznabil-blog-admin",
      },
    });

    if (!res.ok) {
      return {
        ok: false,
        status: 401,
        error:
          "Your GitHub session is invalid or expired. Please sign in again via Keystatic.",
      };
    }

    const data = (await res.json()) as { login?: unknown };
    const login = typeof data.login === "string" ? data.login.trim() : "";

    if (!login || login.toLowerCase() !== adminUser.toLowerCase()) {
      return {
        ok: false,
        status: 403,
        error:
          "Access denied. This GitHub account is not authorized to moderate comments.",
      };
    }

    return { ok: true, username: login };
  } catch (err) {
    console.error(
      "[admin-auth] GitHub verification failed:",
      err instanceof Error ? err.message : "unknown error",
    );
    return {
      ok: false,
      status: 401,
      error: "Unable to verify GitHub session. Please try again.",
    };
  }
}

/**
 * Triggers Vercel Deploy Hook so the static site rebuilds with updated comments.
 */
export async function triggerVercelDeployHook(): Promise<{
  triggered: boolean;
  reason?: string;
}> {
  const hookUrl = (
    import.meta.env.VERCEL_DEPLOY_HOOK_URL ||
    process.env.VERCEL_DEPLOY_HOOK_URL ||
    ""
  ).trim();

  if (!hookUrl) {
    return { triggered: false, reason: "Deploy hook not configured yet." };
  }

  try {
    const res = await fetch(hookUrl, { method: "POST" });
    if (!res.ok) {
      console.error(`[deploy-hook] Vercel returned status ${res.status}`);
      return {
        triggered: false,
        reason: `Deploy hook returned HTTP ${res.status}.`,
      };
    }
    return { triggered: true };
  } catch (err) {
    console.error(
      "[deploy-hook] Failed to trigger rebuild:",
      err instanceof Error ? err.message : "unknown error",
    );
    return { triggered: false, reason: "Failed to contact deploy hook." };
  }
}
