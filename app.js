'use strict';

const el = id => document.getElementById(id);
const storageKey = 'webLightbox.language';
const SCHEMA_VERSION = 1;
const language = el('language');
const dialog = document.querySelector('dialog');
const plate = el('plate');
let picture = el('picture');
const unit = el('unit');
const unlock = el('unlock');
const expand = el('expand');
const root = document.documentElement;
const light = el('light');
const recovery = el('recovery');
function showRecovery() {
  if (!recovery) return;
  const text = el('recoveryText');
  if (text && t?.errorTitle) text.textContent = t.errorTitle;
  recovery.hidden = false;
}
window.addEventListener('error', event => {
  if (typeof event.message === 'string' && event.message.startsWith('ResizeObserver loop')) return;
  showRecovery();
});
window.addEventListener('unhandledrejection', event => {
  if (event.reason?.name === 'AbortError') return;
  showRecovery();
});
el('recoveryReset')?.addEventListener('click', () => {
  try { localStorage.removeItem(storageKey); } catch {}
  location.reload();
});
el('recoveryReload')?.addEventListener('click', () => location.reload());
function readStoredLanguage() {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    const direct = matchLanguage(raw);
    if (direct) return direct;
    if (raw.trim().startsWith('{')) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.schemaVersion === SCHEMA_VERSION && typeof parsed.language === 'string') {
        return matchLanguage(parsed.language);
      }
    }
  } catch {}
  return null;
}
function writeStoredLanguage(value) {
  try {
    if (value) localStorage.setItem(storageKey, JSON.stringify({ schemaVersion: SCHEMA_VERSION, language: value }));
    else localStorage.removeItem(storageKey);
  } catch {}
}
let t, locked = false;
let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
choice ||= readStoredLanguage();
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name,code));

function renderRich(node, text) {
  if (!text || !text.includes('**')) { node.textContent = text || ''; return; }
  node.replaceChildren();
  const parts = text.split(/\*\*([^*]+)\*\*/g);
  for (let i = 0; i < parts.length; i++) {
    if (!parts[i]) continue;
    if (i % 2 === 1) {
      const strong = document.createElement('strong');
      strong.textContent = parts[i];
      node.append(strong);
    } else node.append(parts[i]);
  }
}

function translate() {
  const code = choice || detectLanguage(navigator.languages, navigator.language);
  t = messages[code];
  root.lang = code;
  updateInstallName(code);
  const brand = el('brand');
  if (brand) brand.textContent = homeNames[code];
  root.dir = code === 'ar' ? 'rtl' : 'ltr';
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  el('current').textContent = t.name;
  for (const node of document.querySelectorAll('[data-label]')) {
    node.title = t[node.dataset.label];
    node.setAttribute('aria-label', node.title);
  }
  for (const node of document.querySelectorAll('[data-text]')) renderRich(node, t[node.dataset.text]);
}
language.onchange = () => {
  choice = matchLanguage(language.value);
  writeStoredLanguage(choice);
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null,'',url);
  }
  translate();
};
window.addEventListener('languagechange',()=>{ if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();
const shareBtn = el('share');
const shareStatus = el('shareStatus');
const shareToast = el('shareToast');
let shareDismiss;
function showShareToast(key) {
  clearTimeout(shareDismiss);
  if (!shareToast) return;
  if (!key) {
    shareToast.classList.remove('visible');
    return;
  }
  shareToast.dataset.text = key;
  shareToast.textContent = t[key];
  shareToast.classList.add('visible');
  shareDismiss = setTimeout(() => shareToast.classList.remove('visible'), 1800);
}
function showShareFallback(url) {
  if (!shareStatus) return;
  shareStatus.replaceChildren();
  const label = document.createElement('span');
  label.dataset.text = 'shareFallback';
  label.textContent = t.shareFallback;
  const field = document.createElement('input');
  field.type = 'text';
  field.readOnly = true;
  field.className = 'share-url';
  field.dir = 'ltr';
  field.value = url;
  field.setAttribute('aria-label', t.shareFallback);
  field.onclick = () => field.select();
  shareStatus.append(label, field);
}
dialog.addEventListener('close', () => {
  showShareToast('');
  if (shareStatus) shareStatus.replaceChildren();
});
if (shareBtn) {
  shareBtn.onclick = async () => {
    const code = choice || detectLanguage(navigator.languages, navigator.language);
    const url = 'https://peterkuo.github.io/lightbox/' + (choice ? '?lang=' + encodeURIComponent(choice) : '');
    if (shareStatus) shareStatus.replaceChildren();
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: homeNames[code], url });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      showShareToast('shareCopied');
    } catch {
      showShareFallback(url);
    }
  };
}
translate();

