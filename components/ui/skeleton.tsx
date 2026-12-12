import * as React from "react";
import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("mh-skeleton rounded-lg border border-foreground/[0.04]", className)}
      {...props}
    />
  );
}

export { Skeleton };
