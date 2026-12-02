const P = (d: React.ReactNode, size: number, sw = 2.2) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);
export const Flame = ({ size = 22 }: { size?: number }) => P(<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 01-10 0c0-2 1-3.2 2-4 .3 1.5 1 2 1.8 2.2C10.5 8 11 5.5 12 3z" />, size);
export const Clock = ({ size = 22 }: { size?: number }) => P(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>, size);
export const Crown = ({ size = 22 }: { size?: number }) => P(<path d="M4 18h16M5 18L4 8l5 4 3-6 3 6 5-4-1 10" />, size);
export const Users = ({ size = 22 }: { size?: number }) => P(<><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.5 2.7-5.5 6-5.5s6 2 6 5.5M16 5a3 3 0 010 6M18 14.8c2 .7 3 2.4 3 5.2" /></>, size);
export const Check = ({ size = 16 }: { size?: number }) => P(<path d="M5 12.5l4.5 4.5L19 7.5" />, size, 3);
