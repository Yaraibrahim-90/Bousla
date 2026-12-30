export function CompassMark({ size = 26 }: { size?: number }) {
  return (
    <span className="brand__mark" style={{ width: size, height: size }}>
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="#33200F" strokeWidth="2" />
        <path d="M15.5 8.5L13 13l-4.5 2.5L11 11l4.5-2.5Z" fill="#33200F" />
      </svg>
    </span>
  );
}

export function Brand({ size = 26, text = 19 }: { size?: number; text?: number }) {
  return (
    <span className="brand" style={{ fontSize: text }}>
      <CompassMark size={size} />
      بوصلة
    </span>
  );
}

type IconProps = { size?: number; className?: string };

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export const ClockIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5V12l3 2" />
  </svg>
);

export const SparkIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M12 3l1.8 4.9L19 9.7l-5.2 1.8L12 16.4l-1.8-4.9L5 9.7l5.2-1.8L12 3Z" />
    <path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" />
  </svg>
);

export const TranslateIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M4 6h9" />
    <path d="M8.5 4v2" />
    <path d="M11 6c0 4-3 7-7 8" />
    <path d="M6 11c1 2 3 3.5 5 4" />
    <path d="M13 20l4-10 4 10" />
    <path d="M14.6 16.6h4.8" />
  </svg>
);

export const RouteIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <circle cx="6" cy="18" r="2.5" />
    <circle cx="18" cy="6" r="2.5" />
    <path d="M8.5 18h5a4 4 0 0 0 0-8h-3a4 4 0 0 1 0-8" />
  </svg>
);

export const FolderIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h4l2 2.5h7A1.5 1.5 0 0 1 19 10v7.5A1.5 1.5 0 0 1 17.5 19h-13A1.5 1.5 0 0 1 3 17.5v-10Z" />
  </svg>
);

export const GearIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3 1a7 7 0 0 0-2-1.2L14.2 3H9.8l-.4 2.7a7 7 0 0 0-2 1.2l-2.3-1-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 2 1.2l.4 2.7h4.4l.4-2.7a7 7 0 0 0 2-1.2l2.3 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2Z" />
  </svg>
);

export const ArrowLeftIcon = ({ size = 14 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M19 12H5" />
    <path d="M11 6l-6 6 6 6" />
  </svg>
);

export const ArrowRightIcon = ({ size = 14 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M5 12h14" />
    <path d="M13 6l6 6-6 6" />
  </svg>
);

export const ChevronLeftIcon = ({ size = 12 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M15 6l-6 6 6 6" />
  </svg>
);

export const PlayIcon = ({ size = 14 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M9 6.5v11l9-5.5-9-5.5Z" />
  </svg>
);

export const CheckIcon = ({ size = 12 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M5 12.5l4.5 4.5L19 7" />
  </svg>
);

export const QuestionIcon = ({ size = 22 }: IconProps) => (
  <svg {...base(size)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7" />
    <path d="M12 17h.01" />
  </svg>
);

export const CodeIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M9 8l-4 4 4 4" />
    <path d="M15 8l4 4-4 4" />
  </svg>
);

export const BoardIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
    <path d="M3.5 9.5h17" />
    <path d="M9 9.5v10" />
  </svg>
);

export const MegaphoneIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M4 10.5v3l11 4.5V6L4 10.5Z" />
    <path d="M15 9a3 3 0 0 1 0 6" />
    <path d="M7 14v4" />
  </svg>
);

export const BrainIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M9.5 5a3 3 0 0 0-3 3 2.5 2.5 0 0 0-1 4.7A2.8 2.8 0 0 0 8 18a3 3 0 0 0 3-1.5V6.5A1.5 1.5 0 0 0 9.5 5Z" />
    <path d="M14.5 5a3 3 0 0 1 3 3 2.5 2.5 0 0 1 1 4.7A2.8 2.8 0 0 1 16 18a3 3 0 0 1-3-1.5V6.5A1.5 1.5 0 0 1 14.5 5Z" />
  </svg>
);

export const ChartIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M4 19V5" />
    <path d="M4 19h16" />
    <path d="M8 16v-4" />
    <path d="M12 16V8" />
    <path d="M16 16v-6" />
  </svg>
);

export const ICON_BY_NAME: Record<string, (p: IconProps) => React.JSX.Element> = {
  chart: ChartIcon,
  code: CodeIcon,
  layout: BoardIcon,
  megaphone: MegaphoneIcon,
  brain: BrainIcon,
  clock: ClockIcon,
  spark: SparkIcon,
};

export const UsersIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <circle cx="9" cy="9" r="3.2" />
    <path d="M3.5 19c.6-3 2.9-4.6 5.5-4.6S14 16 14.6 19" />
    <circle cx="17" cy="10" r="2.4" />
    <path d="M15.5 14.6c2.2.1 4 1.6 4.6 4.4" />
  </svg>
);
