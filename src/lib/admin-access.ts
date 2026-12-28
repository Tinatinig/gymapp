/** `admins` is one email, or several with commas between. The email must be verified (Google does this), because anyone can sign up with a password and someone else's address. */
export const isAdminUser = (user: { email: string; emailVerified: boolean } | null | undefined, admins: string | undefined) =>
  !!user?.email && user.emailVerified === true && !!admins?.toLowerCase().split(",").some((a) => a.trim() === user.email.toLowerCase());
