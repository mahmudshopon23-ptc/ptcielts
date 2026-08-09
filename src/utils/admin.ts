/**
 * PTC IELTS Centralized Admin Authorization Helper
 * The profiles.role column from Supabase Auth is the single source of truth for role authorization.
 */

export const DEFAULT_ADMIN_EMAILS = [
  "ieltsptcofficial@gmail.com",
  "mahmudshoponbd@gmail.com"
];

/**
 * Helper to check if a user or profile has the 'admin' role.
 * Role determination uses profiles.role from Supabase Auth as the single source of truth.
 */
export function checkIsAdmin(userOrRoleOrProfile?: any, directFlag?: boolean): boolean {
  if (directFlag) return true;
  if (!userOrRoleOrProfile) return false;

  if (typeof userOrRoleOrProfile === "string") {
    if (userOrRoleOrProfile === "admin") return true;
    if (userOrRoleOrProfile === "student") return false;
  }

  if (typeof userOrRoleOrProfile === "object") {
    if (userOrRoleOrProfile.role) {
      return userOrRoleOrProfile.role === "admin";
    }
  }

  return false;
}

