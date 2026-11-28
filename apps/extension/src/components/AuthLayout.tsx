import { KeyRound, Lock, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

import { Logo, Mark } from "@/components/Logo";
import { cn } from "@/lib/utils";

const TRUST = [
  {
    Icon: ShieldCheck,
    title: "Encrypted on your device",
    body: "Your vault is encrypted with AES-256-GCM before anything is sent to our servers.",
  },
  {
    Icon: KeyRound,
    title: "Only you hold the keys",
    body: "PadLock can't read your passwords, and neither can administrators.",
  },
];

/** Split shell for sign-up, log in and recovery screens. */
export function AuthLayout({
  wide,
  footNote = true,
  children,
}: {
  wide?: boolean;
  footNote?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-wrap">
      <aside className="from-ink-900 via-ink-800 to-primary-800 relative flex max-w-[520px] flex-[1_1_420px] flex-col justify-between gap-12 overflow-hidden bg-linear-to-br px-12 py-10 text-white">
        <Mark
          className="pointer-events-none absolute -right-24 -bottom-24 rotate-12 opacity-10"
          size={420}
        />
        <Logo className="relative" onDark />
        <div className="relative flex flex-col gap-6">
          <p className="max-w-[340px] text-[26px]/[34px] font-[650] tracking-[-0.02em]">
            Every password, locked behind one you remember.
          </p>
          <ul className="flex flex-col gap-3">
            {TRUST.map(({ Icon, title, body }) => (
              <li
                className="flex gap-3.5 rounded-lg bg-white/8 p-4 ring-1 ring-white/10 backdrop-blur-sm"
                key={title}
              >
                <span className="bg-primary-500/25 text-primary-200 grid size-9 flex-none place-items-center rounded-full">
                  <Icon aria-hidden className="size-[18px]" />
                </span>
                <div>
                  <b className="block font-[650] text-white">{title}</b>
                  <span className="block text-[13.5px]/5 text-white/70">
                    {body}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </aside>
      <main className="flex flex-[999_1_480px] items-center justify-center px-6 py-12">
        <div
          className={cn(
            "flex w-full max-w-[440px] flex-col gap-5",
            wide && "max-w-[520px]"
          )}
        >
          <div className="bg-surface shadow-card flex flex-col gap-6 rounded-xl p-8 ring-1 ring-neutral-900/5">
            {children}
          </div>
          {footNote && (
            <p className="text-muted-foreground flex items-center justify-center gap-2 text-[12.5px]">
              <Lock aria-hidden className="size-3.5" />
              Your master password never leaves this device.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}

export function AuthHeader({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-[28px]/[34px] font-[650] tracking-[-0.022em]">
        {title}
      </h1>
      <p className="text-muted-foreground">{children}</p>
    </div>
  );
}
