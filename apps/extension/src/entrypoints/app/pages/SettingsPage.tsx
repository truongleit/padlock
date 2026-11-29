import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import { AppLayout } from "@/components/AppLayout";
import { NewMasterFields } from "@/components/NewMasterFields";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogIcon,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/input";
import { Note } from "@/components/ui/note";
import { Switch } from "@/components/ui/switch";
import { H3, PageHead } from "@/components/ui/typography";
import { useVault } from "@/components/VaultProvider";
import { errorText } from "@/lib/api";
import { suggestionsStore } from "@/lib/autofill";
import { changeMasterSchema } from "@/lib/schemas";
import {
  changeMaster,
  listSessions,
  logout,
  revokeSession,
  type ServerSession,
  type Settings,
  saveSettings,
} from "@/lib/vault";

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-x-10 gap-y-3 py-4 md:grid-cols-[minmax(0,240px)_minmax(0,1fr)]">
      <div className="flex flex-col gap-1 md:pt-4">
        <H3>{title}</H3>
        <p className="text-muted-foreground text-[13px]">{description}</p>
      </div>
      <div className="bg-surface shadow-card flex flex-col rounded-lg px-5 py-2 ring-1 ring-neutral-900/5">
        {children}
      </div>
    </section>
  );
}

function SetRow({
  title,
  hint,
  htmlFor,
  children,
}: {
  title: string;
  hint?: string;
  htmlFor?: string;
  children: ReactNode;
}) {
  const Title = htmlFor ? "label" : "b";
  return (
    <div className="border-border flex min-h-14 flex-wrap items-center justify-between gap-4 py-1.5 [&+&]:border-t">
      <div className="flex-[1_1_240px]">
        <Title className="block font-semibold" htmlFor={htmlFor}>
          {title}
        </Title>
        {hint && (
          <span className="text-muted-foreground text-[13px]">{hint}</span>
        )}
      </div>
      {children}
    </div>
  );
}

/** W-14, with the W-15 change-master dialog. */
export function SettingsPage() {
  const { account, settings } = useVault();
  const [form, setForm] = useState<Settings>(settings);
  const [suggest, setSuggest] = useState(true);
  useEffect(() => {
    suggestionsStore.getValue().then(setSuggest);
  }, []);

  async function onSuggestChange(on: boolean) {
    setSuggest(on);
    await suggestionsStore.setValue(on);
    toast.success(on ? "Login suggestions on." : "Login suggestions off.");
  }
  const gen = form.generatorDefaults;
  const setGen = (patch: Partial<Settings["generatorDefaults"]>) =>
    setForm({ ...form, generatorDefaults: { ...gen, ...patch } });

  async function onSave() {
    try {
      await saveSettings(form);
      toast.success("Settings saved.");
    } catch (e) {
      toast.error(errorText(e, "Couldn't save settings. Try again."));
    }
  }

  return (
    <AppLayout className="max-w-[880px]">
      <PageHead
        description="Preferences for this PadLock account."
        title="Account & settings"
      />
      <Section description="Your sign-in details." title="Account">
        <SetRow
          hint="Used to sign in and to receive reset codes."
          title="Email"
        >
          <span className="font-semibold">{account?.email}</span>
        </SetRow>
        <SetRow
          hint="Your saved credentials and recovery key stay the same."
          title="Master password"
        >
          <ChangeMasterDialog />
        </SetRow>
      </Section>
      <Section
        description="When PadLock locks and clears copied passwords."
        title="Security"
      >
        <SetRow
          hint="Applies to the web app and the browser extension."
          htmlFor="auto-lock"
          title="Auto-lock after"
        >
          <div className="flex-[0_0_200px]">
            <Select
              id="auto-lock"
              onChange={(e) =>
                setForm({ ...form, autoLockMinutes: Number(e.target.value) })
              }
              value={form.autoLockMinutes}
            >
              {[1, 5, 15, 30].map((m) => (
                <option key={m} value={m}>
                  {m} minute{m === 1 ? "" : "s"}
                </option>
              ))}
            </Select>
          </div>
        </SetRow>
        <SetRow
          hint="Copied passwords are removed after this time."
          htmlFor="clipboard"
          title="Clear clipboard after"
        >
          <div className="flex-[0_0_200px]">
            <Select
              id="clipboard"
              onChange={(e) =>
                setForm({
                  ...form,
                  clipboardClearSeconds: Number(e.target.value),
                })
              }
              value={form.clipboardClearSeconds}
            >
              {[15, 30, 60].map((s) => (
                <option key={s} value={s}>
                  {s} seconds
                </option>
              ))}
            </Select>
          </div>
        </SetRow>
      </Section>
      <Section
        description="How PadLock offers your logins on websites."
        title="Autofill"
      >
        <SetRow
          hint="Show saved logins under sign-in fields on websites. This browser only, saved right away."
          title="Suggest logins in fields"
        >
          <Switch
            aria-label="Suggest logins in fields"
            checked={suggest}
            onCheckedChange={onSuggestChange}
          />
        </SetRow>
      </Section>
      <Section
        description="Defaults used when you open the generator."
        title="Password generator"
      >
        <SetRow htmlFor="length" title="Default length">
          <div className="flex-[0_0_200px]">
            <Input
              id="length"
              max={64}
              min={8}
              onChange={(e) =>
                setGen({
                  length: Math.min(64, Math.max(8, Number(e.target.value))),
                })
              }
              type="number"
              value={gen.length}
            />
          </div>
        </SetRow>
        <SetRow title="Include symbols">
          <Switch
            aria-label="Include symbols"
            checked={gen.symbols}
            onCheckedChange={(symbols) => setGen({ symbols })}
          />
        </SetRow>
        <SetRow title="Include numbers">
          <Switch
            aria-label="Include numbers"
            checked={gen.numbers}
            onCheckedChange={(numbers) => setGen({ numbers })}
          />
        </SetRow>
      </Section>
      <Section
        description="Where your account is signed in. Revoke one to sign it out."
        title="Sessions"
      >
        <SessionsList />
      </Section>
      <div className="flex flex-wrap justify-end gap-3 pt-4">
        <Button onClick={onSave}>Save settings</Button>
        <Button onClick={() => logout()} variant="secondary">
          Log out
        </Button>
      </div>
    </AppLayout>
  );
}

