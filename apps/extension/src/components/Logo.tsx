import { useId } from "react";
import { Link } from "react-router";

import { cn } from "@/lib/utils";

const brand =
  "inline-flex items-center gap-2.5 font-bold text-base text-neutral-900 tracking-[-0.01em] no-underline";

export function Mark({
  size = 28,
  className,
}: {
  size?: number;
  className?: string;
}) {
  const id = useId();
  return (
    // Same drawing as assets/brand/padlock-logo.svg, with the brand gradient.
    <svg
      aria-hidden
      className={className}
      height={size}
      viewBox="0 0 128 128"
      width={size}
    >
      <defs>
        <linearGradient id={id} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="var(--color-primary-500)" />
          <stop offset="1" stopColor="var(--color-accent-600)" />
        </linearGradient>
      </defs>
      <rect fill={`url(#${id})`} height="128" rx="28" width="128" />
      <path
        className="fill-none stroke-white stroke-10 [stroke-linecap:round]"
        d="M42 58V46a22 22 0 0 1 44 0v12"
      />
      <rect
        className="fill-white"
        height="48"
        rx="14"
        width="80"
        x="24"
        y="56"
      />
      <circle className="fill-primary-600" cx="45" cy="80" r="6.5" />
      <circle className="fill-primary-600" cx="64" cy="80" r="6.5" />
      <circle className="fill-accent-600" cx="83" cy="80" r="6.5" />
    </svg>
  );
}

/** `to` renders a router link, so only pass it inside the app's router (not the popup). */
export function Logo({
  to,
  className,
  onDark,
}: {
  to?: string;
  className?: string;
  onDark?: boolean;
}) {
  const cls = cn(brand, onDark && "text-white", className);
  if (to)
    return (
      <Link className={cls} to={to}>
        <Mark />
        PadLock
      </Link>
    );
  return (
    <span className={cls}>
      <Mark />
      PadLock
    </span>
  );
}
