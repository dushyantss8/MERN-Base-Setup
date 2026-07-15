/** Placeholder for animation presets shared across pages */
export const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45 },
};

export const staggerContainer = {
  animate: { transition: { staggerChildren: 0.08 } },
};
