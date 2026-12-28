type Account = { email: string; emailVerified: boolean; adminSince?: Date | null } | null | undefined;
/** Emails from ADMIN_EMAIL: one, or several with commas between. */
export const ownerEmails = (owners: string | undefined) => (owners ?? "").toLowerCase().split(",").map((e) => e.trim()).filter(Boolean);
/** Owners are always admins, and only they choose the other admins. The email must be verified (Google does this), because anyone can sign up with a password and someone else's address. */
export function adminRole(user: Account, owners: string | undefined): "owner" | "admin" | undefined {
  if (user?.emailVerified !== true) return undefined;
  return ownerEmails(owners).includes(user.email.toLowerCase()) ? "owner" : user.adminSince ? "admin" : undefined;
}
