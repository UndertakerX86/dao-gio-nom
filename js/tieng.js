const key = 'daoGioNom.lang';
function chosen() { try { return typeof window !== 'undefined' && window.localStorage.getItem(key) === 'en'; } catch { return false; } }
const pack = chosen() ? await import('./en.js').catch(() => null) : null, dict = pack?.default;
export const forms = pack?.forms, en = !!dict, lang = en ? 'en' : 'vi', locale = en ? 'en-US' : 'vi-VN';
export function switchLanguage() { try { localStorage.setItem(key, en ? 'vi' : 'en'); return true; } catch { return false; } }

const lookup = (s) => dict && Object.hasOwn(dict, s) ? dict[s] : s;
const plural = (s, values) => s.replace(/\[(?:(\d+):)?([^/\]]+)\/([^\]]+)\]/g, (_, i, one, many) => String(values[i ?? 0]) === '1' ? one : many);
export const count = (s, n) => (en ? plural(s, [n]) : s).replace('{n}', n);
export function t(parts, ...values) {
  if (!values.length) return lookup(parts[0]);
  if (en) {
    const id = parts.reduce((s, p, i) => s + '{' + (i - 1) + '}' + p);
    if (Object.hasOwn(dict, id)) return plural(dict[id], values).replace(/\{(\d+)\}/g, (_, i) => typeof values[i] === 'number' && values[i] >= 1000 ? values[i].toLocaleString(locale) : values[i] ?? '');
  }
  return parts.reduce((s, p, i) => s + (values[i - 1] ?? '') + p);
}

// Chỉ đưa vào các ô chữ hiện ra màn hình, hoặc cây toàn lời thoại. Đừng bao giờ đi qua bản lưu.
export function table(rows, fields, translate = lookup) {
  if (!en && translate === lookup) return;
  const visit = (o, k) => {
    const v = o[k];
    if (typeof v === 'string') { if (/\p{L}/u.test(v) && v !== 'z z z') o[k] = translate(v); }
    else if (v && typeof v === 'object') for (const child of Object.keys(v)) visit(v, child);
  };
  if (!fields) { for (const k of Object.keys(rows)) visit(rows, k); return; }
  const keys = fields.split(' ');
  for (const row of Object.values(rows)) for (const k of keys) visit(row, k);
}

const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
export const month = (m) => en ? months[m - 1] ?? m : m;
export const shortDate = (m, d) => d == null ? (m ?? '') : en ? month(m) + ' ' + d : d + '/' + m;
export const hour = (h) => en ? (h % 12 || 12) + (h % 24 < 12 ? ' am' : ' pm') : h;

export function translatePage() {
  document.documentElement.lang = lang;
  if (en) {
    document.title = lookup(document.title);
    for (const meta of document.querySelectorAll('meta[name="description"],meta[name="apple-mobile-web-app-title"]')) meta.content = lookup(meta.content);
    const title = document.querySelector('h1'), [first, ...rest] = document.title.split(' ');
    title.firstChild.textContent = first; title.lastChild.nodeValue = ' ' + rest.join(' ');
    for (const el of document.body.querySelectorAll(':not(script, noscript, h1, .welcome)')) {
      for (const a of ['aria-label', 'alt', 'placeholder']) if (el.hasAttribute(a)) el.setAttribute(a, lookup(el.getAttribute(a)));
      for (const node of el.childNodes) if (node.nodeType === Node.TEXT_NODE && node.data.trim()) node.data = lookup(node.data);
    }
  }
  document.documentElement.classList.remove('translating');
}
