/* ---------------- Photo hunt uploads ----------------
   Guests pick photos, optionally tag the day, and each photo goes up exactly as it is
   (original iPhone HEIC included) into the private Google Drive folder:
     1. /api/photos/start checks the first bytes and opens the upload; it returns an opaque ID.
     2. The file follows in 2 MiB pieces to /api/photos/chunk, one after another.
     3. After a dropped connection, the page asks how much Drive already has and carries on
        from there, using the same upload (and the same slot in the site's upload limit).
   A photo only shows as saved once Drive confirms the whole file; one failure never undoes
   the others. */
import { HEAD_BYTES, CHUNK_BYTES, MAX_FILES, sniff } from '../api/_photo-rules.js';

const AT_ONCE = 2;                                   // photos in flight at a time
const WAITS = [1000, 2000, 4000, 8000, 15000, 30000]; // pauses before resuming after a drop

const fmtSize = b => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b64 = bytes => btoa(String.fromCharCode(...bytes));

class UploadError extends Error {
  constructor(message, { permanent = false } = {}) { super(message); this.permanent = permanent; }
}

// One request. XMLHttpRequest because it reports upload progress.
function request(method, url, body, onProgress) {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open(method, url);
    if (typeof body === 'string') x.setRequestHeader('content-type', 'application/json');
    else if (body) x.setRequestHeader('content-type', 'application/octet-stream');
    if (onProgress) x.upload.onprogress = e => e.lengthComputable && onProgress(e.loaded / e.total);
    x.onload = () => {
      let data = {};
      try { data = JSON.parse(x.responseText); } catch { /* not JSON */ }
      resolve({ status: x.status, data });
    };
    x.onerror = x.ontimeout = x.onabort = () => reject(new Error('network'));
    x.timeout = 90000;
    x.send(body ?? null);
  });
}

// A reply that ends this attempt. 410: the upload expired, so the next try starts afresh.
function failure(it, { status, data }) {
  if (status === 410) it.upload = null;
  const permanent = status === 400 || status === 413 || status === 415;
  return new UploadError(String(data.error || 'Didn’t upload').replace(/\.$/, ''), { permanent });
}
const transient = status => status === 0 || status === 408 || status === 429 || status >= 500;

