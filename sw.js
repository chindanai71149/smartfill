/* sw.js — ให้มือถือ "จำ" หน้าดูขั้นตอนการโหลด (steps.html) ไว้ในเครื่อง
   เปิดครั้งแรกตอนมีเน็ต → ครั้งต่อไปสแกน QR ท้ายใบโหลดแล้วดูได้แม้ไม่มีเน็ต (ข้อมูลการโหลดอยู่ใน QR เอง)
   มีเน็ต = ใช้หน้าล่าสุดจากเว็บเสมอ · ไม่มีเน็ต = ใช้หน้าที่จำไว้ */
const CACHE = 'smartfill-steps-v1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['steps.html'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !/\/steps\.html$/.test(u.pathname)) return;   // จำเฉพาะหน้าดูขั้นตอน (ไม่ยุ่งกับ api / ไฟล์อื่น)
  e.respondWith(
    fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put('steps.html', cp)); } return r; })
      .catch(() => caches.match('steps.html'))
  );
});
