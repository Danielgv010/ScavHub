export const STATUSES = ["want", "meh", "no"] as const;
export type Status = (typeof STATUSES)[number];
export const COLORS: Record<Status, string> = { want: "var(--yes)", meh: "var(--maybe)", no: "var(--no)" };
