import { motion } from "framer-motion";

export function ConsoleHeader({
  eyebrow,
  title,
  description,
  badge,
  actions,
  monoTitle = false,
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col gap-4 pb-2 sm:flex-row sm:items-end sm:justify-between"
    >
      <div className="min-w-0">
        {eyebrow && <p className="mb-1.5 text-xs font-medium text-muted-foreground">{eyebrow}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <h1
            className={`${
              monoTitle ? "break-all font-mono tracking-[-0.03em]" : "font-sans tracking-[-0.03em]"
            } text-2xl font-semibold leading-[1.15] text-foreground sm:text-[28px]`}
          >
            {title}
          </h1>
          {badge}
        </div>
        {description && (
          <p className="mt-1.5 max-w-2xl text-pretty text-[13px] leading-relaxed text-muted-foreground">{description}</p>
        )}
      </div>

      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </motion.section>
  );
}
