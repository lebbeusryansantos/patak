import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function Icon({ children, ...props }: IconProps) {
  return (
    <svg
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export function TargetIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </Icon>
  );
}

export function UserIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="12" cy="8" r="4" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </Icon>
  );
}

export function RippleIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M12 4s5 5.4 5 9a5 5 0 0 1-10 0c0-3.6 5-9 5-9Z" />
      <path d="M4 19c2 1.2 4.5 1.8 8 1.8s6-.6 8-1.8" />
    </Icon>
  );
}

export function GlobeIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="12" cy="12" r="9" />
      <ellipse cx="12" cy="12" rx="4" ry="9" />
      <path d="M3.5 12h17" />
    </Icon>
  );
}

export function DropPlusIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M11 3.5S5.5 10 5.5 14a5.5 5.5 0 0 0 11 0c0-4-5.5-10.5-5.5-10.5Z" />
      <path d="M18 6v5M15.5 8.5h5" />
    </Icon>
  );
}

export function ToggleIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <rect x="3" y="7" width="18" height="10" rx="5" />
      <circle cx="15" cy="12" r="2.5" fill="currentColor" stroke="none" />
    </Icon>
  );
}

export function ShieldBanIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M12 3 5 6v6c0 4.5 3 7.6 7 9 4-1.4 7-4.5 7-9V6l-7-3Z" />
      <path d="m9 9 6 6" />
    </Icon>
  );
}

export function VesselIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M6 4h12l-1.2 14.2A2.5 2.5 0 0 1 14.3 20.5H9.7a2.5 2.5 0 0 1-2.5-2.3L6 4Z" />
      <path d="M7.2 12.5c1.6-1 3.2 1 4.8 0s3.2 1 4.8 0" />
    </Icon>
  );
}

export function ClockAlertIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="12" cy="13" r="8" />
      <path d="M12 9v4l2.5 1.5M9.5 3h5" />
    </Icon>
  );
}

export function MoonIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z" />
    </Icon>
  );
}

export function SyncIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M4 11a8 8 0 0 1 13.7-4.7L20 8.5" />
      <path d="M20 4v4.5h-4.5" />
      <path d="M20 13a8 8 0 0 1-13.7 4.7L4 15.5" />
      <path d="M4 20v-4.5h4.5" />
    </Icon>
  );
}

export function ListCheckIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="m4 7 2 2 3.5-3.5M12.5 7H20M4 14l2 2 3.5-3.5M12.5 14H20M12.5 19H20" />
    </Icon>
  );
}

export function DropMinusIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M10.5 4S5.5 9.8 5.5 13.5a5 5 0 0 0 10 0C15.5 9.8 10.5 4 10.5 4Z" />
      <path d="M15.5 8.5h5" />
    </Icon>
  );
}

export function CalendarNextIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <rect x="3.5" y="5.5" width="17" height="15" rx="2.5" />
      <path d="M8 3.5v4M16 3.5v4M3.5 10h17M10 15h4.5m-2-2 2 2-2 2" />
    </Icon>
  );
}

export function CapIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M5 6h14" />
      <path d="M12 19V9m-3.5 3.5L12 9l3.5 3.5" />
    </Icon>
  );
}

export function ArrowRightIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M5 12h14m-5-5 5 5-5 5" />
    </Icon>
  );
}

export function CodeIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12" />
    </Icon>
  );
}

export function LayersIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="m12 4 8 4.5-8 4.5-8-4.5L12 4Z" />
      <path d="m4 13 8 4.5 8-4.5M4 17.5 12 22l8-4.5" />
    </Icon>
  );
}

export function LockIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </Icon>
  );
}

export function DatabaseIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <ellipse cx="12" cy="6" rx="7" ry="3" />
      <path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6" />
      <path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />
    </Icon>
  );
}

export function BoltIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M13 3 5 14h6l-1 7 9-11h-6l0-7Z" />
    </Icon>
  );
}

export function FlaskIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M9.5 4h5M10.5 4v5.5L6 18a2 2 0 0 0 1.7 3h8.6a2 2 0 0 0 1.7-3l-4.5-8.5V4" />
    </Icon>
  );
}

export function BranchIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="7" cy="6" r="2.2" />
      <circle cx="7" cy="18" r="2.2" />
      <circle cx="17" cy="9" r="2.2" />
      <path d="M7 8.2v7.6M17 11.2c0 3-3 4.8-10 4.8" />
    </Icon>
  );
}

export function CloudIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M7 18h10.5a3.5 3.5 0 0 0 .5-7A5.5 5.5 0 0 0 7.4 9.5 4 4 0 0 0 7 18Z" />
    </Icon>
  );
}

export function SparkIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
      <path d="M18.5 16l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" />
    </Icon>
  );
}

export function BulbIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M9 18h6M10 21h4M8.5 14.5A6 6 0 1 1 15.5 14.5c-.9.8-1.5 1.7-1.5 2.5h-4c0-.8-.6-1.7-1.5-2.5Z" />
    </Icon>
  );
}

export function DownloadIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M12 4v11m-4-4 4 4 4-4M5 19h14" />
    </Icon>
  );
}

export function PhoneAddIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <rect x="6.5" y="3" width="11" height="18" rx="2.5" />
      <path d="M10.5 17.5h3M12 8.5v4M10 10.5h4" />
    </Icon>
  );
}

export function GitHubIcon(p: IconProps) {
  return (
    <svg
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...p}
    >
      <path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.54 2.87 8.39 6.84 9.75.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.86.09-.67.35-1.12.64-1.38-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.31.1-2.73 0 0 .84-.28 2.75 1.05A9.3 9.3 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.42.2 2.47.1 2.73.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.27 10.27 0 0 0 22 12.26C22 6.58 17.52 2 12 2Z" />
    </svg>
  );
}

export function ExternalLinkIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M14 5h5v5" />
      <path d="M10 14 19 5" />
      <path d="M19 13v5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 18V7.5A1.5 1.5 0 0 1 6.5 6H11" />
    </Icon>
  );
}
