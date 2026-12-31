// Tài khoản và bản lưu trên Supabase, gọi thẳng bằng fetch. Mất mạng thì game vẫn lưu trên máy, có mạng lại thì gửi tiếp.
import { hash } from './island.js';
const TK = 'daoGioNom.tk';

export const slug = (v) => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/đ/g, 'd').replace(/\s+/g, ''); // "Gia Linh" và "gia linh" là một tài khoản
export const badName = (v) => (!/^[a-z0-9]{3,16}$/.test(slug(v)) ? 'Tên tài khoản dài 3 đến 16 chữ hoặc số.' : '');
const WHY = { invalid_credentials: 'Sai tên hoặc mật khẩu.', user_already_exists: 'Tên này có người dùng rồi. Chọn tên khác nhé.', email_exists: 'Tên này có người dùng rồi. Chọn tên khác nhé.', weak_password: 'Mật khẩu ngắn hoặc dễ đoán quá. Dùng ít nhất 6 ký tự.', over_request_rate_limit: 'Thử nhiều lần quá. Đợi vài phút nhé.', signup_disabled: 'Máy chủ đang tắt việc tạo tài khoản.' };
const oops = (text, more) => Object.assign(new Error(text), more), OFF = 'Chưa nối được máy chủ. Kiểm tra mạng rồi thử lại.';

export class Cloud {
  constructor(conf, store, key, go = (...a) => fetch(...a)) { Object.assign(this, { conf, store, key, go }); this.on = !!(conf.url && conf.key); this.boot = this.raw(); }
  raw() { try { return this.store.getItem(this.key) ?? ''; } catch { return ''; } }
  get me() { if (!this.on) return null; try { const m = JSON.parse(this.store.getItem(TK)); return m?.uid ? m : null; } catch { return null; } } // đọc lại mỗi lần vì thẻ khác có thể vừa đổi
  set me(m) { this.store.setItem(TK, JSON.stringify(m)); }
  patch(o) { const m = this.me; if (m) this.me = { ...m, ...o }; }

