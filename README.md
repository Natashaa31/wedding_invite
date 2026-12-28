# Isha & Aman: an interactive wedding invitation

**Live site:** https://aman-and-isha-wedding.vercel.app

A scroll-driven invitation website for a three-day wedding in Mechinagar, Nepal (24–26 January 2027). Guests open it from a link on their phones. It opens like a sealed paper invitation and then walks them through the couple's story, the six celebrations, the journey across the border, and a shared photo album.

Designed & built by **Natasha Agarwal**.

**Stack:** Vite · vanilla JavaScript · GSAP ScrollTrigger · Lenis smooth scroll · Canvas 2D · hand-written SVG · sharp (build-time images) · Vercel serverless functions · Google Drive API · Upstash Redis

No UI framework. The page is one HTML file, about 2,500 lines of JavaScript, and a single stylesheet.

---

## A tour of the page

Follow this order when you visit. Music starts with the invitation; the gold button at the top mutes it.

1. **The envelope.** A sealed invitation with a twine bow, a bouquet and pressed flowers. Tap the wax seal and the two paper flaps swing open, the bow unties, and a burst of dried petals drifts across the screen.
2. **The arch.** The couple's names inside a carved Rajput-style arch. You scroll *through* the arch into the garden behind it.
3. **The Road to Us.** A car carries the couple along a painted panorama as you scroll. Its wheels turn, the bride's dupatta ripples in the wind, and the car pulls up at the venue. Scroll back and the car reverses, wheels turning backwards. Stop scrolling and everything settles.
4. **The letter.** A welcome note and the arrival-day timeline.
5. **The celebrations.** Six events over three days. Each one tints the whole section in its own pastel as it comes into view. A day rail on the side, jump links on phones, and a one-minute wardrobe-planner video.
6. **Getting there.** A route line that draws itself from Siliguri across the border to the hotel, with border hours, accepted documents, the weather and a map link.
7. **Moments.** A photo carousel, a photo hunt with a prompt for each day, and **photo uploads**: guests add their own pictures straight into the couple's private Google Drive.
8. **The footer.** The couple's photo and the hashtag, under a shower of petals.

---

## What went into it

### The scroll-driven drive (`src/road.js`, `scripts/road-car.mjs`)

The car began as one flat illustration. A build script (`scripts/road-car.mjs`) cuts it into layers: the body, each wheel, and the dupatta. That lets each part move on its own.

- **The wheels roll; they don't just spin.** Each wheel's angle is the distance the car has travelled divided by that wheel's measured radius (`angle = distance / r`). The tyres never slide over the road at any speed, forwards or backwards. The two wheels have slightly different measured radii (151.6 px and 152.7 px), and each uses its own.
- **A motion profile, not a straight line.** The car speeds up, cruises and brakes on a trapezoid curve (16% accelerating, 26% braking), while the camera follows on its own eased curve. It feels like driving, not like a slider.
- **The dupatta is cloth, drawn in Canvas.** It is redrawn every frame as 2-pixel strips. Each strip is displaced by three layered sine waves plus a lift, weighted so the free end moves most (`w^1.5`) and the end tied to the car stays put. Its strength follows the car's real speed through an envelope: a 0.18 s attack and a 0.28 s release. When the car stops, the cloth settles in about a second and then snaps back exactly to the original artwork. It runs on its own animation loop, so it keeps settling after you stop scrolling.
- **A framing solver.** One layout function works out the scale, where the camera starts and ends, and where the car parks. It handles every screen shape, from a narrow phone held upright to a 21:9 ultrawide, so the car, the road sign and the venue are always in frame and never collide. In testing, tyres sat within 0.06 px of the road and wheel centres within 0.04 px on every screen size.
- **Reduced motion.** If a guest's phone asks for less motion (iOS Reduce Motion, Android "Remove animations", some battery savers), the drive is replaced by two still, captioned scenes. Nothing is lost; it just doesn't move.

### Performance: finding why phones lagged

Guests reported the page stuttering on phones. I profiled it in Chrome with the CPU throttled 4× to stand in for a mid-range phone, recording traces and CPU profiles while scrolling the whole page.

