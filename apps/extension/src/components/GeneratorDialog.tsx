import { Sparkles } from "lucide-react";
import { useState } from "react";

import {
  GeneratorOptionsFields,
  useRandomPassword,
} from "@/components/GeneratorOptionsFields";
import { PasswordOutput } from "@/components/PasswordOutput";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useVault } from "@/components/VaultProvider";
import { defaultOptions } from "@/lib/generator";

/** "Generate" button that opens the random generator and hands back the chosen password. */
export function GeneratorDialog({
  onUse,
}: {
  onUse: (password: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog onOpenChange={setOpen} open={open}>
      <DialogTrigger asChild>
        <Button className="self-start" size="sm" variant="secondary">
          <Sparkles aria-hidden />
          Generate
        </Button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined} className="max-w-[560px]">
        {/* Content unmounts on close, so each open starts from the saved defaults. */}
        <GeneratorBody
          onUse={(password) => {
            onUse(password);
            setOpen(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

function GeneratorBody({ onUse }: { onUse: (password: string) => void }) {
  const { settings } = useVault();
  const { opts, password, apply, regenerate } = useRandomPassword(
    defaultOptions(settings.generatorDefaults)
  );
  return (
    <>
      <DialogTitle>Generate password</DialogTitle>
      <PasswordOutput onRegenerate={regenerate} password={password} />
      <hr className="bg-border h-px border-0" />
      <GeneratorOptionsFields onChange={apply} value={opts} />
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="secondary">Cancel</Button>
        </DialogClose>
        <Button onClick={() => onUse(password)}>Use password</Button>
      </DialogFooter>
    </>
  );
}
