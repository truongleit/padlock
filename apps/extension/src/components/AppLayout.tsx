import {
  LockKeyhole,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import type { ReactNode } from "react";
import { Link, NavLink } from "react-router";

import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Note } from "@/components/ui/note";
import { useVault } from "@/components/VaultProvider";
import { cn } from "@/lib/utils";
import { lock } from "@/lib/vault";

const NAV = [
  { to: "/vault", label: "Vault", Icon: LockKeyhole },
  { to: "/generator", label: "Generator", Icon: Sparkles },
  { to: "/security", label: "Security", Icon: ShieldCheck },
  { to: "/settings", label: "Settings", Icon: SlidersHorizontal },
];

/** Shown while the last items sync failed (popup and app). */
export function OfflineNote({ className }: { className?: string }) {
  if (!useVault().offline) return null;
  return (
    <Note className={className} role="status" tone="warn">
      <p>Offline: showing your saved copy. Changes need a connection.</p>
    </Note>
  );
}

/** Top bar + centred page column for unlocked screens. */
export function AppLayout({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <div className="from-ink-900 to-ink-800 relative bg-linear-to-br">
        <div
          aria-hidden
          className="from-primary-500/25 pointer-events-none absolute inset-0 bg-radial-[at_85%_0%] to-transparent to-60%"
        />
        <header className="relative mx-auto flex min-h-[68px] w-full max-w-[1180px] flex-wrap items-center gap-x-7 gap-y-2 px-8 py-2.5">
          <Logo onDark to="/vault" />
          <nav aria-label="Main" className="flex flex-1 flex-wrap gap-1">
            {NAV.map(({ to, label, Icon }) => (
              // NavLink sets aria-current="page" on this route and its children.
              <NavLink
                className="inline-flex min-h-10 items-center gap-2 rounded-full px-3.5 font-medium text-white/70 no-underline hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white aria-[current=page]:bg-white/15 aria-[current=page]:font-semibold aria-[current=page]:text-white"
                key={to}
                to={to}
              >
                <Icon aria-hidden className="size-[18px]" />
                {label}
              </NavLink>
            ))}
          </nav>
          <Button onClick={() => lock()} size="sm" variant="on-dark">
            <LockKeyhole aria-hidden />
            Lock
          </Button>
        </header>
      </div>
      <main
        className={cn(
          "mx-auto w-full max-w-[1080px] px-8 pt-8 pb-12",
          className
        )}
      >
        <OfflineNote className="mb-6" />
        {children}
      </main>
    </div>
  );
}

export function BackLink({
  to,
  children,
}: {
  to: string;
  children: ReactNode;
}) {
  return (
    <Link
      className="text-primary-700 hover:text-primary-800 inline-flex min-h-8 items-center gap-1.5 self-start text-[13px] font-semibold no-underline"
      to={to}
    >
      <svg
        aria-hidden
        className="size-3.5 fill-none stroke-current stroke-2"
        viewBox="0 0 24 24"
      >
        <path d="M19 12H5M11 6l-6 6 6 6" />
      </svg>
      {children}
    </Link>
  );
}
