import {
  ChevronLeft,
  ChevronRight,
  Clock,
  KeyRound,
  Plus,
  Search,
  ShieldCheck,
  TriangleAlert,
  X,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { Link } from "react-router";

import { AppLayout } from "@/components/AppLayout";
import { CredentialRow, List } from "@/components/CredentialRow";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Note } from "@/components/ui/note";
import { PageHead } from "@/components/ui/typography";
import { useVault } from "@/components/VaultProvider";
import { analyze, daysUntil, formatDays, itemStatus } from "@/lib/health";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 20;

function Stat({
  icon,
  tone,
  value,
  label,
}: {
  icon: ReactNode;
  tone: "primary" | "warn" | "bad";
  value: ReactNode;
  label: string;
}) {
  return (
    <Link
      className="bg-surface shadow-card hover:ring-primary-200 flex items-center gap-4 rounded-lg p-4 text-inherit no-underline ring-1 ring-neutral-900/5 transition-shadow"
      to="/security"
    >
      <span
        className={cn(
          "grid size-11 flex-none place-items-center rounded-full [&_svg]:size-5",
          tone === "primary" && "bg-primary-100 text-primary-700",
          tone === "warn" && "bg-warning-100 text-warning-700",
          tone === "bad" && "bg-error-100 text-error-700"
        )}
      >
        {icon}
      </span>
      <div>
        <b className="block text-[22px]/7 font-[650] tracking-[-0.02em]">
          {value}
        </b>
        <span className="text-muted-foreground text-[13px]">{label}</span>
      </div>
    </Link>
  );
}

let bannerDismissed = false;

/** W-07, with the W-13 expiry banner (FR-6.3). */
export function VaultPage() {
  const { items } = useVault();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [dismissed, setDismissed] = useState(bannerDismissed);
  const health = analyze(items);
  const q = query.trim().toLowerCase();
  const shown = q
    ? items.filter((i) =>
        [i.site, i.url, i.username, i.notes].some((f) =>
          f.toLowerCase().includes(q)
        )
      )
    : items;
  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const slice = shown.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);
  const soonest = health.expiring[0];

  return (
    <AppLayout>
      <PageHead
        actions={
          <Button asChild>
            <Link to="/vault/new">
              <Plus aria-hidden />
              Add credential
            </Link>
          </Button>
        }
        description={`${items.length} credential${items.length === 1 ? "" : "s"}, encrypted on this device.`}
        title="Vault"
      />

      {items.length > 0 && (
        <div className="mb-5 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
          <Stat
            icon={<ShieldCheck aria-hidden />}
            label="Security score"
            tone="primary"
            value={health.score}
          />
          <Stat
            icon={<TriangleAlert aria-hidden />}
            label="Reused passwords"
            tone="bad"
            value={health.reused.size}
          />
          <Stat
            icon={<Clock aria-hidden />}
            label="Expiring soon"
            tone="warn"
            value={health.expiring.length}
          />
        </div>
      )}

      {soonest?.expiresAt && !dismissed && (
        <Note className="mb-5 items-center" role="status" tone="warn">
          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-3">
            <p>
              <strong>
                {health.expiring.length} password
                {health.expiring.length === 1 ? "" : "s"} expiring soon.
              </strong>{" "}
              {soonest.site}{" "}
              {daysUntil(soonest.expiresAt) < 0
                ? "has expired."
                : `has ${formatDays(daysUntil(soonest.expiresAt))} left.`}
            </p>
            <Button asChild size="sm" variant="secondary">
              <Link to={`/vault/${soonest.id}/rotate`}>Change</Link>
            </Button>
          </div>
          <Button
            aria-label="Dismiss reminder"
            className="text-neutral-700"
            onClick={() => {
              bannerDismissed = true;
              setDismissed(true);
            }}
            size="icon-sm"
            variant="ghost"
          >
            <X aria-hidden />
          </Button>
        </Note>
      )}

      <div className="mb-3 flex flex-wrap gap-3">
        <div className="relative min-w-[200px] flex-1">
          <Search
            aria-hidden
            className="absolute top-[13px] left-3 size-[18px] text-neutral-500"
          />
          <Input
            aria-label="Search credentials"
            className="pl-10"
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
            placeholder="Search credentials"
            type="search"
            value={query}
          />
        </div>
      </div>

      {slice.length ? (
        <List>
          {slice.map((item) => (
            <CredentialRow
              item={item}
              key={item.id}
              status={itemStatus(item, health.reused)}
            />
          ))}
        </List>
      ) : (
        <List className="text-muted-foreground flex flex-col items-center gap-3 px-6 py-14 text-center">
          <span className="bg-primary-100 text-primary-700 grid size-14 place-items-center rounded-full">
            {q ? (
              <Search aria-hidden className="size-6" />
            ) : (
              <KeyRound aria-hidden className="size-6" />
            )}
          </span>
          <p>
            {q
              ? `No credentials match “${query}”.`
              : "No credentials yet. Add your first one."}
          </p>
          {!q && (
            <Button asChild size="sm">
              <Link to="/vault/new">
                <Plus aria-hidden />
                Add credential
              </Link>
            </Button>
          )}
        </List>
      )}

      {shown.length > PAGE_SIZE && (
        <div className="text-muted-foreground mt-3.5 flex flex-wrap items-center justify-between gap-3 text-[13px]">
          <span>
            Showing {current * PAGE_SIZE + 1}–
            {current * PAGE_SIZE + slice.length} of {shown.length}
          </span>
          <div className="flex gap-2">
            <Button
              disabled={current === 0}
              onClick={() => setPage(current - 1)}
              variant="link"
            >
              <ChevronLeft aria-hidden />
              Previous
            </Button>
            <Button
              disabled={current >= pages - 1}
              onClick={() => setPage(current + 1)}
              variant="link"
            >
              Next page
              <ChevronRight aria-hidden />
            </Button>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
