import { motion } from "framer-motion";

/**
 * Full-viewport hero with "DRAFT BOX" title.
 * Scale and opacity are driven by parent via useScroll/useTransform.
 */
export function HeroSection({ style }) {
  return (
    <motion.section
      className="fixed inset-0 z-10 flex items-center justify-center bg-background pointer-events-none"
      style={{
        ...style,
      }}
      aria-hidden="true"
    >
      <h1
        className="font-[family-name:var(--font-manrope)] text-[clamp(3rem,12vw,8rem)] font-extrabold uppercase tracking-tighter text-foreground select-none"
        style={{ fontFamily: "'Manrope', sans-serif", fontWeight: 900 }}
      >
        DRAFT BOX
      </h1>
    </motion.section>
  );
}
