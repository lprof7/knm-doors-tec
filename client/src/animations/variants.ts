export const fadeUpVariant = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
};

export const cardHoverVariant = {
  rest: { scale: 1, boxShadow: '0 2px 8px rgba(0,0,0,0.12)' },
  hover: { scale: 1.02, boxShadow: '0 8px 32px rgba(196,154,60,0.25)' },
};

export const pageTransition = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.35, ease: 'easeOut' },
};
