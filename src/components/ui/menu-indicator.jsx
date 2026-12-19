import * as React from "react";
import { LayoutGroup, motion } from "framer-motion";
import { cn } from "@/lib/utils";

const IndicatorContext = React.createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export const INDICATOR_SPRING = { type: "spring", damping: 30, stiffness: 520, mass: 0.8 };

// One scope per open menu so the highlight slides between that menu's rows only.
export function MenuIndicatorScope({ children }) {
  const id = React.useId();
  const [active, setActive] = React.useState(null);
  const value = React.useMemo(() => ({ active, setActive }), [active]);
  return (
    <LayoutGroup id={id}>
      <IndicatorContext.Provider value={value}>{children}</IndicatorContext.Provider>
    </LayoutGroup>
  );
}

// Radix moves focus to whichever row is hovered or arrowed to, so focus drives the highlight.
// eslint-disable-next-line react-refresh/only-export-components
export function useMenuIndicator({ onFocus, onBlur, destructive = false } = {}) {
  const ctx = React.useContext(IndicatorContext);
  const key = React.useId();
  const on = ctx?.active === key;

  return {
    onFocus: (e) => {
      ctx?.setActive(key);
      onFocus?.(e);
    },
    onBlur: (e) => {
      ctx?.setActive((a) => (a === key ? null : a));
      onBlur?.(e);
    },
    indicator: on ? (
      <>
        <motion.span
          aria-hidden="true"
          layoutId="menu-highlight"
          transition={INDICATOR_SPRING}
          className={cn("absolute inset-0 -z-10 rounded-md", destructive ? "bg-destructive/12" : "bg-secondary")}
        />
        <motion.span
          aria-hidden="true"
          layoutId="menu-bar"
          transition={INDICATOR_SPRING}
          className={cn("absolute inset-y-0 left-0 -z-10 my-auto h-4 w-[3px] rounded-full", destructive ? "bg-destructive" : "bg-signal")}
        />
      </>
    ) : null,
  };
}