const CLIENT_LABEL: Record<ServerSession["clientType"], string> = {
  EXTENSION: "Browser extension",
  WEB: "Web app",
};

const formatDate = (iso: string) => new Date(iso).toLocaleString();

/** FR-11. The current session isn't marked: the server doesn't return its id. */
function SessionsList() {
  const [sessions, setSessions] = useState<ServerSession[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listSessions()
      .then(setSessions)
      .catch((e: unknown) => setError(errorText(e, "Couldn't load sessions.")));
  }, []);

  async function onRevoke(id: string) {
    try {
      await revokeSession(id);
      setSessions((s) => s?.filter((x) => x.id !== id) ?? null);
      toast.success("Session revoked.");
    } catch (e) {
      toast.error(errorText(e, "Couldn't revoke. Try again."));
    }
  }

  if (error)
    return (
      <Note tone="error">
        <p>{error}</p>
      </Note>
    );
  if (!sessions)
    return <p className="text-muted-foreground text-[13px]">Loading…</p>;
  if (sessions.length === 0)
    return <p className="text-muted-foreground text-[13px]">No sessions.</p>;
  return sessions.map((s) => (
    <SetRow
      hint={`Signed in ${formatDate(s.createdAt)} · expires ${formatDate(s.expiresAt)}`}
      key={s.id}
      title={CLIENT_LABEL[s.clientType]}
    >
      <Button onClick={() => onRevoke(s.id)} size="sm" variant="secondary">
        Revoke
      </Button>
    </SetRow>
  ));
}

function ChangeMasterDialog() {
  const [open, setOpen] = useState(false);
  const form = useForm<z.input<typeof changeMasterSchema>>({
    resolver: zodResolver(changeMasterSchema),
    mode: "onTouched",
    defaultValues: { current: "", master: "", confirm: "" },
  });
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isValid },
  } = form;

  function onOpenChange(next: boolean) {
    setOpen(next);
    reset();
  }

  const onSubmit = handleSubmit(async ({ current, master }) => {
    try {
      await changeMaster(current, master);
      onOpenChange(false);
      toast.success("Master password changed.");
    } catch (e) {
      setError("current", {
        message: errorText(e, "Incorrect master password."),
      });
    }
  });

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogTrigger asChild>
        <Button size="sm" variant="secondary">
          Change master password
        </Button>
      </DialogTrigger>
      {/* Outside DialogContent: its asChild Slot needs the <form> as direct child. */}
      <FormProvider {...form}>
        <DialogContent
          aria-describedby={undefined}
          asChild
          className="max-w-[480px]"
        >
          <form noValidate onSubmit={onSubmit}>
            <div className="flex items-center gap-3">
              <DialogIcon>
                <KeyRound />
              </DialogIcon>
              <DialogTitle>Change master password</DialogTitle>
            </div>
            <Field
              error={errors.current?.message}
              label="Current master password"
            >
              <Input
                autoComplete="current-password"
                type="password"
                {...register("current")}
              />
            </Field>
            <NewMasterFields label="New master password" />
            <Note tone="info">
              <p>
                Your saved credentials stay intact. Your recovery key does not
                change.
              </p>
            </Note>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="secondary">Cancel</Button>
              </DialogClose>
              <Button disabled={!isValid || isSubmitting} type="submit">
                {isSubmitting ? "Changing…" : "Change password"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </FormProvider>
    </Dialog>
  );
}
