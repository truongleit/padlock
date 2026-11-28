import {
  type AutofillRequest,
  type FillResponse,
  hostOf,
  type MatchesResponse,
  matchesHost,
} from "@/lib/autofill";
import {
  accountStore,
  byLastUsed,
  isIdle,
  lastUsedStore,
  loadVault,
  markUsed,
  sessionStore,
  touch,
} from "@/lib/vault";

async function matches(host: string): Promise<MatchesResponse> {
  const vault = await loadVault();
  if (vault.status !== "unlocked") return { status: vault.status };
  const items = byLastUsed(
    vault.items.filter((i) => matchesHost(i, host)),
    await lastUsedStore.getValue()
  ).map(({ id, site, username }) => ({ id, site, username }));
  return { status: "unlocked", items };
}

async function fill(host: string, id: string): Promise<FillResponse> {
  const vault = await loadVault();
  if (vault.status !== "unlocked") return null;
  // Re-check the host: the id came from the page's process, not from us.
  const item = vault.items.find((i) => i.id === id && matchesHost(i, host));
  if (!item) return null;
  await Promise.all([markUsed(item.id), touch()]);
  return { username: item.username, password: item.password };
}

function handle(msg: AutofillRequest, host: string) {
  switch (msg.type) {
    case "matches":
      return matches(host);
    case "fill":
      return fill(host, msg.id);
    case "open-popup":
      return browser.action.openPopup().then(() => null);
  }
}

export default defineBackground(() => {
  // FR-7.1: lock every extension page after the configured idle time.
  browser.alarms.create("auto-lock", { periodInMinutes: 1 });
  browser.alarms.onAlarm.addListener(async () => {
    const [session, account] = await Promise.all([
      sessionStore.getValue(),
      accountStore.getValue(),
    ]);
    if (session && account && isIdle(session, account))
      await sessionStore.removeValue();
  });

  // Inline suggestions (autofill.content.tsx). The host comes from the browser's view of
  // the sending frame, never from the page.
  browser.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (sender.id !== browser.runtime.id || !sender.tab || !sender.url) return;
    handle(msg as AutofillRequest, hostOf(sender.url))
      .then(sendResponse)
      .catch(() => sendResponse(null));
    return true; // async response
  });
});