**The cause:** each celebration's pastel was faded in by animating two CSS custom properties on the document root. Registered, inherited custom properties re-style *every descendant* when they change: 2,442 elements, 20–75 ms each time, 152 times in one scroll. To make it worse, GSAP ScrollTrigger reads the scroll position on every frame, which forced each of those restyles to happen at once.

**The fix:** animate the colours only on the two elements that use them. I also:
- pre-render each petal sprite once into a small bitmap instead of re-rasterising an SVG every frame (Safari, so every iPhone, redraws SVG images on each draw call);
- animate the gold shimmer with `transform` instead of a property that forces repaint;
- drop the navigation bar's backdrop blur on touch screens.

| Throttled phone, full scroll | Before | After |
|---|---|---|
| Frames longer than 50 ms | ~80 | **3** |
| 95th-percentile frame time | 44 ms | **28 ms** |
| Full-page style recalculations | 152 | **1** |
| Time spent recalculating styles | 4.2 s | **0.56 s** |
| Time spent in scroll handlers | 4.8 s | **1.0 s** |

### Guest photo uploads (`api/`, `src/photo-upload.js`)

Guests pick photos, optionally tag a day, and each one is saved untouched (iPhone HEIC included) into a private Google Drive folder. There's no sign-in, and guests never see a Drive link, a file ID or any credential.

- **Real file checks.** The server checks a file's first bytes to confirm it really is a JPEG, PNG, WebP, HEIC or HEIF. It ignores the browser's label, because Safari often gives HEIC files a blank type.
- **Resumable uploads.** Files go up in 2 MiB pieces through a Google Drive resumable session. If a guest's connection drops at the venue, the upload carries on from the last piece Drive received. A photo shows as **Saved** only when Drive confirms it holds the whole file at exactly the original size.
- **A site-wide rate limit.** At most 40 new uploads in any rolling 10 minutes, counted in Redis in one atomic step so it holds across every serverless instance. If Redis can't be reached, uploads pause; they never run unlimited.
- **Secrets stay on the server.** Credentials are read only inside the Vercel functions. None are bundled into the site or written to logs.

Full details: [`docs/photo-uploads.md`](docs/photo-uploads.md).

### Smaller details

- **Fast first screen.** The opening screen paints in about 0.6–0.7 s. About 1.3 MB loads before the envelope is opened, and the rest loads as you scroll.
- **Images are built, not committed.** `scripts/prepare-assets.mjs` turns the source photos and illustrations in `artifacts/` into WebP in two widths, used with `srcset` so phones download the small ones. It skips files that are already up to date.
- **Hand-drawn SVG.** The arch, garden, florals, bow, seal and petals are generated in code (`src/art.js`, `src/invite-art.js`). A seeded random generator makes every visit draw exactly the same picture.
- **Music that behaves.** It's on by default, with a single mute control. It starts on the guest's first tap if the browser blocks autoplay, steps aside while the wardrobe video plays with sound, and remembers a mute across reloads.
- **A countdown that ages well.** "N days to go" before the wedding, "The celebrations are on" during it, and "Thank you for celebrating with us" afterwards.
- **All event details in one file** (`src/data.js`), so the family's schedule changes never touch layout code.

---

## Running it locally

```bash
npm install
npm run dev       # prepares images, then starts Vite on your network
npm run build     # production build into dist/
npm run preview   # serve the build
```

You need Node 20+. Photo uploads also need the environment variables listed in `docs/photo-uploads.md`; the rest of the site runs without them.

## Project layout

```
index.html              the whole page
src/main.js             page setup: envelope, hero, celebrations, travel, moments, countdown
src/road.js             the scroll-driven drive and the dupatta cloth
src/road-car-parts.js   measured wheel centres, radii and dupatta anchor for the car layers
src/shower.js           the petal shower (Canvas)
src/music.js            background music and its control
src/photo-upload.js     the guest upload flow in the browser
src/art.js, invite-art.js   generated SVG artwork
src/data.js             every date, place and event detail
src/styles.css          all styles
api/                    Vercel functions for uploads (Drive, Redis, file checks)
scripts/                build-time image and car-layer processing
```
