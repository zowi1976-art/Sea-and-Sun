import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * Service-role client. This BYPASSES Row Level Security entirely.
 *
 * Only ever import this inside files under app/api/admin/** — and only
 * after verifying the requester is an authenticated staff member (see
 * lib/supabase/requireStaff.ts). Never expose SUPABASE_SERVICE_ROLE_KEY
 * to the browser — it must only exist as a server-side env var (no
 * NEXT_PUBLIC_ prefix).
 */
export function createAdminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: { autoRefreshToken: false, persistSession: false },
    }
  );
}
