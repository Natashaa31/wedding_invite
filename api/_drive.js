/* Google Drive, server side only. Uploads guest photos (resumable, in pieces) into the existing subfolders of the
   private folder GOOGLE_DRIVE_FOLDER_ID, using the OAuth credentials in the Vercel
   environment. Nothing here is sent to guests, and credential values are never logged. */

const ENV = ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'GOOGLE_REFRESH_TOKEN', 'GOOGLE_DRIVE_FOLDER_ID'];
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const FILES_URL = 'https://www.googleapis.com/drive/v3/files';
const UPLOAD_URL = 'https://www.googleapis.com/upload/drive/v3/files';

export class DriveError extends Error {
  constructor(kind, status) { super(`drive ${kind}${status ? ' ' + status : ''}`); this.kind = kind; this.status = status; }
}

export const configured = () => ENV.every(k => process.env[k]);

// Access tokens last about an hour; keep one per warm function instance.
let access = { token: '', expires: 0 };
async function accessToken(force = false) {
  if (!force && access.token && Date.now() < access.expires - 60_000) return access.token;
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
      grant_type: 'refresh_token',
    }),
  });
  if (!res.ok) throw new DriveError('auth', res.status);
  const data = await res.json();
  if (!data.access_token) throw new DriveError('auth');
  access = { token: data.access_token, expires: Date.now() + (data.expires_in || 3600) * 1000 };
  return access.token;
}

// Calls Drive, refreshing the access token once if it was revoked or expired early.
async function drive(url, init = {}) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const token = await accessToken(attempt > 0);
    const res = await fetch(url, { ...init, headers: { ...init.headers, authorization: `Bearer ${token}` } });
    if (res.status !== 401) return res;
  }
  throw new DriveError('auth', 401);
}

// The day subfolders already exist; find each by name once per warm instance.
const folders = new Map();
async function subfolderId(name) {
  if (folders.has(name)) return folders.get(name);
  const q = (s) => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  const query = `'${q(process.env.GOOGLE_DRIVE_FOLDER_ID)}' in parents and name = '${q(name)}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
  const url = `${FILES_URL}?${new URLSearchParams({ q: query, fields: 'files(id,name)', pageSize: '5', supportsAllDrives: 'true', includeItemsFromAllDrives: 'true' })}`;
  const res = await drive(url);
  if (!res.ok) throw new DriveError('folder-lookup', res.status);
  const { files = [] } = await res.json();
  if (!files.length) throw new DriveError(`folder-missing "${name}"`);
  folders.set(name, files[0].id);
  return files[0].id;
}

/* ---------- resumable uploads ----------
   The browser never sees the session address or anything Drive returns. */

// Opens a Drive upload session for one photo; returns the session address (server side only).
export async function startUpload({ name, type, size, folder }) {
  const parent = await subfolderId(folder);
  const url = `${UPLOAD_URL}?uploadType=resumable&supportsAllDrives=true&fields=id,size`;
  const res = await drive(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json; charset=UTF-8',
      'x-upload-content-type': type,
      'x-upload-content-length': String(size),
    },
    body: JSON.stringify({ name, parents: [parent], mimeType: type }),
  });
  if (!res.ok) throw new DriveError('session', res.status);
  const session = res.headers.get('location');
  if (!session) throw new DriveError('session-no-location');
  return session;
}

// Sends one piece. Resolves with how many bytes Drive has acknowledged, or done once Drive
// has stored the whole photo at exactly the expected size.
export async function sendChunk(session, { bytes, offset, total }) {
  const res = await drive(session, {
    method: 'PUT',
    redirect: 'manual',
    headers: { 'content-range': `bytes ${offset}-${offset + bytes.length - 1}/${total}` },
    body: bytes,
  });
  return outcome(res, total);
}

// Asks Drive how much of the photo it already has (after a dropped connection).
export async function uploadStatus(session, total) {
  const res = await drive(session, {
    method: 'PUT',
    redirect: 'manual',
    headers: { 'content-range': `bytes */${total}` },
    body: '',
  });
  return outcome(res, total);
}

// Stops an upload that turned out not to be a photo; Drive discards what it had.
export async function cancelUpload(session) {
  try { await drive(session, { method: 'DELETE' }); } catch { /* the session expires anyway */ }
}

async function outcome(res, total) {
  if (res.status === 308) {
    const m = /bytes=0-(\d+)/.exec(res.headers.get('range') || '');
    return { received: m ? Number(m[1]) + 1 : 0 };
  }
  if (res.status === 200 || res.status === 201) {
    const file = await res.json().catch(() => ({}));
    let size = file.size;
    if (size == null && file.id) {
      const check = await drive(`${FILES_URL}/${encodeURIComponent(file.id)}?fields=size&supportsAllDrives=true`);
      if (check.ok) size = (await check.json()).size;
    }
    if (!file.id || Number(size) !== total) throw new DriveError('upload-unconfirmed');
    return { done: true };
  }
  if (res.status === 404 || res.status === 410) throw new DriveError('session-expired', res.status);
  throw new DriveError('upload', res.status);
}