  async ask(path, { token, method = 'POST', body, headers, keepalive } = {}) {
    let r, j; try { r = await this.go(this.conf.url + path, { method, keepalive, signal: AbortSignal.timeout(12000), headers: { apikey: this.conf.key, 'content-type': 'application/json', ...(token && { authorization: 'Bearer ' + token }), ...headers }, body: body && JSON.stringify(body) }); j = await r.json().catch(() => null); } catch { throw oops(OFF, { net: true }); }
    if (r.ok) return j; const code = j?.error_code ?? j?.code; throw oops(WHY[code] ?? (r.status === 429 ? WHY.over_request_rate_limit : `Máy chủ báo lỗi ${r.status}. Thử lại sau nhé.`), { status: r.status, code });
  }
  keep(s, name) { // cùng một người đăng nhập lại thì giữ dấu bản lưu cũ
    const old = this.me, same = old?.uid === s.user.id; this.me = { ...(same ? old : { ban: '', h: 0, next: null }), uid: s.user.id, name: String(s.user.user_metadata?.name || name || old?.name || '').slice(0, 16), at: s.access_token, rt: s.refresh_token, exp: Date.now() + s.expires_in * 1000 };
  }
  async enter(name, password, fresh) {
    name = name.trim().replace(/\s+/g, ' ').normalize('NFC'); const bad = badName(name) || (password.length < 6 ? 'Mật khẩu cần ít nhất 6 ký tự.' : ''); if (bad) throw oops(bad);
    const email = slug(name) + '@undertakerx86.github.io', s = await this.ask(fresh ? '/auth/v1/signup' : '/auth/v1/token?grant_type=password', { body: { email, password, ...(fresh && { data: { name } }) } }); // máy chủ đòi email nên ghép tên vào tên miền của game; không có thư nào được gửi
    if (!s?.access_token) throw oops('Máy chủ còn bật "Confirm email". Tắt mục đó trong Supabase rồi thử lại.'); this.keep(s, name);
  }
  renew() { return this.renewing ??= (async () => { try { this.keep(await this.ask('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: this.me.rt } })); } catch (e) { if (e.status >= 400 && e.status < 500 && e.status !== 429) { this.patch({ at: '', rt: '' }); throw oops('Phiên đăng nhập đã hết. Đăng nhập lại nhé.', { out: true }); } throw e; } finally { this.renewing = null; } })(); }
  async rest(query, opt) {
    if (!this.me?.rt) throw oops('Phiên đăng nhập đã hết. Đăng nhập lại nhé.', { out: true }); if (this.me.exp - Date.now() < 60e3) await this.renew(); const run = () => this.ask('/rest/v1/dao_gio_nom?' + query, { ...opt, token: this.me.at });
    try { return await run(); } catch (e) { if (e.status !== 401) throw e; await this.renew(); return run(); }
  }

  async pull() { // dòng trên máy chủ; nếu là lần gửi của chính máy này mà chưa kịp nghe trả lời thì nhận luôn
    const row = (await this.rest(`select=save,ban,luc&id=eq.${this.me.uid}`, { method: 'GET' }))[0] ?? null, { next } = this.me; if (row && next && row.ban === next.ban) this.patch({ ban: next.ban, h: next.h, next: null }); return row;
  }
  dirty(raw = this.raw()) { return !!this.me && hash(raw) !== this.me.h; }
  what(row, raw = this.raw()) { // gui: gửi lên; lay: tải về; hoi: hai nơi đều đã chơi, để người chơi chọn; yen: giống nhau
    if (!row || row.ban === this.me.ban) return this.dirty(raw) ? 'gui' : 'yen'; let met = false; try { met = JSON.parse(raw).met; } catch { /* máy mới, chưa có đảo */ } return met && this.dirty(raw) ? 'hoi' : 'lay';
  }
  push(keepalive = false) { return this.pushing ??= this.send(keepalive).finally(() => { this.pushing = null; }); }
  async send(keepalive) {
    const raw = this.raw(), me = this.me; if (!raw || !me || !this.dirty(raw)) return true;
    const next = { ban: crypto.randomUUID(), h: hash(raw) }, body = { save: JSON.parse(raw), ban: next.ban, luc: new Date().toISOString() }, headers = { prefer: 'return=representation' }; this.patch({ next });
    let ok; try { ok = me.ban ? (await this.rest(`id=eq.${me.uid}&ban=eq.${me.ban}&select=ban`, { method: 'PATCH', body, headers, keepalive })).length : await this.rest('select=ban', { body: { id: me.uid, ...body }, headers, keepalive }); } catch (e) { if (e.status !== 409) throw e; }
    if (!ok) { const row = await this.pull(); if (row?.ban !== this.me.ban) throw oops('Đảo này vừa được chơi ở máy khác.', { clash: true }); return true; }
    this.patch({ ban: next.ban, h: next.h, next: null }); return true;
  }
  swap(save) { // thay đảo trên máy, đảo cũ cất riêng một bản phòng khi chọn nhầm
    const raw = save ? JSON.stringify(save) : ''; this.spare(this.raw()); if (raw) this.store.setItem(this.key, raw); else this.store.removeItem(this.key); return hash(raw);
  }
  spare(raw) { if (raw) this.store.setItem(this.key + '.cu', raw); }
  take(row) { this.patch({ h: this.swap(row.save), ban: row.ban, next: null }); }
  async leave() { const m = this.me; if (m.rt) { await this.push(); this.ask('/auth/v1/logout?scope=local', { token: this.me.at, keepalive: true }).catch(() => {}); this.swap(null); } this.store.removeItem(TK); } // còn phiên thì đảo đã nằm trên tài khoản; hết phiên thì để đảo lại trên máy
}
