import { t } from './tieng.js';
// Tài khoản và bản lưu trên Supabase, gọi thẳng bằng fetch. Mất mạng thì game vẫn lưu trên máy, có mạng lại thì gửi tiếp. Bên máy chủ: supabase.sql.
import { hash } from './island.js';
const TK = 'daoGioNom.tk';

export const slug = (v) => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/đ/g, 'd').replace(/\s+/g, ''); // "Gia Linh" và "gia linh" là một tài khoản
export const badName = (v) => (!/^[a-z0-9]{3,16}$/.test(slug(v)) ? t`Tên tài khoản dài 3 đến 16 chữ hoặc số.` : '');
const WHY = { ten: t`Tên tài khoản dài 3 đến 16 chữ hoặc số.`, mk: t`Mật khẩu cần 6 đến 72 ký tự.`, sai: t`Sai tên hoặc mật khẩu.`, khoa: t`Sai mật khẩu nhiều lần quá. Đợi 2 phút rồi thử lại nhé.`, trung: t`Tên này có người dùng rồi. Chọn tên khác nhé.`, day: t`Đang hết chỗ tạo tài khoản mới. Để lúc khác thử lại nhé.`, phien: t`Phiên đăng nhập đã hết. Đăng nhập lại nhé.` };
const oops = (text, more) => Object.assign(new Error(text), more), OFF = t`Chưa nối được máy chủ. Kiểm tra mạng rồi thử lại.`;

export class Cloud {
  constructor(conf, store, key, go = (...a) => fetch(...a)) { Object.assign(this, { conf, store, key, go }); this.on = false; this.boot = this.raw(); try { this.on = !!(conf.url && store.getItem(TK)); } catch { /* máy chặn lưu */ } }
  async find() { if (!this.on && this.conf.url) this.on = await this.rpc('dgn_lay', { p_ma: '' }).then(() => true, () => false); return this.on; } // máy chủ có sẵn phần của game thì mới hiện nút đăng nhập
  raw() { try { return this.store.getItem(this.key) ?? ''; } catch { return ''; } }
  get me() { if (!this.on) return null; try { const m = JSON.parse(this.store.getItem(TK)); return m?.uid ? m : null; } catch { return null; } } // đọc lại mỗi lần vì thẻ khác có thể vừa đổi
  set me(m) { this.store.setItem(TK, JSON.stringify(m)); }
  patch(o) { const m = this.me; if (m) this.me = { ...m, ...o }; }

  async rpc(name, body, keepalive) {
    let r, j; try { r = await this.go(`${this.conf.url}/rest/v1/rpc/${name}`, { method: 'POST', keepalive, signal: AbortSignal.timeout(12000), headers: { apikey: this.conf.key, 'content-type': 'application/json' }, body: JSON.stringify(body) }); j = await r.json().catch(() => null); } catch { throw oops(OFF, { net: true }); }
    if (!r.ok) throw oops(t`Máy chủ báo lỗi ${r.status}. Thử lại sau nhé.`, { status: r.status }); return j;
  }
  async enter(name, password, fresh) {
    name = name.trim().replace(/\s+/g, ' ').normalize('NFC'); const bad = badName(name) || (password.length < 6 ? t`Mật khẩu cần ít nhất 6 ký tự.` : ''); if (bad) throw oops(bad);
    const ask = (p_moi) => this.rpc('dgn_vao', { p_ten: name.slice(0, 16), p_slug: slug(name), p_mk: password, p_moi });
    let s = await ask(!!fresh).catch((e) => { if (!e.net) throw e; return ask(!!fresh); }); // câu trả lời rớt giữa đường thì gọi lại một lần
    if (s.loi === 'trung') { const t = await ask(false); if (!t.loi) s = t; } // lần trước đã tạo xong mà máy không nghe được: đúng mật khẩu thì là của mình
    if (s.loi) throw oops(WHY[s.loi] ?? OFF);
    const old = this.me; this.me = { ...(old?.uid === s.uid ? old : { ban: '', h: 0, next: null }), uid: s.uid, name: s.ten, rt: s.ma }; // cùng một người đăng nhập lại thì giữ dấu bản lưu cũ
  }
  async mineRpc(name, body, keepalive) { // gọi bằng mã của máy đang đăng nhập
    const { rt } = this.me ?? {}, j = rt ? await this.rpc(name, { p_ma: rt, ...body }, keepalive) : { loi: 'phien' }; if (j?.loi) { if (this.me?.rt === rt) this.patch({ rt: '' }); throw oops(WHY.phien, { out: true }); } return j;
  }

  get sent() { return [].concat(this.me?.next ?? []); } // những lần gửi chưa nghe trả lời: khoá máy giữa chừng thì có khi đã tới nơi mà không hay
  async pull() { // dòng trên máy chủ; nếu là lần gửi của chính máy này mà chưa kịp nghe trả lời thì nhận luôn
    const got = await this.mineRpc('dgn_lay'), row = got.ban ? got : null, sent = this.sent.find((n) => n.ban === row?.ban); if (sent) this.patch({ ...sent, next: null }); return row;
  }
  dirty(raw = this.raw()) { return !!this.me && hash(raw) !== this.me.h; }
  what(row, raw = this.raw()) { // gui: gửi lên; lay: tải về; hoi: hai nơi đều đã chơi, để người chơi chọn; yen: giống nhau
    if (!row || row.ban === this.me.ban) return this.dirty(raw) ? 'gui' : 'yen'; let met = false; try { met = JSON.parse(raw).met; } catch { /* máy mới, chưa có đảo */ } return met && this.dirty(raw) ? 'hoi' : 'lay';
  }
  push(keepalive = false) { return this.pushing ??= this.send(keepalive).finally(() => { this.pushing = null; }); }
  async send(keepalive) {
    const raw = this.raw(), me = this.me; if (!raw || !me || !this.dirty(raw)) return true;
    const next = { ban: crypto.randomUUID(), h: hash(raw) }; this.patch({ next: [...this.sent, next].slice(-8) });
    const { ok } = await this.mineRpc('dgn_luu', { p_save: JSON.parse(raw), p_ban: next.ban, p_cu: me.ban }, keepalive);
    if (!ok) { const row = await this.pull(); if (row?.ban !== this.me.ban) throw oops(t`Đảo này vừa được chơi ở máy khác.`, { clash: true }); return this.send(keepalive); }
    this.patch({ ban: next.ban, h: next.h, next: null }); return true;
  }
  swap(save) { // thay đảo trên máy, đảo cũ cất riêng một bản phòng khi chọn nhầm
    const raw = save ? JSON.stringify(save) : ''; this.spare(this.raw()); if (raw) this.store.setItem(this.key, raw); else this.store.removeItem(this.key); return hash(raw);
  }
  spare(raw) { if (raw) this.store.setItem(this.key + '.cu', raw); }
  take(row) { this.patch({ h: this.swap(row.save), ban: row.ban, next: null }); }
  async leave() { const m = this.me; if (m.rt) { await this.push(); this.rpc('dgn_ra', { p_ma: m.rt }, true).catch(() => {}); this.swap(null); } this.store.removeItem(TK); } // còn phiên thì đảo đã nằm trên tài khoản; hết phiên thì để đảo lại trên máy
}
