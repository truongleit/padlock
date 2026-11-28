import { Link } from "react-router";

import { cn } from "@/lib/utils";

const brand =
  "inline-flex items-center gap-2.5 font-bold text-base text-neutral-900 tracking-[-0.01em] no-underline";

function Mark() {
  return (
    // Same drawing as assets/brand/padlock-logo.svg.
    <svg aria-hidden height="28" viewBox="0 0 128 128" width="28">
      <rect className="fill-primary-600" height="128" rx="28" width="128" />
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
      <circle className="fill-primary-600" cx="83" cy="80" r="6.5" />
    </svg>
  );
}

/** `to` renders a router link, so only pass it inside the app's router (not the popup). */
export function Logo({ to, className }: { to?: string; className?: string }) {
  if (to)
    return (
      <Link className={cn(brand, className)} to={to}>
        <Mark />
        PadLock
      </Link>
    );
  return (
    <span className={cn(brand, className)}>
      <Mark />
      PadLock
    </span>
  );
}