export function initPhotoUpload(root) {
  const $ = s => root.querySelector(s);
  const input = $('#upInput'), pick = $('#upPick'), panel = $('#upPanel'), list = $('#upList');
  const go = $('#upGo'), more = $('#upMore'), clear = $('#upClear'), status = $('#upStatus'), retryAll = $('#upRetryAll');
  let items = [];                // { id, file, state, pct, error, el, upload: { id, chunk } | null, sent }
  let running = false;

  const day = () => root.querySelector('input[name="upDay"]:checked')?.value || 'any-day';

  const render = (it) => {
    const label = {
      ready: 'Ready', uploading: `Uploading ${it.pct}%`, checking: 'Saving to the album…',
      saved: 'Saved', failed: it.error || 'Didn’t upload',
    }[it.state];
    it.el.dataset.state = it.state;
    it.el.querySelector('.up-state').textContent = label;
    it.el.querySelector('.up-bar i').style.width = `${it.state === 'saved' ? 100 : it.state === 'checking' ? 100 : it.pct}%`;
    it.el.querySelector('.up-retry').hidden = it.state !== 'failed' || it.permanent || running;
    it.el.querySelector('.up-remove').hidden = running || it.state === 'saved';
  };

  const summary = () => {
    const saved = items.filter(i => i.state === 'saved').length;
    const failed = items.filter(i => i.state === 'failed').length;
    const retryable = items.filter(i => i.state === 'failed' && !i.permanent).length;
    const waiting = items.filter(i => i.state === 'ready').length;
    go.hidden = running || waiting === 0;
    go.textContent = `Upload ${waiting} photo${waiting === 1 ? '' : 's'}`;
    retryAll.hidden = running || retryable < 2;
    more.hidden = running;
    clear.hidden = running || items.length === 0;
    panel.classList.toggle('busy', running);
    root.querySelectorAll('input[name="upDay"]').forEach(r => { r.disabled = running; });
    if (running) return;
    if (!items.length) { status.textContent = ''; return; }
    if (saved && !failed && !waiting) {
      status.dataset.tone = 'ok';
      status.textContent = `${saved} photo${saved === 1 ? '' : 's'} saved. Thank you for sharing!`;
    } else if (failed) {
      status.dataset.tone = 'warn';
      status.textContent = `${saved ? `${saved} saved, ` : ''}${failed} didn’t upload.${retryable ? ` Tap “Try again” to retry${retryable > 1 ? ' them' : ''}.` : ''}`;
    } else {
      status.dataset.tone = '';
      status.textContent = `${waiting} photo${waiting === 1 ? '' : 's'} ready. Tag a day if you like, then upload.`;
    }
  };

  // Photos are recognised by their first bytes: iPhone Safari may give HEIC a blank type.
  const add = async (files) => {
    const room = MAX_FILES - items.filter(i => i.state !== 'saved').length;
    const skipped = [];
    let n = 0;
    for (const file of [...files]) {
      if (n >= room) { skipped.push(`${file.name} (up to ${MAX_FILES} at a time)`); continue; }
      let kind = null;
      try { kind = sniff(new Uint8Array(await file.slice(0, HEAD_BYTES).arrayBuffer())); } catch { /* unreadable */ }
      if (!kind) { skipped.push(`${file.name} (not a photo: use JPEG, PNG, WebP or HEIC)`); continue; }
      n++;
      const it = { id: Math.random().toString(36).slice(2), file, state: 'ready', pct: 0, error: '', upload: null, sent: 0 };
      const li = document.createElement('li');
      li.className = 'up-item';
      const url = URL.createObjectURL(file);
      // The preview is a nicety: browsers that can't draw HEIC show the format instead.
      li.innerHTML = `
        <span class="up-thumb"><span class="up-ext">${kind.split('/')[1].toUpperCase()}</span><img alt="" src="${url}" onerror="this.remove()"></span>
        <span class="up-meta"><span class="up-name"></span><span class="up-sub"><span class="up-size">${fmtSize(file.size)}</span> · <span class="up-state"></span></span>
          <span class="up-bar" aria-hidden="true"><i></i></span></span>
        <button type="button" class="up-retry" hidden>Try again</button>
        <button type="button" class="up-remove" aria-label="Remove ${file.name.replace(/"/g, '')}">×</button>`;
      li.querySelector('.up-name').textContent = file.name;
      li.querySelector('.up-retry').addEventListener('click', () => { it.state = 'ready'; it.error = ''; run(); });
      li.querySelector('.up-remove').addEventListener('click', () => {
        items = items.filter(x => x !== it); li.remove(); URL.revokeObjectURL(url); summary();
        if (!items.length) panel.hidden = true;
      });
      it.el = li;
      list.append(li);
      items.push(it);
      render(it);
    }
    panel.hidden = items.length === 0;
    summary();
    if (skipped.length) {
      status.dataset.tone = 'warn';
      status.textContent = `Skipped: ${skipped.join(', ')}.`;
    }
  };

  const progress = (it, bytes, last) => {
    it.pct = Math.min(99, Math.round((bytes / it.file.size) * 100));
    if (last && bytes >= it.file.size) it.state = 'checking';
    render(it);
  };

  // Drive's answer: how many bytes it has acknowledged, or done.
  const apply = (it, data) => {
    if (data.done) { it.state = 'saved'; return; }
    if (!Number.isSafeInteger(data.received)) throw new UploadError('Didn’t upload');
    it.sent = data.received;
    progress(it, it.sent, false);
  };

  async function begin(it) {
    const head = new Uint8Array(await it.file.slice(0, HEAD_BYTES).arrayBuffer());
    const res = await request('POST', '/api/photos/start',
      JSON.stringify({ name: it.file.name, size: it.file.size, day: day(), head: b64(head) }));
    if (res.status !== 200 || !res.data.id) throw failure(it, res);
    it.upload = { id: res.data.id, chunk: res.data.chunk || CHUNK_BYTES };
    it.sent = 0;
  }

  // Ask how far this upload got; true if it can carry on.
  async function resync(it) {
    const res = await request('GET', `/api/photos/chunk?id=${it.upload.id}`);
    if (res.status === 200) { apply(it, res.data); return true; }
    if (transient(res.status)) return false;
    throw failure(it, res);
  }

  async function send(it) {
    it.state = 'uploading'; it.permanent = false; it.error = '';
    render(it);
    try {
      if (!it.upload) await begin(it);
      else await resync(it).catch(() => {});      // a retry carries on from where Drive got to
      let misses = 0;
      while (it.state !== 'saved') {
        const { id, chunk } = it.upload;
        const from = it.sent, to = Math.min(from + chunk, it.file.size), last = to === it.file.size;
        let res = null;
        try {
          res = await request('PUT', `/api/photos/chunk?id=${id}&offset=${from}`, it.file.slice(from, to),
            f => progress(it, from + f * (to - from), last));
        } catch { /* dropped: resume below */ }
        if (res?.status === 200) { apply(it, res.data); misses = 0; continue; }
        if (res && !transient(res.status)) throw failure(it, res);
        // Connection dropped or the server hiccuped: wait, ask Drive what it has, carry on.
        it.state = 'uploading'; render(it);
        let back = false;
        while (!back) {
          if (misses >= WAITS.length) throw new UploadError('Connection dropped');
          await sleep(WAITS[misses++]);
          back = await resync(it).catch(err => { if (err instanceof UploadError) throw err; return false; });
        }
      }
    } catch (err) {
      it.state = 'failed';
      it.permanent = Boolean(err?.permanent);
      const msg = String(err?.message || '');
      it.error = msg === 'network' ? 'Connection dropped' : msg || 'Didn’t upload';
    }
    render(it);
  }

  async function run() {
    if (running) return;
    running = true;
    items.forEach(render);
    summary();
    status.dataset.tone = '';
    status.textContent = 'Uploading… please keep this page open.';
    const queue = items.filter(i => i.state === 'ready');
    const worker = async () => { for (let it; (it = queue.shift());) await send(it); };
    await Promise.all(Array.from({ length: Math.min(AT_ONCE, queue.length) }, worker));
    running = false;
    items.forEach(render);
    summary();
  }

  pick.addEventListener('click', () => input.click());
  more.addEventListener('click', () => input.click());
  input.addEventListener('change', () => { add([...input.files]); input.value = ''; });
  go.addEventListener('click', run);
  retryAll.addEventListener('click', () => { items.forEach(i => { if (i.state === 'failed' && !i.permanent) { i.state = 'ready'; i.error = ''; } }); run(); });
  clear.addEventListener('click', () => {
    if (running) return;
    items.forEach(i => URL.revokeObjectURL(i.el.querySelector('img')?.src || ''));
    items = []; list.replaceChildren(); panel.hidden = true; summary();
  });
  addEventListener('beforeunload', e => { if (running) { e.preventDefault(); e.returnValue = ''; } });
}

