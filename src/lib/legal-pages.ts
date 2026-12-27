/** The pages in the footer. Apart from their texts, which the browser does not need for the links. */
export const LEGAL = ["terms", "refunds", "privacy", "cookies", "delete-account", "health"] as const;
export type LegalDoc = (typeof LEGAL)[number];
