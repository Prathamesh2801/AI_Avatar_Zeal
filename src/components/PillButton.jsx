import { motion } from "framer-motion";

/**
 * The brand pill button. Sized in container units (see PageShell) so it scales
 * with the stage; `min-h-12` keeps it a comfortable touch target even on a
 * small stage.
 *
 * solid = primary action, ghost = outlined secondary, muted = quiet tertiary.
 */
export default function PillButton({
  children,
  variant = "solid",
  className = "",
  ...props
}) {
  const base =
    "relative inline-flex whitespace-nowrap items-center justify-center gap-[1.5cqw] w-full h-[6.5cqh] min-h-12 px-[6cqw] rounded-full font-extrabold italic uppercase tracking-wide text-[2.2cqh] transition-colors disabled:opacity-50 disabled:pointer-events-none [&_svg]:size-[2.6cqh]";

  const variants = {
    solid:
      "bg-brand text-white shadow-[0_0_4cqh_var(--color-brand-glow)] active:bg-brand-dark",
    ghost: "bg-transparent text-brand border-2 border-brand active:bg-brand/15",
    muted: "bg-white/10 text-brand-ink active:bg-white/20",
  };

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      className={`${base} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
