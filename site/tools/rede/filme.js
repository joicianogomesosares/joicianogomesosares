// O vídeo entra no navegador aos pedaços (MediaSource), e nunca existe na página como um arquivo que se possa guardar.
// Aqui se calcula, a partir do MP4 comum, o cabeçalho de cada pedaço. Os dados do vídeo não mudam nem são copiados.
const u32 = (...v) => { const b = Buffer.alloc(v.length * 4); v.forEach((x, i) => b.writeUInt32BE(x >>> 0, i * 4)); return b; };
const cx = (t, ...p) => { const c = Buffer.concat(p); return Buffer.concat([u32(c.length + 8), Buffer.from(t, 'latin1'), c]); };
const cheio = (t, v, f, ...p) => cx(t, u32((v << 24 | f) >>> 0), ...p);
function* caixas(b, p, e) { while (p < e) { let s = b.readUInt32BE(p), h = 8; if (s === 1) { s = Number(b.readBigUInt64BE(p + 8)); h = 16; } if (s < h) throw Error('MP4 com caixa vazia'); yield { t: b.toString('latin1', p + 4, p + 8), a: p + h, e: p + s, p }; p += s; } }
const acha = (b, c, ...n) => n.reduce((c, t) => c && [...caixas(b, c.a, c.e)].find(x => x.t === t), c);

