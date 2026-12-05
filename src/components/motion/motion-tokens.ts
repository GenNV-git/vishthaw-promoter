/* ============================================================
   MOTION-GLOBAL
   One timing system shared by INF-SECTION, WHY-VISHTHAW-SECTION and
   PROCESS-SECTION, so the three read as one art-directed piece.
   ============================================================ */
export const EASE = [0.22, 1, 0.36, 1] as const;

export const MOTION_GLOBAL = {
  heading: 0.8, // masked heading reveal (s)
  card: 0.62, // card / block reveal
  icon: 0.5, // icon line drawing
  hover: 0.3, // hover transitions
  stagger: 0.1, // between siblings
  ease: EASE,
} as const;

/* ============================================================
   RESPONSIVE-GLOBAL
   Same breakpoints as Tailwind's sm / lg.
   ============================================================ */
export const RESPONSIVE_GLOBAL = { tablet: 640, desktop: 1024 } as const;
export const DESKTOP_QUERY = `(min-width: ${RESPONSIVE_GLOBAL.desktop}px)`;
