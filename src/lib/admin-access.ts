/** Admin is one account. The email must be verified (Google does this), because anyone can sign up with a password and someone else's address. */
export const isAdminUser = (user: { email: string; emailVerified: boolean } | null | undefined, admin: string | undefined) =>
  !!admin?.trim() && user?.emailVerified === true && user.email.toLowerCase() === admin.trim().toLowerCase();