let dismiss, expireCallback;
function notify(message, options = {}) {
  clearTimeout(dismiss);
  const prevExpire = expireCallback;
  expireCallback = null;
  if (prevExpire && !options.skipPrevExpire) prevExpire();
  const box = el('notice');
  box.hidden = !message;
  box.classList.toggle('has-action', Boolean(message && options.actionLabel && options.onAction));
  box.replaceChildren();
  if (!message) return;
  const label = document.createElement('span');
  label.textContent = message;
  box.append(label);
  if (options.actionLabel && options.onAction) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'notice-action';
    btn.textContent = options.actionLabel;
    btn.onclick = () => {
      const action = options.onAction;
      expireCallback = null;
      notify('', { skipPrevExpire: true });
      action();
    };
    box.append(btn);
  }
  expireCallback = options.onExpire || null;
  dismiss = setTimeout(() => notify(''), options.duration ?? 3500);
}
function dim() {
  const value = light.valueAsNumber;
  const shade = value + '%';
  root.style.setProperty('--shade', shade);
  root.style.setProperty('--paper', 'rgb(' + [shade, shade, shade].join(',') + ')');
  light.style.setProperty('--fill', ((value - 10) / 90 * 100) + '%');
  el('percent').textContent = shade;
  light.setAttribute('aria-valuetext', shade);
}
light.oninput = dim;
light.onchange = () => { if (+light.value === 100) notify(t.device); };
dim();

