/* Shared state for photo uploads, in Upstash Redis (REST API), server side only.
   Reads UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN, or KV_REST_API_URL +
   KV_REST_API_TOKEN (the names Vercel's Upstash integration creates). Values are never logged.

   - The upload limit: 40 new photo uploads across the whole site in any rolling 10 minutes.
   - Each upload's record: its Drive session address, which never leaves the server. */

const env = () => ({
  url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN,
});

export class RedisError extends Error {
  constructor(kind, status) { super(`redis ${kind}${status ? ' ' + status : ''}`); this.kind = kind; this.status = status; }
}

export const redisConfigured = () => { const { url, token } = env(); return Boolean(url && token); };

export async function redis(...command) {
  const { url, token } = env();
  if (!url || !token) throw new RedisError('not-configured');
  let res;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify(command.map(String)),
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    throw new RedisError('unreachable');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data || data.error) throw new RedisError('command', res.status);
  return data.result;
}

/* ---------- the site-wide limit ---------- */
export const WINDOW_MS = 10 * 60 * 1000;
export const LIMIT = 40;
const SLOTS = 'iaminlove:photo-slots';

// Runs inside Redis as one step, so no two uploads can take the same last slot.
// Returns 0 when a slot was reserved, otherwise milliseconds until the oldest slot frees up.
const RESERVE = `
local key, now, window, limit, id = KEYS[1], tonumber(ARGV[1]), tonumber(ARGV[2]), tonumber(ARGV[3]), ARGV[4]
redis.call('ZREMRANGEBYSCORE', key, '-inf', now - window)
if redis.call('ZCARD', key) < limit then
  redis.call('ZADD', key, now, id)
  redis.call('PEXPIRE', key, window)
  return 0
end
local oldest = redis.call('ZRANGE', key, 0, 0, 'WITHSCORES')
return math.max(1, tonumber(oldest[2]) + window - now)`;

export async function reserveSlot(id) {
  return Number(await redis('EVAL', RESERVE, 1, SLOTS, Date.now(), WINDOW_MS, LIMIT, id));
}

// Only used when Drive couldn't open the session at all, so no upload took place.
export async function releaseSlot(id) {
  try { await redis('ZREM', SLOTS, id); } catch { /* it expires with the window anyway */ }
}

/* ---------- upload records ---------- */
const TTL = 24 * 60 * 60;   // seconds; an unfinished upload can be resumed for a day
const key = id => `iaminlove:upload:${id}`;

export const saveUpload = (id, record) => redis('SET', key(id), JSON.stringify(record), 'EX', TTL);
export const dropUpload = id => redis('DEL', key(id));
export async function loadUpload(id) {
  const raw = await redis('GET', key(id));
  return raw ? JSON.parse(raw) : null;
}
