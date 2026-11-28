import { Mail } from "lucide-react";
import { type FormEvent, useState } from "react";

import { BackLink } from "@/components/AppLayout";
import { AuthHeader, AuthLayout } from "@/components/AuthLayout";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Note } from "@/components/ui/note";
import { Stepper } from "@/components/ui/stepper";
import { useVault } from "@/components/VaultProvider";
import { errorText } from "@/lib/api";
import { useNavigateWithSecret } from "@/lib/router";
import { requestReset, verifyReset } from "@/lib/vault";

export const RESET_STEPS = [
  "Email",
  "Check inbox",
  "Recovery key",
  "New password",
];

/** W-04. The email carries a one-time code; checking it hands the reset screen a ticket. */
export function ForgotPasswordPage() {
  const { account } = useVault();
  const toReset = useNavigateWithSecret();
  const [email, setEmail] = useState(account?.email ?? "");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSend(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await requestReset(email.trim());
      setSent(true);
    } catch (err) {
      setError(errorText(err, "Couldn't send the code. Try again."));
    }
    setBusy(false);
  }

  async function onVerify(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      // Memory only, like the recovery key: a reload drops the code.
      toReset("/reset", await verifyReset(email.trim(), code.trim()));
    } catch (err) {
      setError(errorText(err, "That code is invalid or has expired."));
      setBusy(false);
    }
  }

  return (
    <AuthLayout footNote={false} wide>
      <Stepper
        current={sent ? 1 : 0}
        label="Reset progress"
        steps={RESET_STEPS}
      />
      <AuthHeader title="Forgot your master password?">
        Enter the email address of your account. If it's registered, we'll send
        a reset code that is valid for 30 minutes.
      </AuthHeader>
      <form className="flex flex-col gap-4" onSubmit={onSend}>
        <Field error={sent ? undefined : (error ?? undefined)} label="Email">
          <Input
            autoComplete="email"
            disabled={sent}
            onChange={(e) => setEmail(e.target.value)}
            required
            type="email"
            value={email}
          />
        </Field>
        <Button
          block
          disabled={busy}
          type="submit"
          variant={sent ? "secondary" : "primary"}
        >
          <Mail aria-hidden />
          {sent ? "Resend code" : "Send reset code"}
        </Button>
      </form>
      {sent && (
        <form className="flex flex-col gap-4" onSubmit={onVerify}>
          <Note role="status" tone="success">
            <p>If that email is registered, a reset code is on its way.</p>
          </Note>
          <Field error={error ?? undefined} label="Code from the email">
            <Input
              autoComplete="one-time-code"
              className="font-mono text-[13px]"
              onChange={(e) => setCode(e.target.value)}
              required
              spellCheck={false}
              value={code}
            />
          </Field>
          <Button block disabled={busy || !code.trim()} type="submit">
            Continue with my recovery key
          </Button>
        </form>
      )}
      <BackLink to="/login">Back to log in</BackLink>
    </AuthLayout>
  );
}
