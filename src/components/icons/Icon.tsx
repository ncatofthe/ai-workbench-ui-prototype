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