function trilha(b, trak) {
  const md = acha(b, trak, 'mdia'), h = acha(b, md, 'mdhd'), v1 = b[h.a] === 1, st = acha(b, md, 'minf', 'stbl'), q = t => acha(b, st, t), tk = acha(b, trak, 'tkhd'), id = b.readUInt32BE(tk.a + (b[tk.a] === 1 ? 20 : 12)), tipo = b.toString('latin1', acha(b, md, 'hdlr').a + 8, acha(b, md, 'hdlr').a + 12);
  const esc = b.readUInt32BE(h.a + (v1 ? 20 : 12)), sz = q('stsz'), n = b.readUInt32BE(sz.a + 8), fixo = b.readUInt32BE(sz.a + 4), S = [];
  for (let i = 0; i < n; i++) S.push({ z: fixo || b.readUInt32BE(sz.a + 12 + i * 4), k: 1, c: 0 });
  let i = 0; const ts = q('stts'); for (let j = 0; j < b.readUInt32BE(ts.a + 4); j++) for (let k = b.readUInt32BE(ts.a + 8 + j * 8); k--;) S[i++].d = b.readUInt32BE(ts.a + 12 + j * 8);
  const ct = q('ctts'); i = 0; if (ct) for (let j = 0; j < b.readUInt32BE(ct.a + 4); j++) for (let k = b.readUInt32BE(ct.a + 8 + j * 8); k--;) S[i++].c = b.readInt32BE(ct.a + 12 + j * 8);
  const ss = q('stss'); if (ss) { S.forEach(s => { s.k = 0; }); for (let j = 0; j < b.readUInt32BE(ss.a + 4); j++) S[b.readUInt32BE(ss.a + 8 + j * 4) - 1].k = 1; }
  const co = q('stco') || q('co64'), g = co.t === 'co64', sc = q('stsc'), nc = b.readUInt32BE(co.a + 4), R = []; for (let j = 0; j < b.readUInt32BE(sc.a + 4); j++) R.push([b.readUInt32BE(sc.a + 8 + j * 12), b.readUInt32BE(sc.a + 12 + j * 12)]);
  i = 0; for (let c = 1, r = 0; c <= nc; c++) { while (R[r + 1] && R[r + 1][0] <= c) r++; let o = g ? Number(b.readBigUInt64BE(co.a + 8 + (c - 1) * 8)) : b.readUInt32BE(co.a + 8 + (c - 1) * 4); for (let k = R[r][1]; k-- && i < n;) { S[i].o = o; o += S[i++].z; } }
  const el = acha(b, trak, 'edts', 'elst'), ini = el ? (b[el.a] === 1 ? Number(b.readBigInt64BE(el.a + 16)) : b.readInt32BE(el.a + 12)) : 0;
  let t = 0; for (const s of S) { s.t = t; t += s.d; } return { id, tipo, esc, S, ini: Math.max(0, ini), trak, st };
}
/* a mesma trilha sem as tabelas de amostras, que passam para os pedaços */
function vazia(b, tr) {
  const refaz = c => { const f = []; for (const x of caixas(b, c.a, c.e)) { if (x.t === 'edts') continue; if (['mdia', 'minf', 'stbl'].includes(x.t)) f.push(refaz(x)); else if (['stts', 'stsc', 'stco', 'co64'].includes(x.t)) f.push(cheio(x.t === 'co64' ? 'stco' : x.t, 0, 0, u32(0))); else if (x.t === 'stsz') f.push(cheio('stsz', 0, 0, u32(0, 0))); else if (['ctts', 'stss', 'sgpd', 'sbgp'].includes(x.t)) continue; else f.push(b.subarray(x.p, x.e)); } return cx(c.t, ...f); };
  return refaz(tr.trak);
}
exports.fatia = b => {
  const top = [...caixas(b, 0, b.length)], mv = top.find(x => x.t === 'moov'), md = top.find(x => x.t === 'mdat'), T = [...caixas(b, mv.a, mv.e)].filter(x => x.t === 'trak').map(x => trilha(b, x)), V = T.find(t => t.tipo === 'vide'), A = T.find(t => t.tipo === 'soun');
  if (mv.p > md.p) throw Error('MP4 sem faststart'); const mvh = acha(b, mv, 'mvhd'), dur = b.readUInt32BE(mvh.a + 16) / b.readUInt32BE(mvh.a + 12);
  /* os sons antes do começo (preparo do codificador) saem, e a imagem começa no instante zero */
  if (A) { let f = 0; while (A.S.length && A.ini >= A.S[0].t + A.S[0].d) { f = A.S[0].t + A.S[0].d; A.S.shift(); } A.S.forEach(s => { s.t -= f; }); } V.S.forEach(s => { s.c -= V.ini; });
  const av = acha(b, acha(b, V.trak, 'mdia'), 'minf', 'stbl', 'stsd'), ac = b.indexOf('avcC', av.a) + 4, mp = A && acha(b, acha(b, A.trak, 'mdia'), 'minf', 'stbl', 'stsd'), hx = x => x.toString(16).padStart(2, '0');
  const mime = 'video/mp4; codecs="avc1.' + hx(b[ac + 1]) + hx(b[ac + 2]) + hx(b[ac + 3]) + (A ? ', mp4a.40.' + objeto(b, mp) : '') + '"';
  const ts = [V, A].filter(Boolean), ini = Buffer.concat([cx('ftyp', Buffer.from('isom'), u32(512), Buffer.from('isomiso5iso6mp41')), cx('moov', b.subarray(mvh.p, mvh.e), ...ts.map(t => vazia(b, t)), cx('mvex', cheio('mehd', 0, 0, u32(Math.round(dur * b.readUInt32BE(mvh.a + 12)))), ...ts.map(t => cheio('trex', 0, 0, u32(t.id, 1, 0, 0, 0)))))]);
  /* um pedaço por quadro-chave: do primeiro byte que ele usa ao primeiro byte do quadro-chave seguinte */
  const ch = V.S.filter(s => s.k).map(s => s.o), lim = [md.a, ...ch.slice(1), md.e], seg = []; if (ch.some((x, i) => i && x <= ch[i - 1])) throw Error('quadros fora de ordem');
  for (let i = 0; i + 1 < lim.length; i++) {
    const a = lim[i], e = lim[i + 1], den = ts.map(t => [t, t.S.filter(s => s.o >= a && s.o < e)]).filter(x => x[1].length), monta = z => cx('moof', cheio('mfhd', 0, 0, u32(i + 1)), ...den.map(([t, S]) => {
      const cor = []; for (const s of S) { const u = cor[cor.length - 1]; if (u && u.f === s.o) { u.s.push(s); u.f += s.z; } else cor.push({ f: s.o + s.z, s: [s] }); } const vi = t === V;
      return cx('traf', cheio('tfhd', 0, 0x20000, u32(t.id)), cheio('tfdt', 1, 0, u32(Math.floor(S[0].t / 2 ** 32), S[0].t % 2 ** 32)), ...cor.map(c => cheio('trun', 1, vi ? 0xf01 : 0x301, u32(c.s.length, z + 8 + c.s[0].o - a), ...c.s.map(s => vi ? u32(s.d, s.z, s.k ? 0x2000000 : 0x1010000, s.c) : u32(s.d, s.z))))); }));
    seg.push([monta(monta(0).length), a, e]);
  }
  const tot = ts.reduce((s, t) => s + t.S.length, 0); return { mime, dur, ini, seg, tot };
};
function objeto(b, sd) { // tipo de AAC, na caixa esds
  let p = b.indexOf('esds', sd.a) + 8; const tam = () => { let n = 0, c; do { c = b[p++]; n = n << 7 | c & 127; } while (c & 128); return n; };
  if (b[p++] !== 3) return 2; tam(); const f = b[p + 2]; p += 3 + (f & 128 ? 2 : 0) + (f & 64 ? 1 + b[p] : 0) + (f & 32 ? 2 : 0); if (b[p++] !== 4) return 2; tam(); p += 13; if (b[p++] !== 5) return 2; tam(); return b[p] >> 3;
}
