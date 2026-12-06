// Ikon PWA dari logo aplikasi (data URL di Sheet): selalu dipotong BULAT.
// ?s=192|512|180  &  ?p=any (transparan) | maskable (latar putih, zona aman) | apple (latar putih)
// Bila belum ada logo, diarahkan ke ikon bawaan (logo MMQ) di root.
const { getCfg } = require('./_cfg');
let sharp = null;
try { sharp = require('sharp'); } catch (e) { sharp = null; }

module.exports = async (req, res) => {
  const q = new URL(req.url || '/', 'http://x').searchParams;
  const s = [180, 192, 512].includes(+q.get('s')) ? +q.get('s') : 512;
  const p = ['any', 'maskable', 'apple'].includes(q.get('p')) ? q.get('p') : 'any';
  const fb = p === 'maskable' ? '/icon-maskable-512.png' : p === 'apple' ? '/apple-touch-icon.png' : (s === 192 ? '/icon-192.png' : '/icon-512.png');

  let c;
  try { c = await getCfg(); } catch (e) { c = null; }
  const m = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec((c && c.cfg && c.cfg.logo) || '');
  const back = () => {
    res.statusCode = 302;
    res.setHeader('Location', fb);
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60');
    res.end();
  };
  if (!m || !sharp) return back();

  try {
    const buf = Buffer.from(m[2], 'base64');
    const inner = p === 'any' ? s : Math.round(s * (p === 'maskable' ? 0.70 : 0.88));
    const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${inner}" height="${inner}"><circle cx="${inner / 2}" cy="${inner / 2}" r="${inner / 2}"/></svg>`);
    const round = await sharp(buf).resize(inner, inner, { fit: 'cover' }).ensureAlpha()
      .composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
    const out = p === 'any'
      ? round
      : await sharp({ create: { width: s, height: s, channels: 3, background: '#ffffff' } })
          .composite([{ input: round, gravity: 'centre' }]).png({ compressionLevel: 9 }).toBuffer();
    res.statusCode = 200;
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Length', out.length);
    // URL membawa ?v=<hash logo>, jadi aman di-cache lama; berubah otomatis saat logo diganti
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
    res.end(out);
  } catch (e) { back(); }
};
