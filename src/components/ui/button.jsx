import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

// Mirrors the Stackryze DNS button: bordered, softly lit, presses in on click.
const buttonVariants = cva(
  "relative inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-lg border font-sans font-medium transition-[background-color,border-color,color,transform,box-shadow,opacity] duration-200 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-foreground text-background shadow-[0_1px_0_rgb(255_255_255/0.25)_inset,0_1px_2px_rgb(0_0_0/0.2)] hover:bg-foreground/90",
        signal:
          "border-transparent bg-signal text-signal-foreground shadow-[0_1px_0_rgb(255_255_255/0.3)_inset,0_6px_18px_-8px_var(--signal)] hover:brightness-110",
        secondary: "border-border bg-foreground/[0.05] text-foreground hover:bg-foreground/[0.09]",
        outline: "border-foreground/[0.14] bg-transparent text-foreground hover:border-foreground/25 hover:bg-foreground/[0.04]",
        ghost: "border-transparent bg-transparent text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground",
        destructive: "border-transparent bg-destructive text-destructive-foreground hover:brightness-110",
        "destructive-soft": "border-destructive/25 bg-destructive/[0.08] text-destructive hover:bg-destructive/[0.14]",
        link: "h-auto border-transparent bg-transparent p-0 text-signal underline-offset-4 hover:underline active:scale-100",
      },
      size: {
        xs: "h-7 gap-1.5 rounded-md px-2.5 text-xs",
        sm: "h-8 gap-1.5 px-3 text-[13px]",
        default: "h-9 px-3.5 text-sm",
        lg: "h-11 px-5 text-[15px]",
        icon: "size-8 p-0",
        "icon-sm": "size-7 rounded-md p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

const Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : "button";
  return <Comp ref={ref} data-slot="button" className={cn(buttonVariants({ variant, size }), className)} {...props} />;
});
Button.displayName = "Button";

// eslint-disable-next-line react-refresh/only-export-components
export { Button, buttonVariants };
