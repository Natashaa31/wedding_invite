/* POST /api/photos/start   { name, size, day, head }   (head = the file's first bytes, base64)
   Checks the photo is a real image and within the size limit, takes one of the site's
   40-per-10-minutes upload slots, and opens a resumable upload in the private Drive folder.
   Replies { id, chunk }: an opaque upload ID and the piece size. The Drive session address
   stays in Redis, on the server. */
import { DAYS, TYPES, HEAD_BYTES, MIN_BYTES, CHUNK_BYTES, sniff } from '../_photo-rules.js';
import { configured, startUpload } from '../_drive.js';
import { redisConfigured, reserveSlot, releaseSlot, saveUpload } from '../_redis.js';
import { json, MSG, logFailure } from '../_http.js';

// Largest photo accepted, in MiB. Set PHOTO_UPLOAD_MAX_MB in Vercel to change it.
const maxBytes = () => {
  const mb = Number(process.env.PHOTO_UPLOAD_MAX_MB);
  return (mb > 0 && mb <= 1024 ? mb : 30) * 1024 * 1024;
};

const slug = s => s.toLowerCase().replace(/\.[^.]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'photo';

export async function POST(request) {
  if (!configured() || !redisConfigured()) {
    console.error('Photo uploads: Google Drive or Redis environment variables are missing.');
    return json({ error: MSG.off }, 503);
  }

  if (Number(request.headers.get('content-length') || 0) > 4096) return json({ error: MSG.bad }, 400);
  let body;
  try { body = await request.json(); } catch { return json({ error: MSG.bad }, 400); }
  const { name = 'photo', size, day = 'any-day', head = '' } = body || {};

  if (!DAYS[day]) return json({ error: 'Please choose a wedding day, or none.' }, 400);
  if (!Number.isSafeInteger(size) || size < MIN_BYTES) return json({ error: MSG.unsupported }, 415);
  const max = maxBytes();
  if (size > max) {
    return json({ error: `That photo is over ${Math.round(max / 1048576)} MB, which is more than we can take. Please choose a smaller copy.` }, 413);
  }

  // Trust the bytes, not the name or the browser's label.
  let first;
  try { first = Uint8Array.from(Buffer.from(String(head), 'base64')); } catch { first = new Uint8Array(); }
  const type = first.length === Math.min(HEAD_BYTES, size) ? sniff(first) : null;
  if (!type) return json({ error: MSG.unsupported }, 415);

  // One slot per new upload, taken before Drive is asked for anything. Pieces and retries of
  // this upload reuse it. If Redis can't be reached, uploads wait rather than skip the limit.
  const id = crypto.randomUUID();
  let wait;
  try { wait = await reserveSlot(id); } catch (err) { logFailure('limit check', err); return json({ error: MSG.paused }, 503); }
  if (wait > 0) {
    const secs = Math.ceil(wait / 1000);
    const mins = Math.max(1, Math.ceil(secs / 60));
    return json({ error: `Lots of photos are arriving right now. Please try again in about ${mins} minute${mins === 1 ? '' : 's'}.` },
      429, { 'retry-after': String(secs) });
  }

  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);
  const fileName = `${stamp}-${slug(String(name))}-${id.slice(0, 6)}.${TYPES[type]}`;

  let session;
  try {
    session = await startUpload({ name: fileName, type, size, folder: DAYS[day] });
  } catch (err) {
    logFailure('Drive session', err);
    await releaseSlot(id);     // nothing was uploaded, so the slot goes back
    return json({ error: MSG.drive }, 502);
  }

  try {
    await saveUpload(id, { session, total: size, head: Buffer.from(first).toString('base64') });
  } catch (err) {
    logFailure('saving upload record', err);
    return json({ error: MSG.paused }, 503);
  }
  return json({ id, chunk: CHUNK_BYTES });
}
