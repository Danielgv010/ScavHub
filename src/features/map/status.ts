export const STATUSES = ["want", "meh", "no"] as const;
export type Status = (typeof STATUSES)[number];
export const COLORS: Record<Status, string> = { want: "#2e9e6b", meh: "#e0a83a", no: "#d9605a" };
