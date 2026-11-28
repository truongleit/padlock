import { useId, useState } from "react";

import { Checkbox, labelClass } from "@/components/ui/field";
import {
  type GeneratorOptions,
  hasCharset,
  randomPassword,
} from "@/lib/generator";

const CHECKS: [keyof GeneratorOptions, string][] = [
  ["upper", "Uppercase letters (A–Z)"],
  ["lower", "Lowercase letters (a–z)"],
  ["numbers", "Numbers (0–9)"],
  ["symbols", "Symbols (! # $ %)"],
  ["avoidAmbiguous", "Avoid look-alike characters (O, 0, l, 1)"],
];

/** Options plus a password that regenerates on every change (FR-4.1, FR-4.4). */
export function useRandomPassword(initial: GeneratorOptions) {
  const [opts, setOpts] = useState(initial);
  const [password, setPassword] = useState(() => randomPassword(initial));

  function apply(patch: Partial<GeneratorOptions>) {
    const next = { ...opts, ...patch };
    if (!hasCharset(next)) return; // keep at least one character set
    setOpts(next);
    setPassword(randomPassword(next));
  }

  return {
    opts,
    password,
    apply,
    regenerate: () => setPassword(randomPassword(opts)),
  };
}

/** Length slider and character-set checkboxes. */
export function GeneratorOptionsFields({
  value,
  onChange,
}: {
  value: GeneratorOptions;
  onChange: (patch: Partial<GeneratorOptions>) => void;
}) {
  const lengthId = useId();
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label className={labelClass} htmlFor={lengthId}>
            Length
          </label>
          <span className="font-mono font-semibold">{value.length}</span>
        </div>
        <input
          className="accent-primary h-11 w-full"
          id={lengthId}
          max={64}
          min={8}
          onChange={(e) => onChange({ length: Number(e.target.value) })}
          type="range"
          value={value.length}
        />
        <div className="text-muted-foreground flex justify-between text-xs">
          <span>8</span>
          <span>64</span>
        </div>
      </div>
      <div className="flex flex-col">
        {CHECKS.map(([key, label]) => (
          <Checkbox
            checked={Boolean(value[key])}
            key={key}
            onChange={() => onChange({ [key]: !value[key] })}
          >
            {label}
          </Checkbox>
        ))}
      </div>
    </>
  );
}
