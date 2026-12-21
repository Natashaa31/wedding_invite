/* Small shared pieces for the photo routes. Guest-facing replies carry only plain messages:
   never Drive links, file or session IDs, or anything from the environment. */
export const json = (data, status = 200, headers = {}) =>
  Response.json(data, { status, headers: { 'cache-control': 'no-store', ...headers } });

export const MSG = {
  off: 'Uploads aren’t switched on yet. Please try again later.',
  paused: 'Uploads are paused for a moment. Please try again shortly.',
  unsupported: 'That file isn’t a photo we can take. Please choose a JPEG, PNG, WebP or HEIC photo.',
  drive: 'We couldn’t save that photo just now. Please try again.',
  expired: 'This upload timed out. Tap “Try again” to send the photo again.',
  bad: 'Something went wrong sending that photo. Please try again.',
};

// The kind of failure and an HTTP status only: never tokens, addresses or response bodies.
export const logFailure = (what, err) => console.error(`Photo upload: ${what} failed:`, err?.kind || 'unknown', err?.status || '');

export const UPLOAD_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
