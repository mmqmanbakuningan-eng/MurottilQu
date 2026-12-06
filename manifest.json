// Manifest PWA dinamis: nama, deskripsi, warna, dan ikon mengikuti Pengaturan aplikasi (nama + logo).
// Diakses lewat /manifest.json (lihat rewrites di vercel.json).
const crypto = require('crypto');
const { getCfg } = require('./_cfg');

module.exports = async (req, res) => {
  let c;
  try { c = await getCfg(); } catch (e) { c = null; }
  const cfg = (c && c.cfg) || { nama: 'MyMMQ', tag: '', sek: '', logo: '', wr: '' };
  const nama = String(cfg.nama || '').trim() || 'MyMMQ';
  const desc = String(cfg.tag || cfg.sek || 'Sistem Administrasi Madrasah Murottil Quran').slice(0, 200);
  const hasLogo = /^data:image\/(png|jpeg|webp);base64,/.test(cfg.logo || '');
  const v = hasLogo ? crypto.createHash('md5').update(cfg.logo).digest('hex').slice(0, 8) : '';
  const icon = (s, p) => hasLogo
    ? `/api/icon?s=${s}&p=${p}&v=${v}`
    : (p === 'maskable' ? '/icon-maskable-512.png' : `/icon-${s}.png`);
  const theme = /^#[0-9a-f]{6}$/i.test(cfg.wr || '') ? cfg.wr : '#00674F';

  const manifest = {
    id: '/index.html',
    name: nama,
    short_name: nama.length > 12 ? nama.slice(0, 12).trimEnd() : nama,
    description: desc,
    start_url: '/index.html',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#ffffff',
    theme_color: theme,
    lang: 'id',
    dir: 'ltr',
    categories: ['education', 'productivity'],
    icons: [
      { src: icon(192, 'any'), sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: icon(512, 'any'), sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: icon(512, 'maskable'), sizes: '512x512', type: 'image/png', purpose: 'maskable' }
    ]
  };

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400');
  res.end(JSON.stringify(manifest, null, 2));
};
