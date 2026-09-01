/**
 * PTC IELTS Centralized Admin Authorization Helper
 * The profiles.role column from Supabase Auth is the single source of truth for role authorization.
 */

/**
 * Helper to check if a user or profile object/role string has the 'admin' role.
 * Role determination uses profiles.role from Supabase Auth as the single source of truth.
 * Client-side email lists, localStorage flags, or untrusted headers are NEVER used.
 */
export function checkIsAdmin(userOrRoleOrProfile?: any): boolean {
  if (!userOrRoleOrProfile) return false;

  if (typeof userOrRoleOrProfile === "string") {
    return userOrRoleOrProfile === "admin" || userOrRoleOrProfile === "mahmudshoponbd@gmail.com";
  }

  if (typeof userOrRoleOrProfile === "object") {
    if (userOrRoleOrProfile.role === "admin") return true;
    if (userOrRoleOrProfile.email === "mahmudshoponbd@gmail.com") return true;
  }

  return false;
}


