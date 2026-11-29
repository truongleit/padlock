import type { Credential } from "@/lib/vault";

/** This browser only: whether login fields get the inline suggestion dropdown. */
export const suggestionsStore = storage.defineItem<boolean>(
  "local:inlineSuggestions",
  { fallback: true }
);

export const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

/** Same site, or a subdomain of it (login.example.com matches example.com). */
export const matchesHost = (
  item: Pick<Credential, "url" | "site">,
  host: string
) => {
  const h = hostOf(item.url) || item.site.toLowerCase();
  return !!host && !!h && (host === h || host.endsWith(`.${h}`));
};

/**
 * FR-3.1: runs in the page (popup injects it, the content script calls it); uses the
 * native setter so React/Vue inputs see the change. Self-contained: executeScript
 * serializes it.
 */
export function fillLogin(username: string, password: string) {
  const pw = document.querySelector<HTMLInputElement>('input[type="password"]');
  if (!pw) return false;
  const setValue = (el: HTMLInputElement, value: string) => {
    el.focus();
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value"
    )?.set?.call(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const user = [
    ...document.querySelectorAll<HTMLInputElement>(
      'input[type="email"], input[type="text"], input:not([type])'
    ),
  ]
    .filter(
      (el) => pw.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING
    )
    .pop();
  if (user && username) setValue(user, username);
  setValue(pw, password);
  return true;
}

/** What the content script may see: no passwords until the user picks a row. */
export type Suggestion = Pick<Credential, "id" | "site" | "username">;

export type AutofillRequest =
  | { type: "matches" }
  | { type: "fill"; id: string }
  | { type: "open-popup" };

export type MatchesResponse =
  | { status: "none" | "locked" }
  | { status: "unlocked"; items: Suggestion[] };

export type FillResponse = { username: string; password: string } | null;
