import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/** White elevated surface that sits on the tinted canvas. */
export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "bg-surface shadow-card rounded-lg ring-1 ring-neutral-900/5",
        className
      )}
      {...props}
    />
  );
}
