import { t } from './tieng.js';
// Chơi chung: hai máy nối thẳng với nhau bằng WebRTC. Máy chủ công cộng của PeerJS chỉ giúp hai máy tìm thấy nhau lúc đầu.
// shortcut: phụ thuộc máy chủ miễn phí đó, đông người chơi thì tự dựng peerjs-server.
const DESK = 'wss://0.peerjs.com/peerjs?key=peerjs&version=1.5.5';
const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] }; // shortcut: không có máy chuyển tiếp TURN, nên vài mạng di động chặn nối thẳng sẽ không vào được; muốn chắc thì thuê TURN
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', LOST = 45e3; // bỏ I L O 0 1 cho đỡ nhầm
export const CODE = /^[A-HJKMNP-Z2-9]{5}$/, MAX = 3; // MAX: số khách cùng lúc
const rand = (n) => Array.from(crypto.getRandomValues(new Uint32Array(n)), (v) => ABC[v % ABC.length]).join('');
export const newCode = () => rand(5);

function desk(id, on) { // bàn giới thiệu, rớt thì tự gọi lại cho tới khi đóng
  const token = rand(12); let ws, beat, over = false;
  const dial = () => {
    ws = new WebSocket(`${DESK}&id=${id}&token=${token}`); ws.onopen = () => { beat = setInterval(() => send({ type: 'HEARTBEAT' }), 5000); };
    ws.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m && typeof m === 'object') on(m); }; ws.onclose = () => { clearInterval(beat); if (!over) setTimeout(() => over || dial(), 2500); };
  };
  const send = (m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); }; dial();
  return { send, close() { over = true; clearInterval(beat); ws.close(); } };
}
const settled = (pc) => new Promise((r) => { if (pc.iceGatheringState === 'complete') return r(); const t = setTimeout(r, 3000); pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); r(); } }; });
function wire(pc, ch, { open, msg, end }) { // một đường dây tới một máy
  let seen = Date.now(), over = false; const link = { send(o) { if (ch.readyState === 'open') try { ch.send(JSON.stringify(o)); return true; } catch { /* nghẽn thì bỏ gói này */ } return false; }, close() { setTimeout(() => pc.close(), 300); stop(); } };
  const stop = () => { if (over) return false; over = true; clearInterval(watch); return true; }, finish = () => { if (stop()) { pc.close(); end(link); } };
  const watch = setInterval(() => { if (Date.now() - seen > LOST) finish(); }, 5000);
  ch.onopen = () => open?.(link); ch.onclose = finish; pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') finish(); };
  ch.onmessage = (e) => { if (over || typeof e.data !== 'string' || e.data.length > 2e5) return; seen = Date.now(); let m; try { m = JSON.parse(e.data); } catch { return; } if (m && typeof m === 'object') msg(link, m); };
  return link;
}

export function host(code, { join, msg, gone }) { // mở đảo đón khách; join(link, lời chào), msg(link, m), gone(link)
  return new Promise((ok, no) => {
    const links = new Map(); let n = 0, wait = 0; const late = setTimeout(() => { d.close(); no(Error(t`Chưa mở được đảo. Kiểm tra mạng rồi thử lại nhé.`)); }, 12e3);
    const answer = async (m) => {
      if (wait > 5 || m.payload?.sdp?.type !== 'offer') return; wait++; const pc = new RTCPeerConnection(ICE), free = setTimeout(() => { wait--; if (pc.connectionState !== 'connected') pc.close(); }, 25e3); void free;
      pc.ondatachannel = (e) => { const link = wire(pc, e.channel, {
        msg(l, o) { if (links.has(l.id)) return msg(l, o); if (o.t !== 'hi' || l.id) return; if (links.size >= MAX) { l.send({ t: 'full' }); return l.close(); } l.id = ++n; links.set(l.id, l); join(l, o); },
        end(l) { if (links.delete(l.id)) gone(l); } }); void link; };
      try { await pc.setRemoteDescription(m.payload.sdp); await pc.setLocalDescription(await pc.createAnswer()); await settled(pc); d.send({ type: 'ANSWER', dst: m.src, payload: { sdp: pc.localDescription, type: 'data', connectionId: m.payload.connectionId } }); } catch { pc.close(); }
    };
    const d = desk('dao-gio-nom-' + code, (m) => {
      if (m.type === 'OPEN') { clearTimeout(late); ok({ host: true, code, links, send: (o, skip) => { for (const l of links.values()) if (l !== skip) l.send(o); }, close() { d.close(); for (const l of links.values()) { l.send({ t: 'bye' }); l.close(); } links.clear(); } }); }
      else if (m.type === 'ID-TAKEN') { clearTimeout(late); d.close(); no(Error(t`Mã này đang có người dùng, thử lại nhé.`)); } else if (m.type === 'OFFER') answer(m);
    });
  });
}

export function visit(code, hello, { msg, end }) { // sang đảo bạn; xong khi chủ đảo gửi hòn đảo về
  return new Promise((ok, no) => {
    const pc = new RTCPeerConnection(ICE), ch = pc.createDataChannel('dao'), to = 'dao-gio-nom-' + code; let world = null, asked = false; const line = 'dc_' + rand(8);
    const fail = (t) => { clearTimeout(late); d.close(); pc.close(); no(Error(t)); }, late = setTimeout(() => fail(t`Hai máy chưa nối được với nhau. Thử đổi sang Wi-Fi khác hoặc 4G nhé.`), 30e3);
    const net = { host: false, code, send: (o) => link.send(o), close() { link.send({ t: 'bye' }); link.close(); } };
    const link = wire(pc, ch, { open: (l) => { d.close(); l.send({ t: 'hi', ...hello }); }, end: () => (world ? end() : fail(t`Đường nối vừa bị ngắt. Thử lại nhé.`)),
      msg(l, m) { if (world) return msg(l, m); if (m.t === 'full') return fail(t`Đảo này đang đủ khách rồi, chờ chút nhé.`); if (m.t === 'world' && m.world) { clearTimeout(late); world = m; ok(Object.assign(net, { world: m })); } } });
    const d = desk('dao-gio-nom-khach-' + rand(10), async (m) => {
      if (m.type === 'OPEN' && !asked) { asked = true; try { await pc.setLocalDescription(await pc.createOffer()); await settled(pc); d.send({ type: 'OFFER', dst: to, payload: { sdp: pc.localDescription, type: 'data', connectionId: line, label: line, reliable: true, serialization: 'raw' } }); } catch { fail(t`Trình duyệt này chưa nối máy được.`); } }
      else if (m.type === 'EXPIRE' || (m.type === 'LEAVE' && m.src === to)) { if (ch.readyState !== 'open') fail(t`Không thấy đảo nào đang mở với mã này. Hỏi lại bạn mình nhé.`); }
      else if (m.type === 'ANSWER' && m.src === to && m.payload?.sdp?.type === 'answer') pc.setRemoteDescription(m.payload.sdp).catch(() => fail(t`Đường nối bị lỗi. Thử lại nhé.`));
    });
  });
}
