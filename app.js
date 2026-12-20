/* CheStudio: local, dependency-free progressive enhancement. */
import { halls, dresses, projects, rates, contacts } from './content.js';

const $ = id => document.getElementById(id);
const el = (tag, cls, value) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (value != null) node.textContent = String(value);
  return node;
};
const setText = (node, value) => { if (node) node.textContent = value ?? ''; };
const button = (cls, label, action) => {
  const n = el('button', cls, label); n.type = 'button'; n.addEventListener('click', action); return n;
};
const root = new URL('./', import.meta.url);
function asset(path) {
  if (!path || typeof path !== 'string' || /[?#\\]/.test(path)) return '';
  try {
    const url = new URL(path, root);
    return url.origin === root.origin && url.href.startsWith(root.href) &&
      /\.(?:avif|gif|jpe?g|png|svg|webp)$/i.test(url.pathname) ? url.href : '';
  } catch { return ''; }
}
function calendar(href) {
  if (!href) return '';
  try {
    const url = new URL(href);
    return url.origin === 'https://studiogo.ru' && !url.search && !url.hash &&
      /^\/studios\/111(?:\/(?:28853|28854))?\/?$/.test(url.pathname) ? url.href : '';
  } catch { return ''; }
}
function calendarLink(href, text) {
  const url = calendar(href);
  if (!url) return null;
  const a = el('a', 'card-link booking-link', text); a.href = url; return a;
}
function imageData(entries, fallback, title) {
  const output = [];
  for (const raw of entries ?? []) {
    const item = typeof raw === 'string' ? {src: raw} : raw;
    const url = asset(item?.src);
    if (!url) continue;
    output.push({src:url,alt:item.alt || title,caption:item.caption || item.alt || title});
  }
  if (!output.length && asset(fallback)) output.push({src:asset(fallback),alt:title,caption:title});
  return output;
}
function applyImage(node, src, alt) {
  if (!node || !src) return;
  if (node.getAttribute('srcset') && node.src !== src) node.removeAttribute('srcset');
  node.src = src; node.alt = alt ?? '';
}

// A single gallery handles rooms, looks and supporting visual studies.
// Native modal supplies focus confinement; focus is restored to the initiating control.
const dialog = $('gallery-dialog');
const photo = $('gallery-image');
let group = [], currentPhoto = 0, returnFocus = null, galleryTitle = '';
function showPhoto(index) {
  if (!group.length) return;
  currentPhoto = (index + group.length) % group.length;
  const item = group[currentPhoto];
  applyImage(photo, item.src, item.alt);
  const number = String(currentPhoto + 1).padStart(2, '0') + ' / ' + String(group.length).padStart(2, '0');
  setText($('gallery-caption'), number + ' · ' + galleryTitle + ' · ' + item.caption);
  setText($('gallery-counter'), number);
  for (const control of [$('gallery-prev'), $('gallery-next')]) if (control) control.disabled = group.length < 2;
}
function openGallery(items, at, title, trigger) {
  if (!dialog || !photo || !items.length) return;
  group = items; galleryTitle = title; returnFocus = trigger;
  showPhoto(Math.max(0, at));
  if (!dialog.open) dialog.showModal();
  document.documentElement.classList.add('gallery-open');
  $('gallery-close')?.focus({preventScroll:true});
}
$('gallery-close')?.addEventListener('click', () => dialog.close());
$('gallery-prev')?.addEventListener('click', () => showPhoto(currentPhoto - 1));
$('gallery-next')?.addEventListener('click', () => showPhoto(currentPhoto + 1));
dialog?.addEventListener('keydown', e => {
  if (!dialog.open || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault(); showPhoto(currentPhoto + (e.key === 'ArrowLeft' ? -1 : 1));
  } else if (e.key === 'Home' || e.key === 'End') {
    e.preventDefault(); showPhoto(e.key === 'Home' ? 0 : group.length - 1);
  }
});
dialog?.addEventListener('close', () => {
  document.documentElement.classList.remove('gallery-open');
  if (returnFocus?.isConnected) returnFocus.focus({preventScroll:true});
  group = []; returnFocus = null;
});
dialog?.addEventListener('click', e => {
  if (e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
});
let touch = null;
photo?.addEventListener('touchstart', e => {
  touch = e.touches.length === 1 ? [e.touches[0].clientX,e.touches[0].clientY] : null;
}, {passive:true});
photo?.addEventListener('touchcancel', () => { touch = null; });
photo?.addEventListener('touchend', e => {
  if (!touch || e.touches.length || !e.changedTouches.length) { touch = null; return; }
  const dx = e.changedTouches[0].clientX - touch[0], dy = e.changedTouches[0].clientY - touch[1];
  touch = null;
  if (Math.abs(dx) >= 55 && Math.abs(dx) > Math.abs(dy) * 1.5) showPhoto(currentPhoto + (dx < 0 ? 1 : -1));
}, {passive:true});

const visual = document.querySelector('.hero-visual'), panel = $('hero-panel');
const hallTabs = halls.map(h => [$('choose-' + h.id),h]).filter(([tab]) => tab);
let activeHall = hallTabs.find(([t]) => t.getAttribute('aria-selected') === 'true')?.[1] || halls[0];
function hallPhotos(h) {
  return imageData(h.images, h.room, h.name);
}
function pickHall(h, focus = false) {
  if (!h) return;
  activeHall = h;
  for (const [tab,hall] of hallTabs) {
    const on = hall === h;
    tab.setAttribute('aria-selected', String(on)); tab.tabIndex = on ? 0 : -1;
    tab.classList.toggle('is-active', on);
    if (on) {
      panel?.setAttribute('aria-labelledby', tab.id);
      if (focus) tab.focus({preventScroll:true});
    }
  }
  for (const n of [visual, panel]) if (n) n.dataset.hall = h.id;
  const photos = hallPhotos(h);
  for (const key of ['room','shot']) {
    const src = asset(h[key]);
    const item = photos.find(i => i.src === src) || photos[key === 'room' ? 0 : 1];
    if (src || item) applyImage($('hero-' + key + '-img'), src || item.src, item?.alt || h.name);
    const label = $('hero-' + key + '-label');
    setText(label, h.name + ' · ' + (key === 'room' ? 'Пространство' : 'Образ'));
    const trigger = document.querySelector('[data-hero-open="' + key + '"]');
    trigger?.setAttribute('aria-label', 'Увеличить: ' + (item?.alt || h.name));
  }
  setText($('hero-hall-name'), h.name);
  setText($('hero-area'), h.area != null ? h.area + ' м²' : '');
  setText($('hero-description'), h.description);
  const book = $('hero-book'), url = calendar(h.booking) || calendar(contacts.booking);
  if (book) {
    if (url) {
      book.href = url; book.removeAttribute('aria-disabled');
      book.setAttribute('aria-label', 'Свободное время: ' + h.name + ' на StudioGo');
    } else { book.removeAttribute('href'); book.setAttribute('aria-disabled','true'); }
  }
}
hallTabs.forEach(([tab,h], i) => {
  tab.addEventListener('click', () => pickHall(h));
  tab.addEventListener('keydown', e => {
    const count = hallTabs.length;
    const indices = {ArrowRight:(i + 1) % count, ArrowLeft:(i + count - 1) % count, Home:0, End:count - 1};
    if (Object.hasOwn(indices,e.key)) { e.preventDefault(); pickHall(hallTabs[indices[e.key]][1],true); }
  });
});
function pickView(key) {
  if (!['room','shot'].includes(key)) return;
  for (const n of [visual, panel]) if (n) n.dataset.view = key;
  for (const k of ['room','shot']) {
    const tab = $('view-' + k);
    tab?.setAttribute('aria-pressed',String(k === key)); tab?.classList.toggle('is-active',k === key);
  }
}
for (const key of ['room','shot']) {
  $('view-' + key)?.addEventListener('click', () => pickView(key));
  const trigger = document.querySelector('[data-hero-open="' + key + '"]');
  trigger?.addEventListener('click', () => {
    if (!activeHall) return;
    const photos = hallPhotos(activeHall), src = asset(activeHall[key]);
    openGallery(photos, Math.max(0, photos.findIndex(i => i.src === src)), activeHall.name, trigger);
  });
}
pickHall(activeHall);
pickView(visual?.dataset.view === 'shot' ? 'shot' : 'room');

function renderCard(item, kind, i) {
  const card = el('article', kind + '-card');
  if (item.id) {
    card.dataset.id = item.id;
    if (kind === 'hall') card.id = 'hall-' + item.id;
  }
  const name = item.name || '';
  const images = imageData(item.images, item.image || item.room, name);
  if (images.length) {
    let media;
    if (kind === 'project') media = el('figure','card-media');
    else {
      media = button('card-media',null,() => openGallery(images,0,name,media));
      media.setAttribute('aria-label','Открыть галерею: ' + name);
    }
    const img = el('img','card-image');
    img.loading = 'lazy'; img.decoding = 'async'; applyImage(img,images[0].src,images[0].alt);
    media.append(img); card.append(media);
  }
  const body = el('div','card-body'), actions = el('div','card-actions');
  const index = String(i + 1).padStart(2,'0');
  const kicker = kind === 'hall' ? 'Зал ' + index + (item.area != null ? ' / ' + item.area + ' м²' : '') :
    kind === 'dress' ? 'Образ ' + (item.number ?? index) :
    kind === 'project' ? (item.status || 'Демонстрационная концепция') : 'Условия / ' + index;
  body.append(el('span','card-kicker',kicker),el('h3','card-title',name));
  if (item.description) body.append(el('p','card-description',item.description));
  if (kind === 'dress' && item.status) body.append(el('p','card-status',item.status));
  if (kind === 'hall' || kind === 'dress') {
    if (images.length) {
      const open = button('card-link gallery-link',kind === 'hall' ? 'Смотреть зал' : 'Рассмотреть образ',() => openGallery(images,0,name,open));
      actions.append(open);
    }
    if (kind === 'hall') {
      const link = calendarLink(item.booking,'Свободное время'); if (link) actions.append(link);
    }
  } else if (kind === 'rate') {
    if (item.price != null && item.price !== '') body.append(el('p','card-price',item.price));
    const link = calendarLink(item.booking,'Проверить условия'); if (link) actions.append(link);
  } else if (kind === 'project') {
    if (item.dates) body.append(el('p','card-dates',item.dates));
    if (item.booking && item.dates) {
      const link = calendarLink(item.booking,'Перейти к записи'); if (link) actions.append(link);
    }
  }
  if (actions.childElementCount) body.append(actions);
  card.append(body); return card;
}
for (const [id,kind,items] of [['hall-list','hall',halls],['dress-list','dress',dresses],['project-list','project',projects],['rate-list','rate',rates]]) {
  const list = $(id);
  if (list && Array.isArray(items)) list.replaceChildren(...items.map((item,i) => renderCard(item,kind,i)));
}

const menuToggle = $('menu-toggle'), menu = $('main-nav');
function setMenu(open) {
  menuToggle?.setAttribute('aria-expanded',String(open));
  menuToggle?.setAttribute('aria-label',open ? 'Закрыть меню' : 'Открыть меню');
  menu?.classList.toggle('is-open',open);
  if (menu) menu.dataset.open = String(open);
  if (open) menu?.querySelector('a[href]')?.focus({preventScroll:true});
}
menuToggle?.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
menu?.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menuToggle?.getAttribute('aria-expanded') === 'true' && !dialog?.open) {
    setMenu(false); menuToggle.focus();
  }
});
document.addEventListener('click', e => {
  if (menu && menuToggle && !menu.contains(e.target) && !menuToggle.contains(e.target)) setMenu(false);
});
const breakpoint = window.matchMedia('(min-width: 800px)');
breakpoint.addEventListener('change', () => setMenu(false));
setMenu(false);
document.documentElement.classList.add('js-ready');
