/* PUT /api/photos/chunk?id=…&offset=…   body: the next piece of the photo (≤ 2 MiB)
   GET /api/photos/chunk?id=…              how much Drive already has, to resume after a drop
   Both reply { received } (bytes Drive has acknowledged) or { done: true } once Drive has
   stored the whole photo at exactly its size. 410 means the upload expired: start again. */
import { CHUNK_BYTES, CHUNK_UNIT } from '../_photo-rules.js';
import { configured, sendChunk, uploadStatus, cancelUpload } from '../_drive.js';
import { redisConfigured, loadUpload, saveUpload, dropUpload } from '../_redis.js';
import { json, MSG, logFailure, UPLOAD_ID } from '../_http.js';

async function find(request) {
  if (!configured() || !redisConfigured()) return { reply: json({ error: MSG.off }, 503) };
  const params = new URL(request.url).searchParams;
  const id = params.get('id') || '';
  if (!UPLOAD_ID.test(id)) return { reply: json({ error: MSG.expired, restart: true }, 410) };
  let record;
  try { record = await loadUpload(id); } catch (err) { logFailure('loading upload', err); return { reply: json({ error: MSG.paused }, 503) }; }
  if (!record) return { reply: json({ error: MSG.expired, restart: true }, 410) };
  return { id, record, params };
}

// Turns Drive's answer into the guest's reply; on completion the session address is dropped.
async function reply(id, record, work) {
  let result;
  try {
    result = await work();
  } catch (err) {
    if (err?.kind === 'session-expired') {
      await dropUpload(id).catch(() => {});
      return json({ error: MSG.expired, restart: true }, 410);
    }
    logFailure('sending to Drive', err);
    return json({ error: MSG.drive }, 502);
  }
  if (result.done) {
    try { await saveUpload(id, { done: true, total: record.total }); } catch { /* the reply below still tells the truth */ }
    return json({ done: true });
  }
  return json({ received: result.received });
}

export async function GET(request) {
  const { reply: early, id, record } = await find(request);
  if (early) return early;
  if (record.done) return json({ done: true });
  return reply(id, record, () => uploadStatus(record.session, record.total));
}

export async function PUT(request) {
  const { reply: early, id, record, params } = await find(request);
  if (early) return early;
  if (record.done) return json({ done: true });

  const { total } = record;
  const offset = Number(params.get('offset'));
  if (!Number.isSafeInteger(offset) || offset < 0 || offset >= total) return json({ error: MSG.bad }, 400);
  if (Number(request.headers.get('content-length') || 0) > CHUNK_BYTES) return json({ error: MSG.bad }, 413);

  let bytes;
  try { bytes = new Uint8Array(await request.arrayBuffer()); } catch { return json({ error: MSG.bad }, 400); }
  const end = offset + bytes.length;
  const last = end === total;
  if (!bytes.length || bytes.length > CHUNK_BYTES || end > total || (!last && bytes.length % CHUNK_UNIT)) {
    return json({ error: MSG.bad }, 400);
  }

  // The first piece must start with exactly the bytes that were checked when the upload began.
  if (offset === 0) {
    const head = Buffer.from(record.head, 'base64');
    if (!Buffer.from(bytes.subarray(0, head.length)).equals(head)) {
      await cancelUpload(record.session);
      await dropUpload(id).catch(() => {});
      return json({ error: MSG.unsupported }, 415);
    }
  }

  return reply(id, record, () => sendChunk(record.session, { bytes, offset, total }));
}
