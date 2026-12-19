// Adapted from useLayouts "Smooth Dropdown" (MIT) — https://uselayouts.com/docs/components/smooth-dropdown
import * as React from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { INDICATOR_SPRING } from "./menu-indicator";

const SHELL_SPRING = { type: "spring", damping: 26, stiffness: 340, mass: 0.8 };
const EASE_OUT_QUINT = [0.23, 1, 0.32, 1];

const ANCHORS = {
  "bottom-right": "top-0 right-0 origin-top-right",
  "bottom-left": "top-0 left-0 origin-top-left",
  "top-left": "bottom-0 left-0 origin-bottom-left",
  "top-right": "bottom-0 right-0 origin-bottom-right",
};

/**
 * A trigger that morphs into its own menu.
 * items: [{ id, label, icon, onSelect, href, destructive, active, hint } | { id, divider: true } | { id, heading }]
 * closedWidth="auto" sizes the closed shell to the trigger's natural width.
 * Needs room to grow and no overflow:hidden ancestor, or the morph clips.
 */
export default function SmoothDropdown({
  trigger,
  header,
  items,
  label = "Menu",
  closedWidth = 40,
  closedHeight = 40,
  openWidth = 220,
  placement = "bottom-right",
  className,
  triggerClassName,
}) {
  const [open, setOpen] = React.useState(false);
  const [hovered, setHovered] = React.useState(null);
  const [contentHeight, setContentHeight] = React.useState(0);
  const [autoWidth, setAutoWidth] = React.useState(0);
  const containerRef = React.useRef(null);
  const contentRef = React.useRef(null);
  const triggerRef = React.useRef(null);
  const measureRef = React.useRef(null);
  const menuId = React.useId();
  const isAuto = closedWidth === "auto";

  React.useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([entry]) => setContentHeight(entry.contentRect.height));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  React.useLayoutEffect(() => {
    const el = measureRef.current;
    if (!isAuto || !el) return undefined;
    const ro = new ResizeObserver(() => setAutoWidth(Math.ceil(el.getBoundingClientRect().width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [isAuto]);

  const close = React.useCallback((restoreFocus = true) => {
    setOpen(false);
    setHovered(null);
    if (restoreFocus) requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  React.useEffect(() => {
    if (!open) return undefined;
    const onPointer = (e) => {
      if (!containerRef.current?.contains(e.target)) close(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    const first = contentRef.current?.querySelector('[role="menuitem"]');
    const t = setTimeout(() => first?.focus({ preventScroll: true }), 120);
    return () => {
      clearTimeout(t);
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  const onMenuKeyDown = (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const rows = [...contentRef.current.querySelectorAll('[role="menuitem"]')];
    const i = rows.indexOf(document.activeElement);
    const next = e.key === "ArrowDown" ? (i + 1) % rows.length : (i - 1 + rows.length) % rows.length;
    rows[next]?.focus();
  };

  const select = (item) => {
    close(false);
    if (item.href) window.open(item.href, "_blank", "noopener,noreferrer");
    item.onSelect?.();
  };

  const shellWidth = isAuto ? autoWidth || 40 : closedWidth;
  const width = Math.max(openWidth, shellWidth);
  const openHeight = Math.max(closedHeight, Math.ceil(contentHeight));
  let rowIndex = 0;

  return (
    <div ref={containerRef} className={cn("relative shrink-0", className)} style={{ width: shellWidth, height: closedHeight }}>
      {isAuto && (
        <span ref={measureRef} aria-hidden="true" className={cn("pointer-events-none invisible absolute left-0 top-0 inline-flex whitespace-nowrap", triggerClassName)}>
          {trigger}
        </span>
      )}
      <motion.div
        initial={false}
        animate={{
          width: open ? width : shellWidth,
          height: open ? openHeight : closedHeight,
          "--dd-radius": open ? "14px" : "10px",
        }}
        transition={SHELL_SPRING}
        className={cn(
          "smooth-dd absolute z-50 overflow-hidden border",
          open
            ? "border-foreground/[0.12] bg-popover shadow-[var(--shadow-elev-3)]"
            : "border-transparent bg-transparent",
          ANCHORS[placement]
        )}
      >
        <motion.div
          initial={false}
          animate={{ opacity: open ? 0 : 1, scale: open ? 0.9 : 1 }}
          transition={{ duration: 0.15 }}
          className="absolute inset-0"
          style={{ pointerEvents: open ? "none" : "auto" }}
        >
          <button
            ref={triggerRef}
            type="button"
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={typeof trigger === "string" ? undefined : label}
            onClick={() => setOpen(true)}
            tabIndex={open ? -1 : 0}
            className={cn(
              "smooth-dd-trigger flex h-full w-full items-center whitespace-nowrap text-left transition-colors hover:bg-accent/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              triggerClassName
            )}
          >
            {trigger}
          </button>
        </motion.div>

        <div
          ref={contentRef}
          inert={!open}
          className={cn("absolute inset-x-0", placement.startsWith("top") ? "bottom-0" : "top-0")}
          style={{ width, pointerEvents: open ? "auto" : "none" }}
        >
          <motion.div
            initial={false}
            animate={{ opacity: open ? 1 : 0 }}
            transition={{ duration: 0.2, delay: open ? 0.08 : 0 }}
            className="p-1.5"
          >
            {header && <div className="px-2.5 pb-2 pt-1.5">{header}</div>}
            <ul id={menuId} role="menu" aria-label={label} className="flex flex-col gap-0.5" onKeyDown={onMenuKeyDown}>
              {items.map((item, index) => {
                if (item.divider) {
                  return (
                    <motion.li
                      key={item.id}
                      role="separator"
                      initial={false}
                      animate={{ opacity: open ? 1 : 0 }}
                      transition={{ delay: open ? 0.12 + index * 0.015 : 0 }}
                      className="-mx-1.5 my-1 h-px bg-border"
                    />
                  );
                }

                if (item.heading) {
                  return (
                    <li key={item.id} role="presentation" className="px-3 pb-1 pt-1.5 text-[11px] font-medium text-muted-foreground/80">
                      {item.heading}
                    </li>
                  );
                }

                const Icon = item.icon;
                const on = hovered === item.id;
                const delay = open ? 0.06 + rowIndex++ * 0.02 : 0;

                return (
                  <motion.li
                    key={item.id}
                    role="none"
                    initial={false}
                    animate={{ opacity: open ? 1 : 0, x: open ? 0 : 8 }}
                    transition={{ delay, duration: item.destructive ? 0.12 : 0.15, ease: EASE_OUT_QUINT }}
                  >
                    <button
                      type="button"
                      role="menuitem"
                      tabIndex={-1}
                      onClick={() => select(item)}
                      onMouseEnter={() => setHovered(item.id)}
                      onMouseLeave={() => setHovered(null)}
                      onFocus={() => setHovered(item.id)}
                      className={cn(
                        "relative isolate flex w-full items-center gap-3 rounded-lg py-2 pl-3 pr-2 text-left text-[13px] font-medium outline-none transition-colors duration-200",
                        item.destructive
                          ? on ? "text-destructive" : "text-muted-foreground"
                          : on || item.active ? "text-foreground" : "text-muted-foreground"
                      )}
                    >
                      {on && (
                        <motion.span
                          aria-hidden="true"
                          layoutId={`${menuId}-bg`}
                          transition={INDICATOR_SPRING}
                          className={cn("absolute inset-0 -z-10 rounded-lg", item.destructive ? "bg-destructive/12" : "bg-secondary")}
                        />
                      )}
                      {on && (
                        <motion.span
                          aria-hidden="true"
                          layoutId={`${menuId}-bar`}
                          transition={INDICATOR_SPRING}
                          className={cn("absolute inset-y-0 left-0 -z-10 my-auto h-5 w-[3px] rounded-full", item.destructive ? "bg-destructive" : "bg-signal")}
                        />
                      )}
                      {Icon && <Icon className={cn("size-4 shrink-0", item.active && "text-signal")} strokeWidth={1.75} aria-hidden="true" />}
                      <span className={cn("min-w-0 flex-1 truncate", item.mono && "font-mono text-[12.5px]")}>{item.label}</span>
                      {item.hint && <span className="shrink-0 text-xs font-normal text-muted-foreground/80">{item.hint}</span>}
                      {item.active && <Check className="size-3.5 shrink-0 text-signal" aria-hidden="true" />}
                      {item.href && <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground/70" aria-hidden="true" />}
                    </button>
                  </motion.li>
                );
              })}
            </ul>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
