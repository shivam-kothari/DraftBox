import { motion } from "framer-motion";

/**
 * Wraps the main workspace content. Scale and opacity are driven by parent
 * via useScroll/useTransform for the scroll transition (0.8 → 1, fade in).
 */
export function WorkspaceSection({ style, children }) {
  return (
    <motion.section
      className="relative z-0 min-h-screen w-full origin-center snap-start"
      style={{
        ...style,
      }}
    >
      {children}
    </motion.section>
  );
}
