type P = { className?: string; filled?: boolean };
const Icon = ({ className = "size-5", filled, children }: P & { children: React.ReactNode }) => (
  <svg viewBox="0 0 24 24" aria-hidden className={className} fill={filled ? "currentColor" : "none"}
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);
const Thumb = () => (
  <>
    <rect x="3" y="10.500" width="3.500" height="9.500" rx="1" />
    <path d="M9.500 10.500 13 3.500c1.600 0 2.500 1.100 2.200 2.700L14.600 9.500H19a2 2 0 0 1 2 2.400l-1.300 6.500a2 2 0 0 1-2 1.600H9.500Z" />
  </>
);
export const ThumbUp = (p: P) => <Icon {...p}><Thumb /></Icon>;
export const ThumbDown = (p: P) => <Icon {...p}><g transform="rotate(180 12 12)"><Thumb /></g></Icon>;
export const Pencil = (p: P) => <Icon {...p}><path d="M4 20l1-4L16 5l3 3L8 19ZM14 7l3 3" /></Icon>;
export const Trash = (p: P) => <Icon {...p}><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" /></Icon>;
export const Check = (p: P) => <Icon {...p}><path d="M5 12.500 10 17l9-10" /></Icon>;
