import "@/styles/tailwind.css";

import { type ReactNode, useEffect, useState } from "react";
import { createRoot, type Root } from "react-dom/client";

import { Favicon } from "@/components/CredentialRow";
import { Mark } from "@/components/Logo";
import {
  type AutofillRequest,
  type FillResponse,
  fillLogin,
  type MatchesResponse,
  suggestionsStore,
} from "@/lib/autofill";
import { cn } from "@/lib/utils";

const send = <T,>(msg: AutofillRequest) =>
  (browser.runtime.sendMessage(msg) as Promise<T>).catch(() => null); // extension reloaded

/** Password fields, and username/email fields that sit with one (or say they're a username). */
function isLoginField(el: unknown): el is HTMLInputElement {
  if (!(el instanceof HTMLInputElement) || el.disabled || el.readOnly)
    return false;
  if (el.type === "password") return true;
  if (el.type !== "text" && el.type !== "email") return false;
  return (
    /username|email/.test(el.autocomplete) ||
    !!el.form?.querySelector('input[type="password"]') ||
    !!document.querySelector('input[type="password"]')
  );
}

/** Keeps the dropdown under the field while the page scrolls or resizes. */
function useRect(el: HTMLElement) {
  const [rect, setRect] = useState(() => el.getBoundingClientRect());
  useEffect(() => {
    const update = () => setRect(el.getBoundingClientRect());
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [el]);
  return rect;
}

type Option = { key: string; pick: () => void };

function Suggestions({
  field,
  res,
  onFill,
  onClose,
}: {
  field: HTMLInputElement;
  res: Exclude<MatchesResponse, { status: "none" }>;
  onFill: (fill: NonNullable<FillResponse>) => void;
  onClose: () => void;
}) {
  const rect = useRect(field);
  const [active, setActive] = useState(-1);

  const options: Option[] =
    res.status === "unlocked"
      ? res.items.map((item) => ({
          key: item.id,
          pick: async () => {
            const fill = await send<FillResponse>({
              type: "fill",
              id: item.id,
            });
            if (fill) onFill(fill);
            else onClose();
          },
        }))
      : [
          {
            key: "unlock",
            pick: () => {
              void send({ type: "open-popup" });
              onClose();
            },
          },
        ];

  // The page field keeps focus, so the keys are read off it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const step = e.key === "ArrowDown" ? 1 : -1;
        setActive((i) => (i + step + options.length) % options.length);
      } else if (e.key === "Enter" && options[active]) {
        e.preventDefault();
        e.stopPropagation();
        options[active].pick();
      }
    };
    field.addEventListener("keydown", onKey, true);
    field.addEventListener("blur", onClose);
    return () => {
      field.removeEventListener("keydown", onKey, true);
      field.removeEventListener("blur", onClose);
    };
  });

  const below = rect.bottom + 260 < window.innerHeight || rect.top < 260;
  return (
    <div
      className="bg-surface text-foreground shadow-float border-border fixed z-[2147483647] overflow-hidden rounded-xl border font-sans text-sm/normal antialiased"
      // Rows take the mouse without stealing focus from the page field.
      onMouseDown={(e) => e.preventDefault()}
      style={{
        left: rect.left,
        width: Math.max(rect.width, 280),
        ...(below
          ? { top: rect.bottom + 4 }
          : { bottom: window.innerHeight - rect.top + 4 }),
      }}
    >
      <div className="text-muted-foreground border-border flex items-center gap-1.5 border-b px-3 py-2 text-xs font-medium">
        <Mark size={16} />
        Padlock
      </div>
      <div
        aria-label="Saved logins"
        className="max-h-[220px] overflow-y-auto py-1"
        role="listbox"
      >
        {res.status === "unlocked" ? (
          res.items.map((item, i) => (
            <Row
              active={i === active}
              key={item.id}
              onHover={() => setActive(i)}
              onPick={() => options[i]?.pick()}
            >
              <Favicon name={item.site} />
              <span className="min-w-0">
                <span className="block truncate font-semibold">
                  {item.site}
                </span>
                <span className="text-muted-foreground block truncate text-[13px]">
                  {item.username || "No username"}
                </span>
              </span>
            </Row>
          ))
        ) : (
          <Row
            active={active === 0}
            onHover={() => setActive(0)}
            onPick={() => options[0]?.pick()}
          >
            <Mark size={40} />
            <span className="min-w-0">
              <span className="block font-semibold">Unlock Padlock</span>
              <span className="text-muted-foreground block text-[13px]">
                to fill your saved login
              </span>
            </span>
          </Row>
        )}
      </div>
    </div>
  );
}

function Row({
  active,
  onHover,
  onPick,
  children,
}: {
  active: boolean;
  onHover: () => void;
  onPick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      aria-selected={active}
      className={cn(
        "grid w-full cursor-pointer grid-cols-[40px_minmax(0,1fr)] items-center gap-3 px-3 py-2 text-left",
        active && "bg-muted"
      )}
      onClick={onPick}
      onMouseEnter={onHover}
      role="option"
      tabIndex={-1}
      type="button"
    >
      {children}
    </button>
  );
}

// ponytail: Tailwind sizes are rem, so a site with an odd `html { font-size }` scales the
// dropdown; switch these classes to px if that shows up in the wild.
export default defineContentScript({
  matches: ["<all_urls>"],
  allFrames: true,
  cssInjectionMode: "ui",
  async main(ctx) {
    // Read before listening, so a turned-off dropdown never flashes.
    let enabled = await suggestionsStore.getValue();
    let ui: ShadowRootContentScriptUi<Root> | undefined;
    let field: HTMLInputElement | undefined;
    let filling = false;
    // Bumped by close(), so an open() still awaiting knows it was superseded.
    let seq = 0;

    const close = () => {
      seq++;
      ui?.remove();
      ui = undefined;
      field = undefined;
    };

    ctx.onInvalidated(
      suggestionsStore.watch((v) => {
        enabled = v;
        if (!v) close();
      })
    );

    const onFill = ({ username, password }: NonNullable<FillResponse>) => {
      close();
      filling = true; // fillLogin focuses fields; don't reopen on them
      fillLogin(username, password);
      filling = false;
    };

    async function open(input: HTMLInputElement) {
      // Same field already open or opening (focusin then click both land here).
      if (!enabled || filling || field === input) return;
      close();
      field = input;
      const id = seq;
      const res = await send<MatchesResponse>({ type: "matches" });
      if (id !== seq) return;
      if (!res || res.status === "none") return close();
      if (res.status === "unlocked" && !res.items.length) return close();
      const next = await createShadowRootUi(ctx, {
        name: "padlock-autofill",
        position: "inline",
        anchor: "body",
        mode: "closed", // the page can't read the usernames we render
        onMount(container) {
          const root = createRoot(container);
          root.render(
            <Suggestions
              field={input}
              onClose={close}
              onFill={onFill}
              res={res}
            />
          );
          return root;
        },
        onRemove: (root) => root?.unmount(),
      });
      if (id !== seq) return;
      if (!input.matches(":focus")) return close();
      ui = next;
      ui.mount();
    }

    const onFocus = (e: Event) => {
      const el = e.composedPath()[0]; // fields inside the page's own shadow roots
      if (isLoginField(el)) void open(el);
    };
    // focusin opens it; click reopens it after Escape on a field that kept focus.
    ctx.addEventListener(document, "focusin", onFocus, { capture: true });
    ctx.addEventListener(document, "click", onFocus, { capture: true });
  },
});
