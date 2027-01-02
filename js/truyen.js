import { t, table } from './tieng.js';
// Cốt truyện năm chương, những thứ mở dần và số sao của đảo. Không đụng tới hình nên chạy thử được bằng node.
import { ITEMS, of } from './data.js';
import { isTree } from './yard.js';

const stat = (k) => (g) => g.d.stat[k], count = (k) => (g) => g.d.tr.n[k] ?? 0, lit = new Set(['longden', 'dentrang', 'densao', 'dendom', 'dendg', 'bepcui', 'denongsao', 'bingo', 'caythong', 'dencay', 'dayden', 'dentre', 'denda', 'denso', 'chieusao', 'losuoi', 'lonung']);
const sanOf = (g) => g.d.san.filter((f) => !ITEMS[f.id].lot), paved = (g) => Object.values(g.d.dat).filter((c) => c < 5).length, blooms = (g) => g.d.plants.filter((p) => !isTree(p)).length;
const held = (g, k) => (ITEMS[k] ? g.has(k) : Object.keys(g.d.bag).reduce((s, id) => s + (ITEMS[id].kind === k ? g.has(id) : 0), 0)); // k: một món, hoặc cả loại như 'fruit'
const bring = (need) => (g) => (g.d.tr.n['gop' + g.d.tr.c] ? 99 : Object.entries(need).reduce((s, [k, n]) => s + Math.min(n, held(g, k)), 0));
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);