expand.hidden = !document.fullscreenEnabled;
expand.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await root.requestFullscreen();
  } catch { notify(t.unavailable); }
};
document.onfullscreenchange = () => {
  const full = Boolean(document.fullscreenElement);
  expand.setAttribute('aria-pressed', String(full));
  el('corners').setAttribute('d', full
    ? 'M9 4v5H4m16 0h-5V4m0 16v-5h5m-16 0h5v5'
    : 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5');
};

// Keep the plate in the layout while locked. Its center is the origin for
// both pointer gestures and rendering, even when the surrounding bezel fades.
const points = new Map();
const view = { x: 0, y: 0, zoom: 1, turn: 0 };
const clamp = (n, limit) => Math.min(limit, Math.max(-limit, n));
function draw() {
  if (picture.hidden) return;
  const w = plate.clientWidth, h = plate.clientHeight;
  if (!w || !h) return;
  const sideways = view.turn % 2;
  const iw = sideways ? picture.height : picture.width;
  const ih = sideways ? picture.width : picture.height;
  const scale = view.zoom * Math.min(w / iw, h / ih);
  view.x = clamp(view.x, Math.max(w + iw * scale - 96, 0) / 2);
  view.y = clamp(view.y, Math.max(h + ih * scale - 96, 0) / 2);
  picture.style.transform = 'translate(-50%, -50%) translate(' + view.x + 'px,' + view.y +
    'px) rotate(' + view.turn * 90 + 'deg) scale(' + scale + ')';
}
function fit() {
  Object.assign(view, { x: 0, y: 0, zoom: 1 });
  draw();
}
function zoom(factor, x = 0, y = 0) {
  const next = Math.max(.15, Math.min(12, view.zoom * factor));
  view.x = x + (view.x - x) * next / view.zoom;
  view.y = y + (view.y - y) * next / view.zoom;
  view.zoom = next;
  draw();
}
new ResizeObserver(draw).observe(plate);
el('fit').onclick = fit;
el('rotate').onclick = () => {
  view.turn = (view.turn + 1) % 4;
  const nextX = -view.y;
  const nextY = view.x;
  view.x = nextX;
  view.y = nextY;
  draw();
};
el('more').onclick = () => zoom(1.2);
el('less').onclick = () => zoom(1 / 1.2);
plate.ondblclick = () => { if (!locked && !picture.hidden) fit(); };

let revision = 0;
let removedSnapshot = null;
function clearRemovedSnapshot() {
  if (!removedSnapshot) return;
  removedSnapshot.canvas.width = removedSnapshot.canvas.height = 0;
  removedSnapshot = null;
}
function restoreRemoved() {
  if (locked || !removedSnapshot) return;
  const snap = removedSnapshot;
  removedSnapshot = null;
  revision++;
  picture.replaceWith(snap.canvas);
  picture = snap.canvas;
  Object.assign(view, snap.view);
  picture.hidden = el('edit').hidden = false;
  points.clear();
  draw();
  picture.focus({ preventScroll: true });
}
el('remove').onclick = () => {
  if (picture.hidden) return;
  revision++;
  clearRemovedSnapshot();
  const hadImage = picture.width > 0 && picture.height > 0;
  if (hadImage) {
    const savedCanvas = picture;
    const fresh = picture.cloneNode(false);
    fresh.width = fresh.height = 0;
    savedCanvas.replaceWith(fresh);
    picture = fresh;
    removedSnapshot = { canvas: savedCanvas, view: { ...view } };
  } else {
    picture.width = picture.height = 0;
  }
  picture.hidden = el('edit').hidden = true;
  points.clear();
  el('choose').focus();
  if (hadImage) {
    notify(t.cleared, {
      duration: 4000,
      actionLabel: t.undo,
      onAction: restoreRemoved,
      onExpire: clearRemovedSnapshot
    });
  }
};
el('choose').onclick = () => el('file').click();
async function loadImageFile(file) {
  if (!file || locked) return;
  const request = ++revision;
  const url = URL.createObjectURL(file);
  try {
    if (file.type.includes('svg') || /\.svgz?$/i.test(file.name)) throw Error();
    const image = new Image();
    image.setAttribute('src', url);
    await image.decode();
    if (locked || request !== revision) return;
    if (!image.naturalWidth || !image.naturalHeight) throw Error();
    // Snapshot a single frame and cap canvas memory on high-resolution phones.
    const ratio = Math.min(1, 4096 / Math.max(image.naturalWidth, image.naturalHeight));
    const buffer = picture.cloneNode(false);
    buffer.width = Math.max(1, Math.round(image.naturalWidth * ratio));
    buffer.height = Math.max(1, Math.round(image.naturalHeight * ratio));
    const ctx = buffer.getContext('2d');
    if (!ctx) throw Error();
    ctx.drawImage(image, 0, 0, buffer.width, buffer.height);
    clearRemovedSnapshot();
    picture.replaceWith(buffer);
    picture.width = 0;
    picture = buffer;
    picture.hidden = el('edit').hidden = false;
    points.clear();
    view.turn = 0;
    fit();
    notify('');
  } catch {
    if (request === revision && !locked) notify(t.invalid);
  } finally { URL.revokeObjectURL(url); }
}
el('file').onchange = async event => {
  const file = event.target.files[0];
  event.target.value = '';
  await loadImageFile(file);
};
let dragDepth = 0;
const hasFiles = event => Array.from(event.dataTransfer?.types || []).includes('Files');
window.addEventListener('dragover', event => {
  if (hasFiles(event)) event.preventDefault();
});
window.addEventListener('drop', event => {
  if (hasFiles(event)) event.preventDefault();
});
plate.addEventListener('dragenter', event => {
  if (locked || dialog.open || !hasFiles(event)) return;
  event.preventDefault();
  dragDepth++;
  plate.classList.add('dropping');
});
plate.addEventListener('dragover', event => {
  if (locked || dialog.open || !hasFiles(event)) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'copy';
  plate.classList.add('dropping');
});
plate.addEventListener('dragleave', () => {
  if (dragDepth > 0) dragDepth--;
  if (dragDepth === 0) plate.classList.remove('dropping');
});
plate.addEventListener('drop', event => {
  dragDepth = 0;
  plate.classList.remove('dropping');
  if (locked || dialog.open) return;
  event.preventDefault();
  const file = event.dataTransfer?.files?.[0];
  if (file) loadImageFile(file);
});

function gesture() {
  const [a, b = a] = points.values();
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, span: Math.hypot(a.x-b.x,a.y-b.y) };
}
function relative(event) {
  const r = plate.getBoundingClientRect();
  return { x:event.clientX-r.left-r.width/2, y:event.clientY-r.top-r.height/2 };
}
plate.onpointerdown = event => {
  if (locked || picture.hidden || event.button || points.size >= 2) return;
  plate.setPointerCapture(event.pointerId);
  points.set(event.pointerId, relative(event));
};
plate.onpointermove = event => {
  if (!points.has(event.pointerId) || locked) return;
  const before = gesture();
  points.set(event.pointerId, relative(event));
  const now = gesture();
  view.x += now.x - before.x;
  view.y += now.y - before.y;
  zoom(before.span > 2 ? now.span / before.span : 1, now.x, now.y);
};
plate.onpointerup = plate.onpointercancel = plate.onlostpointercapture =
  event => points.delete(event.pointerId);
