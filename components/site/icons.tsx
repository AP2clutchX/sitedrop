import type { ReactNode } from "react";

type IconProps = { className?: string };

function Svg({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export const IconPhone = ({ className }: IconProps) => (
  <Svg className={className}><path d="M5 4h3.2l1.6 4.2-2 1.3a11 11 0 0 0 6.7 6.7l1.3-2L20 15.8V19a1.5 1.5 0 0 1-1.6 1.5A15.5 15.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4Z" /></Svg>
);
export const IconMessage = ({ className }: IconProps) => (
  <Svg className={className}><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H9l-4.5 4v-4H5.5A1.5 1.5 0 0 1 4 14.5Z" /><path d="M8 9h8M8 12h5" /></Svg>
);
export const IconArrow = ({ className }: IconProps) => (
  <Svg className={className}><path d="M5 12h14M13 6l6 6-6 6" /></Svg>
);
export const IconArrowDown = ({ className }: IconProps) => (
  <Svg className={className}><path d="M12 5v14M6 13l6 6 6-6" /></Svg>
);
export const IconCheck = ({ className }: IconProps) => (
  <Svg className={className}><path d="m5 12.5 4.5 4.5L19 7.5" /></Svg>
);
export const IconPin = ({ className }: IconProps) => (
  <Svg className={className}><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.4" /></Svg>
);
export const IconClock = ({ className }: IconProps) => (
  <Svg className={className}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></Svg>
);
export const IconMail = ({ className }: IconProps) => (
  <Svg className={className}><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="m4 7 8 6 8-6" /></Svg>
);
export const IconStar = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true" focusable="false">
    <path d="M12 2.6l2.86 5.98 6.54.86-4.8 4.55 1.2 6.5L12 17.35l-5.8 3.14 1.2-6.5-4.8-4.55 6.54-.86L12 2.6Z" />
  </svg>
);
export const IconSparkle = ({ className }: IconProps) => (
  <Svg className={className}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" /></Svg>
);
export const IconDroplet = ({ className }: IconProps) => (
  <Svg className={className}><path d="M12 3.5s6 6.3 6 10.5a6 6 0 0 1-12 0c0-4.2 6-10.5 6-10.5Z" /><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5" /></Svg>
);
export const IconWrench = ({ className }: IconProps) => (
  <Svg className={className}><path d="M14.5 6.5a4 4 0 0 0 4.9 4.9L21 13l-8 8-2.5-2.5 8-8-1.6-1.6a4 4 0 0 1-4.9-4.9L14.5 6.5Z" /><path d="m6 3 3 3-3 3-3-3" /></Svg>
);
export const IconLeaf = ({ className }: IconProps) => (
  <Svg className={className}><path d="M5 19c0-8 5-14 15-14 0 9-5 14-13 14" /><path d="M5 19c3-4 6-7 10-9" /></Svg>
);
export const IconScissors = ({ className }: IconProps) => (
  <Svg className={className}><circle cx="6.5" cy="7" r="2.5" /><circle cx="6.5" cy="17" r="2.5" /><path d="M8.7 8.4 20 17M8.7 15.6 20 7" /></Svg>
);
export const IconCar = ({ className }: IconProps) => (
  <Svg className={className}><path d="M4 15v-3l2-5h12l2 5v3" /><path d="M3 15h18v3H3z" /><circle cx="7" cy="18" r="1.4" /><circle cx="17" cy="18" r="1.4" /><path d="M6.5 12h11" /></Svg>
);
export const IconShield = ({ className }: IconProps) => (
  <Svg className={className}><path d="M12 3.5 19 6v5.5c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6l7-2.5Z" /><path d="m9 12 2 2 4-4" /></Svg>
);
export const IconBolt = ({ className }: IconProps) => (
  <Svg className={className}><path d="M13 3 5 13.5h6L10 21l8-10.5h-6L13 3Z" /></Svg>
);
export const IconHome = ({ className }: IconProps) => (
  <Svg className={className}><path d="m4 11 8-7 8 7" /><path d="M6 9.5V20h12V9.5" /><path d="M10 20v-5h4v5" /></Svg>
);
export const IconBrush = ({ className }: IconProps) => (
  <Svg className={className}><path d="M14 4h6v5h-6z" /><path d="M14 6.5H6a2 2 0 0 0 0 4h7" /><path d="M11 10.5V14h3v-3.5" /><path d="M11.5 14h2V20h-2z" /></Svg>
);
export const IconLayers = ({ className }: IconProps) => (
  <Svg className={className}><path d="m12 4 8 4-8 4-8-4 8-4Z" /><path d="m4 12 8 4 8-4" /><path d="m4 16 8 4 8-4" /></Svg>
);
export const IconCalendar = ({ className }: IconProps) => (
  <Svg className={className}><rect x="4" y="5.5" width="16" height="14" rx="2" /><path d="M4 10h16M8 3.5v4M16 3.5v4" /></Svg>
);
export const IconSun = ({ className }: IconProps) => (
  <Svg className={className}><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" /></Svg>
);
export const IconBattery = ({ className }: IconProps) => (
  <Svg className={className}><rect x="3" y="7.5" width="16" height="9" rx="2" /><path d="M21 10.5v3M7 10.5v3M10 12h3M11.5 10.5v3" /></Svg>
);
export const IconGauge = ({ className }: IconProps) => (
  <Svg className={className}><path d="M4 16a8 8 0 1 1 16 0" /><path d="m12 16 4-5" /><circle cx="12" cy="16" r="1.2" /></Svg>
);
export const IconDisc = ({ className }: IconProps) => (
  <Svg className={className}><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="3" /><path d="M12 3.5v3M20.5 12h-3" /></Svg>
);
export const IconRazor = ({ className }: IconProps) => (
  <Svg className={className}><path d="M4 5h16v3H4z" /><path d="M7 8v2M10 8v2M13 8v2M16 8v2" /><path d="M12 10v10" /></Svg>
);
export const IconChild = ({ className }: IconProps) => (
  <Svg className={className}><circle cx="12" cy="6" r="2.5" /><path d="M8 21v-6l-2-1 2-4h8l2 4-2 1v6" /><path d="M10 21v-4h4v4" /></Svg>
);
export const IconBeard = ({ className }: IconProps) => (
  <Svg className={className}><path d="M5 5v6c0 5 3 9 7 9s7-4 7-9V5" /><path d="M9 12c1 1 5 1 6 0" /><path d="M9.5 15.5c1.5 1 3.5 1 5 0" /></Svg>
);
export const IconTree = ({ className }: IconProps) => (
  <Svg className={className}><path d="M12 3 6 11h3l-4 6h14l-4-6h3L12 3Z" /><path d="M12 17v4" /></Svg>
);
export const IconSpray = ({ className }: IconProps) => (
  <Svg className={className}><path d="M9 8h6l1 12H8L9 8Z" /><path d="M10 8V4h4v4" /><path d="M14 5h4M18 3v4" /></Svg>
);
export const IconDoor = ({ className }: IconProps) => (
  <Svg className={className}><rect x="6" y="3.5" width="12" height="17" rx="1" /><circle cx="14.5" cy="12" r="0.9" /></Svg>
);
export const IconHammer = ({ className }: IconProps) => (
  <Svg className={className}><path d="m14 4 6 6-2.5 2.5-6-6L14 4Z" /><path d="m12.5 8.5-8 8a1.8 1.8 0 0 0 2.5 2.5l8-8" /></Svg>
);
export const IconPlug = ({ className }: IconProps) => (
  <Svg className={className}><path d="M9 3v5M15 3v5" /><path d="M6.5 8h11v3a5.5 5.5 0 0 1-11 0V8Z" /><path d="M12 16.5V21" /></Svg>
);
export const IconBuilding = ({ className }: IconProps) => (
  <Svg className={className}><rect x="5" y="3.5" width="14" height="17" rx="1" /><path d="M9 7.5h2M13 7.5h2M9 11h2M13 11h2M9 14.5h2M13 14.5h2M10.5 20.5v-3h3v3" /></Svg>
);
export const IconFence = ({ className }: IconProps) => (
  <Svg className={className}><path d="M5 20V7l2-2 2 2v13M11 20V7l2-2 2 2v13M17 20V7" /><path d="M3 11h18M3 16h18" /></Svg>
);

const SERVICE_ICONS: Record<string, ((p: IconProps) => ReactNode)[]> = {
  "auto-detailing": [IconSparkle, IconCar, IconLayers, IconShield],
  "pressure-washing": [IconHome, IconDroplet, IconFence, IconBuilding],
  handyman: [IconHammer, IconBrush, IconDoor, IconPlug],
  landscaping: [IconLeaf, IconTree, IconSun, IconScissors],
  barbershop: [IconScissors, IconRazor, IconBeard, IconChild],
  "mobile-mechanic": [IconGauge, IconDisc, IconBattery, IconBolt],
  general: [IconHome, IconCheck, IconShield, IconCalendar],
};

export function serviceIcon(niche: string, index: number): ReactNode {
  const list = SERVICE_ICONS[niche] ?? SERVICE_ICONS.general;
  const Icon = list[index % list.length];
  return <Icon />;
}

export function nicheIcon(niche: string): ReactNode {
  switch (niche) {
    case "auto-detailing": return <IconSparkle />;
    case "pressure-washing": return <IconDroplet />;
    case "handyman": return <IconWrench />;
    case "landscaping": return <IconLeaf />;
    case "barbershop": return <IconScissors />;
    case "mobile-mechanic": return <IconWrench />;
    default: return <IconHome />;
  }
}