export const DOCK = { canhgo: 6, dacuoi: 5 }, FOOD = { fruit: 8, fish: 3 }; // đồ góp sửa bến tàu, đồ ăn cho đêm hội
// step: k mã, n cần bao nhiêu, at đang có bao nhiêu, how lời chỉ cách làm, wait: chỉ cần đợi sang ngày
export const STORY = [
  { name: 'Ngày đầu trên đảo', prize: 500, steps: [
    { k: 'di', text: 'Đi dạo vài bước', at: count('di'), how: 'Đặt ngón tay lên màn rồi kéo để đi. Đứng gần đồ vật thì chạm vào để dùng.' },
    { k: 'shake', text: 'Rung một cây ăn quả', at: stat('shake'), how: 'Đi theo mũi tên tới gốc cây, bấm nút Rung cây.' },
    { k: 'fish', text: 'Câu một con cá', at: stat('fish'), how: 'Ra mép ao hay mép biển, bấm Câu cá.' },
    { k: 'sell', text: 'Bán đồ cho Granny Heron', at: stat('sell'), how: 'Nói chuyện với bà ở tiệm mái xanh, chọn Bán đồ.' },
    { k: 'buy', text: 'Mua một món nội thất', at: stat('buy'), how: 'Vẫn ở tiệm bà, chọn Mua đồ.' },
    { k: 'place', text: 'Đặt món đó vào nhà mình', at: stat('place'), how: 'Vào nhà mái đỏ, bấm Trang trí rồi chạm món trong túi.' },
    { k: 'plant', text: 'Trồng một cây hoặc hoa', at: stat('plant'), how: 'Mở Túi, chạm một quả hay hạt giống, bấm Trồng.' },
    { k: 'chat', text: 'Làm quen một người trên đảo', at: stat('chat'), how: 'Tới gần ai đó, bấm Nói chuyện rồi Trò chuyện.' },
  ], open: [], close: ['Con quen đảo lẹ ghê! Bà gởi con chút đỉnh nè.'] },
  { name: 'Sửa lại bến tàu', prize: 1500, gift: ['canhgo', 4], steps: [
    { k: 'rock', text: 'Gõ đá lấy đá cuội', n: 5, at: count('rock'), how: 'Tới hòn đá to, bấm Gõ đá. Mỗi hòn gõ được mấy lần một ngày.' },
    { k: 'craft', text: 'Tự tay chế một món đồ', at: count('craft'), how: 'Mở Túi, qua mục Chế đồ. Ghế gốc cây chỉ cần bốn cành gỗ.' },
    { k: 'gop2', text: 'Đem 6 cành gỗ và 5 đá cuội cho Granny Heron', n: sum(DOCK), at: bring(DOCK), how: 'Rung cây thì rụng cành, gõ đá thì có đá cuội. Đủ rồi thì tới nói chuyện với bà.', give: true },
    { k: 'mus', text: 'Tặng một món cho bảo tàng', at: stat('mus'), how: 'Ra cuối cầu tàu, lên thuyền gặp Professor Moss.' },
    { k: 'xa', text: 'Đi thuyền ra một đảo lạ', at: count('xa'), how: 'Lên thuyền ở cầu tàu, chọn Ra đảo lạ. Chuyến đầu mỗi ngày miễn phí.' },
    { k: 'dress', text: 'Sắm một món đồ mặc', at: stat('dress'), how: 'Ghé sạp vải của Miss Velvet, chọn Thử đồ mới.' },
  ], open: ['Con nhìn ra bến coi. Bão hồi năm ngoái quật gãy hết ván, thuyền không ghé vô được.', 'Con gom gỗ với đá, bà kêu người sửa. Có bến là có bảo tàng, có đường ra đảo lạ.', 'Bà cho con mấy cành gỗ làm vốn. Mở túi ra, giờ con tự chế đồ được rồi đó.'],
    close: ['Thuyền ra vô tấp nập, bà nghe tiếng còi mà mừng. Công của con hết!'] },
  { name: 'Thêm người thêm vui', prize: 3000, gift: ['lodat', 1], steps: [
    { k: 'lat', text: 'Lát đường', n: 8, at: paved, how: 'Bấm nút hàng rào, qua mục Lát đường, chọn một kiểu rồi kéo tay trên đất.' },
    { k: 'bay', text: 'Bày đồ ngoài vườn', n: 5, at: (g) => sanOf(g).length, how: 'Bấm nút hàng rào rồi chạm món trong túi. Tiệm bà có hàng rào, ghế, đèn.' },
    { k: 'lot', text: 'Cắm Biển mời hàng xóm', at: (g) => g.lots.length, how: 'Biển bà cho nằm trong túi. Bấm nút hàng rào rồi chạm nó để cắm.' },
    { k: 'net', text: 'Bắt một con bọ', at: stat('net'), how: 'Đi thật chậm lại gần, kéo ngón tay nhẹ thôi, rồi bấm Vụt vợt.' },
    { k: 'dig', text: 'Đào chỗ đất có dấu chéo', at: stat('dig'), how: 'Đứng lên dấu chéo, bấm Đào.' },
    { k: 'dan', text: 'Đón hàng xóm mới', at: (g) => g.lots.filter((f) => f.v).length, how: 'Biển cắm rồi thì sáng mai có người dọn tới.', wait: true },
  ], open: ['Đảo đẹp vậy mà vắng hoe, uổng quá con.', 'Bà có cái Biển mời hàng xóm nè. Con cắm chỗ nào thoáng thoáng, mai là có người dọn tới.', 'Từ nay con muốn bày biện, lát đường ngoài vườn thì cứ làm. Đất này của con mà.'],
    close: ['Có thêm tiếng cười là khác liền. Bà phải nấu thêm một nồi chè nữa rồi.'] },
  { name: 'Đảo ba sao', prize: 6000, steps: [
    { k: 'quen', text: 'Thân quen với ba người', n: 3, at: (g) => g.folks.filter((v) => g.d.folk[v.id].lv > 0).length, how: 'Mỗi ngày trò chuyện, tặng quà, giúp người có dấu “!” trên đầu.' },
    { k: 'sao2', text: 'Đưa đảo lên hai sao', n: 2, at: (g) => stars(g).n, how: 'Chạm vào đây, qua mục Đảo để coi còn thiếu gì.' },
    { k: 'sao3', text: 'Đưa đảo lên ba sao', n: 3, at: (g) => stars(g).n, how: 'Thêm hoa, đường, đồ ngoài vườn và hàng xóm. Mục Đảo có ghi rõ.' },
  ], open: ['Bà mới nhận thư nè con. Có người hát rong tên Cicada, nghe tiếng đảo mình nên muốn ghé.', 'Mà cô ấy chỉ hát ở đảo từ ba sao trở lên. Đảo mình mới lèo tèo à.', 'Chạm vô ô việc ở góc trên, qua mục Đảo, trong đó cả đảo góp ý còn thiếu gì.'],
    close: ['Ba sao! Bà sống ở đây mấy chục năm mới thấy đảo đẹp vầy. Bà viết thư mời Cicada liền!'] },
  { name: 'Đêm hội gió nồm', prize: 15000, cup: 'cupdao', steps: [
    { k: 'den', text: 'Thắp đèn quanh đảo', n: 6, at: (g) => sanOf(g).filter((f) => lit.has(f.id)).length, how: 'Bày ngoài vườn sáu món phát sáng: lồng đèn, đèn đường, bếp lửa trại đều được.' },
    { k: 'gop5', text: 'Góp 8 trái cây và 3 con cá nấu tiệc', n: sum(FOOD), at: bring(FOOD), how: 'Gom đủ thì đem tới cho Granny Heron.', give: true },
    { k: 'moi', text: 'Mời hàng xóm dự hội', n: 4, at: (g) => (g.d.tr.moi ?? []).length, how: 'Nói chuyện với từng người, chọn Mời dự đêm hội.' },
    { k: 'hoi', text: 'Báo Granny Heron mở hội', at: count('hoi'), how: 'Xong hết việc trên thì tới nói với bà.', last: true },
  ], open: ['Cicada tới rồi con ơi, đang nghỉ ở nhà bà!', 'Giờ cả đảo lo đêm hội. Con treo đèn, góp đồ ăn, rồi đi mời từng nhà giùm bà nghen.'], close: [] },
];
const NEED = { ben: (t) => t.c > 2 || t.n.gop2, che: (t) => t.c > 1, nha: (t) => t.c > 1, vuon: (t) => t.c > 2, dao: (t) => t.c > STORY.length };

