# Photo uploads (Moments → Upload photos)

Guests pick photos, optionally tag a day, and each photo is saved **exactly as it is**
(original iPhone HEIC/HEIF included) into the private Google Drive folder. Guests don't sign in
and never see Drive links, file IDs, session addresses or credentials.

## How it works

1. The browser checks the file's first bytes and calls `POST /api/photos/start` with the
   name, size, chosen day and those first 64 bytes.
2. The server:
   - checks the bytes are really a JPEG, PNG, WebP, HEIC or HEIF (Safari often gives HEIC a
     blank type, so the label is ignored)
   - checks the size limit (30 MiB by default)
   - **reserves one slot** in the site-wide limit in Redis
   - opens a Google Drive resumable upload in the right day folder
   - returns only an opaque upload ID. The Drive session address is kept in Redis.
3. The browser sends the original file in 2 MiB pieces, one after another, to
   `PUT /api/photos/chunk?id=…&offset=…`. The server passes each piece to Drive and replies
   with the number of bytes Drive has acknowledged.
4. If the connection drops, the browser asks `GET /api/photos/chunk?id=…`. Drive reports how
   much it already has, and the upload carries on from there. It keeps the same upload and the
   same slot.
5. A photo shows as **Saved** only when Drive confirms it stored the whole file at exactly the
   original size.

The day folders are found by name inside `GOOGLE_DRIVE_FOLDER_ID`: `24 Jan`, `25 Jan`,
`26 Jan`, or `Unsorted` when no day is picked.

### The upload limit

At most **40 new photo uploads across the whole site in any rolling 10 minutes**. The limit is
counted in Redis with one atomic step, so it holds across all Vercel instances.
- The 41st new upload gets HTTP 429 with a `Retry-After` header, and guests see "Lots of photos
  are arriving right now. Please try again in about N minutes."
- Pieces of an upload already started, and retries or resumes of it, don't take another slot.
- If Redis can't be reached, uploads stop with "Uploads are paused for a moment" (HTTP 503).
  They never go ahead unlimited.

## Environment variables (Vercel → Project → Settings → Environment Variables, Production)

| Name | What | Status |
|---|---|---|
| `GOOGLE_CLIENT_ID` | OAuth client | already set |
| `GOOGLE_CLIENT_SECRET` | OAuth client secret | already set |
| `GOOGLE_REFRESH_TOKEN` | OAuth refresh token for the Drive account | already set |
| `GOOGLE_DRIVE_FOLDER_ID` | the private folder that holds the four day folders | already set |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST URL, e.g. `https://xxxx.upstash.io` | **new** |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis REST token (read-write, not the read-only one) | **new** |
| `PHOTO_UPLOAD_MAX_MB` | optional: largest photo in MiB (default `30`) | optional |

If you connect Upstash through Vercel's Marketplace, it may create `KV_REST_API_URL` and
`KV_REST_API_TOKEN` instead. The code reads those too, so either pair works. Don't rename them.
If you chose a custom prefix when connecting, the names will differ: add the two names above
yourself with the same values.

All of these are read only by the functions in `api/`. None of them is bundled into the website
or written to the logs.

## Setting up Redis and redeploying

1. **Create the Redis database.** Use either route:
   - **Vercel dashboard:** open the project, then **Storage → Create Database → Upstash
     (Redis)**. Pick a region close to the functions (Washington, D.C. `iad1` is Vercel's
     default), connect it to the project, and tick **Production**. Vercel adds the
     `KV_REST_API_*` (or `UPSTASH_REDIS_REST_*`) variables for you.
   - **Upstash console:** at console.upstash.com, create a Redis database and copy the
     **REST URL** and **REST token** from its page. In Vercel, add them as
     `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` for **Production**.
2. (Optional) Add `PHOTO_UPLOAD_MAX_MB` if 30 MiB per photo should change.
3. **Redeploy.** Changed variables only reach new deployments. Either push a commit to `main`,
   or go to **Deployments**, open the ⋯ menu on the latest Production deployment, and choose
   **Redeploy**.
4. **Check it.** On the live site, upload one photo with the day set to "24 Jan" and one with no
   day. They should appear in the Drive folders `24 Jan` and `Unsorted`. Downloading one and
   comparing its size (or `md5`) with the original confirms the bytes are unchanged.

Without the Redis variables, the site still loads, but uploads say "Uploads aren't switched on
yet" (HTTP 503).

## Trying it locally

`npm run dev` runs the `api/` functions on the dev server. Put the same variables in
`.env.local` (ignored by git). Use a separate Upstash database for testing, so local uploads
don't use up the live site's limit.

## Notes

- **iPhones:** the file picker asks for `image/heic` and `image/heif` along with JPEG, PNG and
  WebP, so Safari can hand over original HEIC photos. iOS still decides in the end. If the
  guest picks "Most Compatible" in the picker's Options, it sends a JPEG.
- **Previews:** browsers that can't draw HEIC (most outside Apple) show the file type in place
  of a thumbnail. The upload is the same.
- **Unfinished uploads** can be resumed for 24 hours. After that, "Try again" starts a new
  upload, which takes a new slot.
- **Drive refresh token:** if the Google Cloud OAuth app is in "Testing" mode, refresh tokens
  expire after 7 days and uploads stop. Set the app to "In production" to avoid that.
