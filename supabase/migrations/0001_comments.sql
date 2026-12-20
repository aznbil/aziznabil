-- =============================================================================
-- 0001_comments.sql: Comments table, RLS policies, and column-level privileges
-- =============================================================================

-- 1. Create the comments table
CREATE TABLE IF NOT EXISTS public.comments (
  id          uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  post_slug   text NOT NULL,
  name        text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 50),
  email       text NOT NULL CHECK (char_length(email) <= 254),
  body        text NOT NULL CHECK (char_length(body) BETWEEN 2 AND 2000),
  status      text NOT NULL DEFAULT 'pending'
              CHECK (status IN ('pending', 'approved', 'rejected')),
  ip_hash     text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Index for efficient approved-comment lookups at build time
CREATE INDEX IF NOT EXISTS idx_comments_post_slug_status
  ON public.comments (post_slug, status);

-- Index for IP-based rate limiting (queries by ip_hash + created_at)
CREATE INDEX IF NOT EXISTS idx_comments_ip_hash_created
  ON public.comments (ip_hash, created_at);

-- 2. Enable Row-Level Security
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

-- 3. RLS policy for anon: can only SELECT approved comments
CREATE POLICY "anon_select_approved"
  ON public.comments
  FOR SELECT
  TO anon
  USING (status = 'approved');

-- Column-level privileges for anon (email and ip_hash are never granted)
REVOKE ALL ON public.comments FROM anon;
GRANT SELECT (id, post_slug, name, body, created_at)
  ON public.comments TO anon;

-- All writes run server-side via service_role
REVOKE INSERT, UPDATE, DELETE ON public.comments FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.comments FROM authenticated;
