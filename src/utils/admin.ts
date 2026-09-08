/**
 * PTC IELTS Centralized Admin Authorization Helper
 * The profiles.role column from Supabase Auth is the single source of truth for role authorization.
 */

export const ADMIN_EMAILS = [
  "ieltsptcofficial@gmail.com",
  "mahmudshoponbd@gmail.com"
];

/**
 * Helper to check if a user or profile object/role string has the 'admin' role.
 * Considers both Supabase profile role = 'admin' and hardcoded admin emails.
 */
export function checkIsAdmin(userOrRoleOrProfile?: any): boolean {
  if (!userOrRoleOrProfile) return false;

  if (typeof userOrRoleOrProfile === "string") {
    const clean = userOrRoleOrProfile.trim().toLowerCase();
    if (clean === "admin") return true;
    if (ADMIN_EMAILS.includes(clean)) return true;
  }

  if (typeof userOrRoleOrProfile === "object") {
    // Guest or anonymous users can never be admin
    if (userOrRoleOrProfile.isAnonymous) return false;
    if (userOrRoleOrProfile.role === "admin") return true;
    const email = (userOrRoleOrProfile.email || "").trim().toLowerCase();
    if (email && ADMIN_EMAILS.includes(email)) return true;
  }

  return false;
}


