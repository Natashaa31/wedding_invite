/* Rules for guest photo uploads, shared by the browser (src/photo-upload.js) and the server
   routes (api/photos/*.js). Nothing secret lives here: this file is bundled into the site.
   Files in api/ that start with "_" are not routes. */

// The day a guest picks -> the existing subfolder (by name) inside GOOGLE_DRIVE_FOLDER_ID.
export const DAYS = {
  'jan-24': '24 Jan',
  'jan-25': '25 Jan',
  'jan-26': '26 Jan',
  'any-day': 'Unsorted',
};

// Photos only, stored in Drive exactly as sent: original iPhone HEIC/HEIF included.
export const TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
  'image/heif': 'heif',
};

// Photos travel in 2 MiB pieces (Drive wants multiples of 256 KiB, and each request has to
// stay under Vercel's 4.5 MB body limit). The total size limit is set on the server.
export const CHUNK_BYTES = 2 * 1024 * 1024;
export const CHUNK_UNIT = 256 * 1024;
export const HEAD_BYTES = 64;    // first bytes, sent ahead so the server can check what the file is
export const MIN_BYTES = 100;
export const MAX_FILES = 20;     // per batch, in the browser

/* What a file really is, from its first bytes (not its name or what the browser says:
   iPhone Safari often labels HEIC photos with a blank or generic type). */
export function sniff(b) {
  if (!b || b.length < 12) return null;
  const ascii = (from, to) => String.fromCharCode(...b.slice(from, to));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b[0] === 0x89 && ascii(1, 4) === 'PNG') return 'image/png';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
  if (ascii(4, 8) === 'ftyp' && /^(heic|heix|hevc|hevx|heim|heis)$/.test(ascii(8, 12))) return 'image/heic';
  if (ascii(4, 8) === 'ftyp' && /^(mif1|msf1)$/.test(ascii(8, 12))) return 'image/heif';
  return null;
}
