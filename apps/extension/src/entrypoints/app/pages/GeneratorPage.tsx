import { useNavigate } from "react-router";

import { AppLayout } from "@/components/AppLayout";
import {
  GeneratorOptionsFields,
  useRandomPassword,
} from "@/components/GeneratorOptionsFields";
import { PasswordOutput } from "@/components/PasswordOutput";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { H1 } from "@/components/ui/typography";
import { useVault } from "@/components/VaultProvider";
import { defaultOptions } from "@/lib/generator";
import { useNavigateWithSecret } from "@/lib/router";

export function GeneratorHeader({ mode }: { mode: "random" | "interview" }) {
  const navigate = useNavigate();
  return (
    <div className="mb-7 flex flex-col gap-4">
      <H1>Password generator</H1>
      <Segmented
        label="Generator type"
        onValueChange={(v) =>
          void navigate(v === "random" ? "/generator" : "/generator/interview")
        }
        options={[
          { value: "random", label: "Random" },
          { value: "interview", label: "Interview (memorable)" },
        ]}
        value={mode}
      />
    </div>
  );
}

/** W-10 (FR-4.1, FR-4.4). */
export function GeneratorPage() {
  const toNewItem = useNavigateWithSecret();
  const { settings } = useVault();
  const { opts, password, apply, regenerate } = useRandomPassword(
    defaultOptions(settings.generatorDefaults)
  );

  return (
    <AppLayout className="max-w-[680px]">
      <GeneratorHeader mode="random" />
      <div className="bg-surface shadow-card flex flex-col gap-5 rounded-lg p-6 ring-1 ring-neutral-900/5">
        <PasswordOutput onRegenerate={regenerate} password={password}>
          <Button onClick={() => toNewItem("/vault/new", password)}>
            Use this password
          </Button>
        </PasswordOutput>
        <hr className="bg-border h-px border-0" />
        <GeneratorOptionsFields onChange={apply} value={opts} />
      </div>
    </AppLayout>
  );
}
