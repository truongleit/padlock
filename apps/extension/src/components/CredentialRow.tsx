import { Check, ChevronRight, Clock, TriangleAlert } from "lucide-react";
import type { ComponentProps } from "react";
import { Link } from "react-router";

import { Badge } from "@/components/ui/badge";
import type { ItemStatus } from "@/lib/health";
import { cn } from "@/lib/utils";
import type { Credential } from "@/lib/vault";

const ICONS = { ok: Check, alert: TriangleAlert, clock: Clock };

const TILES = [
  "bg-sky-100 text-sky-700",
  "bg-violet-100 text-violet-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-800",
  "bg-rose-100 text-rose-700",
  "bg-indigo-100 text-indigo-700",
  "bg-teal-100 text-teal-700",
  "bg-orange-100 text-orange-700",
];

/** Stable colour per site name, so the same site always gets the same tile. */
const tileFor = (name: string) => {
  let h = 0;
  for (const c of name.trim().toLowerCase()) h = (h * 31 + c.charCodeAt(0)) | 0;
  return TILES[Math.abs(h) % TILES.length];
};

export function Favicon({ name, large }: { name: string; large?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-10 flex-none place-items-center rounded-[11px] text-[15px] font-bold",
        tileFor(name),
        large && "size-14 rounded-[14px] text-xl"
      )}
    >
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}

export function StatusBadge({ status }: { status: ItemStatus }) {
  const Icon = ICONS[status.icon];
  return (
    <Badge tone={status.tone}>
      <Icon aria-hidden />
      {status.label}
    </Badge>
  );
}

/** Bordered list box that rows sit in. */
export function List({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "bg-surface shadow-card overflow-hidden rounded-lg ring-1 ring-neutral-900/5",
        className
      )}
      {...props}
    />
  );
}

export function CredentialRow({
  item,
  status,
}: {
  item: Credential;
  status: ItemStatus;
}) {
  return (
    <Link
      className="group border-border hover:bg-primary-50/50 grid min-h-16 grid-cols-[40px_minmax(0,1fr)_auto_16px] items-center gap-3.5 border-t px-[18px] py-3 text-inherit no-underline transition-colors first:border-t-0"
      to={`/vault/${item.id}`}
    >
      <Favicon name={item.site} />
      <div className="min-w-0">
        <div className="truncate font-semibold text-neutral-900">
          {item.site}
        </div>
        <div className="text-muted-foreground truncate text-[13px]">
          {item.username}
        </div>
      </div>
      <StatusBadge status={status} />
      <ChevronRight
        aria-hidden
        className="group-hover:text-primary-600 size-4 text-neutral-400 transition-colors"
      />
    </Link>
  );
}
