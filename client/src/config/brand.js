/**
 * Single source of truth for the product name and tagline.
 * Change the brand here — every page reads from this file instead of
 * hard-coding the name, so a future rename touches one line, not forty.
 */
export const APP_NAME = 'RentIt';
export const APP_NAME_PARTS = ['Rent', 'It']; // used where the two halves get different styling
export const TAGLINE = 'Borrow more, own less.';
export const DESCRIPTION =
  'RentIt is a rental marketplace — borrow cameras, tools, bikes and more from people nearby, by the day.';

// Display-only — just drives the sign-in page copy. The actual restriction
// is enforced server-side (ALLOWED_EMAIL_DOMAIN in server/.env), so changing
// this alone does not change who can sign in.
export const CAMPUS_EMAIL_DOMAIN = 'dau.ac.in';