plate.onwheel = event => {
  if (locked || picture.hidden || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  const { x, y } = relative(event);
  zoom(Math.exp(-event.deltaY * .002), x, y);
};

// Screen wake is best effort. Release late grants after an unlock or tab switch.
let wake, generation = 0;
async function keepAwake() {
  const token = ++generation;
  if (!locked || document.hidden) {
    wake?.release().catch(() => {});
    wake = null;
    return;
  }
  try {
    const lease = await navigator.wakeLock.request('screen');
    if (generation !== token) { await lease.release(); return; }
    wake = lease;
    lease.onrelease = () => {
      if (wake !== lease) return;
      wake = null;
      if (locked && !document.hidden) notify(t.hold + ' · ' + t.sleep);
    };
  } catch {
    if (generation === token) notify(t.hold + ' · ' + t.sleep);
  }
}
document.addEventListener('visibilitychange', keepAwake);
function setLock(next) {
  cancelHold();
  dragDepth = 0;
  plate.classList.remove('dropping');
  locked = next;
  revision++;
  points.clear();
  root.classList.toggle('locked', locked);
  unit.inert = locked;
  unlock.hidden = !locked;
  notify(locked ? t.hold : '');
  (locked ? unlock : el('lock')).focus({ preventScroll:true });
  keepAwake();
}
el('lock').onclick = () => setLock(true);
let holdTimer;
function cancelHold() {
  clearTimeout(holdTimer);
  unlock.classList.remove('holding');
}
unlock.onpointerdown = event => {
  if (event.button || !event.isPrimary) return;
  unlock.setPointerCapture(event.pointerId);
  unlock.classList.add('holding');
  holdTimer = setTimeout(() => setLock(false), 1000);
};
unlock.onpointermove = event => {
  if (!unlock.hasPointerCapture(event.pointerId)) return;
  const r = unlock.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) cancelHold();
};
unlock.onpointerup = unlock.onpointercancel = unlock.onlostpointercapture = cancelHold;
unlock.oncontextmenu = event => event.preventDefault();
unlock.onclick = event => {
  if (!locked) return;
  if (event.detail === 0) setLock(false);
  else notify(t.hold);
};
window.addEventListener('blur', cancelHold);
document.addEventListener('keydown', event => {
  if (locked && event.key === 'Escape') {
    setLock(false);
    return;
  }
  if (locked || dialog.open || event.ctrlKey || event.metaKey || event.altKey) return;
  const tag = event.target?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.target?.isContentEditable) return;
  if (event.key === '?') {
    event.preventDefault();
    dialog.showModal();
    return;
  }
  const delta = { ArrowUp:[0,-1], ArrowDown:[0,1], ArrowLeft:[-1,0], ArrowRight:[1,0] }[event.key];
  if (delta && !picture.hidden) {
    event.preventDefault();
    const step = event.shiftKey ? 10 : 1;
    view.x += delta[0] * step;
    view.y += delta[1] * step;
    draw();
  }
});
