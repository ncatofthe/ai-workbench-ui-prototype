import type { SVGProps } from 'react';

/**
 * Minimal inline icon set for the AppShell foundation.
 *
 * Paths are hand-drawn in the same stroke-based visual language as the
 * static prototype's icon sprite (../../../../index.html) — 24x24 viewBox,
 * round line caps/joins, 1.7 stroke weight — so nav iconography reads as
 * the same product on both. No icon library dependency was added; this
 * covers exactly what UI-0's AppShell needs, not a general icon set.
 */
const PATHS = {
  projects: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  studio: (
    <>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8" />
      <circle cx="12" cy="12" r="4" />
    </>
  ),
  agents: (
    <>
      <circle cx="12" cy="8" r="3" />
      <circle cx="5" cy="15" r="2.5" />
      <circle cx="19" cy="15" r="2.5" />
      <path d="M7.5 15h3M13.5 15h3M12 11v4M7 20h10" />
    </>
  ),
  skills: (
    <>
      <path d="M8 3h8l1 4 4 1v8l-4 1-1 4H8l-1-4-4-1V8l4-1 1-4Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  journal: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2M3 12h3" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M20.4 14.5v-3l-2.3-.6-.7-1.8 1.1-2.1-2.1-2.1-2.1 1.1-1.8-.7L12 3h-3l-.6 2.3-1.8.7-2.1-1.1-2.1 2.1 1.1 2.1-.7 1.8-2.3.6v3l2.3.6.7 1.8-1.1 2.1 2.1 2.1 2.1-1.1 1.8.7.6 2.3h3l.6-2.3 1.8-.7 2.1 1.1 2.1-2.1-1.1-2.1.7-1.8Z" />
    </>
  ),
  chevron: <path d="m8 10 4 4 4-4" />,
  bell: (
    <>
      <path d="M6 9a6 6 0 0 1 12 0v5l2 3H4l2-3V9Z" />
      <path d="M10 20h4" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="3.4" />
      <path d="M5 20c0-3.9 3.1-6.5 7-6.5s7 2.6 7 6.5" />
    </>
  ),
  sidebar: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M9 4v16" />
    </>
  ),
  close: <path d="m6 6 12 12M18 6 6 18" />,
  alert: (
    <>
      <path d="M12 3.5 21 19H3L12 3.5Z" />
      <path d="M12 9.5v4.2" />
      <circle cx="12" cy="17" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  fullscreenEnter: <path d="M8 3H4v4M16 3h4v4M8 21H4v-4M16 21h4v-4" />,
  fullscreenExit: <path d="M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4" />,
  operations: (
    <>
      <rect x="4" y="4" width="16" height="6" rx="1.2" />
      <rect x="4" y="14" width="16" height="6" rx="1.2" />
      <circle cx="8" cy="7" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="8" cy="17" r="0.9" fill="currentColor" stroke="none" />
      <path d="M13 7h4M13 17h4" />
    </>
  ),
  opportunities: (
    <>
      <path d="M4 4h16l-6 8.5V19l-4 2v-8.5L4 4Z" />
    </>
  ),
  clients: (
    <>
      <path d="M4 20V9l8-5 8 5v11" />
      <path d="M9 20v-6h6v6" />
    </>
  ),
  orders: (
    <>
      <path d="M6 3h9l3 3v15H6V3Z" />
      <path d="M9 9h6M9 12.5h6M9 16h4" />
    </>
  ),
  finance: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5v9M14.6 9.6c0-1-1-1.7-2.3-1.7-1.5 0-2.4.8-2.4 1.8 0 2.6 4.9 1.3 4.9 3.9 0 1.1-1 1.9-2.5 1.9-1.3 0-2.4-.6-2.5-1.7" />
    </>
  ),
  technologies: (
    <>
      <rect x="8" y="8" width="8" height="8" rx="1" />
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M18 6l-2 2M6 18l2-2M18 18l-2-2" />
    </>
  ),
  resources: (
    <>
      <rect x="3.5" y="4" width="17" height="11" rx="1.3" />
      <path d="M8 20h8M12 15v5" />
      <path d="M7 8.5h3M7 11h6" />
    </>
  ),
} as const;

export type IconName = keyof typeof PATHS;

export interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
}

export function Icon({ name, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {PATHS[name]}
    </svg>
  );
}
