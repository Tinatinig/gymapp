type Account = { email: string; emailVerified: boolean; adminSince?: Date | null } | null | undefined;
/** Emails from ADMIN_EMAIL: one, or several with commas between. */
export const ownerEmails = (owners: string | undefined) => (owners ?? "").toLowerCase().split(",").map((e) => e.trim()).filter(Boolean);
/** Owners are always admins, and only they choose the other admins. An owner's email must be verified (Google does this), because anyone can sign up with a password and someone else's address. Other admins are chosen by account, not by address. */
export function adminRole(user: Account, owners: string | undefined): "owner" | "admin" | undefined {
  if (!user) return undefined;
  return user.emailVerified === true && ownerEmails(owners).includes(user.email.toLowerCase()) ? "owner" : user.adminSince ? "admin" : undefined;
}
