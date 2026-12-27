export const TOPICS = ["premium", "challenge", "refund", "account", "other"] as const;
export type Topic = (typeof TOPICS)[number];
export const TEXT_MAX = 2000;
export const isEmail = (v: unknown): v is string => typeof v === "string" && v.length <= 254 && /^[^\s@<>"?&]+@[^\s@<>"?&]+\.[^\s@<>"?&]+$/.test(v);
