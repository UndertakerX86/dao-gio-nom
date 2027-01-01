// Nhạc nền tự soạn, tính ra từng nốt lúc chơi nên không có tệp nhạc. Mỗi buổi một bài 16 ô nhịp.
// Giai điệu ghi bằng bậc âm giai trưởng, mỗi ô 8 móc đơn: "1'" là bậc 1 cao một quãng tám, "-" là ngân.
const SONGS = [
  { until: 6, bpm: 58, key: 58, soft: true, // khuya
    tune: "5-------|3---2---|1-------|--------|6-------|5---3---|2-------|--------|1'-------|6---5---|3-------|2---3---|5-------|3---2---|1-------|--------", chords: '1645412564154511' },
  { until: 11, bpm: 98, key: 65, // sáng
    tune: "3-5-6-5-|3---2---|1-2-3-5-|2-------|3-5-6-1'-|5---3---|2-3-2-1-|1-------|6-6-5-6-|1'---6---|5-5-3-5-|2-------|6-6-5-6-|1'-2'-1'-6-|5-3-2-3-|1-------", chords: '1564134144154251' },
  { until: 17, bpm: 84, key: 67, // trưa, chiều
    tune: "5--3-2--|3-------|6--5-3--|2-------|5--3-2--|3--5-6--|5--3-2--|1-------|1'--6-5--|6-------|5--3-2--|3-------|2'--1'-6--|5--6-1'--|2--3-5--|1-------", chords: '1645145143264151' },
  { until: 22, bpm: 70, key: 62, soft: true, // tối
    tune: "3---5---|6-5-3---|2---3---|5-------|3---5---|1'-6-5---|3-2-1-2-|1-------|6---1'---|7-6-5---|4---6---|5-3-----|6---1'---|2'-1'-6---|5-3-2---|1-------", chords: '1425165143214251' },
].map((s) => ({ ...s, tune: s.tune.split('|').map((b) => b.match(/\d'?|-/g)) }));
SONGS.push({ ...SONGS[0], until: 24 });
const HOI = { bpm: 92, key: 60, tune: "1-3-5---|6-5-3---|4-6-1'---|7-6-5---|6-1'-6-5-|3-5-3---|2-3-4-2-|5-------|1'---7-6-|5-3-5---|6---5-4-|3-------|4-6-5-3-|2-3-1---|2---5---|1-------".split('|').map((b) => b.match(/\d'?|-/g)), chords: '1645625116464251' }; // bài Cicada hát đêm hội
export const songAt = (hour) => hour === 'hoi' ? HOI : SONGS.find((s) => hour < s.until) ?? SONGS[0];
const MAJOR = [0, 2, 4, 5, 7, 9, 11], pitch = (key, deg) => 440 * 2 ** ((key + MAJOR[(deg - 1) % 7] + 12 * Math.floor((deg - 1) / 7) - 69) / 12);

function note(ctx, out, f, t, len, vol, kind) {
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (kind === 'pad' ? len * 0.35 : 0.008)); g.gain.exponentialRampToValueAtTime(0.0001, t + len); g.connect(out);
  const layers = { pluck: [['triangle', 1, 1], ['sine', 2, 0.25]], bell: [['sine', 1, 1], ['sine', 3, 0.16]], bass: [['sine', 1, 1], ['triangle', 1, 0.25]], pad: [['sine', 1, 1]] }[kind];
  for (const [type, mul, amp] of layers) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f * mul; if (amp === 1) o.connect(g); else { const a = ctx.createGain(); a.gain.value = amp; o.connect(a); a.connect(g); } o.start(t); o.stop(t + len + 0.03); }
}
export function playBar(ctx, out, song, n, t) { // chơi ô nhịp thứ n từ giây t, trả về độ dài ô nhịp
  const e = 30 / song.bpm, bar = song.tune[n % 16], root = +song.chords[n % 16], round = Math.floor(n / 16) % 3; // lượt 1 gảy đàn, lượt 2 chuông, lượt 3 chỉ còn đệm cho đỡ nhàm
  if (round < 2) bar.forEach((x, i) => { if (x === '-') return; let len = 1; while (bar[i + len] === '-') len++; note(ctx, out, pitch(song.key, +x[0] + (x[1] ? 7 : 0) + (round ? 7 : 0)), t + i * e, Math.max(0.5, len * e * 1.15), round ? 0.10 : 0.17, round || song.soft ? 'bell' : 'pluck'); });
  note(ctx, out, pitch(song.key - 24, root), t, e * 3.8, 0.20, 'bass'); if (!song.soft) note(ctx, out, pitch(song.key - 24, root + 4), t + e * 4, e * 3.4, 0.13, 'bass');
  (song.soft ? [0, 2, 4, 6] : [1, 2, 3, 5, 6, 7]).forEach((i, k) => note(ctx, out, pitch(song.key - 12, root + [0, 2, 4, 7, 4, 2][k]), t + i * e, e * 2.6, 0.045, 'pluck'));
  for (const d of [0, 2, 4]) note(ctx, out, pitch(song.key - 12, root + d), t, e * 8, 0.028, 'pad');
  return e * 8;
}