export function stars(g) { // năm mặt của hòn đảo, mỗi mặt 0..1, cộng theo trọng số ra số sao
  const n = blooms(g), kinds = new Set(sanOf(g).map((f) => f.id)).size, trees = g.d.plants.filter((p) => isTree(p) && g.stage(p) > 1).length, near = g.folks.reduce((s, v) => s + g.d.folk[v.id].lv, 0), cap = (v, top) => Math.min(1, v / top);
  const parts = [
    { k: 'hoa', name: t`Hoa`, at: n, top: 30, w: 20, tip: t`Trồng thêm hoa. Hai bụi khác màu sát nhau còn đẻ ra màu mới.` },
    { k: 'cay', name: t`Cây lớn`, at: trees, top: 14, w: 10, tip: t`Trồng thêm vài cây ăn quả.` },
    { k: 'do', name: t`Đồ ngoài vườn`, at: sanOf(g).length, top: 24, w: 20, tip: t`Bày thêm đồ ngoài vườn cho đỡ trống.` },
    { k: 'loai', name: t`Nhiều kiểu đồ`, at: kinds, top: 10, w: 10, tip: t`Bày nhiều kiểu khác nhau, đừng một món lặp hoài.` },
    { k: 'duong', name: t`Đường lát`, at: paved(g), top: 40, w: 15, tip: t`Lát đường nối các nhà cho dễ đi.` },
    { k: 'dan', name: t`Hàng xóm`, at: g.homes.filter((h) => h.id).length, top: 6, w: 15, tip: t`Cắm thêm Biển mời hàng xóm.` },
    { k: 'than', name: t`Tình làng xóm`, at: near, top: 12, w: 10, tip: t`Trò chuyện và tặng quà mỗi ngày cho thân hơn.` },
  ].map((p) => ({ ...p, v: cap(p.at, p.top) })), pts = Math.round(parts.reduce((s, p) => s + p.v * p.w, 0));
  return { pts, n: 1 + [40, 58, 75, 92].filter((m) => pts >= m).length, next: [40, 58, 75, 92].find((m) => pts < m) ?? null, parts, tip: parts.reduce((a, b) => ((1 - b.v) * b.w > (1 - a.v) * a.w ? b : a)).tip };
}
export const STAR_PRIZE = { 2: 1000, 3: 3000, 4: 8000, 5: 20000 };

