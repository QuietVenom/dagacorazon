/**
 * The frontier between the app's two layouts, for scripts. Styles use the
 * `desk:` and `max-desk:` variants, declared as `--breakpoint-desk` in
 * `app/globals.css`; a test keeps the two equal. Below the frontier a screen
 * shows its phone layout (a tablet included); from it, its desktop layout.
 * The height of the window never chooses the layout.
 */
export const DESK_MIN_WIDTH = "85.375rem";

/** Matches while the desktop layout is shown. */
export const DESKTOP_LAYOUT_QUERY = `(min-width: ${DESK_MIN_WIDTH})`;

/** Matches while the phone layout is shown. */
export const PHONE_LAYOUT_QUERY = `(width < ${DESK_MIN_WIDTH})`;
