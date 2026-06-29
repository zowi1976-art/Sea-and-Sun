import { createClient } from "@/lib/supabase/server";

export class UnauthorizedError extends Error {
  constructor(message = "Not authenticated as staff") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

/**
 * Confirms the current request has a valid Supabase session AND that
 * the session's user exists in staff_profiles. Throws UnauthorizedError
 * otherwise. Call this at the top of every admin API route before
 * touching the service-role client.
 */
export async function requireStaff() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new UnauthorizedError();
  }

  const { data: profile } = await supabase
    .from("staff_profiles")
    .select("id, role, full_name, email")
    .eq("id", user.id)
    .single();

  if (!profile) {
    throw new UnauthorizedError("User is not a registered staff member");
  }

  return { user, profile };
}