const int = (v, max) => (Number.isFinite(v) && v > 0 ? Math.min(max, Math.floor(v)) : 0);
export function readStory(o, fresh, old) { // old: đã làm xong các việc đầu của bản trước; nghe: đã nghe bà kể mở đầu chương mấy; mo: người đã chơi từ trước khi có cốt truyện, mọi thứ vẫn mở sẵn như cũ
  const t = o && typeof o === 'object' ? o : null, n = {}; for (const k of ['di', 'rock', 'craft', 'gop2', 'gop5', 'xa', 'hoi']) n[k] = int(t?.n?.[k], 1e6);
  return { c: int(t?.c, STORY.length + 1) || (old ? 2 : 1), mo: t ? t.mo === true : !fresh, nghe: int(t?.nghe, STORY.length), sao: int(t?.sao, 5) || 1, n, moi: Array.isArray(t?.moi) ? [...new Set(t.moi.filter((v) => typeof v === 'string'))].slice(0, 20) : [] };
}
export const Story = { // trộn vào Game
  can(k) { return this.guest || this.d.tr.mo || !!NEED[k](this.d.tr); },
  get chapter() { return STORY[this.d.tr.c - 1] ?? null; },
  get steps() { return (this.chapter?.steps ?? []).map((s) => { const n = s.n ?? 1, at = Math.min(n, s.at(this)), paid = s.give && !(this.d.tr.n[s.k] || (s.k === 'gop2' && this.d.tr.mo)); return { ...s, n, at: paid ? at : s.give ? n : at, ok: !paid && (s.give || at >= n), ready: paid && at >= n }; }); },
  get goal() { if (this.chapter && this.d.tr.nghe < this.d.tr.c) return { k: 'nghe', text: t`Tới gặp Granny Heron`, how: '', n: 1, at: 0 }; const L = this.steps.filter((s) => !s.ok); return L.find((s) => !s.wait) ?? L[0] ?? null; },
  tick(k, n = 1) { if (this.d.tr.c <= STORY.length) this.d.tr.n[k] = Math.min(1e6, (this.d.tr.n[k] ?? 0) + n); },
  gop() { // góp đủ đồ cho việc chung của chương
    const s = this.steps.find((s) => s.give && s.ready); if (!s) return false; for (let [k, n] of Object.entries(s.k === 'gop2' ? DOCK : FOOD)) for (const id of ITEMS[k] ? [k] : of(k).sort((a, b) => ITEMS[a].price - ITEMS[b].price)) { const m = Math.min(n, this.has(id)); if (m) this.take(id, m); n -= m; }
    this.d.tr.n[s.k] = 1; this.rev++; this.save(); return true;
  },
  invited(id) { const m = this.d.tr.moi; if (this.d.tr.c !== 5 || m.includes(id)) return false; m.push(id); this.save(); return true; },
  get festive() { return this.d.tr.c === 5 && this.steps.every((s) => s.ok || s.last); }, // đủ hết, chỉ còn chờ mở hội
  opening() { const t = this.d.tr, s = this.chapter; if (this.guest || !s || t.nghe >= t.c) return null; t.nghe = t.c; if (s.gift) this.add(...s.gift); this.save(); return s; }, // nghe bà kể mở đầu chương, nhận luôn đồ làm vốn
  leap() { if (this.d.tr.c > 1) return false; this.d.tr.c = 2; this.save(); return true; }, // bỏ qua hướng dẫn
  turnPage() { // xong hết việc của chương thì nhận thưởng, sang chương kế
    const t = this.d.tr, s = this.chapter; if (this.guest || !s || t.nghe < t.c || !this.steps.every((e) => e.ok)) return null;
    this.d.coins += s.prize; if (s.cup) this.add(s.cup); t.c++; this.save(); return { ...s, no: t.c - 1 };
  },
  starUp() { const n = stars(this).n; if (this.guest || n <= this.d.tr.sao) return null; let coins = 0; while (this.d.tr.sao < n) coins += STAR_PRIZE[++this.d.tr.sao]; this.d.coins += coins; this.save(); return { n, coins }; },
};

table(STORY, 'name open close'); for (const s of STORY) table(s.steps, 'text how');
