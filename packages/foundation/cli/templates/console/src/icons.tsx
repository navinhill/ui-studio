import type { CSSProperties } from "react";

export type IconName =
  | "apps"
  | "capabilities"
  | "runtime"
  | "theme"
  | "mission"
  | "kanban"
  | "mail"
  | "store"
  | "spark"
  | "shield"
  | "sun"
  | "moon"
  | "arrow"
  | "external"
  | "check"
  | "alert"
  | "cpu"
  | "layers"
  | "plus"
  | "minus"
  | "star"
  | "close";

const PATHS: Record<IconName, string[]> = {
  apps: ["M4 4h6v6H4z", "M14 4h6v6h-6z", "M4 14h6v6H4z", "M14 14h6v6h-6z"],
  capabilities: ["M12 2 2 7l10 5 10-5-10-5z", "M2 17l10 5 10-5", "M2 12l10 5 10-5"],
  runtime: ["M4 5h16v11H4z", "M8 20h8", "M12 16v4", "m9 9 2 2-2 2", "M13 13h3"],
  theme: ["M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2 0-1.6 1.2-2 2.5-2H18a3 3 0 0 0 3-3c0-5.5-4-11-9-11z", "M7.5 11.5h.01", "M11 8h.01", "M15.5 10.5h.01"],
  mission: ["M12 2v4", "M12 18v4", "M4.9 4.9l2.8 2.8", "M16.3 16.3l2.8 2.8", "M2 12h4", "M18 12h4", "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"],
  kanban: ["M4 4h4v16H4z", "M10 4h4v10h-4z", "M16 4h4v13h-4z"],
  mail: ["M3 6h18v12H3z", "m3 7 9 6 9-6"],
  store: ["M3 9l1.5-5h15L21 9", "M4 9v11h16V9", "M9 20v-6h6v6", "M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"],
  spark: ["M12 3v4", "M12 17v4", "M3 12h4", "M17 12h4", "m6 6 2.5 2.5", "m15.5 15.5 2.5 2.5", "m18 6-2.5 2.5", "m8.5 15.5-2.5 2.5"],
  shield: ["M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z", "m9 12 2 2 4-4"],
  sun: ["M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z", "M12 2v2", "M12 20v2", "M4.9 4.9l1.4 1.4", "M17.7 17.7l1.4 1.4", "M2 12h2", "M20 12h2", "M4.9 19.1l1.4-1.4", "M17.7 6.3l1.4-1.4"],
  moon: ["M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"],
  arrow: ["M5 12h14", "m13 6 6 6-6 6"],
  external: ["M14 4h6v6", "M20 4 10 14", "M18 14v5H5V6h5"],
  check: ["m5 12 4.5 4.5L19 7"],
  alert: ["M12 4 2.5 20h19z", "M12 10v4", "M12 17h.01"],
  cpu: ["M6 6h12v12H6z", "M9 9h6v6H9z", "M9 2v4", "M15 2v4", "M9 18v4", "M15 18v4", "M2 9h4", "M2 15h4", "M18 9h4", "M18 15h4"],
  layers: ["m12 3 9 5-9 5-9-5 9-5z", "m3 13 9 5 9-5", "m3 17 9 5 9-5"],
  plus: ["M12 5v14", "M5 12h14"],
  minus: ["M5 12h14"],
  star: ["m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3z"],
  close: ["M6 6l12 12", "M18 6 6 18"],
};

export function Icon({ name, size = 16, style }: { name: IconName; size?: number; style?: CSSProperties }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={style}
    >
      {PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

export function appIcon(appId: string, group: string): IconName {
  if (appId === "mission-control") return "mission";
  if (appId === "kanban-tasks") return "kanban";
  if (appId === "mail" || appId === "messages") return "mail";
  if (appId === "storefront") return "store";
  if (group === "Wedding Planning") return "spark";
  if (group === "Command Center") return "shield";
  return "apps";
}