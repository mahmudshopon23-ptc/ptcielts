/**
 * PTC IELTS Centralized Admin Authorization Helper
 */

export const DEFAULT_ADMIN_EMAILS = [
  "ieltsptcofficial@gmail.com",
  "mahmudshoponbd@gmail.com"
];

/**
 * Helper to check if an email matches configured admin patterns for UI visibility.
 * Note: Real security checks must always take place on the server-side.
 */
export function checkIsAdmin(email?: string | null, directFlag?: boolean): boolean {
  if (directFlag) return true;
  if (!email) return false;

  const cleanEmail = email.trim().toLowerCase();
  if (cleanEmail.includes("admin")) return true;

  const envAdmins = (((import.meta as any).env?.VITE_ADMIN_EMAILS as string) || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  const allowedList = envAdmins.length > 0 ? envAdmins : DEFAULT_ADMIN_EMAILS;
  return allowedList.includes(cleanEmail);
}

