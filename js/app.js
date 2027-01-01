/**
 * MasjidHub — frontend SPA untuk GitHub Pages
 * Backend: REST API Google Apps Script, alamatnya di js/config.js
 * ------------------------------------------------------------------
 * B     = data yang sudah dikonfirmasi server
 * D     = B + perubahan lokal yang masih dikirim (yang dilihat pengguna)
 * Antre = daftar perubahan yang belum dikonfirmasi
 *
 * Setiap aksi langsung mengubah D dan layar, lalu dikirim di latar belakang.
 * Jika server menolak, aksi dikeluarkan dari antrean dan D dihitung ulang.
 */
(() => {
'use strict';

/* ================= 1. UTILITAS ================= */
const IKON = { // Lucide, lisensi ISC
  'arrow-down': '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
  'arrow-down-left': '<path d="M17 7 7 17"/><path d="M17 17H7V7"/>',
  'arrow-up': '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
  'arrow-up-right': '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  'badge-check': '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76"/><path d="m16 9-5.5 5.5L8 12"/>',
  'banknote': '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
  'bell': '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
  'calendar': '<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/>',
  'calendar-days': '<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M8 13h.01"/><path d="M12 13h.01"/><path d="M16 13h.01"/><path d="M8 17h.01"/><path d="M12 17h.01"/><path d="M16 17h.01"/>',
  'camera': '<path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"/><circle cx="12" cy="13" r="3"/>',
  'chart-column': '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  'chevrons-up-down': '<path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>',
  'circle-check': '<circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/>',
  'clipboard-check': '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
  'clock': '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  'cloud-check': '<path d="m17 15-5.5 5.5L9 18"/><path d="M5.516 16.07A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 3.501 7.327"/>',
  'cloud-off': '<path d="M10.94 5.274A7 7 0 0 1 15.71 10h1.79a4.5 4.5 0 0 1 4.222 6.057"/><path d="M18.796 18.81A4.5 4.5 0 0 1 17.5 19H9A7 7 0 0 1 5.79 5.78"/><path d="m2 2 20 20"/>',
  'cloud-upload': '<path d="M12 13v8"/><path d="M5 16.75A7 7 0 1 1 15.71 9h1.79a4.5 4.5 0 0 1 1.5 8.742"/><path d="m9 16 3-3 3 3"/>',
  'copy': '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  'download': '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
  'external-link': '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  'eye': '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
  'file-spreadsheet': '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M8 13h2"/><path d="M14 13h2"/><path d="M8 17h2"/><path d="M14 17h2"/>',
  'file-text': '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  'form': '<path d="M4 14h6"/><path d="M4 2h10"/><rect x="4" y="18" width="16" height="4" rx="1"/><rect x="4" y="6" width="16" height="4" rx="1"/>',
  'hand-coins': '<path d="M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17"/><path d="m7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"/><path d="m2 16 6 6"/><circle cx="16" cy="9" r="2.9"/><circle cx="6" cy="5" r="3"/>',
  'hand-heart': '<path d="M11 14h2a2 2 0 0 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16"/><path d="m14.45 13.39 5.05-4.694C20.196 8 21 6.85 21 5.75a2.75 2.75 0 0 0-4.797-1.837.276.276 0 0 1-.406 0A2.75 2.75 0 0 0 11 5.75c0 1.2.802 2.248 1.5 2.946L16 11.95"/><path d="m2 15 6 6"/><path d="m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a1 1 0 0 0-2.75-2.91"/>',
  'heart-handshake': '<path d="M19.414 14.414C21 12.828 22 11.5 22 9.5a5.5 5.5 0 0 0-9.591-3.676.6.6 0 0 1-.818.001A5.5 5.5 0 0 0 2 9.5c0 2.3 1.5 4 3 5.5l5.535 5.362a2 2 0 0 0 2.879.052 2.12 2.12 0 0 0-.004-3 2.124 2.124 0 1 0 3-3 2.124 2.124 0 0 0 3.004 0 2 2 0 0 0 0-2.828l-1.881-1.882a2.41 2.41 0 0 0-3.409 0l-1.71 1.71a2 2 0 0 1-2.828 0 2 2 0 0 1 0-2.828l2.823-2.762"/>',
  'hourglass': '<path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/>',
  'house': '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  'id-card': '<path d="M13 19a4 4 0 0 0-8 0"/><path d="M16 10h2"/><path d="M16 14h2"/><circle cx="9" cy="12" r="3"/><rect x="2" y="5" width="20" height="14" rx="2"/>',
  'image': '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  'landmark': '<path d="M10 18v-7"/><path d="M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="M3 22h18"/><path d="M6 18v-7"/>',
  'layout-dashboard': '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  'lightbulb': '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  'log-out': '<path d="m16 17 5-5-5-5"/><path d="M21 12H9"/><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>',
  'mail': '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>',
  'map-pin': '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  'menu': '<path d="M4 5h16"/><path d="M4 12h16"/><path d="M4 19h16"/>',
  'moon': '<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>',
  'mosque': '<path d="M12.268 2a2 2 0 0 0 3.465 2"/><path d="M14 5v3"/><path d="M16 22v-3a2 2 0 0 0-4 0v3"/><path d="M21 13c-.662-1.497-1.666-2.753-2.9-3.63C16.825 8.47 15.422 8 14 8s-2.826.47-4.1 1.37C8.668 10.248 7.663 11.504 7 13z"/><path d="M3 9h4"/><path d="M7 22V6a5 5 0 0 0-2-4 5 5 0 0 0-2 4v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>',
  'package': '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><polyline points="3.29 7 12 12 20.71 7"/><path d="m7.5 4.27 9 5.15"/>',
  'pencil': '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
  'phone': '<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/>',
  'pill': '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7"/><path d="m8.5 8.5 7 7"/>',
  'plus': '<path d="M5 12h14"/><path d="M12 5v14"/>',
  'qr-code': '<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>',
  'search': '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
  'section': '<path d="M16 5a4 3 0 0 0-8 0c0 4 8 3 8 7a4 3 0 0 1-8 0"/><path d="M8 19a4 3 0 0 0 8 0c0-4-8-3-8-7a4 3 0 0 1 8 0"/>',
  'settings': '<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"/><circle cx="12" cy="12" r="3"/>',
  'sheet': '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="3" x2="21" y1="9" y2="9"/><line x1="3" x2="21" y1="15" y2="15"/><line x1="9" x2="9" y1="9" y2="21"/><line x1="15" x2="15" y1="9" y2="21"/>',
  'shield-check': '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  'shield-user': '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="M6.376 18.91a6 6 0 0 1 11.249.003"/><circle cx="12" cy="11" r="4"/>',
  'sun': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  'text': '<path d="M21 5H3"/><path d="M15 12H3"/><path d="M17 19H3"/>',
  'trash-2': '<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  'trending-down': '<path d="M16 17h6v-6"/><path d="m22 17-8.5-8.5-5 5L2 7"/>',
  'trending-up': '<path d="M16 7h6v6"/><path d="m22 7-8.5 8.5-5-5L2 17"/>',
  'triangle-alert': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  'user': '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  'user-cog': '<path d="M10 15H6a4 4 0 0 0-4 4v2"/><path d="m14.305 16.53.923-.382"/><path d="m15.228 13.852-.923-.383"/><path d="m16.852 12.228-.383-.923"/><path d="m16.852 17.772-.383.924"/><path d="m19.148 12.228.383-.923"/><path d="m19.53 18.696-.382-.924"/><path d="m20.772 13.852.924-.383"/><path d="m20.772 16.148.924.383"/><circle cx="18" cy="15" r="3"/><circle cx="9" cy="7" r="4"/>',
  'user-plus': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/>',
  'users': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>',
  'wallet': '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  'zap': '<path d="M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z"/>'
};
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const e = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ik = n => `<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">${IKON[n] || ''}</svg>`;
const ribu = n => Math.round(Number(n) || 0).toLocaleString('id-ID');
const rp = n => 'Rp ' + ribu(n);
const angkaDari = s => Number(String(s).replace(/\D/g, '')) || 0;
const idBaru = () => window.crypto?.randomUUID?.() || 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
const jumlah = (a, f) => a.reduce((s, x) => s + f(x), 0);
const inisial = n => String(n || '?').replace(/^(H\.|Hj\.|Ust\.|Ustadz|dr\.|Bpk\.|Ibu|KH\.)\s*/i, '').split(/\s+/).slice(0, 2).map(x => x[0] || '').join('').toUpperCase();
const tunda = (f, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };

// Semua tanggal memakai WIB, apa pun zona waktu perangkat.
const WIB = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const kini = () => {
  const p = {};
  WIB.formatToParts(new Date()).forEach(x => { p[x.type] = x.value; });
  return { tgl: `${p.year}-${p.month}-${p.day}`, jam: `${p.hour}:${p.minute}` };
};
const utc = t => new Date(t.slice(0, 10) + 'T00:00:00Z');
const geserHari = (t, n) => new Date(utc(t).getTime() + n * 864e5).toISOString().slice(0, 10);
const geserBulan = (b, n) => { const d = new Date(b.slice(0, 7) + '-01T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };
const fmt = o => { const f = new Intl.DateTimeFormat('id-ID', { timeZone: 'UTC', ...o }); return t => t ? f.format(utc(t)) : '-'; };
const tglPendek = fmt({ day: 'numeric', month: 'short', year: 'numeric' });
const tglLengkap = fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const namaBulan = fmt({ month: 'long', year: 'numeric' });
const bulanPendek = fmt({ month: 'short' });
const namaHari = fmt({ weekday: 'long' });
const hijriah = o => {
  try {
    const f = new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura', { timeZone: 'UTC', ...o });
    return t => f.formatToParts(utc(t)).filter(p => p.type !== 'era').map(p => p.value).join('').trim() + ' H';
  } catch (_) { return () => ''; }
};
const hijriHari = hijriah({ day: 'numeric', month: 'long', year: 'numeric' });
const hijriBulan = hijriah({ month: 'long', year: 'numeric' });
const lalu = w => {
  const k = kini(), m = Math.round((Date.parse(`${k.tgl}T${k.jam}:00Z`) - Date.parse(w.slice(0, 16) + ':00Z')) / 6e4);
  return m < 1 ? 'Baru saja' : m < 60 ? m + ' menit lalu' : m < 1440 ? Math.floor(m / 60) + ' jam lalu' : m < 10080 ? Math.floor(m / 1440) + ' hari lalu' : tglPendek(w);
};

/** Penyimpanan lokal yang tidak pernah melempar galat (iframe bisa memblokirnya). */
const Simpan = {
  ambil(k) { try { return JSON.parse(localStorage.getItem('mh_' + k)); } catch (_) { return null; } },
  taruh(k, v) { try { localStorage.setItem('mh_' + k, JSON.stringify(v)); } catch (_) { Simpan.hapus(k); } },
  hapus(k) { try { localStorage.removeItem('mh_' + k); } catch (_) { /* diblokir browser */ } }
};

const GAS_URL = (window.MASJIDHUB || {}).GAS_URL || '';

/**
 * Memanggil satu fungsi API di Apps Script.
 * Content-Type wajib text/plain: application/json memicu permintaan OPTIONS yang tidak dilayani Apps Script.
 */
async function server(fungsi, ...arg) {
  let r;
  try {
    const h = await fetch(GAS_URL, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit',
      body: JSON.stringify({ fungsi, arg }), signal: AbortSignal.timeout?.(90000)
    });
    r = await h.json(); // halaman galat Google berupa HTML, jadi ikut dianggap gangguan jaringan
  } catch (_) { throw Object.assign(new Error('Koneksi ke server terputus.'), { jaringan: true }); }
  if (!r.success) throw Object.assign(new Error(r.message || 'Terjadi gangguan.'), { kode: r.kode || '' });
  return r.data;
}

/* ================= 2. STATE ================= */
/** Naikkan bila bentuk data berubah, supaya simpanan lama di perangkat diabaikan. */
const SKEMA = 2;
const DANA = ['Operasional', 'Zakat'];
const TABEL = ['Jadwal', 'Jamaah', 'Keahlian', 'Mustahik', 'Penyaluran', 'Donasi', 'Kas', 'Inventaris', 'Pengguna'];
const kosongkan = () => ({ aku: null, versi: {}, publik: { info: {}, stat: {}, saldo: {}, laporan: {} }, ...Object.fromEntries(TABEL.map(t => [t, []])) });
const PENGURUS = ['admin', 'bendahara', 'sekretaris'];
let B = kosongkan(), D = B, token = null, Antre = [], generasi = 0, waktuSinkron = '', clientId = '';
/** Kunjungan pertama: halaman sudah tampil, angkanya masih ditunggu. */
const memuat = () => !B.versi.publik;
const pengurus = () => !!D.aku && PENGURUS.includes(D.aku.peran);
const boleh = (...p) => !!D.aku && p.includes(D.aku.peran);

const memo = {};
/** Hitung sekali per perubahan data, bukan setiap kali layar digambar. */
const sekali = (k, f) => { const m = memo[k]; if (m && m.g === generasi) return m.v; const v = f(); memo[k] = { g: generasi, v }; return v; };

function terimaData(h) {
  if (!h) return;
  if (h.aku && B.aku && h.aku.peran !== B.aku.peran) {
    // Peran diubah Admin: buang data dan halaman dari hak akses sebelumnya.
    B = Object.assign(kosongkan(), { publik: B.publik, versi: { publik: B.versi.publik } });
    buangPanel();
    Object.keys(bukti).forEach(k => delete bukti[k]);
    setTimeout(() => ke(hal), 0);
  }
  for (const t in h.tabel || {}) {
    if (Number(h.versi[t]) < Number(B.versi[t] || 0)) continue; // jawaban lama, abaikan
    const { k, r } = h.tabel[t];
    B[t] = r.map(b => { const o = {}; k.forEach((x, i) => { o[x] = b[i]; }); return o; });
    B.versi[t] = h.versi[t];
  }
  if (h.publik) { B.publik = h.publik; B.versi.publik = h.versi.publik; }
  if (h.aku) B.aku = h.aku;
  if (h.waktu) waktuSinkron = h.waktu;
  if (h.clientId !== undefined && h.clientId !== clientId) {
    clientId = h.clientId;
    // Halaman masuk sudah terbuka sebelum data tiba: tampilkan tombol Google, kecuali email sedang diisi.
    if (hal === 'masuk' && msk.tahap === 'email' && !$('#mEmail')?.value) HAL.masuk.buka();
  }
  bangun();
}

function bangun() {
  D = { ...B };
  Antre.forEach(op => { try { TERAP[op.aksi]?.(D, op.data); } catch (err) { console.warn(err); } });
  generasi++;
  document.body.classList.toggle('memuat', memuat());
  simpanLokal();
  gambar();
}

const simpanLokal = tunda(() => {
  if (memuat()) return;
  // Data umum disimpan untuk semua pengunjung, jadi kunjungan berikutnya tampil seketika.
  Simpan.taruh('publik', { skema: SKEMA, clientId, publik: B.publik, Jadwal: B.Jadwal, versi: { publik: B.versi.publik, Jadwal: B.versi.Jadwal } });
  if (!B.aku) return;
  // Data mustahik dan daftar akun sensitif, jadi tidak ditinggalkan di perangkat.
  const { Mustahik, Pengguna, ...isi } = B, versi = { ...B.versi };
  delete versi.Mustahik;
  delete versi.Pengguna;
  Simpan.taruh('data', { ...isi, versi, skema: SKEMA });
}, 400);

/* ---- Perubahan optimistik: cermin dari AKSI di Kode.gs ---- */
const cari = (t, id) => D[t].find(x => x.id === id);
const taruh = (d, t, b) => { d[t] = d[t].some(x => x.id === b.id) ? d[t].map(x => x.id === b.id ? { ...x, ...b } : x) : [...d[t], b]; };
const buang = (d, t, id) => { d[t] = d[t].filter(x => x.id !== id); };
const danaDonasi = d => d.jenis === 'Zakat' ? 'Zakat' : 'Operasional';
const bacaKas = aku => !!aku && ['admin', 'bendahara'].includes(aku.peran);
const CONTOH = /^(k[dp]-)?contoh-/;
const samar = nik => nik ? { nik: nik.slice(0, 4) + '********' + nik.slice(-4) } : {};
const TERAP = {
  'jamaah.simpan': (d, { nik, ...x }) => taruh(d, 'Jamaah', { ...x, ...samar(nik) }),
  'profil.simpan': (d, x) => taruh(d, 'Jamaah', { ...x, id: d.aku.jamaahId }),
  'keahlian.simpan': (d, x) => taruh(d, 'Keahlian', x),
  'keahlian.hapus': (d, x) => buang(d, 'Keahlian', x.id),
  'mustahik.simpan'(d, x) {
    const { nik, ...b } = x, lama = d.Mustahik.some(m => m.id === x.id);
    taruh(d, 'Mustahik', { ...(lama ? {} : { status: 'Menunggu', catatan: '', dibuat: kini().tgl, nik: '' }), ...b, ...samar(nik) });
  },
  'mustahik.status': (d, x) => taruh(d, 'Mustahik', { id: x.id, status: x.status, catatan: x.catatan }),
  'mustahik.hapus': (d, x) => buang(d, 'Mustahik', x.id),
  'penyaluran.simpan'(d, x) {
    const m = d.Mustahik.find(y => y.id === x.mustahikId) || {};
    taruh(d, 'Penyaluran', { ...x, nama: m.nama, penerima: x.penerima || m.nama, petugas: d.aku.nama });
    if (m.id) taruh(d, 'Mustahik', { id: m.id, status: 'Terverifikasi', catatan: x.catatan || m.catatan });
    if (!x.nominal) return;
    if (!bacaKas(d.aku)) d.publik = { ...d.publik, saldo: { ...d.publik.saldo, [x.dana]: (d.publik.saldo[x.dana] || 0) - x.nominal } };
    else taruh(d, 'Kas', { id: 'kp-' + x.id, tanggal: x.tanggal, jenis: 'Keluar', kategori: 'Penyaluran Mustahik', keterangan: x.jenis + ' untuk ' + m.kategori, nominal: x.nominal, sumber: 'penyaluran:' + x.id, petugas: d.aku.nama, dana: x.dana, buktiId: x.buktiId });
  },
  'penyaluran.hapus': (d, x) => { buang(d, 'Penyaluran', x.id); buang(d, 'Kas', 'kp-' + x.id); },
  'donasi.verifikasi'(d, x) {
    const n = d.Donasi.find(y => y.id === x.id);
    if (!n) return;
    taruh(d, 'Donasi', { id: x.id, status: 'Terverifikasi', catatan: '', verifikator: d.aku.nama, kwitansi: n.email ? 'antre' : '' });
    taruh(d, 'Kas', { id: 'kd-' + x.id, tanggal: x.tanggal, jenis: 'Masuk', kategori: n.jenis, keterangan: `Donasi ${n.jenis} via ${n.metode}`, nominal: n.nominal, sumber: 'donasi:' + x.id, petugas: d.aku.nama, dana: danaDonasi(n), buktiId: n.buktiId });
  },
  'donasi.tolak': (d, x) => taruh(d, 'Donasi', { id: x.id, status: 'Ditolak', catatan: x.catatan, verifikator: d.aku.nama }),
  'donasi.batal': (d, x) => { taruh(d, 'Donasi', { id: x.id, status: 'Menunggu', catatan: '', verifikator: '', kwitansi: '' }); buang(d, 'Kas', 'kd-' + x.id); },
  'kas.simpan': (d, x) => taruh(d, 'Kas', { sumber: '', petugas: d.aku.nama, ...x }),
  'kas.hapus': (d, x) => buang(d, 'Kas', x.id),
  'inventaris.simpan': (d, x) => taruh(d, 'Inventaris', x),
  'inventaris.hapus': (d, x) => buang(d, 'Inventaris', x.id),
  'jadwal.simpan': (d, x) => taruh(d, 'Jadwal', x),
  'jadwal.hapus': (d, x) => buang(d, 'Jadwal', x.id),
  'pengguna.simpan': (d, x) => taruh(d, 'Pengguna', { ...(d.Pengguna.some(u => u.id === x.id) ? {} : { status: 'menunggu', jamaahId: '', dibuat: kini().tgl }), ...x }),
  'pengguna.status': (d, x) => taruh(d, 'Pengguna', { id: x.id, status: x.aktif ? 'aktif' : 'nonaktif' }),
  'pengaturan.simpan': (d, x) => { d.publik = { ...d.publik, info: { ...d.publik.info, ...x } }; },
  'contoh.hapus': d => TABEL.forEach(t => { d[t] = d[t].filter(x => !CONTOH.test(x.id)); })
};

/* ================= 3. PENGIRIMAN DI LATAR BELAKANG ================= */
let mengirim = false, percobaan = 0, pewaktuKirim;

/** foto: { tabel, besar, kecil }. Foto diunggah di latar belakang sebelum aksinya dikirim. */
function kirim(aksi, data, pesan, foto) {
  const op = { opId: idBaru(), aksi, data };
  if (foto) {
    op.unggah = { tabel: foto.tabel, gambar: foto.besar };
    op.data = { ...data, thumb: foto.kecil, [foto.tabel === 'Inventaris' ? 'fotoId' : 'buktiId']: 'lokal' };
    bukti[foto.tabel + data.id] = Promise.resolve(foto.besar);
  }
  Antre.push(op);
  bangun();
  if (pesan) roti(pesan);
  simpanAntre();
  clearTimeout(pewaktuKirim);
  // Jeda singkat supaya beberapa klik beruntun menjadi satu panggilan server.
  pewaktuKirim = setTimeout(kosongkanAntre, 250);
  statusSimpan();
}
const simpanAntre = () => Antre.length ? Simpan.taruh('antre', { oleh: B.aku?.id, isi: Antre }) : Simpan.hapus('antre');

async function kosongkanAntre() {
  if (mengirim || !Antre.length || !token) return;
  mengirim = true;
  const kelompok = Antre.slice(0, 40), asal = token;
  let tungguUlang = 0;
  statusSimpan();
  try {
    for (const op of [...kelompok]) {
      if (!op.unggah) continue;
      try {
        const u = await server('apiUnggah', token, op.unggah.tabel, op.data.id, op.opId, op.unggah.gambar);
        if (token !== asal) return;
        op.data = { ...op.data, berkas: u.berkas };
        delete op.unggah;
      } catch (err) {
        if (token !== asal) return;
        if (err.jaringan || err.kode) throw err;
        // Foto ditolak server: batalkan aksi ini saja, yang lain tetap dikirim.
        kelompok.splice(kelompok.indexOf(op), 1);
        Antre = Antre.filter(o => o !== op);
        bangun();
        roti('Perubahan dibatalkan: ' + err.message, true);
      }
    }
    if (!kelompok.length) return;
    const h = await server('apiMutasi', token, kelompok);
    if (token !== asal) return;
    percobaan = 0;
    gabungHasil(h);
    const selesai = new Set(h.hasil.map(x => x.opId));
    Antre = Antre.filter(op => !selesai.has(op.opId));
    h.hasil.filter(x => !x.ok).forEach(x => roti('Perubahan dibatalkan: ' + x.pesan, true));
    bangun();
    setTimeout(sinkron, 1200);
  } catch (err) {
    if (token !== asal) return;
    if (err.kode === 'SESI') return pakaiTokenTab() || keluar('Sesi berakhir. Silakan masuk kembali.');
    percobaan++;
    if (err.jaringan || err.kode === 'SIBUK' || percobaan < 3) tungguUlang = Math.min(30000, 2000 * 2 ** (percobaan - 1));
    else {
      const id = new Set(kelompok.map(o => o.opId));
      Antre = Antre.filter(op => !id.has(op.opId));
      percobaan = 0;
      bangun();
      roti('Perubahan dibatalkan: ' + err.message, true);
    }
  } finally {
    mengirim = false;
    simpanAntre();
    statusSimpan();
    if (Antre.length) { clearTimeout(pewaktuKirim); pewaktuKirim = setTimeout(kosongkanAntre, tungguUlang); }
  }
}

/** Menggabungkan baris yang baru ditulis server tanpa mengunduh ulang tabel. */
function gabungHasil(h) {
  for (const t in h.baris || {}) {
    if (!B[t]) continue;
    const peta = new Map(B[t].map(x => [x.id, x]));
    h.baris[t].isi.forEach(x => peta.set(x.id, x));
    h.baris[t].hapus.forEach(id => peta.delete(id));
    B[t] = [...peta.values()];
    if ((B.versi[t] || 0) === h.sebelum[t]) B.versi[t] = h.versi[t];
  }
}

function statusSimpan() {
  const el = $('#statusSimpan');
  const [ikon, teks] = percobaan ? [ik('cloud-off'), `${Antre.length} perubahan menunggu koneksi`]
    : Antre.length ? ['<span class="putar"></span>', 'Menyimpan'] : [ik('cloud-check'), 'Tersimpan'];
  el.innerHTML = ikon + `<em>${teks}</em>`;
  el.title = teks;
}

let sedangSinkron = false, sinkronTerakhir = 0;
async function sinkron() {
  if (sedangSinkron || mengirim) return;
  sedangSinkron = true;
  const asal = token;
  try {
    const h = await server('apiSinkron', token, B.versi, B.aku?.peran || '');
    if (token !== asal) return;
    sinkronTerakhir = Date.now();
    // Server memperpanjang sesi perangkat yang aktif. Ditunda bila ada kiriman yang masih memakai token lama.
    if (h.token && !mengirim) { token = h.token; Simpan.taruh('token', token); }
    terimaData(h);
    pramuatBukti();
  } catch (err) {
    if (err.kode === 'SESI' && token === asal && !pakaiTokenTab()) keluar('Sesi berakhir. Silakan masuk kembali.');
    else if (memuat()) gagalMuat(err);
  } finally { sedangSinkron = false; }
}

/** Hanya bila belum ada data sama sekali. Selain itu data terakhir tetap ditampilkan. */
function gagalMuat(err) {
  const belum = err.kode === 'BELUM_SIAP';
  layarPenuh(belum ? 'settings' : 'cloud-off', belum ? 'Aplikasi belum disiapkan' : 'Belum dapat terhubung', belum
    ? 'Buka editor Apps Script, pilih fungsi <b>setupAppEnvironment</b>, lalu klik Jalankan. Setelah selesai, muat ulang halaman ini.'
    : 'Periksa koneksi internet Anda. Untuk pengelola: pastikan GAS_URL di js/config.js benar dan aplikasi web Apps Script dapat diakses oleh <b>Siapa saja</b>.', true);
}
function layarPenuh(ikon, judul, teks, ulang) {
  $('#portal').hidden = $('#panel').hidden = true;
  $('#masuk').hidden = false;
  $('#masuk').innerHTML = `<div class="kartu"><span class="kotak-ikon">${ik(ikon)}</span><h2>${judul}</h2><p class="redup">${teks}</p>${ulang ? '<button class="btn btn-p" data-act="muatUlang">Coba Lagi</button>' : ''}</div>`;
}

/* ================= 4. SESI ================= */
/** Tab lain di perangkat ini mungkin sudah menerima token yang lebih baru. */
function pakaiTokenTab() {
  const t = Simpan.ambil('token');
  if (!t || t === token) return false;
  token = t;
  setTimeout(sinkron, 0);
  return true;
}

function mulaiSesi(m) {
  token = m.token;
  Simpan.taruh('token', token);
  Simpan.hapus('ingat');
  // Meminta browser tidak membuang simpanan situs saat memori penuh. Boleh ditolak.
  navigator.storage?.persist?.().catch(() => {});
  B = kosongkan();
  terimaData(m.data);
  ke(pengurus() ? 'dasbor' : 'beranda');
  roti('Selamat datang, ' + D.aku.nama);
  pramuatBukti();
}

/** Membuang isi panel dari DOM supaya data pengurus tidak tertinggal di halaman. */
function buangPanel() {
  for (const k in HAL) if (HAL[k].wadah === 'panel' || k === 'profil') { HAL[k].el?.remove(); HAL[k].el = null; delete F[k]; }
  ['penyaluran', 'inventaris'].forEach(k => delete F[k]);
}

/** ingat: perangkat tetap dikenali, jadi masuk berikutnya tidak memerlukan kode email. */
function keluar(pesan, ingat) {
  if (ingat && token && B.aku) Simpan.taruh('ingat', { token, nama: B.aku.nama, email: B.aku.email });
  token = null;
  Antre = [];
  percobaan = 0;
  ['token', 'data', 'antre', 'hal'].forEach(Simpan.hapus);
  const { publik, Jadwal, versi } = B;
  B = Object.assign(kosongkan(), { publik, Jadwal, versi: { publik: versi.publik, Jadwal: versi.Jadwal } });
  Object.keys(bukti).forEach(k => delete bukti[k]);
  tutup();
  buangPanel();
  bangun();
  ke('masuk');
  roti(pesan || 'Anda sudah keluar.');
}

/* ================= 5. ROUTER ================= */
const HAL = {}; // diisi di bagian halaman
let hal = '';
const MENU_PORTAL = [['beranda', 'Beranda', 'house'], ['donasi', 'Donasi', 'hand-heart'], ['jadwal', 'Jadwal', 'calendar-days'], ['laporan', 'Laporan', 'chart-column'], ['profil', 'Profil', 'user']];
const MENU_PANEL = [
  ['dasbor', 'Dashboard Admin', 'layout-dashboard', PENGURUS], ['jamaah', 'Data Jamaah', 'users', ['admin', 'sekretaris']],
  ['keahlian', 'Keahlian & Relawan', 'hand-heart', ['admin', 'sekretaris']], ['mustahik', 'Mustahik & Penyaluran', 'heart-handshake', ['admin', 'sekretaris']],
  ['verifikasi', 'Donasi & Verifikasi', 'banknote', PENGURUS], ['kas', 'Kas & Inventaris', 'wallet', PENGURUS],
  ['agenda', 'Jadwal Kegiatan', 'calendar-days', ['admin', 'sekretaris']], ['pengguna', 'Kelola Pengguna', 'user-cog', ['admin']],
  ['pengaturan', 'Pengaturan', 'settings', ['admin']]
];
const namaMenu = m => m[0] === 'kas' && !bacaKas(D.aku) ? 'Inventaris' : m[0] === 'verifikasi' && !boleh('admin', 'bendahara') ? 'Donasi' : m[1];

/** Pindah halaman murni di klien: tidak ada panggilan server. */
function ke(id, { riwayat = true } = {}) {
  if (id === 'profil' && !D.aku) id = 'masuk';
  if (id === 'masuk' && D.aku) id = pengurus() ? 'dasbor' : 'beranda';
  const menu = MENU_PANEL.find(m => m[0] === id);
  if (menu && !boleh(...menu[3])) id = D.aku ? 'beranda' : 'masuk';
  if (!HAL[id]) id = 'beranda';
  const h = HAL[id], pindah = hal !== id;
  hal = id;
  tutupApung();
  $('#sisi').classList.remove('buka');
  $('#portal').hidden = h.wadah !== 'portal';
  $('#panel').hidden = h.wadah !== 'panel';
  $('#masuk').hidden = id !== 'masuk';
  if (id !== 'masuk' && !h.el) {
    h.el = document.createElement('section');
    h.el.dataset.hal = id;
    if (h.kelas) h.el.className = h.kelas;
    h.el.innerHTML = h.rangka();
    h.g = -1;
    $(h.wadah === 'panel' ? '#isiPanel' : '#isiPortal').append(h.el);
  }
  for (const k in HAL) if (HAL[k].el) HAL[k].el.hidden = k !== id;
  if (id === 'masuk') HAL.masuk.buka();
  gambar();
  if (!pindah) return;
  scrollTo(0, 0);
  if (id !== 'masuk') Simpan.taruh('hal', id);
  // Alamat halaman ikut berubah, jadi tombol kembali berfungsi dan tautan seperti #donasi dapat dibagikan.
  try { history[riwayat ? 'pushState' : 'replaceState'](null, '', '#' + id); } catch (_) { /* pratinjau dalam iframe */ }
}

/** Menggambar ulang hanya halaman yang terlihat, dan hanya bila datanya berubah. */
function gambar(paksa) {
  const h = HAL[hal];
  if (!h) return;
  if (h.el && (paksa || h.g !== generasi)) { h.g = generasi; h.isi(h.el); }
  gambarKerangka();
}

function gambarKerangka() {
  const tab = ([id, nama, ikon]) => `<button data-ke="${id}" ${hal === id ? 'aria-current="page"' : ''}>${ik(ikon)}<span>${nama}</span></button>`;
  pasang($('#navBawah'), MENU_PORTAL.map(tab).join(''));
  pasang($('#navAtas'), MENU_PORTAL.map(tab).join(''));
  const ada = notifikasi().length > 0;
  $$('.titik').forEach(t => { t.hidden = !ada; });
  if (!pengurus()) return;
  const hitung = { verifikasi: D.Donasi.filter(d => d.status === 'Menunggu').length, mustahik: D.Mustahik.filter(m => m.status === 'Menunggu').length };
  pasang($('#navSisi'), MENU_PANEL.filter(m => boleh(...m[3])).map(m => [m[0], namaMenu(m), m[2]]).map(([id, nama, ikon]) =>
    `<button data-ke="${id}" ${hal === id ? 'aria-current="page"' : ''}>${ik(ikon)}<span>${e(nama)}</span>${hitung[id] ? `<span class="hitung" aria-label="${hitung[id]} menunggu">${hitung[id]}</span>` : ''}</button>`).join(''));
  $('#namaMasjidSisi').textContent = D.publik.info.namaMasjid || '';
  $('#periodeSisi').textContent = hijriBulan(kini().tgl);
  pasang($('#akun'), `<span class="avatar a1">${e(inisial(D.aku.nama))}</span><span><b>${e(D.aku.nama)}</b><small>${e(D.aku.jabatan || D.aku.peran)}</small></span>`);
}

/** Menulis HTML hanya jika berbeda, supaya tidak ada reflow yang sia-sia. */
function pasang(el, html) { if (el && el._html !== html) { el._html = html; el.innerHTML = html; } }
function isiSlot(el, slot) { for (const k in slot) pasang(el.querySelector(`[data-s="${k}"]`), slot[k]); }

/* ================= 6. KOMPONEN ================= */
const F = {}; // filter setiap halaman
const saring = (k, awal) => F[k] || (F[k] = { hal: 1, q: '', ...awal });
const PER_HAL = 50;
const cocok = (q, ...isi) => { q = q.trim().toLowerCase(); return !q || isi.some(x => String(x || '').toLowerCase().includes(q)); };

const lencana = (teks, kelas = '') => `<span class="lencana ${kelas}">${e(teks)}</span>`;
const LS = { Menunggu: 'l-emas', Terverifikasi: 'l-sage', Ditolak: 'l-merah' };
const status = s => lencana(s, 'dot ' + (LS[s] || ''));
const LJ = { Kajian: ['l-sage', 'var(--primer)'], Salat: ['l-emas', 'var(--emas)'], 'Jadwal Imam': ['', '#9BB9A8'], Kegiatan: ['l-biru', '#5B86D6'] };
const avatar = (n, i = 0) => `<span class="avatar a${i % 4}" aria-hidden="true">${e(inisial(n))}</span>`;
const kosong = (teks, ikon = 'search') => `<div class="kosong">${ik(ikon)}<span>${e(teks)}</span></div>`;
const opsi = (daftar, pilih, semua) => (semua ? `<option value="">${semua}</option>` : '') +
  daftar.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${e(v)}" ${v === pilih ? 'selected' : ''}>${e(t)}</option>`; }).join('');
const kotakCari = (k, teks) => `<div class="cari">${ik('search')}<input type="search" data-cari="${k}" value="${e(F[k]?.q)}" placeholder="${teks}" aria-label="${teks}"></div>`;
const pilihan = (k, n, semua, daftar) => `<select class="in" data-saring="${k}.${n}" aria-label="${semua}">${opsi(daftar, F[k]?.[n], semua)}</select>`;
const tombolEkspor = (k, f, teks, kelas = 'btn-s') => `<button class="btn ${kelas}" data-act="ekspor" data-k="${k}" data-f="${f}">${ik(f === 'pdf' ? 'file-text' : 'file-spreadsheet')}${teks}</button>`;
const ekspor = k => `<div class="ekspor">${tombolEkspor(k, 'xlsx', 'Export Excel')}${tombolEkspor(k, 'pdf', 'Export PDF')}</div>`;
const kpi = (label, nilai, ket, ikon, warna = '') => `<div class="kartu"><div class="atas"><span>${label}</span><span class="kotak-ikon ${warna}">${ik(ikon)}</span></div><span class="angka">${nilai}</span>${ket ? `<small>${ket}</small>` : ''}</div>`;

/** Nilai pengurutan per kolom. Halaman memanggil urutkan() di baris(), jadi hasil ekspor ikut terurut. */
const URUT = {
  jamaah: { Nama: j => j.nama, Alamat: j => `${j.rw}/${j.rt} ${j.alamat}`, Bergabung: j => j.bergabung, Status: j => j.status },
  mustahik: { 'Nama Mustahik': m => m.nama, Kategori: m => m.kategori, Kondisi: m => m.kondisi, 'Status Bantuan': m => m.status },
  penyaluran: { Tanggal: p => p.tanggal, Penerima: p => p.nama, 'Jenis Bantuan': p => p.jenis, 'Sumber Dana': p => p.dana, Nominal: p => p.nominal, Petugas: p => p.petugas },
  verifikasi: { Tanggal: d => d.waktu, Donatur: d => d.nama, Jenis: d => d.jenis, Nominal: d => d.nominal, Metode: d => d.metode, Status: d => d.status },
  kas: { Tanggal: k => k.tanggal, Jenis: k => k.jenis, Kategori: k => k.kategori, Keterangan: k => k.keterangan, Nominal: k => k.nominal },
  inventaris: { Barang: v => v.nama, Kategori: v => v.kategori, Jumlah: v => v.jumlah, Kondisi: v => v.kondisi, Lokasi: v => v.lokasi, Nilai: v => v.nilai },
  agenda: { Kegiatan: j => j.judul, Jenis: j => j.jenis, Waktu: j => j.tanggal, Pengisi: j => j.pengisi, Lokasi: j => j.lokasi, Status: j => j.status },
  pengguna: { Nama: u => u.nama, Email: u => u.email, Peran: u => u.peran, 'Status Aktif': u => u.status }
};
const urutTeks = new Intl.Collator('id', { numeric: true, sensitivity: 'base' }).compare;
function urutkan(k, baris) {
  const f = F[k], nilai = f?.urut && URUT[k][f.urut];
  if (!nilai) return baris;
  return baris.map(b => [nilai(b), b]).sort(([a], [b]) => (typeof a === 'number' ? a - b : urutTeks(a || '', b || '')) * (f.turun ? -1 : 1)).map(x => x[1]);
}

/** Tabel di layar lebar, tumpukan kartu di HP. kolom: [{j:judul, k:kelas, f:(baris,i)=>html}] */
function tabel(k, kolom, baris, { kosongTeks = 'Tidak ada data yang cocok.', kelas = () => '', satuan = 'data' } = {}) {
  const f = saring(k), total = baris.length, n = Math.max(1, Math.ceil(total / PER_HAL));
  if (!total) return kosong(kosongTeks);
  f.hal = Math.min(f.hal, n);
  const mulai = (f.hal - 1) * PER_HAL, tampil = baris.slice(mulai, mulai + PER_HAL), nomor = [];
  for (let i = Math.max(1, f.hal - 1); i <= Math.min(n, f.hal + 1); i++) nomor.push(i);
  const tombol = (x, teks, mati) => `<button class="btn ${x === f.hal && !mati && teks === x ? 'btn-p' : 'btn-s'}" data-act="halaman" data-k="${k}" data-n="${x}" ${mati ? 'disabled' : ''}>${teks}</button>`;
  const bisa = kolom.filter(c => URUT[k]?.[c.j]).map(c => c.j);
  const th = c => {
    if (!bisa.includes(c.j)) return `<th scope="col" class="${c.k || ''}">${c.j}</th>`;
    const aktif = f.urut === c.j;
    return `<th scope="col" class="${c.k || ''}" aria-sort="${aktif ? (f.turun ? 'descending' : 'ascending') : 'none'}"><button data-act="urut" data-k="${k}" data-j="${c.j}">${c.j}${ik(aktif ? (f.turun ? 'arrow-down' : 'arrow-up') : 'chevrons-up-down')}</button></th>`;
  };
  const urutHp = `<div class="urut-hp"><select class="in" data-urut="${k}" aria-label="Urutkan">${opsi(bisa.flatMap(j => [[j + '|', `Urutkan: ${j} (naik)`], [j + '|1', `Urutkan: ${j} (turun)`]]), f.urut ? `${f.urut}|${f.turun ? 1 : ''}` : '', 'Urutan bawaan')}</select></div>`;
  return `${urutHp}<div class="gulir"><table><thead><tr>${kolom.map(th).join('')}</tr></thead><tbody>${
    tampil.map((b, i) => `<tr class="${kelas(b)}">${kolom.map(c => `<td class="${c.k || ''}" data-l="${c.j}">${c.f(b, i)}</td>`).join('')}</tr>`).join('')
  }</tbody></table></div><div class="kaki"><span>Menampilkan <b>${mulai + 1}–${mulai + tampil.length}</b> dari <b>${ribu(total)}</b> ${satuan}</span>${
    n > 1 ? `<div class="halaman">${tombol(f.hal - 1, 'Sebelumnya', f.hal === 1)}${nomor.map(x => tombol(x, x)).join('')}${tombol(f.hal + 1, 'Berikutnya', f.hal === n)}</div>` : ''}</div>`;
}

function roti(pesan, galat) {
  const d = document.createElement('div');
  d.className = galat ? 'g' : '';
  d.innerHTML = ik(galat ? 'triangle-alert' : 'circle-check') + `<span>${e(pesan)}</span>`;
  $('#roti').append(d);
  while ($('#roti').children.length > 3) $('#roti').firstChild.remove();
  setTimeout(() => d.remove(), galat ? 7000 : 3200);
}

/* ---- Dialog ---- */
const dlg = $('#dialog');
let dlgForm = null, dlgYa = null;
function dialog(judul, tubuh, bawah = '') {
  dlg.innerHTML = `<div class="d-isi"><div class="d-atas"><h2 id="dialogJudul">${e(judul)}</h2><button class="ikon-btn" data-act="tutup" aria-label="Tutup">${ik('x')}</button></div><div class="d-tubuh">${tubuh}</div>${bawah ? `<div class="d-bawah">${bawah}</div>` : ''}</div>`;
  if (!dlg.open) dlg.showModal();
}
function tutup() { if (dlg.open) dlg.close(); dlg.innerHTML = ''; dlgForm = null; }
dlg.addEventListener('mousedown', ev => { if (ev.target === dlg && !$('form', dlg)) tutup(); });

/**
 * Formulir generik.
 * isian: [{n:nama, l:label, t:jenis, o:opsi, w:wajib, v:nilai, p:placeholder, maks, separuh, cek}]
 */
function formulir(judul, isian, simpan, { tombol = 'Simpan', hapus } = {}) {
  const kontrol = x => {
    const a = `class="in" id="f_${x.n}" name="${x.n}" ${x.w ? 'aria-required="true"' : ''} ${x.maks ? `maxlength="${x.maks}"` : ''} placeholder="${e(x.p)}"`;
    if (x.t === 'pilih') return `<select ${a}>${opsi(x.o, x.v)}</select>`;
    if (x.t === 'panjang') return `<textarea ${a} rows="3">${e(x.v)}</textarea>`;
    if (x.t === 'foto') return isianFoto('f_' + x.n, x.v, x.n);
    if (x.t === 'uang') return `<input ${a} inputmode="numeric" data-uang value="${x.v ? ribu(x.v) : ''}">`;
    return `<input ${a} type="${x.t || 'text'}" value="${e(x.v)}" ${x.t === 'number' ? 'min="0"' : ''} ${x.angka ? 'inputmode="numeric"' : ''} autocomplete="off" ${x.daftar ? `list="dl_${x.n}"` : ''}>${x.daftar ? `<datalist id="dl_${x.n}">${opsi(x.daftar)}</datalist>` : ''}`;
  };
  dialog(judul, `<form id="formulir" class="f-kisi" novalidate>${isian.map(x => `<div class="f ${x.separuh ? '' : 'penuh'}"><label for="f_${x.n}">${e(x.l)}${x.w ? ' *' : ''}</label>${kontrol(x)}<span class="salah" hidden></span></div>`).join('')}</form>`,
    `${hapus ? `<button class="btn btn-m kiri" data-act="hapusForm">${ik('trash-2')}Hapus</button>` : ''}<button class="btn btn-s" data-act="tutup">Batal</button><button class="btn btn-p" type="submit" form="formulir">${tombol}</button>`);
  dlgForm = { isian, simpan, hapus };
}
function salahkan(el, pesan) {
  const f = el.closest('.f'), s = $('.salah', f);
  f.classList.toggle('galat', !!pesan);
  s.hidden = !pesan;
  s.textContent = pesan || '';
  el.setAttribute('aria-invalid', String(!!pesan));
}
/* ---- Isian foto: dikecilkan di perangkat, diunggah saat aksinya dikirim ---- */
const foto = {};
function isianFoto(id, ada, nama = '') {
  delete foto[id];
  return `<label class="unggah ringkas"><input type="file" id="${id}" name="${nama}" data-foto accept="image/jpeg,image/png"><span class="isi-unggah">${ik('camera')}<span>${ada ? 'Ganti foto (JPG/PNG)' : 'Pilih foto (JPG/PNG)'}</span></span></label>`;
}
/** Mengembalikan { besar, kecil }, atau null bila gambar ditolak dan pesannya sudah ditampilkan. */
async function siapkanFoto(input, berkas) {
  if (!/^image\/(jpeg|png)$/.test(berkas.type)) return salahkan(input, 'File harus berupa JPG atau PNG.'), null;
  if (berkas.size > 15e6) return salahkan(input, 'File terlalu besar.'), null;
  try {
    const [besar, kecil] = await Promise.all([kompres(berkas, 1400, .8), kompres(berkas, 56, .6, true)]);
    const hasil = { besar: besar.length * .75 > 2e6 ? await kompres(berkas, 1000, .6) : besar, kecil };
    salahkan(input, '');
    $('.isi-unggah', input.parentNode).innerHTML = `<img src="${hasil.besar}" alt="Pratinjau foto"><span class="tebal patah">${e(berkas.name)}</span><span class="redup kecil">Ketuk untuk mengganti</span>`;
    return hasil;
  } catch (_) { return salahkan(input, 'Gambar tidak dapat dibaca. Pilih file lain.'), null; }
}

function kirimFormulir(form) {
  const { isian, simpan } = dlgForm, d = {};
  let salah = null;
  isian.forEach(x => {
    const el = form.elements[x.n];
    let v = x.t === 'foto' ? foto[el.id] || null : el.value.trim(), g = '';
    if (x.t === 'uang') v = angkaDari(v);
    if (x.w && !v) g = x.l + ' wajib diisi.';
    else if (x.t === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) g = 'Alamat email tidak valid.';
    if (x.t === 'number') v = Number(v) || 0;
    if (!g && x.cek) g = x.cek(v, form) || '';
    salahkan(el, g);
    if (g && !salah) salah = el;
    d[x.n] = v;
  });
  if (salah) return salah.focus();
  tutup();
  simpan(d);
}
function yakin(judul, teks, ya, tombol = 'Hapus') {
  dialog(judul, `<p>${e(teks)}</p>`, `<button class="btn btn-s" data-act="tutup">Batal</button><button class="btn btn-m" data-act="ya">${e(tombol)}</button>`);
  dlgYa = ya;
}

/* ---- Foto bukti dan inventaris ---- */
const bukti = {};
const ambilBukti = (tabel, id) => bukti[tabel + id] || (bukti[tabel + id] = server('apiBukti', token, tabel, id).then(r => r.gambar).catch(err => { delete bukti[tabel + id]; throw err; }));
/** Bukti yang menunggu verifikasi diambil lebih dulu supaya dialog terbuka tanpa menunggu. */
function pramuatBukti() {
  if (!boleh('admin', 'bendahara')) return;
  D.Donasi.filter(d => d.status === 'Menunggu' && d.buktiId && !bukti['Donasi' + d.id]).slice(-4)
    .forEach((d, i) => setTimeout(() => { if (token) ambilBukti('Donasi', d.id).catch(() => {}); }, 1500 + i * 700));
}
async function kompres(berkas, sisi, mutu, potong) {
  const url = URL.createObjectURL(berkas);
  try {
    const g = new Image();
    g.src = url;
    await g.decode();
    const c = document.createElement('canvas'), x = c.getContext('2d');
    const s = Math.min(1, sisi / Math.max(g.width, g.height)), m = Math.min(g.width, g.height);
    c.width = potong ? sisi : Math.round(g.width * s);
    c.height = potong ? sisi : Math.round(g.height * s);
    x.fillStyle = '#fff';
    x.fillRect(0, 0, c.width, c.height);
    if (potong) x.drawImage(g, (g.width - m) / 2, (g.height - m) / 2, m, m, 0, 0, sisi, sisi);
    else x.drawImage(g, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', mutu);
  } finally { URL.revokeObjectURL(url); }
}

/* ---- Jadwal: mengembangkan kegiatan berulang ---- */
function kejadian(dari, sampai) {
  const h = [];
  D.Jadwal.forEach(j => {
    if (j.status === 'Selesai' && j.ulang !== 'sekali') return; // rutinitas yang sudah dihentikan
    if (j.ulang === 'sekali') { if (j.tanggal >= dari && j.tanggal <= sampai) h.push({ ...j, tgl: j.tanggal }); return; }
    const langkah = j.ulang === 'harian' ? 1 : 7;
    let t = j.tanggal;
    if (t < dari) t = geserHari(t, Math.ceil((utc(dari) - utc(t)) / 864e5 / langkah) * langkah);
    for (; t <= sampai; t = geserHari(t, langkah)) h.push({ ...j, tgl: t });
  });
  return h.sort((a, b) => (a.tgl + a.mulai).localeCompare(b.tgl + b.mulai));
}
function terdekat(n) {
  const k = kini(), sudah = new Set();
  return kejadian(k.tgl, geserHari(k.tgl, 21)).filter(j => (j.status || 'Aktif') === 'Aktif' && (j.tgl > k.tgl || j.selesai > k.jam) && !sudah.has(j.id) && sudah.add(j.id)).slice(0, n);
}
const kapan = t => { const k = kini().tgl; return t === k ? 'Hari Ini' : t === geserHari(k, 1) ? 'Besok' : namaHari(t); };

/* ---- Data turunan ---- */
const donasiUrut = () => sekali('donasi', () => [...D.Donasi].sort((a, b) => b.waktu.localeCompare(a.waktu)));
const kasUrut = dana => sekali('kas' + dana, () => {
  let s = 0;
  return D.Kas.filter(k => k.dana === dana).map((k, i) => [k, i]).sort((a, b) => a[0].tanggal.localeCompare(b[0].tanggal) || a[1] - b[1])
    .map(([k]) => ({ ...k, saldo: s += k.jenis === 'Masuk' ? k.nominal : -k.nominal })).reverse();
});
/** Peran tanpa akses buku kas memakai saldo agregat dari server. */
const saldo = dana => bacaKas(D.aku) ? kasUrut(dana)[0]?.saldo || 0 : D.publik.saldo?.[dana] || 0;
const kasBulan = (b, dana) => sekali('kb' + b + dana, () => {
  const m = D.Kas.filter(k => k.dana === dana && k.tanggal.startsWith(b)), masuk = m.filter(k => k.jenis === 'Masuk'), keluar = m.filter(k => k.jenis === 'Keluar');
  return { masuk: jumlah(masuk, k => k.nominal), keluar: jumlah(keluar, k => k.nominal), nMasuk: masuk.length, nKeluar: keluar.length };
});
const petaJamaah = () => sekali('pj', () => new Map(D.Jamaah.map(j => [j.id, j])));
const persen = (a, b) => b > 0 ? (a >= b ? '+' : '') + ((a - b) / b * 100).toFixed(1).replace('.', ',') + '% dari bulan lalu' : '';

function notifikasi() {
  const n = [], k = kini().tgl;
  if (pengurus()) {
    const d = D.Donasi.filter(x => x.status === 'Menunggu'), m = D.Mustahik.filter(x => x.status === 'Menunggu');
    if (d.length) n.push(['verifikasi', 'banknote', `${d.length} donasi menunggu verifikasi`, 'Total ' + rp(jumlah(d, x => x.nominal))]);
    if (m.length) n.push(['mustahik', 'heart-handshake', `${m.length} mustahik menunggu verifikasi`, boleh('admin') ? 'Tinjau kondisi lapangan' : 'Menunggu persetujuan Admin']);
  } else {
    donasiUrut().filter(x => x.status !== 'Menunggu').slice(0, 3).forEach(d =>
      n.push(['profil', d.status === 'Ditolak' ? 'triangle-alert' : 'badge-check', `Donasi ${rp(d.nominal)} ${d.status.toLowerCase()}`, d.catatan || tglPendek(d.waktu)]));
  }
  kejadian(k, k).filter(j => j.ulang !== 'harian' && (j.status || 'Aktif') === 'Aktif').forEach(j => n.push([boleh('admin', 'sekretaris') ? 'agenda' : 'jadwal', 'calendar-days', j.judul, `Hari ini ${j.mulai} WIB, ${j.lokasi}`]));
  return n;
}

/* ================= 7. HALAMAN PORTAL ================= */
const namaMasjid = () => e(D.publik.info.namaMasjid || 'Masjid');

HAL.beranda = {
  wadah: 'portal', kelas: 'beranda',
  rangka: () => `<div class="sampul pola"><span class="pil" data-s="nama"></span><h1>MasjidHub</h1><p data-s="tag"></p>
    <div class="aksi"><button class="btn btn-p" data-ke="donasi">${ik('hand-heart')}Donasi Sekarang</button><button class="btn btn-g" data-ke="laporan">${ik('chart-column')}Lihat Laporan</button></div></div>
    <div class="isi-beranda"><div class="stat3" data-s="stat"></div>
    <div class="kartu"><div class="kepala"><h2>${ik('calendar-days')}Jadwal Terdekat</h2><button class="tautan" data-ke="jadwal">Lihat Semua</button></div><div class="tumpuk" data-s="jadwal" style="margin-top:8px"></div></div></div>`,
  isi(el) {
    const s = D.publik.stat, k = kini().tgl;
    const st = (l, n, i) => `<div class="kartu stat-p"><div><span>${l}</span>${ik(i)}</div><span class="angka num">${n}</span></div>`;
    isiSlot(el, {
      nama: `${namaMasjid()} • Portal Resmi`,
      tag: `${e(D.publik.info.tagline)} ${namaMasjid()}`,
      stat: st('Jamaah Aktif', ribu(s.jamaah), 'users') + st('Donasi Bulan Ini', rp(s.donasiBulan), 'banknote') + st('Bantuan Tersalurkan', rp(s.tersalur), 'heart-handshake'),
      jadwal: terdekat(4).map(j => `<div class="acara ${j.tgl === k ? 'kini' : ''}"><span class="jam"><small>${kapan(j.tgl)}</small>${j.mulai}</span><div><h3>${e(j.judul)}</h3><span class="redup kecil">${e(j.pengisi)} • ${e(j.lokasi)}</span></div></div>`).join('') || kosong('Belum ada jadwal.', 'calendar')
    });
  }
};

/* ---- Donasi ---- */
let don = null;
const donBaru = () => ({ id: idBaru(), jenis: 'Zakat', nominal: 250000, metode: 'bank', anonim: false, nama: '', telepon: '', email: '', bukti: '', thumb: '', kirim: '', galat: '' });
HAL.donasi = {
  wadah: 'portal',
  rangka() {
    don = don || donBaru();
    const cip = (g, v, t, a) => `<button type="button" class="chip" data-act="donPilih" data-g="${g}" data-v="${v}" aria-pressed="${a}">${t}</button>`;
    return `<div data-s="sukses"></div><div id="donForm"><div class="donasi-kepala"><h1>Salurkan Donasi Terbaik</h1><p>Transparan, amanah, dan langsung tersalurkan untuk kemakmuran masjid & jamaah.</p></div>
    <form id="formDonasi" class="kartu donasi-kisi" novalidate>
      <fieldset class="langkah"><legend><i>1</i>Pilih Jenis Donasi</legend><div class="bungkus">${['Zakat', 'Infak', 'Sedekah', 'Santunan'].map(j => cip('jenis', j, j, don.jenis === j)).join('')}</div></fieldset>
      <fieldset class="langkah"><legend><i>2</i>Nominal Donasi</legend><div class="f"><input class="in nominal" id="donNominal" inputmode="numeric" data-rp aria-label="Nominal donasi" value="${rp(don.nominal)}"><span class="salah" hidden></span></div>
        <div class="cepat">${[50000, 100000, 250000, 500000].map(n => cip('nominal', n, rp(n), don.nominal === n)).join('')}</div></fieldset>
      <fieldset class="langkah"><legend><i>3</i>Metode Pembayaran</legend><div class="tumpuk" role="radiogroup" aria-label="Metode pembayaran" data-s="metode"></div></fieldset>
      <fieldset class="langkah"><legend><i>4</i>Bukti Transfer</legend><div class="f"><label class="unggah" id="unggah"><input type="file" id="donBukti" accept="image/jpeg,image/png" aria-label="Unggah bukti transfer"><span data-s="bukti" class="isi-unggah">${ik('cloud-upload')}<span>Pilih atau seret file ke sini</span><span class="redup kecil">Unggah bukti transfer JPG/PNG, maks 2 MB</span></span></label><span class="salah" hidden></span></div></fieldset>
      <fieldset class="langkah"><legend><i>5</i>Data Donatur</legend>
        <label class="centang"><input type="checkbox" id="donAnonim">Tampilkan sebagai Hamba Allah (anonim)</label>
        <div class="tumpuk" id="donIdentitas"><div class="f"><label for="donNama">Nama *</label><input class="in" id="donNama" autocomplete="name" maxlength="80"><span class="salah" hidden></span></div>
        <div class="f"><label for="donTelepon">Nomor WhatsApp (opsional)</label><input class="in" id="donTelepon" type="tel" autocomplete="tel" maxlength="18"><span class="salah" hidden></span></div></div>
        <div class="f"><label for="donEmail">Email untuk kwitansi PDF (opsional)</label><input class="in" id="donEmail" type="email" autocomplete="email" maxlength="120"><span class="salah" hidden></span></div></fieldset>
      <button class="btn btn-p lebar btn-besar">Kirim Donasi</button></form></div>`;
  },
  isi(el) {
    const i = D.publik.info, bank = don.metode === 'bank';
    const m = (v, ikon, j, t) => `<button type="button" class="metode" role="radio" data-act="donMetode" data-v="${v}" aria-checked="${don.metode === v}"><span class="kotak-ikon">${ik(ikon)}</span><span><b class="tebal">${j}</b><br><span class="redup kecil">${t}</span></span><span class="cek">${ik('circle-check')}</span></button>`;
    const kotakBank = `<div class="rekening"><span class="num tebal">${e(i.bankRekening)}</span><button type="button" class="tautan" data-act="salin" data-v="${e(i.bankRekening)}">${ik('copy')}Salin</button></div>`;
    const kotakQris = `<div class="qris">${i.qris ? `<img src="${e(i.qris)}" alt="Kode QRIS masjid"><span class="redup kecil">Pindai dengan aplikasi bank atau e-wallet Anda</span>` : '<span class="redup">Kode QRIS belum diunggah pengurus. Silakan gunakan transfer bank.</span>'}</div>`;
    isiSlot(el, {
      metode: m('bank', 'landmark', 'Transfer ' + e(i.bankNama || 'Bank'), `${e(i.bankRekening)} a.n. ${e(i.bankAtasNama)}`) + (bank ? kotakBank : '') + m('qris', 'qr-code', 'QRIS', 'Scan instan semua e-wallet & bank') + (bank ? '' : kotakQris),
      sukses: don.kirim ? this.hasil() : ''
    });
    $('#donForm').hidden = !!don.kirim;
    const saya = D.aku && cari('Jamaah', D.aku.jamaahId);
    if (saya && !$('#donNama').value) { $('#donNama').value = saya.nama; $('#donTelepon').value = saya.telepon; $('#donEmail').value = D.aku.email; }
  },
  hasil() {
    const [ikon, judul, teks] = {
      proses: ['', 'Mengirim donasi Anda', 'Bukti sedang diunggah. Anda boleh membuka halaman lain, tetapi jangan menutup aplikasi.'],
      ok: [ik('circle-check'), 'Donasi terkirim', 'Jazakumullahu khairan. Bendahara akan memeriksa bukti transfer Anda.' + (don.email ? ' Kwitansi PDF dikirim ke email Anda setelah diverifikasi.' : '')],
      gagal: [ik('triangle-alert'), 'Donasi belum terkirim', don.galat]
    }[don.kirim];
    return `<div class="kartu sukses"><span class="kotak-ikon bulat ${don.kirim === 'gagal' ? 'merah' : ''}">${ikon || '<span class="putar"></span>'}</span><h1>${judul}</h1><p class="redup">${e(teks)}</p><span class="angka num">${rp(don.nominal)}</span><span class="redup">${e(don.jenis)} via ${don.metode === 'bank' ? 'Transfer ' + e(D.publik.info.bankNama) : 'QRIS'}</span>${
      don.kirim === 'ok' ? '<button class="btn btn-p" data-act="donLagi">Donasi Lagi</button>' : ''}${
      don.kirim === 'gagal' ? '<div class="bungkus"><button class="btn btn-p" data-act="donUlang">Coba Kirim Lagi</button><button class="btn btn-s" data-act="donUbah">Ubah Data</button></div>' : ''}</div>`;
  }
};
async function pilihBukti(berkas) {
  const f = berkas && await siapkanFoto($('#donBukti'), berkas);
  if (f) { don.bukti = f.besar; don.thumb = f.kecil; }
}
function kirimDonasi() {
  if (memuat()) return roti('Data rekening masih dimuat. Coba sebentar lagi.', true);
  don.nominal = angkaDari($('#donNominal').value);
  don.anonim = $('#donAnonim').checked;
  don.nama = $('#donNama').value.trim();
  don.telepon = $('#donTelepon').value.replace(/\D/g, '');
  don.email = $('#donEmail').value.trim();
  const cek = [
    [$('#donNominal'), don.nominal < 1000 && 'Nominal minimal Rp 1.000.'],
    [$('#donBukti'), !don.bukti && 'Unggah bukti transfer terlebih dahulu.'],
    [$('#donNama'), !don.anonim && !don.nama && 'Nama wajib diisi, atau pilih anonim.'],
    [$('#donTelepon'), !don.anonim && don.telepon && don.telepon.length < 8 && 'Nomor telepon tidak valid.'],
    [$('#donEmail'), don.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(don.email) && 'Alamat email tidak valid.']
  ];
  cek.forEach(([el, g]) => salahkan(el, g || ''));
  const salah = cek.find(x => x[1]);
  if (!salah) return prosesDonasi();
  salah[0].focus();
  salah[0].closest('.f').scrollIntoView({ block: 'center' });
}
async function prosesDonasi() {
  const d = don, asal = token;
  d.kirim = 'proses';
  gambar(true);
  scrollTo(0, 0);
  try {
    // ID yang sama dipakai saat mencoba lagi, jadi donasi tidak mungkin tercatat dua kali.
    const h = await server('apiKirimDonasi', token, {
      id: d.id, jenis: d.jenis, nominal: d.nominal, metode: d.metode === 'bank' ? 'Transfer ' + D.publik.info.bankNama : 'QRIS',
      anonim: d.anonim, nama: d.nama, telepon: d.anonim ? '' : d.telepon, email: d.email, bukti: d.bukti, thumb: d.thumb
    });
    d.kirim = 'ok';
    d.bukti = d.thumb = '';
    if (token && token === asal) { gabungHasil(h); bangun(); }
    if (hal !== 'donasi') roti('Donasi Anda terkirim.');
  } catch (err) {
    d.kirim = 'gagal';
    d.galat = err.message;
    if (hal !== 'donasi') roti('Donasi belum terkirim. Buka halaman Donasi.', true);
  }
  HAL.donasi.g = -1;
  if (hal === 'donasi') gambar();
}

/* ---- Jadwal ---- */
const LSJ = { Aktif: 'l-sage', Selesai: '', Dibatalkan: 'l-merah' };
HAL.jadwal = {
  wadah: 'portal',
  rangka() {
    saring('jadwal', { mode: 'minggu', jenis: '', geser: 0, pilih: '' });
    return `<span class="redup kecil tebal" data-s="nama"></span><h1>Jadwal Kegiatan</h1><div class="jadwal-atas"><div class="segmen" data-s="mode"></div><div class="chips" data-s="jenis"></div></div><div data-s="isi"></div>`;
  },
  isi(el) {
    const f = F.jadwal;
    const tekan = (n, v, t, w) => `<button class="chip" data-act="jadwalSet" data-n="${n}" data-v="${v}" aria-pressed="${f[n] === v}">${w ? `<i style="background:${w}"></i>` : ''}${t}</button>`;
    isiSlot(el, {
      nama: `${namaMasjid()} • Publik & Jamaah`,
      mode: tekan('mode', 'minggu', 'Mingguan') + tekan('mode', 'bulan', 'Bulanan'),
      jenis: tekan('jenis', '', 'Semua') + Object.keys(LJ).map(j => tekan('jenis', j, j, LJ[j][1])).join(''),
      isi: f.mode === 'minggu' ? this.minggu() : this.bulan()
    });
  },
  saring: a => a.filter(j => !F.jadwal.jenis || j.jenis === F.jadwal.jenis),
  kartu: (j, harian) => `<article class="kartu jadwal" style="--w:${LJ[j.jenis]?.[1]}"><div class="atas"><b class="num">${j.mulai} – ${j.selesai} WIB</b>${lencana(j.jenis, LJ[j.jenis]?.[0])}${(j.status || 'Aktif') === 'Aktif' ? '' : lencana(j.status, LSJ[j.status])}</div><span class="redup kecil">${harian ? 'Setiap Hari' : tglLengkap(j.tgl)}</span><h3>${e(j.judul)}</h3>${j.pengisi ? `<span class="info">${ik('user')}${e(j.pengisi)}</span>` : ''}${j.lokasi ? `<span class="info">${ik('map-pin')}${e(j.lokasi)}</span>` : ''}</article>`,
  kepala: (judul, ket) => `<div class="geser"><span><h2>${judul}</h2><span class="redup kecil">${ket}</span></span><div><button class="ikon-btn" data-act="jadwalGeser" data-v="-1" aria-label="Sebelumnya">${ik('chevron-left')}</button><button class="ikon-btn" data-act="jadwalGeser" data-v="1" aria-label="Berikutnya">${ik('chevron-right')}</button></div></div>`,
  minggu() {
    const k = kini().tgl, g = F.jadwal.geser, senin = geserHari(k, g * 7 - (utc(k).getUTCDay() + 6) % 7), ahad = geserHari(senin, 6), sudah = new Set();
    // Kegiatan harian cukup tampil sekali per pekan.
    const a = this.saring(kejadian(senin, ahad)).filter(j => j.ulang !== 'harian' || (!sudah.has(j.id) && sudah.add(j.id)));
    return this.kepala(`${g ? 'Pekan' : 'Pekan Ini •'} ${senin.slice(0, 7) === ahad.slice(0, 7) ? +senin.slice(8) : tglPendek(senin).replace(/ \d{4}$/, '')} – ${tglPendek(ahad)}`, a.length + ' kegiatan') +
      (a.length ? `<div class="kisi-jadwal">${a.map(j => this.kartu(j, j.ulang === 'harian')).join('')}</div>` : kosong('Tidak ada kegiatan pada pekan ini.', 'calendar'));
  },
  bulan() {
    const k = kini().tgl, f = F.jadwal, b = geserBulan(k, f.geser), awal = b + '-01', n = +geserHari(geserBulan(b, 1) + '-01', -1).slice(8), per = {};
    this.saring(kejadian(awal, `${b}-${n}`)).forEach(j => (per[j.tgl] = per[j.tgl] || []).push(j));
    const pilih = f.pilih.startsWith(b) ? f.pilih : k.startsWith(b) ? k : awal;
    const hari = Array.from({ length: n }, (_, i) => `${b}-${String(i + 1).padStart(2, '0')}`);
    return this.kepala(namaBulan(awal), hijriBulan(awal)) +
      `<div class="kartu kalender">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Ahd'].map(h => `<span>${h}</span>`).join('')}${'<span></span>'.repeat((utc(awal).getUTCDay() + 6) % 7)}${
        hari.map(t => `<button data-act="jadwalSet" data-n="pilih" data-v="${t}" aria-pressed="${t === pilih}" class="${t === k ? 'kini' : ''}" aria-label="${tglLengkap(t)}, ${(per[t] || []).length} kegiatan">${+t.slice(8)}<i>${[...new Set((per[t] || []).map(j => j.jenis))].map(j => `<b style="background:${LJ[j]?.[1]}"></b>`).join('')}</i></button>`).join('')
      }</div><h2 style="margin-bottom:12px">${tglLengkap(pilih)}</h2>${per[pilih] ? `<div class="kisi-jadwal">${per[pilih].map(j => this.kartu(j)).join('')}</div>` : kosong('Tidak ada kegiatan pada tanggal ini.', 'calendar')}`;
  }
};

/* ---- Laporan ---- */
HAL.laporan = {
  wadah: 'portal',
  rangka() {
    saring('laporan', { bulan: '', dana: 'Operasional' });
    return `<div class="laporan-atas">${lencana('Portal Publik', 'dot l-sage')}<h1>Laporan Transparansi</h1><p class="redup">Kas Operasional dan Kas Zakat dicatat dan dilaporkan terpisah.</p></div>
      <div class="lap-dana" role="tablist" aria-label="Pilih kas" data-s="dana"></div><select class="in lap-bulan" data-saring="laporan.bulan" data-s="bulan" aria-label="Pilih bulan"></select><div class="stat3 lap" data-s="stat"></div>
      <div class="kartu" style="margin-top:20px"><div class="lap-cari">${kotakCari('laporan', 'Cari kategori...')}<div>${tombolEkspor('laporan', 'xlsx', 'Unduh Excel')}${tombolEkspor('laporan', 'pdf', 'Unduh PDF')}</div></div><div data-s="rinci" style="margin-top:8px"></div></div>
      <div class="lap-dua"><div class="kartu"><h2>Donasi Terverifikasi</h2><div data-s="donasi"></div></div><div class="kartu"><h2>Penyaluran per Golongan</h2><div data-s="asnaf"></div></div></div>`;
  },
  data() {
    const l = D.publik.laporan, ini = kini().tgl.slice(0, 7), { dana } = F.laporan, b = F.laporan.bulan || ini, ada = Object.keys(l).sort(), lalus = ada.filter(x => x < b).pop();
    const awal = lalus ? l[lalus][dana].akhir : 0;
    return { bulan: [...new Set([ini, ...ada])].sort().reverse(), b, dana, awal, l: l[b]?.[dana] || { masuk: 0, keluar: 0, salur: 0, akhir: awal, rinci: [], donasi: [], asnaf: [] } };
  },
  isi(el) {
    const { bulan, b, dana, awal, l } = this.data();
    const st = (j, n, k, i) => `<div class="kartu stat-p"><div><span>${j}</span>${ik(i)}</div><span class="angka num">${rp(n)}</span><span class="redup kecil">${k}</span></div>`;
    const gaya = { Penerimaan: ['banknote', '', 'l-sage', 'Tercatat'], Pengeluaran: ['zap', 'netral', '', 'Tercatat'], Penyaluran: ['hand-heart', 'emas', 'l-emas', 'Tersalurkan'] };
    const kecil = (a, satuan, teks) => a.length ? [...a].sort((x, y) => y.nominal - x.nominal).map(x => `<div class="baris"><div class="tubuh"><b class="tebal">${e(x.nama)}</b><br><span class="redup kecil">${ribu(x.jumlah)} ${satuan}</span></div><b class="num">${rp(x.nominal)}</b></div>`).join('') : `<p class="redup" style="padding:12px 0">${teks}</p>`;
    isiSlot(el, {
      dana: DANA.map(d => `<button role="tab" data-act="laporanDana" data-v="${d}" aria-selected="${d === dana}"><span class="kotak-ikon ${d === 'Zakat' ? 'emas' : ''}">${ik(d === 'Zakat' ? 'hand-coins' : 'wallet')}</span><span><small>Saldo Kas ${d}</small><b class="num">${rp(D.publik.saldo?.[d])}</b></span></button>`).join(''),
      bulan: opsi(bulan.map(x => [x, namaBulan(x + '-01')]), b),
      stat: st('Kas Masuk', l.masuk, `Saldo awal bulan ${rp(awal)}`, 'arrow-down-left') + st('Kas Keluar', l.keluar, dana === 'Zakat' ? 'Di luar penyaluran mustahik' : 'Operasional & pemeliharaan', 'arrow-up-right') + st('Penyaluran', l.salur, `Saldo akhir bulan ${rp(l.akhir)}`, 'hand-heart'),
      rinci: l.rinci.filter(x => cocok(F.laporan.q, x.nama, x.jenis)).sort((x, y) => y.nominal - x.nominal).map(x => {
        const g = gaya[x.jenis];
        return `<div class="rinci"><span class="kotak-ikon ${g[1]}">${ik(g[0])}</span><div><h3>${e(x.nama)}</h3><div class="tanda">${lencana(x.jenis, g[2])}<span class="redup kecil">${x.jumlah} transaksi</span></div></div><div class="kanan"><b class="num">${rp(x.nominal)}</b><br><span class="redup kecil">${g[3]}</span></div></div>`;
      }).join('') || kosong('Belum ada catatan untuk pilihan ini.'),
      donasi: kecil(l.donasi, 'donasi', 'Belum ada donasi terverifikasi pada bulan ini.'),
      asnaf: kecil(l.asnaf, 'penyaluran', 'Belum ada penyaluran langsung ke mustahik pada bulan ini.')
    });
  }
};

/* ---- Profil ---- */
const sakelar = (nyala, label, act, id = '', mati) => `<button class="sakelar" role="switch" aria-checked="${!!nyala}" aria-label="${e(label)}" data-act="${act}" data-id="${e(id)}" ${mati ? 'disabled' : ''}></button>`;
const temaGelap = () => document.documentElement.dataset.theme === 'dark';
HAL.profil = {
  wadah: 'portal',
  rangka: () => `<div class="profil-kisi"><div class="kartu profil-atas penuh" data-s="atas"></div><div class="kartu"><div class="kepala"><h2>Keahlian Saya</h2><span class="redup kecil" data-s="n"></span></div><div class="tumpuk" data-s="ahli" style="margin:12px 0"></div><button class="btn btn-p lebar" data-act="keahlianBaru">${ik('plus')}Tambah Keahlian</button></div>
    <div class="tumpuk renggang"><div class="kartu"><h2>Riwayat Donasi</h2><div data-s="donasi"></div></div><div class="kartu" style="padding-block:4px" data-s="menu"></div></div></div>`,
  isi(el) {
    if (!D.aku) return;
    const j = cari('Jamaah', D.aku.jamaahId) || {}, ahli = D.Keahlian.filter(k => k.jamaahId === D.aku.jamaahId), dn = donasiUrut().filter(d => d.penggunaId === D.aku.id);
    const baris = (i, t, a) => `<button class="menu-baris" ${a}>${ik(i)}<span>${t}</span>${ik('chevron-right')}</button>`;
    isiSlot(el, {
      atas: `<span class="avatar a1">${e(inisial(D.aku.nama))}</span><div><h2>${e(D.aku.nama)}</h2><span class="redup">${j.rt ? `RT ${e(j.rt)} / RW ${e(j.rw)}` : e(D.aku.email)}</span></div>${lencana(j.status || 'Aktif', 'l-sage')}`,
      n: ahli.length + ' Keahlian',
      ahli: ahli.map(k => `<div class="keahlian-saya"><div><button class="nama" data-act="keahlianUbah" data-id="${e(k.id)}">${e(k.nama)}${ik('pencil')}</button><span class="redup kecil">${e(k.peran)}</span></div><div><span class="redup kecil">Ketersediaan untuk masjid</span>${sakelar(k.tersedia, 'Ketersediaan ' + k.nama, 'keahlianSedia', k.id)}</div></div>`).join('') || '<p class="redup">Bagikan keahlian Anda agar pengurus dapat mengajak Anda berkolaborasi.</p>',
      donasi: dn.slice(0, 10).map(d => `<div class="baris"><div class="tubuh"><b class="num">${rp(d.nominal)}</b><br><span class="redup kecil">${e(d.jenis)} • ${tglPendek(d.waktu)}${d.status === 'Ditolak' && d.catatan ? ' • ' + e(d.catatan) : ''}</span></div>${d.status === 'Terverifikasi' ? `<button class="tautan" data-act="kwitansi" data-id="${e(d.id)}">${ik('download')}Kwitansi</button>` : status(d.status)}</div>`).join('') || '<p class="redup" style="padding:12px 0">Belum ada donasi yang dikirim dari akun ini.</p>',
      menu: (pengurus() ? baris('layout-dashboard', 'Buka Panel Admin', 'data-ke="dasbor"') : '') + baris('pencil', 'Ubah Data Diri', 'data-act="profilUbah"') +
        `<div class="menu-baris">${ik(temaGelap() ? 'moon' : 'sun')}<span>Mode Gelap</span>${sakelar(temaGelap(), 'Mode gelap', 'tema')}</div>${D.aku.ingat ? baris('shield-check', 'Keluar dari Perangkat Lain', 'data-act="keluarLain"') : ''}<button class="menu-baris merah" data-act="keluar">${ik('log-out')}<span>Keluar</span></button>`
    });
  }
};

/* ---- Masuk ---- */
let msk = { tahap: 'awal' };
/** Skrip resmi Google hanya diunduh saat halaman masuk dibuka. */
let skripGoogle = null;
const muatGoogle = () => window.google?.accounts?.id ? Promise.resolve() : skripGoogle || (skripGoogle = new Promise((ok, gagal) => {
  const s = document.createElement('script');
  s.src = 'https://accounts.google.com/gsi/client';
  s.onload = ok;
  s.onerror = () => { skripGoogle = null; gagal(new Error('Tombol Google tidak dapat dimuat.')); };
  document.head.append(s);
}));
async function pasangTombolGoogle() {
  const kotak = $('#tombolGoogle');
  if (!kotak) return;
  try {
    await muatGoogle();
    if (!kotak.isConnected) return;
    google.accounts.id.initialize({ client_id: clientId, callback: r => prosesMasuk(async () => berhasilMasuk(await server('apiMasukGoogle', r.credential))) });
    google.accounts.id.renderButton(kotak, { theme: 'outline', size: 'large', text: 'signin_with', shape: 'pill', locale: 'id', width: Math.min(320, kotak.clientWidth) });
  } catch (_) { kotak.innerHTML = '<p class="redup kecil">Tombol Google tidak dapat dimuat. Gunakan kode email.</p>'; }
}
HAL.masuk = {
  wadah: 'masuk', isi() {},
  buka(ubah) {
    msk = ubah ? { ...msk, galat: '', sibuk: false, ...ubah } : { tahap: Simpan.ambil('ingat')?.token ? 'ingat' : clientId ? 'awal' : 'email' };
    const kenal = Simpan.ambil('ingat') || {};
    const s = msk.sibuk, putar = s ? '<span class="putar"></span>' : '', mati = s ? 'disabled' : '';
    const teks = (act, isi) => `<button class="tautan tengah-diri" data-act="${act}">${isi}</button>`;
    const isi = {
      ingat: () => `<button class="btn btn-p lebar" data-act="masukIngat" ${mati}>${putar}Masuk sebagai ${e(kenal.nama)}</button><p class="redup kecil">${e(kenal.email)}<br>Perangkat ini sudah dikenali, jadi tidak perlu kode.</p>` + (s ? '' : teks('masukLain', 'Pakai akun lain')),
      awal: () => (s ? `<button class="btn btn-g lebar" disabled>${putar}Memeriksa akun</button>` : '<div id="tombolGoogle" class="tombol-google"></div>') + teks('masukEmail', ik('mail') + 'Masuk dengan kode email'),
      email: () => `<form id="formEmail" class="tumpuk renggang" novalidate><div class="f"><label for="mEmail">Email terdaftar</label><input class="in" id="mEmail" type="email" autocomplete="email" value="${e(msk.email)}" placeholder="nama@email.com"></div><button class="btn btn-p lebar" ${mati}>${putar}Kirim Kode</button></form>` + (clientId ? teks('masukAwal', 'Kembali') : ''),
      kode: () => `<form id="formKode" class="tumpuk renggang" novalidate><div class="f"><label for="mKode">Kode 6 angka</label><input class="in kode" id="mKode" inputmode="numeric" autocomplete="one-time-code" maxlength="6"></div><button class="btn btn-p lebar" ${mati}>${putar}Masuk</button></form>` + teks('masukEmail', 'Ganti email atau kirim ulang')
    }[msk.tahap]();
    $('#masuk').innerHTML = `<div class="kartu"><span class="kotak-ikon">${ik('mosque')}</span><div><h1>MasjidHub</h1><p class="redup">Masuk untuk mengelola masjid Anda</p></div><hr>${
      msk.galat ? `<p class="kabar" role="alert">${e(msk.galat)}</p>` : ''}${msk.kabar && msk.tahap === 'kode' ? `<p class="kabar baik">${e(msk.kabar)}</p>` : ''}${isi}<p class="kecil redup">Khusus untuk <b>DKM & Jamaah Terdaftar</b></p><button class="tautan tengah-diri" data-ke="beranda">Kembali ke beranda</button></div>`;
    pasangTombolGoogle();
    $('#mEmail, #mKode')?.focus();
  }
};
async function prosesMasuk(fn) {
  HAL.masuk.buka({ sibuk: true });
  try { await fn(); } catch (err) { HAL.masuk.buka({ galat: err.message }); }
}
/** Perangkat yang diingat cukup menukar tokennya dengan data terbaru. */
const masukIngat = () => prosesMasuk(async () => {
  const t = Simpan.ambil('ingat').token;
  try {
    const data = await server('apiSinkron', t, {}, '');
    berhasilMasuk({ masuk: { token: data.token || t, data } });
  } catch (err) {
    if (err.kode !== 'SESI') throw err;
    const { email } = Simpan.ambil('ingat') || {};
    Simpan.hapus('ingat');
    HAL.masuk.buka({ tahap: 'email', email, galat: 'Perangkat ini perlu dikenali ulang. Minta kode sekali lagi.' });
  }
});
function berhasilMasuk(r) { msk = { tahap: 'awal' }; mulaiSesi(r.masuk); }

/* ================= 8. HALAMAN PANEL ADMIN ================= */
const kepalaHal = (judul, ket, aksi = '') => `<div class="hal-atas"><div><h1>${judul}</h1><p>${ket}</p></div><div class="aksi">${aksi}</div></div>`;
const orang = (n, ket, i) => `<div class="orang">${avatar(n, i)}<div><span class="tebal">${e(n)}</span>${ket ? `<br><span class="redup kecil">${e(ket)}</span>` : ''}</div></div>`;
const tombolUtama = (act, ikon, teks) => `<button class="btn btn-p" data-act="${act}">${ik(ikon)}${teks}</button>`;
const tombolUbah = (act, id) => `<button class="btn btn-s" data-act="${act}" data-id="${e(id)}">Ubah</button>`;

const tombolFoto = (tabel, id, judul) => `<button class="tautan" data-act="lihatFoto" data-k="${tabel}" data-id="${e(id)}" data-j="${e(judul)}">${ik('image')}Lihat</button>`;
const LD = { Zakat: 'l-emas', Operasional: 'l-sage' };

/** Isi dasbor mengikuti peran: Admin penuh, Bendahara keuangan, Sekretaris jumlah saja. */
HAL.dasbor = {
  wadah: 'panel',
  rangka() {
    const uang = bacaKas(D.aku), kartu = (judul, ket, tombol, slot) => `<div class="kartu besar"><div class="kepala"><div><h2>${judul}</h2><span class="redup kecil">${ket}</span></div>${tombol}</div><div data-s="${slot}"></div></div>`;
    return `<div class="hal-atas"><div><h1 data-s="salam"></h1><p>${uang ? 'Ringkasan operasional, kas masjid, dan aktivitas jamaah hari ini.' : 'Ringkasan data jamaah, mustahik, dan kegiatan hari ini.'}</p></div><span class="pil polos">${ik('calendar')}<span data-s="tgl"></span></span></div><div class="kpi" data-s="kpi"></div>
    <div class="dua">${kartu('Jadwal Terdekat', 'Agenda kajian dan kegiatan masjid mendatang', `<button class="tautan" data-ke="${boleh('admin', 'sekretaris') ? 'agenda' : 'jadwal'}">Lihat Semua</button>`, 'jadwal')}
    ${uang ? kartu('Donasi Terbaru', 'Transaksi infak, sedekah, dan zakat masuk', '<button class="tautan" data-ke="verifikasi">Verifikasi</button>', 'donasi') : ''}
    ${uang ? kartu('Ringkasan Kas', 'Bulan ini, dicatat terpisah per kas', '<button class="tautan" data-ke="kas">Buka Buku Kas</button>', 'kas') : ''}
    <div class="kartu besar"><div><h2>Wawasan Otomatis</h2><span class="redup kecil">Dihitung dari data terbaru</span></div><ul class="wawasan" data-s="wawasan"></ul></div></div>`;
  },
  isi(el) {
    const k = kini().tgl, b = k.slice(0, 7), sah = D.Donasi.filter(d => d.status === 'Terverifikasi' && d.waktu.startsWith(b)), tunggu = D.Donasi.filter(d => d.status === 'Menunggu');
    const bulat = 'emas bulat', slot = {};
    if (boleh('admin', 'sekretaris')) {
      const aktif = D.Jamaah.filter(j => j.status === 'Aktif'), baru = aktif.filter(j => j.bergabung.startsWith(b)).length;
      slot.jamaah = kpi('Jamaah Aktif', ribu(aktif.length), `${ik('trending-up')}+${baru} jamaah bulan ini`, 'users', bulat);
    }
    if (bacaKas(D.aku)) {
      slot.kas = DANA.map(d => kpi('Saldo Kas ' + d, rp(saldo(d)), d === 'Zakat' ? 'Khusus untuk mustahik' : 'Operasional, infak & sosial', d === 'Zakat' ? 'hand-coins' : 'wallet', bulat)).join('');
      slot.donasi = kpi('Donasi Bulan Ini', rp(jumlah(sah, d => d.nominal)), `${ik('badge-check')}${sah.length} transaksi terverifikasi`, 'banknote', bulat);
      slot.akhir = boleh('admin') ? kpi('Bantuan Tersalurkan', rp(jumlah(D.Penyaluran, p => p.nominal)), `Kepada ${new Set(D.Penyaluran.map(p => p.mustahikId)).size} mustahik`, 'heart-handshake', bulat)
        : kpi('Menunggu Verifikasi', tunggu.length + ' Donasi', 'Total ' + rp(jumlah(tunggu, d => d.nominal)), 'hourglass', bulat);
    } else {
      const m = D.Mustahik, ini = D.Penyaluran.filter(p => p.tanggal.startsWith(b));
      slot.kas = kpi('Mustahik Terverifikasi', ribu(m.filter(x => x.status === 'Terverifikasi').length), m.filter(x => x.status === 'Menunggu').length + ' menunggu Admin', 'heart-handshake', bulat);
      slot.donasi = kpi('Donasi Bulan Ini', sah.length + ' Transaksi', tunggu.length + ' menunggu bendahara', 'banknote', bulat);
      slot.akhir = kpi('Penyaluran Bulan Ini', ini.length + ' Kali', `Kepada ${new Set(ini.map(p => p.mustahikId)).size} mustahik`, 'hand-heart', bulat);
    }
    isiSlot(el, {
      salam: `Assalamu'alaikum, ${e(D.aku.nama)}`,
      tgl: `${namaHari(k)}, ${hijriHari(k)}`,
      kpi: (slot.jamaah || '') + slot.kas + slot.donasi + slot.akhir,
      jadwal: terdekat(4).map(j => `<div class="baris"><span class="tgl">${+j.tgl.slice(8)}<small>${bulanPendek(j.tgl)}</small></span><div class="tubuh"><h3 class="potong">${e(j.judul)}</h3><span class="redup kecil">${e(j.pengisi)} • ${j.mulai} WIB • ${e(j.lokasi)}</span></div>${lencana(kapan(j.tgl), j.tgl === k ? 'l-sage' : 'l-krem')}</div>`).join('') || kosong('Belum ada jadwal.', 'calendar'),
      donasi: donasiUrut().slice(0, 4).map((d, i) => `<button class="baris" data-act="donasiDetail" data-id="${e(d.id)}">${avatar(d.nama, i + 1)}<span class="tubuh"><b class="tebal">${e(d.nama)}</b><br><span class="redup kecil">${e(d.jenis)} • ${lalu(d.waktu)}</span></span><span class="ujung"><b class="num">${rp(d.nominal)}</b>${lencana(d.status, LS[d.status])}</span></button>`).join('') || kosong('Belum ada donasi.', 'banknote'),
      kas: DANA.map(d => {
        const m = kasBulan(b, d), i = (l, v, w) => `<span><small>${l}</small><b class="num ${w}">${v}</b></span>`;
        return `<div class="ringkas"><h3>${ik(d === 'Zakat' ? 'hand-coins' : 'wallet')}Kas ${d}</h3><div>${i('Masuk', rp(m.masuk), 'hijau')}${i('Keluar', rp(m.keluar), 'merah')}${i('Saldo', rp(saldo(d)), saldo(d) < 0 ? 'merah' : '')}</div></div>`;
      }).join(''),
      wawasan: wawasan().map(([i, t]) => `<li>${ik(i)}<span>${t}</span></li>`).join('')
    });
  }
};

function wawasan() {
  const b = kini().tgl.slice(0, 7), w = [];
  if (bacaKas(D.aku)) {
    const O = 'Operasional', a = kasBulan(b, O), l = kasBulan(geserBulan(b, -1), O), s = saldo(O), z = saldo('Zakat');
    const tiga = [1, 2, 3].map(n => kasBulan(geserBulan(b, -n), O).keluar).filter(Boolean), rata = tiga.length ? jumlah(tiga, x => x) / tiga.length : 0;
    DANA.filter(d => saldo(d) < 0).forEach(d => w.push(['triangle-alert', `<b>Kas ${d} minus ${rp(-saldo(d))}.</b> Periksa transaksi yang salah catat atau salah kas.`]));
    if (rata && s > 0) w.push(['wallet', `Kas Operasional ${rp(s)} cukup untuk sekitar <b>${Math.floor(s / rata)} bulan</b> dengan pengeluaran rata-rata ${rp(rata)} per bulan.`]);
    if (z > 0) w.push(['hand-coins', `Kas Zakat masih menyimpan <b>${rp(z)}</b> yang belum disalurkan kepada mustahik.`]);
    if (l.masuk) w.push([a.masuk >= l.masuk ? 'trending-up' : 'trending-down', `Kas Operasional masuk bulan ini ${rp(a.masuk)}, atau <b>${Math.round(a.masuk / l.masuk * 100)}%</b> dari total bulan lalu.`]);
    const t = D.Donasi.filter(d => d.status === 'Menunggu');
    if (t.length) w.push(['hourglass', `<b>${t.length} donasi</b> senilai ${rp(jumlah(t, d => d.nominal))} belum masuk kas karena menunggu verifikasi.`]);
  } else {
    const siap = D.Mustahik.filter(m => m.status === 'Terverifikasi'), sudah = new Set(D.Penyaluran.map(p => p.mustahikId)), belum = siap.filter(m => !sudah.has(m.id)).length;
    if (belum) w.push(['heart-handshake', `<b>${belum} mustahik</b> terverifikasi belum pernah menerima bantuan.`]);
    const nik = D.Jamaah.filter(j => j.status === 'Aktif' && !j.nik).length;
    if (nik) w.push(['id-card', `<b>${nik} jamaah aktif</b> belum memiliki data NIK.`]);
  }
  const rusak = D.Inventaris.filter(i => i.kondisi !== 'Baik');
  if (rusak.length) w.push(['package', `<b>${rusak.length} aset</b> perlu perhatian: ${e(rusak.slice(0, 3).map(i => i.nama).join(', '))}.`]);
  return w.length ? w : [['lightbulb', 'Wawasan akan muncul setelah ada data.']];
}

/* ---- Data Jamaah ---- */
const STATUS_JAMAAH = ['Aktif', 'Pindah', 'Wafat'];
HAL.jamaah = {
  wadah: 'panel',
  rangka() {
    saring('jamaah', { rt: '', rw: '', status: '' });
    return kepalaHal('Data Jamaah', 'Direktori jamaah, kontak, dan wilayah tempat tinggal.', boleh('admin', 'sekretaris') ? tombolUtama('jamaahBaru', 'user-plus', 'Tambah Jamaah') : '') +
      `<div class="kpi" data-s="kpi"></div><div class="kartu kotak-tabel"><div class="alat">${kotakCari('jamaah', 'Cari nama, telepon, atau alamat...')}<div class="saring"><select class="in" data-saring="jamaah.rt" data-s="rt" aria-label="Semua RT"></select><select class="in" data-saring="jamaah.rw" data-s="rw" aria-label="Semua RW"></select>${pilihan('jamaah', 'status', 'Semua Status', STATUS_JAMAAH)}</div>${ekspor('jamaah')}</div><div data-s="tabel"></div></div>`;
  },
  baris() {
    const f = F.jamaah;
    return urutkan('jamaah', D.Jamaah.filter(j => (!f.rt || j.rt === f.rt) && (!f.rw || j.rw === f.rw) && (!f.status || j.status === f.status) && cocok(f.q, j.nama, j.telepon, j.alamat, j.email)).sort((a, b) => urutTeks(a.nama, b.nama)));
  },
  isi(el) {
    const b = kini().tgl.slice(0, 7), per = {};
    D.Keahlian.forEach(k => (per[k.jamaahId] = per[k.jamaahId] || []).push(k.nama));
    isiSlot(el, {
      kpi: kpi('Total Jamaah', ribu(D.Jamaah.length), 'Seluruh data tercatat', 'users') + kpi('Jamaah Aktif', ribu(D.Jamaah.filter(j => j.status === 'Aktif').length), 'Status aktif', 'badge-check') +
        kpi('Bergabung Bulan Ini', ribu(D.Jamaah.filter(j => j.bergabung.startsWith(b)).length), namaBulan(b + '-01'), 'user-plus', 'emas') + kpi('Punya Keahlian', ribu(Object.keys(per).length), 'Siap berkolaborasi', 'hand-heart', 'emas'),
      rt: opsi([...new Set(D.Jamaah.map(j => j.rt).filter(Boolean))].sort().map(r => [r, 'RT ' + r]), F.jamaah.rt, 'Semua RT'),
      rw: opsi([...new Set(D.Jamaah.map(j => j.rw).filter(Boolean))].sort().map(r => [r, 'RW ' + r]), F.jamaah.rw, 'Semua RW'),
      tabel: tabel('jamaah', [
        { j: 'Nama', k: 'utama', f: (j, i) => orang(j.nama, j.telepon || j.email, i) },
        { j: 'NIK', f: j => j.nik ? `<span class="nik"><span class="num redup">${e(j.nik.slice(0, 4))}••••${e(j.nik.slice(-4))}</span>${boleh('admin') ? `<button class="ikon-btn" data-act="nikJamaah" data-id="${e(j.id)}" aria-label="Lihat NIK ${e(j.nama)}">${ik('eye')}</button>` : ''}</span>` : '<span class="redup">-</span>' },
        { j: 'Alamat', k: 'lebar-teks', f: j => `<span class="bungkus-teks">${e(j.alamat || '-')}<br><span class="redup kecil">RT ${e(j.rt || '-')} / RW ${e(j.rw || '-')}</span></span>` },
        { j: 'Keahlian', f: j => per[j.id] ? `<span>${lencana(per[j.id][0], 'l-krem')}${per[j.id].length > 1 ? ` <span class="redup kecil">+${per[j.id].length - 1}</span>` : ''}</span>` : '<span class="redup">-</span>' },
        { j: 'Bergabung', f: j => `<span class="num redup">${tglPendek(j.bergabung)}</span>` },
        { j: 'Status', f: j => lencana(j.status, 'dot ' + (j.status === 'Aktif' ? 'l-sage' : '')) },
        ...(boleh('admin', 'sekretaris') ? [{ j: 'Aksi', k: 'aksi', f: j => tombolUbah('jamaahUbah', j.id) }] : [])
      ], this.baris(), { satuan: 'jamaah' })
    });
  }
};

/* ---- Keahlian ---- */
const BIDANG = ['IT', 'Hukum', 'Kesehatan', 'Bisnis', 'Tukang', 'Pendidikan', 'Lainnya'];
const LP = { Relawan: 'l-biru', Pemateri: 'l-ungu', Mentor: 'l-jingga' };
HAL.keahlian = {
  wadah: 'panel',
  rangka() {
    saring('keahlian', { kategori: '' });
    return kepalaHal('Keahlian & Relawan', 'Direktori potensi keahlian jamaah untuk kolaborasi program masjid, dakwah, dan layanan umat.', tombolEkspor('keahlian', 'xlsx', 'Export Excel') + tombolEkspor('keahlian', 'pdf', 'Export PDF', 'btn-p')) +
      `<div class="kartu alat-ahli">${kotakCari('keahlian', 'Cari nama jamaah atau keahlian...')}<div class="chips" data-s="chips"></div></div><div data-s="kisi"></div>`;
  },
  baris() {
    const f = F.keahlian, n = petaJamaah();
    // Jamaah yang pindah atau wafat tidak ditawarkan sebagai relawan.
    return D.Keahlian.filter(k => n.get(k.jamaahId)?.status === 'Aktif').map(k => ({ ...k, jamaah: n.get(k.jamaahId).nama })).filter(k => (!f.kategori || k.kategori === f.kategori) && cocok(f.q, k.jamaah, k.nama, k.kategori, k.deskripsi));
  },
  isi(el) {
    const f = F.keahlian, a = this.baris(), n = f.hal * 30;
    const kartu = k => `<article class="kartu ahli"><div class="kepala"><h3>${e(k.jamaah)}</h3>${lencana(k.peran, LP[k.peran])}</div><div class="bungkus">${lencana(k.kategori, 'l-krem')}${k.tersedia ? '' : lencana('Tidak tersedia')}</div><p>${e(k.deskripsi || k.nama)}</p><div class="kaki-ahli"><span class="waktu">${ik('clock')}${e(k.waktu || 'Fleksibel')}</span><button class="tautan" data-act="ahliDetail" data-id="${e(k.id)}">Lihat Detail</button></div></article>`;
    isiSlot(el, {
      chips: ['', ...BIDANG].map(x => `<button class="chip" data-act="ahliBidang" data-v="${x}" aria-pressed="${f.kategori === x}">${x || 'Semua'}</button>`).join(''),
      kisi: a.length ? `<div class="kisi-ahli">${a.slice(0, n).map(kartu).join('')}</div>${n < a.length ? `<div class="tengah" style="margin-top:20px"><button class="btn btn-s" data-act="halaman" data-k="keahlian" data-n="${f.hal + 1}">Tampilkan lebih banyak</button></div>` : ''}` : kosong('Tidak ada keahlian yang cocok.')
    });
  }
};

/* ---- Mustahik ---- */
const ASNAF = ['Fakir', 'Miskin', 'Amil', 'Mualaf', 'Riqab', 'Gharim', 'Fisabilillah', 'Ibnu Sabil', 'Yatim'];
const BANTUAN = ['Paket Sembako & Santunan Tunai', 'Santunan Tunai', 'Paket Sembako', 'Bantuan Kesehatan', 'Beasiswa Pendidikan', 'Modal Usaha', 'Renovasi Rumah'];
let verif = '';
HAL.mustahik = {
  wadah: 'panel',
  rangka() {
    saring('mustahik', { kategori: '', status: '', tab: 'data' });
    saring('penyaluran', { dana: '' });
    return kepalaHal('Mustahik & Penyaluran', 'Kelola verifikasi penerima zakat, infak, dan sedekah serta dokumentasi penyaluran bantuan.', boleh('admin', 'sekretaris') ? tombolUtama('mustahikBaru', 'user-plus', 'Tambah Mustahik') : '') +
      `<div class="chips" role="tablist" data-s="tab"></div>
      <div class="bagi" data-panel="data"><div class="kartu kotak-tabel"><div class="alat">${kotakCari('mustahik', 'Cari nama mustahik...')}<div class="saring">${pilihan('mustahik', 'kategori', 'Semua Kategori', ASNAF)}${pilihan('mustahik', 'status', 'Semua Status', Object.keys(LS))}</div>${ekspor('mustahik')}</div><div data-s="tabel"></div></div><aside class="kartu verif" id="panelVerif" hidden></aside></div>
      <div class="kartu kotak-tabel" data-panel="riwayat"><div class="alat">${kotakCari('penyaluran', 'Cari penerima atau jenis bantuan...')}<div class="saring">${pilihan('penyaluran', 'dana', 'Semua Kas', DANA.map(d => [d, 'Kas ' + d]))}</div>${ekspor('penyaluran')}</div><div data-s="riwayat"></div></div>`;
  },
  baris() {
    const f = F.mustahik;
    return urutkan('mustahik', D.Mustahik.filter(m => (!f.kategori || m.kategori === f.kategori) && (!f.status || m.status === f.status) && cocok(f.q, m.nama, m.kondisi, m.kelurahan))
      .sort((a, b) => (a.status !== 'Menunggu') - (b.status !== 'Menunggu') || b.dibuat.localeCompare(a.dibuat)));
  },
  riwayat: () => urutkan('penyaluran', D.Penyaluran.filter(p => (!F.penyaluran.dana || p.dana === F.penyaluran.dana) && cocok(F.penyaluran.q, p.nama, p.jenis, p.barang, p.penerima)).sort((a, b) => b.tanggal.localeCompare(a.tanggal))),
  isi(el) {
    const f = F.mustahik, tab = (v, t) => `<button class="chip" role="tab" data-act="mustahikTab" data-v="${v}" aria-selected="${f.tab === v}">${t}</button>`;
    $$('[data-panel]', el).forEach(p => { p.hidden = p.dataset.panel !== f.tab; });
    isiSlot(el, {
      tab: tab('data', 'Data Mustahik') + tab('riwayat', 'Riwayat Penyaluran'),
      tabel: tabel('mustahik', [
        { j: 'Nama Mustahik', k: 'utama', f: m => `<div class="bungkus-teks"><b class="tebal">${e(m.nama)}</b><br><span class="redup kecil">RT ${e(m.rt || '-')} / RW ${e(m.rw || '-')} • ${e(m.kelurahan)}</span></div>` },
        { j: 'Kategori', f: m => lencana(m.kategori, 'l-krem') },
        { j: 'Kondisi', k: 'lebar-teks', f: m => `<span class="bungkus-teks redup">${e(m.kondisi)}</span>` },
        { j: 'Status Bantuan', f: m => lencana(m.status, LS[m.status]) },
        { j: 'Aksi', k: 'aksi', f: m => `<button class="btn ${m.status === 'Menunggu' && boleh('admin') ? 'btn-p' : 'btn-s'}" data-act="mustahikVerif" data-id="${e(m.id)}">${ik('clipboard-check')}${m.status === 'Menunggu' && boleh('admin') ? 'Verifikasi' : 'Kelola'}</button>` }
      ], this.baris(), { kelas: m => m.id === verif ? 'pilih' : '', satuan: 'mustahik' }),
      riwayat: tabel('penyaluran', [
        { j: 'Tanggal', f: p => `<span class="num redup">${tglPendek(p.tanggal)}</span>` },
        { j: 'Penerima', k: 'utama', f: p => `<div class="bungkus-teks"><b class="tebal">${e(p.nama)}</b>${p.penerima && p.penerima !== p.nama ? `<br><span class="redup kecil">Diterima ${e(p.penerima)}</span>` : ''}</div>` },
        { j: 'Jenis Bantuan', f: p => `<span class="bungkus-teks">${e(p.jenis)}${p.barang ? `<br><span class="redup kecil">${e(p.barang)}</span>` : ''}</span>` },
        { j: 'Sumber Dana', f: p => lencana('Kas ' + p.dana, LD[p.dana]) },
        { j: 'Nominal', k: 'kanan', f: p => `<b class="num">${rp(p.nominal)}</b>` },
        { j: 'Bukti', f: p => p.buktiId ? tombolFoto('Penyaluran', p.id, 'Bukti Penyaluran') : '<span class="redup">-</span>' },
        { j: 'Petugas', f: p => `<span class="redup">${e(p.petugas)}</span>` },
        ...(boleh('admin') ? [{ j: 'Aksi', k: 'aksi', f: p => `<button class="tautan merah" data-act="penyaluranHapus" data-id="${e(p.id)}">Batalkan</button>` }] : [])
      ], this.riwayat(), { satuan: 'penyaluran', kosongTeks: 'Belum ada penyaluran.' })
    });
  },
  /** Panel samping di layar lebar, dialog dari bawah di HP. */
  panel(id) {
    const m = id && cari('Mustahik', id), el = $('#panelVerif'), lebar = matchMedia('(min-width:1200px)').matches;
    verif = m ? id : '';
    el.hidden = !m || !lebar;
    el.innerHTML = '';
    el.parentNode.classList.toggle('ada', !el.hidden);
    if (!m) tutup();
    else if (lebar) {
      el.innerHTML = `<div class="kepala"><div><span class="label-emas">Panel Verifikasi</span><h2>${e(m.nama)}</h2></div><button class="ikon-btn" data-act="tutupVerif" aria-label="Tutup panel">${ik('x')}</button></div><hr>${this.isiPanel(m)}`;
      el.animate?.([{ opacity: 0 }, { opacity: 1 }], 150);
    } else dialog(m.nama, `<div class="verif">${this.isiPanel(m)}</div>`);
    gambar(true);
  },
  isiPanel(m) {
    const admin = boleh('admin'), salur = m.status === 'Terverifikasi' || (admin && m.status === 'Menunggu'), n = D.Penyaluran.filter(p => p.mustahikId === m.id), b = (l, v) => `<div class="pasang"><span>${l}</span>${v}</div>`;
    return b('Kategori Asnaf', lencana(m.kategori, 'l-krem')) + b('Status Saat Ini', lencana(m.status, LS[m.status])) +
      (m.nik ? b('NIK', `<span id="nikIsi" class="num isi">${e(m.nik)} ${admin ? `<button class="tautan" data-act="lihatNik" data-id="${e(m.id)}">${ik('eye')}Lihat</button>` : ''}</span>`) : '') +
      (n.length ? b('Sudah menerima', `<b class="num isi">${n.length} kali, ${rp(jumlah(n, p => p.nominal))}</b>`) : '') +
      `<div class="f"><span class="redup">Kondisi Lapangan</span><p class="catatan">${e(m.kondisi)}</p></div>${m.catatan ? `<div class="f"><span class="redup">Catatan Terakhir</span><p class="catatan">${e(m.catatan)}</p></div>` : ''}<hr>
      <form id="formVerif" class="verif" novalidate data-id="${e(m.id)}">${salur ? `<div class="f"><label for="vDana">Sumber Dana</label><select class="in" id="vDana">${opsi(DANA.map(d => [d, `Kas ${d} (${rp(saldo(d))})`]), m.kategori === 'Yatim' ? 'Operasional' : 'Zakat')}</select></div>
      <div class="f"><label for="vJenis">Jenis Bantuan</label><select class="in" id="vJenis">${opsi(BANTUAN)}</select></div>
      <div class="f"><label for="vNominal">Nominal dari Kas (Rp)</label><input class="in" id="vNominal" inputmode="numeric" data-uang placeholder="500.000"><span class="salah" hidden></span></div>
      <div class="f"><label for="vBarang">Uraian Barang (jika berupa barang)</label><input class="in" id="vBarang" maxlength="160" placeholder="Contoh: 2 paket sembako"></div>
      <div class="f"><label for="vPenerima">Diterima Oleh</label><input class="in" id="vPenerima" maxlength="80" value="${e(m.nama)}"></div>
      <div class="f"><label for="vBukti">Foto Bukti Penyaluran *</label>${isianFoto('vBukti')}<span class="salah" hidden></span></div>` : m.status === 'Menunggu' ? '<p class="catatan">Bantuan dapat dicatat setelah Admin memverifikasi mustahik ini.</p>' : ''}
      ${salur || admin ? `<div class="f"><label for="vCatatan">${admin ? 'Catatan Verifikator' : 'Catatan'}</label><textarea class="in" id="vCatatan" rows="2" maxlength="300" placeholder="Tambahkan catatan survei atau penyaluran..."></textarea><span class="salah" hidden></span></div>` : ''}
      ${salur ? '<button class="btn btn-p">Simpan Penyaluran</button>' : ''}<div class="bungkus rata">${admin && m.status !== 'Terverifikasi' ? `<button type="button" class="btn btn-s" data-act="mustahikStatus" data-v="Terverifikasi">Setujui</button>` : ''}${admin && m.status !== 'Ditolak' ? '<button type="button" class="btn btn-m" data-act="mustahikStatus" data-v="Ditolak">Tolak</button>' : ''}<button type="button" class="btn btn-s" data-act="mustahikUbah" data-id="${e(m.id)}">Ubah Data</button></div></form>`;
  }
};

/* ---- Donasi & Verifikasi ---- */
HAL.verifikasi = {
  wadah: 'panel',
  rangka() {
    saring('verifikasi', { jenis: '', status: '' });
    return `<div class="hal-atas"><div><h1>${boleh('admin', 'bendahara') ? 'Donasi & Verifikasi' : 'Donasi'}</h1><p>${boleh('admin', 'bendahara') ? 'Kelola, tinjau bukti transfer, dan verifikasi donasi masuk dari jamaah dan muhsinin.' : 'Daftar donasi masuk dari jamaah dan muhsinin. Verifikasi dilakukan bendahara.'}</p></div><span class="pil" data-s="waktu"></span></div><div class="kpi" data-s="kpi"></div>
      <div class="kartu kotak-tabel"><div class="alat">${kotakCari('verifikasi', 'Cari donatur atau metode...')}<div class="saring">${pilihan('verifikasi', 'jenis', 'Semua Jenis', ['Zakat', 'Infak', 'Sedekah', 'Santunan'])}${pilihan('verifikasi', 'status', 'Semua Status', Object.keys(LS))}</div>${ekspor('verifikasi')}</div><div data-s="tabel"></div></div>`;
  },
  baris() {
    const f = F.verifikasi;
    return urutkan('verifikasi', donasiUrut().filter(d => (!f.jenis || d.jenis === f.jenis) && (!f.status || d.status === f.status) && cocok(f.q, d.nama, d.metode, d.telepon)));
  },
  isi(el) {
    const b = kini().tgl.slice(0, 7), sah = D.Donasi.filter(d => d.status === 'Terverifikasi'), t = D.Donasi.filter(d => d.status === 'Menunggu'), tulis = boleh('admin', 'bendahara');
    const per = x => jumlah(sah.filter(d => d.waktu.startsWith(x)), d => d.nominal), LJD = { Sedekah: '', Santunan: 'l-emas' };
    isiSlot(el, {
      waktu: `Pembaruan terakhir: ${waktuSinkron.slice(0, 10) === kini().tgl ? 'Hari ini' : tglPendek(waktuSinkron)}, ${waktuSinkron.slice(11, 16)}`,
      kpi: kpi('Total Terverifikasi (Bulan Ini)', rp(per(b)), persen(per(b), per(geserBulan(b, -1))), 'badge-check') + kpi('Menunggu Verifikasi', t.length + ' Transaksi', `<span class="label-emas">Total ${rp(jumlah(t, d => d.nominal))}</span>`, 'hourglass', 'emas') +
        kpi('Donatur Terverifikasi', new Set(sah.filter(d => !d.anonim).map(d => d.telepon || d.nama)).size + ' Orang', `Ditambah ${sah.filter(d => d.anonim).length} donasi anonim`, 'hand-heart'),
      tabel: tabel('verifikasi', [
        { j: 'Tanggal', f: d => `<span class="redup num bungkus-teks">${tglPendek(d.waktu)}<br><span class="kecil">${d.waktu.slice(11, 16)} WIB</span></span>` },
        { j: 'Donatur', k: 'utama', f: d => `<div>${d.anonim ? '<i>Anonim</i>' : e(d.nama)}<br><span class="redup kecil num">${d.anonim ? 'Hamba Allah' : e(d.telepon || '-')}</span></div>` },
        { j: 'Jenis', f: d => lencana(d.jenis, LJD[d.jenis] ?? 'l-sage') },
        { j: 'Nominal', f: d => `<b class="num">${rp(d.nominal)}</b>` },
        { j: 'Metode', f: d => e(d.metode) },
        { j: 'Bukti', f: d => `<button class="thumb" data-act="donasiDetail" data-id="${e(d.id)}" aria-label="Lihat bukti ${e(d.nama)}">${d.thumb ? `<img src="${e(d.thumb)}" alt="" loading="lazy">` : ik('image')}</button>` },
        { j: 'Status', f: d => status(d.status) },
        { j: 'Aksi', k: 'aksi', f: d => `<button class="btn ${d.status === 'Menunggu' && tulis ? 'btn-p' : 'btn-s'}" data-act="donasiDetail" data-id="${e(d.id)}">${d.status === 'Menunggu' && tulis ? ik('circle-check') + 'Verifikasi' : 'Detail'}</button>` }
      ], this.baris(), { satuan: 'donasi' })
    });
  }
};
function donasiDetail(id) {
  const d = cari('Donasi', id);
  if (!d) return;
  const tulis = boleh('admin', 'bendahara'), tunggu = d.status === 'Menunggu', i = (a, b) => b ? `<dt>${a}</dt><dd>${b}</dd>` : '';
  dialog(tunggu ? 'Verifikasi Donasi' : 'Detail Donasi',
    `<div id="buktiKotak">${kosong(d.buktiId ? 'Memuat bukti...' : 'Donasi ini tidak memiliki berkas bukti.', 'image')}</div><dl class="pasangan">${i('Donatur', e(d.nama))}${i('Telepon', e(d.telepon))}${i('Email', e(d.email))}${i('Jenis', e(d.jenis))}${i('Nominal', `<b class="num">${rp(d.nominal)}</b>`)}${i('Dicatat di', `Kas ${danaDonasi(d)}`)}${i('Metode', e(d.metode))}${i('Waktu', `${tglPendek(d.waktu)}, ${d.waktu.slice(11, 16)} WIB`)}${i('Status', status(d.status))}${i('Diperiksa oleh', e(d.verifikator))}${i('Kwitansi', d.kwitansi === 'antre' ? 'Menunggu dikirim, paling lama 10 menit' : d.kwitansi && 'Dikirim ke email ' + tglPendek(d.kwitansi))}${i('Catatan', e(d.catatan))}</dl>${
      tunggu && tulis ? '<div class="f"><label for="alasan">Alasan (wajib jika ditolak)</label><input class="in" id="alasan" maxlength="200" placeholder="Contoh: nominal pada bukti tidak sesuai"><span class="salah" hidden></span></div>' : ''}`,
    !tulis ? '<button class="btn btn-s" data-act="tutup">Tutup</button>'
      : tunggu ? `<button class="btn btn-m" data-act="donasiTolak" data-id="${e(id)}">Tolak</button><button class="btn btn-p" data-act="donasiSah" data-id="${e(id)}">${ik('circle-check')}Verifikasi</button>`
        : `<button class="btn btn-s" data-act="donasiBatal" data-id="${e(id)}">Kembalikan ke Menunggu</button>${d.status === 'Terverifikasi' ? `<button class="btn btn-p" data-act="kwitansi" data-id="${e(id)}">${ik('download')}Unduh Kwitansi</button>` : '<button class="btn btn-p" data-act="tutup">Tutup</button>'}`);
  if (!d.buktiId) return;
  const kotak = $('#buktiKotak');
  ambilBukti('Donasi', id).then(g => {
    if (/^data:image\/(png|jpeg);/.test(g)) kotak.innerHTML = `<img class="bukti-besar" src="${e(g)}" alt="Bukti transfer ${e(d.nama)}"><div class="tengah"><button class="tautan" data-act="unduhBukti" data-k="Donasi" data-id="${e(id)}">${ik('download')}Unduh bukti</button></div>`;
  }).catch(err => { kotak.innerHTML = kosong(err.message, 'triangle-alert'); });
}

/* ---- Kas & Inventaris ---- */
/** Cermin KATEGORI_KAS di Kode.gs. Dana zakat tidak memiliki kategori biaya operasional. */
const KAT_KAS = {
  Operasional: {
    Masuk: ['Infak Jumat', 'Infak', 'Sedekah', 'Santunan', 'Wakaf', 'Saldo Awal', 'Lain-lain'],
    Keluar: ['Operasional Masjid', 'Pemeliharaan', 'Kegiatan & Dakwah', 'Santunan & Sosial', 'Honor Petugas', 'Lain-lain']
  },
  Zakat: { Masuk: ['Zakat Maal', 'Zakat Fitrah', 'Saldo Awal'], Keluar: ['Penyaluran Zakat', 'Bagian Amil'] }
};
HAL.kas = {
  wadah: 'panel',
  rangka() {
    const uang = bacaKas(D.aku);
    saring('kas', { jenis: '', kategori: '', tab: uang ? 'Operasional' : 'inventaris' });
    saring('inventaris', { kondisi: '' });
    return `<div class="hal-atas"><div><h1>${uang ? 'Kas & Inventaris' : 'Inventaris'}</h1><p>${uang ? 'Kas Operasional dan Kas Zakat dicatat terpisah, lengkap dengan aset masjid.' : 'Pencatatan aset dan barang milik masjid.'}</p></div><div class="aksi" data-s="aksi"></div></div>${uang ? '<div class="tab-garis" role="tablist" data-s="tab"></div>' : ''}
      <div data-panel="buku" class="tumpuk jarak"><div class="kas-atas" data-s="kartu"></div><div class="kartu kotak-tabel"><div class="alat">${kotakCari('kas', 'Filter keterangan...')}<div class="saring">${pilihan('kas', 'jenis', 'Semua Jenis', ['Masuk', 'Keluar'])}<select class="in" data-saring="kas.kategori" data-s="kat" aria-label="Semua Kategori"></select></div>${ekspor('kas')}</div><div data-s="tabel"></div></div></div>
      <div data-panel="inventaris" class="tumpuk jarak"><div class="kpi" data-s="ikpi"></div><div class="kartu kotak-tabel"><div class="alat">${kotakCari('inventaris', 'Cari barang atau lokasi...')}<div class="saring">${pilihan('inventaris', 'kondisi', 'Semua Kondisi', ['Baik', 'Perlu Perbaikan', 'Rusak'])}</div>${ekspor('inventaris')}</div><div data-s="barang"></div></div></div>`;
  },
  baris() {
    const f = F.kas;
    return urutkan('kas', kasUrut(f.tab).filter(k => (!f.jenis || k.jenis === f.jenis) && (!f.kategori || k.kategori === f.kategori) && cocok(f.q, k.keterangan, k.kategori)));
  },
  barang: () => urutkan('inventaris', D.Inventaris.filter(v => (!F.inventaris.kondisi || v.kondisi === F.inventaris.kondisi) && cocok(F.inventaris.q, v.nama, v.lokasi, v.kategori)).sort((a, b) => urutTeks(a.nama, b.nama))),
  isi(el) {
    const f = F.kas, buku = f.tab !== 'inventaris', tab = (v, t) => `<button role="tab" data-act="kasTab" data-v="${v}" aria-selected="${f.tab === v}">${t}</button>`;
    $$('[data-panel]', el).forEach(p => { p.hidden = (p.dataset.panel === 'buku') !== buku; });
    isiSlot(el, {
      aksi: !buku ? tombolUtama('barangBaru', 'plus', 'Tambah Barang') : tombolUtama('kasBaru', 'plus', 'Catat Transaksi'),
      tab: tab('Operasional', 'Kas Operasional') + tab('Zakat', 'Kas Zakat') + tab('inventaris', 'Inventaris'),
      ...(buku ? this.isiBuku(f.tab) : this.isiBarang())
    });
  },
  isiBuku(dana) {
    const b = kini().tgl.slice(0, 7), m = kasBulan(b, dana), s = saldo(dana), lalus = s - m.masuk + m.keluar, naik = persen(s, lalus);
    const kecil = (l, n, ket, ikon, w) => `<div class="kartu kas-kecil"><div><span>${l}</span><span class="kotak-ikon bulat ${w === 'merah' ? 'merah' : ''}">${ik(ikon)}</span></div><span class="angka ${w}">${rp(n)}</span><span class="redup kecil">${ket}</span></div>`;
    return {
      kartu: `<div class="kartu saldo"><div class="atas"><span>Saldo Kas ${dana}</span><span class="kotak-ikon">${ik(dana === 'Zakat' ? 'hand-coins' : 'wallet')}</span></div><span class="angka">${rp(s)}</span><div class="bawah"><span>Periode: ${namaBulan(b + '-01')}</span>${naik ? `<span class="naik">${ik(s >= lalus ? 'trending-up' : 'trending-down')}${naik}</span>` : ''}</div></div>` +
        kecil('Pemasukan Bulan Ini', m.masuk, m.nMasuk + ' transaksi masuk', 'arrow-down', 'hijau') + kecil('Pengeluaran Bulan Ini', m.keluar, m.nKeluar + ' transaksi keluar', 'arrow-up', 'merah'),
      kat: opsi([...new Set(kasUrut(dana).map(k => k.kategori))].sort(), F.kas.kategori, 'Semua Kategori'),
      tabel: tabel('kas', [
        { j: 'Tanggal', f: k => `<span class="num redup">${tglPendek(k.tanggal)}</span>` },
        { j: 'Jenis', f: k => lencana(k.jenis, k.jenis === 'Masuk' ? 'l-sage' : 'l-merah') },
        { j: 'Kategori', f: k => e(k.kategori) },
        { j: 'Keterangan', k: 'utama lebar-teks', f: k => e(k.keterangan) },
        { j: 'Nominal', k: 'kanan', f: k => `<b class="num ${k.jenis === 'Masuk' ? 'hijau' : 'merah'}">${k.jenis === 'Masuk' ? '+' : '-'} ${rp(k.nominal)}</b>` },
        { j: 'Saldo', k: 'kanan', f: k => `<span class="num">${rp(k.saldo)}</span>` },
        { j: 'Bukti', f: k => k.buktiId ? tombolFoto('Kas', k.id, 'Bukti Transaksi') : '<span class="redup">-</span>' },
        { j: 'Aksi', k: 'aksi', f: k => k.sumber ? '<span class="redup kecil">Otomatis</span>' : `<button class="tautan" data-act="kasUbah" data-id="${e(k.id)}">Ubah</button>` }
      ], this.baris(), { satuan: 'transaksi', kosongTeks: `Belum ada transaksi Kas ${dana} yang cocok.` })
    };
  },
  isiBarang() {
    const v = D.Inventaris;
    return {
      ikpi: kpi('Jenis Barang', ribu(v.length), ribu(jumlah(v, x => x.jumlah)) + ' unit', 'package') + kpi('Total Nilai Aset', rp(jumlah(v, x => x.nilai)), 'Berdasarkan nilai tercatat', 'wallet', 'emas') + kpi('Perlu Perhatian', ribu(v.filter(x => x.kondisi !== 'Baik').length), 'Rusak atau perlu perbaikan', 'triangle-alert', 'merah'),
      barang: tabel('inventaris', [
        { j: 'Barang', k: 'utama', f: x => `<div class="orang">${x.fotoId ? `<button class="thumb kecil-thumb" data-act="lihatFoto" data-k="Inventaris" data-id="${e(x.id)}" data-j="${e(x.nama)}" aria-label="Lihat foto ${e(x.nama)}">${x.thumb ? `<img src="${e(x.thumb)}" alt="" loading="lazy">` : ik('image')}</button>` : `<span class="thumb kecil-thumb">${ik('package')}</span>`}<b class="tebal">${e(x.nama)}</b></div>` },
        { j: 'Kategori', f: x => e(x.kategori) },
        { j: 'Jumlah', k: 'kanan', f: x => `<span class="num">${ribu(x.jumlah)}</span>` },
        { j: 'Kondisi', f: x => lencana(x.kondisi, 'dot ' + ({ Baik: 'l-sage', Rusak: 'l-merah' }[x.kondisi] || 'l-emas')) },
        { j: 'Lokasi', f: x => e(x.lokasi || '-') },
        { j: 'Nilai', k: 'kanan', f: x => `<span class="num">${rp(x.nilai)}</span>` },
        { j: 'Aksi', k: 'aksi', f: x => tombolUbah('barangUbah', x.id) }
      ], this.barang(), { satuan: 'barang' })
    };
  }
};

/* ---- Jadwal (admin) ---- */
HAL.agenda = {
  wadah: 'panel',
  rangka() {
    saring('agenda', { jenis: '' });
    return kepalaHal('Jadwal Kegiatan', 'Atur kajian, salat Jumat, jadwal imam, dan kegiatan yang tampil di portal.', boleh('admin', 'sekretaris') ? tombolUtama('jadwalBaru', 'plus', 'Tambah Jadwal') : '') +
      `<div class="kartu kotak-tabel"><div class="alat">${kotakCari('agenda', 'Cari judul atau pengisi...')}<div class="saring">${pilihan('agenda', 'jenis', 'Semua Jenis', Object.keys(LJ))}</div>${ekspor('agenda')}</div><div data-s="tabel"></div></div>`;
  },
  baris() { const f = F.agenda; return urutkan('agenda', D.Jadwal.filter(j => (!f.jenis || j.jenis === f.jenis) && cocok(f.q, j.judul, j.pengisi, j.lokasi)).sort((a, b) => b.tanggal.localeCompare(a.tanggal))); },
  waktu: j => j.ulang === 'harian' ? 'Setiap hari' : j.ulang === 'mingguan' ? 'Setiap ' + namaHari(j.tanggal) : tglPendek(j.tanggal),
  isi(el) {
    isiSlot(el, { tabel: tabel('agenda', [
      { j: 'Kegiatan', k: 'utama', f: j => `<b class="tebal">${e(j.judul)}</b>` },
      { j: 'Jenis', f: j => lencana(j.jenis, LJ[j.jenis]?.[0]) },
      { j: 'Waktu', f: j => `<span class="bungkus-teks">${this.waktu(j)}<br><span class="redup kecil num">${j.mulai} – ${j.selesai} WIB</span></span>` },
      { j: 'Pengisi', f: j => e(j.pengisi || '-') },
      { j: 'Lokasi', f: j => e(j.lokasi || '-') },
      { j: 'Status', f: j => lencana(j.status || 'Aktif', 'dot ' + LSJ[j.status || 'Aktif']) },
      ...(boleh('admin', 'sekretaris') ? [{ j: 'Aksi', k: 'aksi', f: j => tombolUbah('jadwalUbah', j.id) }] : [])
    ], this.baris(), { satuan: 'jadwal' }) });
  }
};

/* ---- Pengguna ---- */
const PERAN = [['admin', 'Admin'], ['bendahara', 'Bendahara'], ['sekretaris', 'Sekretaris'], ['jamaah', 'Jamaah']];
HAL.pengguna = {
  wadah: 'panel',
  rangka() {
    saring('pengguna', { peran: '', status: '' });
    return kepalaHal('Kelola Pengguna', 'Atur hak akses pengurus DKM, bendahara, sekretaris, dan akun jamaah.', tombolUtama('penggunaBaru', 'user-plus', 'Undang Pengguna')) +
      `<div class="kpi" data-s="kpi"></div><div class="kartu kotak-tabel"><div class="alat">${kotakCari('pengguna', 'Cari nama atau email...')}<div class="saring">${pilihan('pengguna', 'peran', 'Semua Peran', PERAN)}${pilihan('pengguna', 'status', 'Semua Status', [['aktif', 'Aktif'], ['menunggu', 'Menunggu'], ['nonaktif', 'Nonaktif']])}</div>${ekspor('pengguna')}</div><div data-s="tabel"></div></div>`;
  },
  baris() {
    const f = F.pengguna;
    return urutkan('pengguna', D.Pengguna.filter(u => (!f.peran || u.peran === f.peran) && (!f.status || u.status === f.status) && cocok(f.q, u.nama, u.email)));
  },
  isi(el) {
    const a = D.Pengguna, n = s => ribu(a.filter(s).length), LR = { admin: 'l-primer', bendahara: 'l-emas2', sekretaris: 'l-sage', jamaah: 'l-krem' };
    isiSlot(el, {
      kpi: kpi('Total Pengguna', ribu(a.length), '', 'users', 'emas') + kpi('Admin & Pengurus', n(u => u.peran !== 'jamaah'), '', 'shield-user') + kpi('Akun Aktif', n(u => u.status === 'aktif'), '', 'shield-check', 'emas') + kpi('Menunggu Aktivasi', n(u => u.status === 'menunggu'), '', 'hourglass', 'netral'),
      tabel: tabel('pengguna', [
        { j: 'Nama', k: 'utama', f: (u, i) => orang(u.nama, u.jabatan, i + 1) },
        { j: 'Email', f: u => `<span class="redup patah">${e(u.email)}</span>` },
        { j: 'Peran', f: u => lencana(PERAN.find(p => p[0] === u.peran)?.[1], LR[u.peran]) },
        { j: 'Status Aktif', f: u => u.status === 'menunggu' ? lencana('Menunggu', 'l-emas') : sakelar(u.status === 'aktif', `Akun ${u.nama} aktif`, 'penggunaStatus', u.id, u.id === D.aku.id) },
        { j: 'Aksi', k: 'aksi', f: u => `<button class="tautan" data-act="penggunaUbah" data-id="${e(u.id)}">Ubah</button>${u.id === D.aku.id ? '' : `<button class="tautan ${u.status === 'nonaktif' ? '' : 'merah'}" data-act="penggunaStatus" data-id="${e(u.id)}">${u.status === 'nonaktif' ? 'Aktifkan' : 'Nonaktifkan'}</button>`}` }
      ], this.baris(), { satuan: 'pengguna' })
    });
  }
};

/* ---- Pengaturan ---- */
HAL.pengaturan = {
  wadah: 'panel',
  rangka: () => kepalaHal('Pengaturan', 'Identitas masjid, rekening donasi, dan tampilan aplikasi.') +
    `<div class="dua"><div class="kartu besar"><div class="kepala"><h2>Identitas & Rekening</h2><button class="btn btn-s" data-act="aturUbah">${ik('pencil')}Ubah</button></div><dl class="pasangan" data-s="info"></dl></div><div class="tumpuk jarak"><div class="kartu besar"><h2>Kode QRIS</h2><div data-s="qris"></div></div><div class="kartu" style="padding-block:4px" data-s="lain"></div></div></div>`,
  isi(el) {
    const i = D.publik.info, b = (l, v) => `<dt>${l}</dt><dd>${e(v || '-')}</dd>`, ada = TABEL.some(t => D[t].some(x => CONTOH.test(x.id)));
    isiSlot(el, {
      info: b('Nama masjid', i.namaMasjid) + b('Kalimat beranda', i.tagline) + b('Alamat', i.alamat) + b('Bank', i.bankNama) + b('Nomor rekening', i.bankRekening) + b('Atas nama', i.bankAtasNama),
      qris: `<div class="qris">${i.qris ? `<img src="${e(i.qris)}" alt="Kode QRIS masjid">` : '<span class="redup">Belum ada gambar QRIS.</span>'}<label class="btn btn-s pilih-file">${ik('cloud-upload')}${i.qris ? 'Ganti Gambar' : 'Unggah Gambar'}<input type="file" id="qrisFile" accept="image/png,image/jpeg"></label></div>`,
      lain: `<div class="menu-baris">${ik(temaGelap() ? 'moon' : 'sun')}<span>Mode Gelap</span>${sakelar(temaGelap(), 'Mode gelap', 'tema')}</div>` +
        (ada ? `<div class="menu-baris" style="padding:12px 0">${ik('trash-2')}<span>Data contoh<br><span class="redup kecil">Hapus sebelum aplikasi dipakai sungguhan.</span></span><button class="btn btn-m" data-act="contohHapus">Hapus</button></div>` : '')
    });
  }
};

/* ================= 9. FORMULIR ================= */
const wilayah = j => [{ n: 'rt', l: 'RT', v: j.rt, maks: 4, angka: 1, separuh: 1 }, { n: 'rw', l: 'RW', v: j.rw, maks: 4, angka: 1, separuh: 1 }];
const cekTelepon = v => v && v.replace(/\D/g, '').length < 8 ? 'Nomor telepon tidak valid.' : '';
const WA = 'https://wa.me/';
/** Opsi hapus dengan konfirmasi, hanya untuk data yang sudah ada. */
const bisaHapus = (x, aksi, judul, teks, pesan) => ({ hapus: x.id && (() => yakin(judul, teks, () => kirim(aksi, { id: x.id }, pesan))) });
const isianNik = x => ({ n: 'nik', l: 'NIK', maks: 16, angka: 1, p: x.nik ? 'Kosongkan jika tidak diubah' : '16 angka', cek: v => v && !/^\d{16}$/.test(v) ? 'NIK harus 16 angka.' : '' });
const FORM = {
  jamaah(j = {}) {
    formulir(j.id ? 'Ubah Jamaah' : 'Tambah Jamaah', [
      { n: 'nama', l: 'Nama lengkap', v: j.nama, w: 1, maks: 80 },
      isianNik(j),
      { n: 'jk', l: 'Jenis kelamin', t: 'pilih', o: [['', 'Pilih'], ['L', 'Laki-laki'], ['P', 'Perempuan']], v: j.jk, separuh: 1 },
      { n: 'telepon', l: 'Telepon', t: 'tel', v: j.telepon, maks: 18, separuh: 1, cek: cekTelepon },
      { n: 'email', l: 'Email', t: 'email', v: j.email, maks: 120 }, { n: 'alamat', l: 'Alamat', v: j.alamat, maks: 160 }, ...wilayah(j),
      { n: 'bergabung', l: 'Bergabung', t: 'date', v: j.bergabung || kini().tgl, w: 1, separuh: 1 },
      { n: 'status', l: 'Status', t: 'pilih', o: j.status && !STATUS_JAMAAH.includes(j.status) ? [...STATUS_JAMAAH, j.status] : STATUS_JAMAAH, v: j.status, separuh: 1 },
      { n: 'catatan', l: 'Catatan', t: 'panjang', v: j.catatan, maks: 300 }
    ], d => kirim('jamaah.simpan', { ...d, id: j.id || idBaru() }, 'Data jamaah disimpan'));
  },
  keahlian(k = {}) {
    formulir(k.id ? 'Ubah Keahlian' : 'Tambah Keahlian', [
      { n: 'nama', l: 'Keahlian', v: k.nama, w: 1, maks: 60, p: 'Contoh: Desain Grafis' },
      { n: 'kategori', l: 'Bidang', t: 'pilih', o: BIDANG, v: k.kategori, separuh: 1 }, { n: 'peran', l: 'Peran', t: 'pilih', o: Object.keys(LP), v: k.peran, separuh: 1 },
      { n: 'waktu', l: 'Waktu luang', v: k.waktu, maks: 40, p: 'Contoh: Akhir Pekan' }, { n: 'deskripsi', l: 'Deskripsi', t: 'panjang', v: k.deskripsi, maks: 300 }
    ], d => kirim('keahlian.simpan', { ...d, id: k.id || idBaru(), jamaahId: k.jamaahId || D.aku.jamaahId, tersedia: k.tersedia !== false }, 'Keahlian disimpan'), bisaHapus(k, 'keahlian.hapus', 'Hapus keahlian?', k.nama, 'Keahlian dihapus'));
  },
  mustahik(m = {}) {
    const aktif = D.Jamaah.filter(j => j.status === 'Aktif' || j.id === m.jamaahId).sort((a, b) => urutTeks(a.nama, b.nama));
    formulir(m.id ? 'Ubah Mustahik' : 'Tambah Mustahik', [
      { n: 'jamaahId', l: 'Terdaftar sebagai jamaah (opsional)', t: 'pilih', o: [['', 'Tidak, isi data sendiri'], ...aktif.map(j => [j.id, `${j.nama}, RT ${j.rt || '-'} / RW ${j.rw || '-'}`])], v: m.jamaahId },
      { n: 'nama', l: 'Nama', v: m.nama, w: 1, maks: 80 },
      isianNik(m),
      { n: 'kategori', l: 'Kategori asnaf', t: 'pilih', o: ASNAF, v: m.kategori, separuh: 1 }, { n: 'telepon', l: 'Telepon', t: 'tel', v: m.telepon, maks: 18, separuh: 1, cek: cekTelepon },
      ...wilayah(m), { n: 'kelurahan', l: 'Kelurahan', v: m.kelurahan, maks: 60 }, { n: 'kondisi', l: 'Kondisi lapangan', t: 'panjang', v: m.kondisi, w: 1, maks: 300 }
    ], d => { kirim('mustahik.simpan', { ...d, id: m.id || idBaru() }, 'Data mustahik disimpan'); HAL.mustahik.panel(''); }, boleh('admin') ? bisaHapus(m, 'mustahik.hapus', 'Hapus mustahik?', m.nama + ' akan dihapus dari daftar.', 'Data mustahik dihapus') : {});
    $('#f_jamaahId').addEventListener('change', ev => {
      const j = cari('Jamaah', ev.target.value);
      if (j) ['nama', 'telepon', 'rt', 'rw'].forEach(n => { $('#f_' + n).value = j[n]; });
    });
  },
  kas(k = {}) {
    const awal = { dana: k.dana || F.kas.tab, jenis: k.jenis || 'Masuk' };
    const kategori = (dana, jenis) => [...new Set([...KAT_KAS[dana][jenis], ...(k.kategori && k.dana === dana && k.jenis === jenis ? [k.kategori] : [])])];
    // Batas Kas Zakat dihitung tanpa transaksi yang sedang diubah.
    const sisa = () => saldo('Zakat') - (k.dana === 'Zakat' ? (k.jenis === 'Masuk' ? k.nominal : -k.nominal) : 0);
    formulir(k.id ? 'Ubah Transaksi' : 'Catat Transaksi', [
      { n: 'dana', l: 'Kas', t: 'pilih', o: DANA.map(d => [d, 'Kas ' + d]), v: awal.dana, separuh: 1 }, { n: 'jenis', l: 'Jenis', t: 'pilih', o: [['Masuk', 'Pemasukan'], ['Keluar', 'Pengeluaran']], v: awal.jenis, separuh: 1 },
      { n: 'kategori', l: 'Kategori', t: 'pilih', o: kategori(awal.dana, awal.jenis), v: k.kategori, separuh: 1 }, { n: 'tanggal', l: 'Tanggal', t: 'date', v: k.tanggal || kini().tgl, w: 1, separuh: 1 },
      { n: 'nominal', l: 'Nominal (Rp)', t: 'uang', v: k.nominal, w: 1, cek: (v, f) => f.elements.dana.value === 'Zakat' && f.elements.jenis.value === 'Keluar' && v > sisa() ? `Melebihi saldo Kas Zakat (${rp(sisa())}).` : '' },
      { n: 'keterangan', l: 'Keterangan', v: k.keterangan, w: 1, maks: 160 }, { n: 'foto', l: 'Foto bukti (opsional)', t: 'foto', v: k.buktiId }
    ], ({ foto: g, ...d }) => { kirim('kas.simpan', { ...d, id: k.id || idBaru() }, 'Transaksi disimpan di Kas ' + d.dana, g && { ...g, tabel: 'Kas' }); if (hal === 'kas') ubahFilter('kas', { tab: d.dana }); },
    bisaHapus(k, 'kas.hapus', 'Hapus transaksi?', `${k.keterangan}, ${rp(k.nominal)}`, 'Transaksi dihapus'));
    ['dana', 'jenis'].forEach(n => $('#f_' + n).addEventListener('change', () => { $('#f_kategori').innerHTML = opsi(kategori($('#f_dana').value, $('#f_jenis').value)); }));
  },
  barang(v = {}) {
    formulir(v.id ? 'Ubah Barang' : 'Tambah Barang', [
      { n: 'nama', l: 'Nama barang', v: v.nama, w: 1, maks: 80 },
      { n: 'kategori', l: 'Kategori', v: v.kategori, w: 1, maks: 40, separuh: 1, daftar: [...new Set(D.Inventaris.map(x => x.kategori))] }, { n: 'jumlah', l: 'Jumlah', t: 'number', v: v.jumlah ?? 1, w: 1, separuh: 1 },
      { n: 'kondisi', l: 'Kondisi', t: 'pilih', o: ['Baik', 'Perlu Perbaikan', 'Rusak'], v: v.kondisi, separuh: 1 }, { n: 'tanggal', l: 'Tanggal perolehan', t: 'date', v: v.tanggal || kini().tgl, w: 1, separuh: 1 },
      { n: 'lokasi', l: 'Lokasi', v: v.lokasi, maks: 80 }, { n: 'nilai', l: 'Total nilai (Rp)', t: 'uang', v: v.nilai }, { n: 'foto', l: 'Foto barang (opsional)', t: 'foto', v: v.fotoId }
    ], ({ foto: g, ...d }) => kirim('inventaris.simpan', { ...d, id: v.id || idBaru() }, 'Barang disimpan', g && { ...g, tabel: 'Inventaris' }), bisaHapus(v, 'inventaris.hapus', 'Hapus barang?', v.nama, 'Barang dihapus'));
  },
  jadwal(j = {}) {
    formulir(j.id ? 'Ubah Jadwal' : 'Tambah Jadwal', [
      { n: 'judul', l: 'Judul kegiatan', v: j.judul, w: 1, maks: 100 },
      { n: 'jenis', l: 'Jenis', t: 'pilih', o: Object.keys(LJ), v: j.jenis, separuh: 1 }, { n: 'ulang', l: 'Pengulangan', t: 'pilih', o: [['sekali', 'Sekali'], ['mingguan', 'Setiap pekan'], ['harian', 'Setiap hari']], v: j.ulang, separuh: 1 },
      { n: 'tanggal', l: 'Tanggal (mulai)', t: 'date', v: j.tanggal || kini().tgl, w: 1, separuh: 1 }, { n: 'status', l: 'Status', t: 'pilih', o: Object.keys(LSJ), v: j.status, separuh: 1 },
      { n: 'mulai', l: 'Jam mulai', t: 'time', v: j.mulai || '18:30', w: 1, separuh: 1 }, { n: 'selesai', l: 'Jam selesai', t: 'time', v: j.selesai || '19:30', w: 1, separuh: 1, cek: (v, f) => v <= f.elements.mulai.value ? 'Harus setelah jam mulai.' : '' },
      { n: 'pengisi', l: 'Pengisi', v: j.pengisi, maks: 80 }, { n: 'lokasi', l: 'Lokasi', v: j.lokasi, maks: 80 }
    ], d => kirim('jadwal.simpan', { ...d, id: j.id || idBaru() }, 'Jadwal disimpan'), bisaHapus(j, 'jadwal.hapus', 'Hapus jadwal?', j.judul, 'Jadwal dihapus'));
  },
  pengguna(u = {}) {
    formulir(u.id ? 'Ubah Pengguna' : 'Undang Pengguna', [
      { n: 'nama', l: 'Nama', v: u.nama, w: 1, maks: 80 },
      { n: 'email', l: 'Email Google', t: 'email', v: u.email, w: 1, maks: 120, cek: v => D.Pengguna.some(x => x.email.toLowerCase() === v.toLowerCase() && x.id !== u.id) ? 'Email ini sudah terdaftar.' : '' },
      { n: 'jabatan', l: 'Jabatan', v: u.jabatan, maks: 60, p: 'Contoh: Wakil Bendahara' }, { n: 'peran', l: 'Peran', t: 'pilih', o: PERAN, v: u.peran || 'jamaah' }
    ], d => kirim('pengguna.simpan', { ...d, email: d.email.toLowerCase(), id: u.id || idBaru() }, u.id ? 'Pengguna disimpan' : 'Mengirim undangan ke ' + d.email), { tombol: u.id ? 'Simpan' : 'Kirim Undangan' });
  },
  profil() {
    const j = cari('Jamaah', D.aku.jamaahId) || {};
    formulir('Ubah Data Diri', [{ n: 'telepon', l: 'Nomor WhatsApp', t: 'tel', v: j.telepon, maks: 18, cek: cekTelepon }, { n: 'alamat', l: 'Alamat', v: j.alamat, maks: 160 }, ...wilayah(j)], d => kirim('profil.simpan', d, 'Data diri disimpan'));
  },
  atur() {
    const i = D.publik.info;
    formulir('Identitas & Rekening', [
      { n: 'namaMasjid', l: 'Nama masjid', v: i.namaMasjid, w: 1, maks: 60 }, { n: 'tagline', l: 'Kalimat beranda', v: i.tagline, maks: 120 }, { n: 'alamat', l: 'Alamat', v: i.alamat, maks: 200 },
      { n: 'bankNama', l: 'Bank', v: i.bankNama, w: 1, maks: 30, separuh: 1 }, { n: 'bankRekening', l: 'Nomor rekening', v: i.bankRekening, w: 1, maks: 40, separuh: 1 }, { n: 'bankAtasNama', l: 'Atas nama', v: i.bankAtasNama, w: 1, maks: 60 }
    ], d => kirim('pengaturan.simpan', d, 'Pengaturan disimpan'));
  }
};

/* ================= 10. EKSPOR EXCEL DAN PDF (tanpa pustaka) ================= */
const EKSPOR = {
  jamaah: () => ['Data Jamaah', ['Nama', 'NIK', 'JK', 'Telepon', 'Email', 'Alamat', 'RT', 'RW', 'Status', 'Bergabung'], HAL.jamaah.baris().map(j => [j.nama, j.nik, j.jk, j.telepon, j.email, j.alamat, j.rt, j.rw, j.status, j.bergabung])],
  keahlian: () => ['Keahlian Jamaah', ['Nama', 'Keahlian', 'Bidang', 'Peran', 'Deskripsi', 'Waktu', 'Tersedia'], HAL.keahlian.baris().map(k => [k.jamaah, k.nama, k.kategori, k.peran, k.deskripsi, k.waktu, k.tersedia ? 'Ya' : 'Tidak'])],
  mustahik: () => ['Data Mustahik', ['Nama', 'RT', 'RW', 'Kelurahan', 'Kategori', 'Kondisi', 'Status'], HAL.mustahik.baris().map(m => [m.nama, m.rt, m.rw, m.kelurahan, m.kategori, m.kondisi, m.status])],
  penyaluran: () => ['Riwayat Penyaluran', ['Tanggal', 'Mustahik', 'Diterima Oleh', 'Jenis Bantuan', 'Barang', 'Sumber Dana', 'Nominal', 'Petugas', 'Catatan'], HAL.mustahik.riwayat().map(p => [p.tanggal, p.nama, p.penerima, p.jenis, p.barang, 'Kas ' + p.dana, p.nominal, p.petugas, p.catatan])],
  verifikasi: () => ['Donasi', ['Waktu', 'Donatur', 'Telepon', 'Jenis', 'Nominal', 'Metode', 'Status', 'Verifikator'], HAL.verifikasi.baris().map(d => [d.waktu.replace('T', ' ').slice(0, 16), d.nama, d.telepon, d.jenis, d.nominal, d.metode, d.status, d.verifikator])],
  kas: () => ['Buku Kas ' + F.kas.tab, ['Tanggal', 'Jenis', 'Kategori', 'Keterangan', 'Nominal', 'Saldo'], HAL.kas.baris().map(k => [k.tanggal, k.jenis, k.kategori, k.keterangan, k.nominal, k.saldo])],
  inventaris: () => ['Inventaris', ['Barang', 'Kategori', 'Jumlah', 'Kondisi', 'Lokasi', 'Nilai', 'Tanggal'], HAL.kas.barang().map(v => [v.nama, v.kategori, v.jumlah, v.kondisi, v.lokasi, v.nilai, v.tanggal])],
  agenda: () => ['Jadwal Kegiatan', ['Kegiatan', 'Jenis', 'Waktu', 'Mulai', 'Selesai', 'Pengisi', 'Lokasi', 'Status'], HAL.agenda.baris().map(j => [j.judul, j.jenis, HAL.agenda.waktu(j), j.mulai, j.selesai, j.pengisi, j.lokasi, j.status])],
  pengguna: () => ['Pengguna', ['Nama', 'Jabatan', 'Email', 'Peran', 'Status'], HAL.pengguna.baris().map(u => [u.nama, u.jabatan, u.email, u.peran, u.status])],
  laporan() {
    const { b, l, dana, awal } = HAL.laporan.data();
    return [`Laporan Kas ${dana} ${namaBulan(b + '-01')}`, ['Uraian', 'Jenis', 'Transaksi', 'Nominal'], [['Saldo awal bulan', '', '', awal], ...l.rinci.map(r => [r.nama, r.jenis, r.jumlah, r.nominal]),
      ['Total kas masuk', '', '', l.masuk], ['Total kas keluar', '', '', l.keluar], ['Total penyaluran', '', '', l.salur], ['Saldo akhir bulan', '', '', l.akhir],
      ...l.donasi.map(r => ['Donasi ' + r.nama, 'Donasi terverifikasi', r.jumlah, r.nominal]), ...l.asnaf.map(r => ['Golongan ' + r.nama, 'Penyaluran mustahik', r.jumlah, r.nominal])]];
  }
};
async function unduh(nama, blob) {
  if (window.MH_UNDUH) return window.MH_UNDUH(nama, blob);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = nama;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
async function jalankanEkspor(k, f) {
  const [judul, kepala, baris] = EKSPOR[k]();
  if (!baris.length) return roti('Tidak ada data untuk diekspor.', true);
  const nama = `${judul} ${kini().tgl}`.replace(/\s+/g, '-');
  try {
    await unduh(`${nama}.${f}`, f === 'xlsx' ? buatXlsx(judul, kepala, baris) : buatPdf(judul, kepala, baris));
    roti(`${baris.length} baris diekspor`);
  } catch (err) { console.warn(err); roti('File tidak jadi diunduh.', true); }
}

const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
/** ZIP tanpa kompresi, cukup untuk membungkus berkas XLSX. */
function zip(berkas) {
  const enc = new TextEncoder(), bagian = [], pusat = [];
  let pos = 0;
  const angka = (...a) => {
    const v = new DataView(new ArrayBuffer(jumlah(a, x => x[0])));
    let o = 0;
    a.forEach(([n, x]) => { if (n === 2) v.setUint16(o, x, true); else v.setUint32(o, x, true); o += n; });
    return new Uint8Array(v.buffer);
  };
  berkas.forEach(([nama, teks]) => {
    const n = enc.encode(nama), d = enc.encode(teks);
    let c = ~0;
    for (const b of d) c = CRC[(c ^ b) & 255] ^ (c >>> 8);
    const inti = [[2, 20], [2, 0], [2, 0], [2, 0], [2, 33], [4, ~c >>> 0], [4, d.length], [4, d.length], [2, n.length], [2, 0]], lokal = angka([4, 0x04034b50], ...inti);
    bagian.push(lokal, n, d);
    pusat.push(angka([4, 0x02014b50], [2, 20], ...inti, [2, 0], [2, 0], [2, 0], [4, 0], [4, pos]), n);
    pos += lokal.length + n.length + d.length;
  });
  return [...bagian, ...pusat, angka([4, 0x06054b50], [2, 0], [2, 0], [2, berkas.length], [2, berkas.length], [4, jumlah(pusat, x => x.length)], [4, pos], [2, 0])];
}
function buatXlsx(judul, kepala, baris) {
  const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', S = 'http://schemas.openxmlformats.org/', R = S + 'officeDocument/2006/relationships', M = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
  const x = s => e(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ''), huruf = i => String.fromCharCode(65 + i), semua = [kepala, ...baris];
  const sel = (v, r, c) => typeof v === 'number' ? `<c r="${huruf(c)}${r}" s="2"><v>${v}</v></c>` : `<c r="${huruf(c)}${r}" t="inlineStr"${r === 1 ? ' s="1"' : ''}><is><t xml:space="preserve">${x(v)}</t></is></c>`;
  const lebar = kepala.map((_, i) => semua.reduce((m, b) => Math.max(m, String(b[i] ?? '').length), 0)).map(n => Math.min(50, n + 4));
  return new Blob(zip([
    ['[Content_Types].xml', `${H}<Types xmlns="${S}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${M}sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${M}worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${M}styles+xml"/></Types>`],
    ['_rels/.rels', `${H}<Relationships xmlns="${S}package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${H}<workbook xmlns="${S}spreadsheetml/2006/main" xmlns:r="${R}"><sheets><sheet name="${x(judul.slice(0, 31))}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${H}<Relationships xmlns="${S}package/2006/relationships"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `${H}<styleSheet xmlns="${S}spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF2F4A3D"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
    ['xl/worksheets/sheet1.xml', `${H}<worksheet xmlns="${S}spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${lebar.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${semua.map((b, r) => `<row r="${r + 1}">${b.map((v, c) => sel(v, r + 1, c)).join('')}</row>`).join('')}</sheetData><autoFilter ref="A1:${huruf(kepala.length - 1)}${semua.length}"/></worksheet>`]
  ]), { type: M + 'sheet' });
}

const HIJAU = '.184 .29 .239', GELAP = '.118 .165 .141', ABU = '.36 .416 .384';
/** Font bawaan PDF hanya mengenal Latin-1. */
const bersih = v => String((typeof v === 'number' ? ribu(v) : v) ?? '').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014\u2022]/g, '-').replace(/[^\x20-\x7e\xa0-\xff]/g, ' ');
const teksPdf = (s, x, y, u, f, w) => `BT /${f} ${u} Tf ${w} rg ${x.toFixed(1)} ${y.toFixed(1)} Td (${s.replace(/[\\()]/g, '\\$&')}) Tj ET\n`;

/** PDF A4 mendatar dengan tabel. Teksnya tetap bisa dicari dan disalin. */
function buatPdf(judul, kepala, baris) {
  const W = 842, H = 595, M = 36, U = 9, teks = teksPdf;
  const kuas = document.createElement('canvas').getContext('2d');
  const ukur = (s, u = U, tebal) => { kuas.font = `${tebal ? 'bold ' : ''}${u}px Helvetica, Arial, sans-serif`; return kuas.measureText(s).width; };
  const semua = [kepala, ...baris].map(b => b.map(bersih)), kanan = kepala.map((_, i) => baris.some(b => typeof b[i] === 'number')), ruang = W - 2 * M;
  const mau = kepala.map((_, i) => Math.min(230, Math.max(...semua.slice(0, 300).map(b => ukur(b[i], U, true))) + 12)), lebar = mau.map(x => x * ruang / jumlah(mau, y => y));
  const bungkus = (s, w) => {
    const hasil = [];
    let k = '';
    s.split(' ').forEach(p => {
      if (k && ukur(k + ' ' + p) > w) { hasil.push(k); k = ''; }
      while (ukur(p) > w && p.length > 1) { let n = p.length; while (n > 1 && ukur(p.slice(0, n)) > w) n--; hasil.push(p.slice(0, n)); p = p.slice(n); }
      k = k ? k + ' ' + p : p;
    });
    return [...hasil, k];
  };
  const halaman = [];
  let c = '', y = 0;
  const buka = () => {
    c = '';
    y = H - M;
    if (!halaman.length) {
      c += teks(bersih(judul), M, y - 14, 16, 'F2', HIJAU) + teks(bersih(`${D.publik.info.namaMasjid || 'MasjidHub'} - dicetak ${tglLengkap(kini().tgl)}`), M, y - 30, 9, 'F1', ABU);
      y -= 44;
    }
    c += `${HIJAU} rg ${M} ${y - 18} ${ruang} 18 re f\n`;
    let x = M;
    semua[0].forEach((h, i) => { c += teks(h, kanan[i] ? x + lebar[i] - 6 - ukur(h, U, true) : x + 6, y - 12.5, U, 'F2', '1 1 1'); x += lebar[i]; });
    y -= 18;
  };
  buka();
  semua.slice(1).forEach(b => {
    const isi = b.map((s, i) => bungkus(s, lebar[i] - 12)), tinggi = Math.max(...isi.map(a => a.length)) * 11 + 7;
    if (y - tinggi < M + 14) { halaman.push(c); buka(); }
    let x = M;
    isi.forEach((a, i) => { a.forEach((s, n) => { c += teks(s, kanan[i] ? x + lebar[i] - 6 - ukur(s) : x + 6, y - 12 - n * 11, U, 'F1', GELAP); }); x += lebar[i]; });
    y -= tinggi;
    c += `.867 .89 .863 RG .6 w ${M} ${y} m ${W - M} ${y} l S\n`;
  });
  halaman.push(c);
  return rakitPdf(halaman.map((s, i) => s + teks(`Halaman ${i + 1} dari ${halaman.length}`, W - M - 70, 22, 8, 'F1', ABU)), W, H);
}
function rakitPdf(halaman, W, H) {
  const font = n => `<</Type/Font/Subtype/Type1/BaseFont/${n}/Encoding/WinAnsiEncoding>>`;
  const obj = ['<</Type/Catalog/Pages 2 0 R>>', `<</Type/Pages/Kids[${halaman.map((_, i) => `${5 + i * 2} 0 R`).join(' ')}]/Count ${halaman.length}>>`, font('Helvetica'), font('Helvetica-Bold')];
  halaman.forEach((s, i) => {
    obj.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents ${6 + i * 2} 0 R>>`, `<</Length ${s.length}>>stream\n${s}\nendstream`);
  });
  let p = '%PDF-1.4\n';
  const letak = obj.map((o, i) => { const l = p.length; p += `${i + 1} 0 obj\n${o}\nendobj\n`; return l; }), akhir = p.length;
  p += `xref\n0 ${obj.length + 1}\n0000000000 65535 f \n${letak.map(l => String(l).padStart(10, '0') + ' 00000 n \n').join('')}trailer<</Size ${obj.length + 1}/Root 1 0 R>>\nstartxref\n${akhir}\n%%EOF`;
  return new Blob([Uint8Array.from(p, ch => ch.charCodeAt(0))], { type: 'application/pdf' });
}

function terbilang(n) {
  const kata = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'], b = (x, p, t) => `${f(Math.floor(x / p))} ${t} ${f(x % p)}`;
  const f = x => x < 12 ? kata[x] : x < 20 ? f(x - 10) + ' belas' : x < 100 ? b(x, 10, 'puluh') : x < 200 ? 'seratus ' + f(x - 100) : x < 1000 ? b(x, 100, 'ratus')
    : x < 2000 ? 'seribu ' + f(x - 1000) : x < 1e6 ? b(x, 1000, 'ribu') : x < 1e9 ? b(x, 1e6, 'juta') : b(x, 1e9, 'miliar');
  return f(n).replace(/\s+/g, ' ').trim() + ' rupiah';
}
/** Kwitansi A5 mendatar, isinya sama dengan kwitansi yang dikirim lewat email. */
function buatKwitansi(d) {
  const W = 595, H = 420, M = 40, i = D.publik.info;
  let c = `${HIJAU} rg 0 ${H - 84} ${W} 84 re f\n` + teksPdf('KWITANSI DONASI', M, H - 40, 18, 'F2', '1 1 1') + teksPdf(bersih([i.namaMasjid, i.alamat].filter(Boolean).join(', ')).slice(0, 80), M, H - 60, 10, 'F1', '1 1 1'), y = H - 114;
  const nomor = 'KW-' + d.waktu.slice(0, 7).replace('-', '') + '-' + d.id.replace(/^contoh-/, '').slice(0, 8).toUpperCase();
  [['Nomor', nomor], ['Diterima dari', d.nama], ['Tanggal donasi', tglLengkap(d.waktu)], ['Jenis donasi', d.jenis], ['Metode', d.metode], ['Nominal', rp(d.nominal), 1], ['Terbilang', terbilang(d.nominal)], ['Dicatat di', 'Kas ' + danaDonasi(d)], ['Diverifikasi oleh', d.verifikator]].forEach(([l, v, tebal]) => {
    c += teksPdf(l, M, y, 10, 'F1', ABU) + teksPdf(bersih(v).slice(0, 82), M + 120, y, tebal ? 13 : 10, tebal ? 'F2' : 'F1', GELAP) + `.867 .89 .863 RG .6 w ${M} ${y - 8} m ${W - M} ${y - 8} l S\n`;
    y -= 25;
  });
  c += teksPdf('Jazakumullahu khairan katsiran. Semoga Allah menerima amal ibadah Anda.', M, y - 12, 10, 'F1', ABU);
  return rakitPdf([c], W, H);
}

/* ================= 11. AKSI KLIK ================= */
function tutupApung() { $('#kotakNotif').hidden = true; $('#hasilGlobal').hidden = true; }
const ubahFilter = (k, isi) => { Object.assign(F[k], { hal: 1 }, isi); gambar(true); };
const KLIK = {
  keIsi: () => $(HAL[hal].wadah === 'panel' ? '#isiPanel' : '#isiPortal').focus(),
  tutup() { const v = $('#formVerif', dlg); tutup(); if (v) { verif = ''; gambar(true); } },
  ya() { const f = dlgYa; dlgYa = null; tutup(); f?.(); },
  hapusForm: () => dlgForm.hapus(),
  bukaSisi: () => $('#sisi').classList.add('buka'),
  tutupSisi: () => $('#sisi').classList.remove('buka'),
  keluar() {
    const n = Antre.length;
    dialog('Keluar', `${n ? `<p class="kabar">${n} perubahan belum tersimpan dan akan hilang.</p>` : ''}<p>Perangkat ini tetap diingat, jadi Anda bisa masuk lagi tanpa kode email.</p><p class="redup kecil">Jika perangkat ini dipakai bersama orang lain, pilih Lupakan Perangkat.</p>`,
      '<button class="btn btn-s" data-act="keluarLupa">Lupakan Perangkat</button><button class="btn btn-p" data-act="keluarIngat">Keluar</button>');
  },
  keluarIngat: () => keluar('', true),
  keluarLupa: () => keluar('Anda sudah keluar. Perangkat ini tidak diingat lagi.'),
  keluarLain: () => yakin('Keluar dari perangkat lain?', 'Semua HP dan komputer lain yang memakai akun Anda harus masuk ulang dengan kode email. Perangkat ini tetap masuk.', async () => {
    const asal = token;
    try {
      const h = await server('apiKeluarSemua', asal);
      if (token !== asal) return;
      token = h.token;
      Simpan.taruh('token', token);
      roti('Perangkat lain sudah dikeluarkan');
    } catch (err) { roti(err.message, true); }
  }, 'Keluarkan'),
  masukIngat: () => masukIngat(),
  masukLain: () => HAL.masuk.buka({ tahap: clientId ? 'awal' : 'email', email: '' }),
  tema() { const t = temaGelap() ? 'light' : 'dark'; document.documentElement.dataset.theme = t; Simpan.taruh('tema', t); gambar(true); },
  notif() {
    const k = $('#kotakNotif'), buka = k.hidden;
    tutupApung();
    if (!buka) return;
    k.innerHTML = notifikasi().map(([h, i, j, t]) => `<button data-ke="${h}"><span class="kotak-ikon">${ik(i)}</span><span><b class="tebal">${e(j)}</b><br><span class="redup kecil">${e(t)}</span></span></button>`).join('') || kosong('Tidak ada notifikasi baru.', 'bell');
    k.hidden = false;
  },
  halaman(d) { ubahFilter(d.k, { hal: +d.n }); if (d.k !== 'keahlian') $(`[data-cari="${d.k}"]`)?.closest('.kartu').scrollIntoView({ block: 'nearest' }); },
  ekspor: d => jalankanEkspor(d.k, d.f),
  urut(d) {
    // Klik berulang: naik, turun, lalu kembali ke urutan bawaan.
    const f = F[d.k], sama = f.urut === d.j;
    ubahFilter(d.k, sama && f.turun ? { urut: '', turun: false } : { urut: d.j, turun: sama });
  },
  laporanDana: d => ubahFilter('laporan', { dana: d.v }),
  lihatFoto(d) {
    dialog(d.j, `<div id="fotoKotak">${kosong('Memuat foto...', 'image')}</div>`, '<button class="btn btn-s" data-act="tutup">Tutup</button>');
    const kotak = $('#fotoKotak');
    ambilBukti(d.k, d.id).then(g => {
      if (/^data:image\/(png|jpeg);/.test(g)) kotak.innerHTML = `<img class="bukti-besar" src="${e(g)}" alt="${e(d.j)}"><div class="tengah"><button class="tautan" data-act="unduhBukti" data-k="${e(d.k)}" data-id="${e(d.id)}">${ik('download')}Unduh foto</button></div>`;
    }).catch(err => { kotak.innerHTML = kosong(err.message, 'triangle-alert'); });
  },
  kwitansi(d) { const x = cari('Donasi', d.id); unduh(`Kwitansi-${d.id}.pdf`, buatKwitansi(x)).then(() => roti('Kwitansi diunduh'), () => roti('File tidak jadi diunduh.', true)); },
  async nikJamaah(d, el) {
    el.disabled = true;
    try {
      const r = await server('apiLihatNik', token, 'Jamaah', d.id);
      dialog('NIK ' + cari('Jamaah', d.id).nama, `<p class="angka num tengah nik-besar">${e(r.nik)}</p><p class="redup kecil tengah">Pembukaan NIK dicatat di sheet Log.</p>`, '<button class="btn btn-p" data-act="tutup">Tutup</button>');
    } catch (err) { roti(err.message, true); }
    el.disabled = false;
  },
  salin: d => navigator.clipboard?.writeText(d.v.replace(/\s/g, '')).then(() => roti('Nomor rekening disalin'), () => roti('Salin tidak diizinkan. Tekan lama nomor untuk menyalin.', true)),
  muatUlang: () => location.reload(),
  // Masuk
  masukEmail: () => HAL.masuk.buka({ tahap: 'email' }),
  masukAwal: () => HAL.masuk.buka({ tahap: 'awal' }),
  // Donasi publik
  donPilih(d, el) {
    don[d.g] = d.g === 'nominal' ? +d.v : d.v;
    if (d.g === 'nominal') { $('#donNominal').value = rp(+d.v); salahkan($('#donNominal'), ''); }
    $$('.chip', el.parentNode).forEach(c => c.setAttribute('aria-pressed', String(c === el)));
  },
  donMetode(d) { don.metode = d.v; gambar(true); },
  donLagi() { don = null; HAL.donasi.el.remove(); HAL.donasi.el = null; ke('donasi'); },
  donUlang: prosesDonasi,
  donUbah() { don.kirim = ''; gambar(true); },
  jadwalSet(d) { const f = F.jadwal; f[d.n] = d.v; if (d.n === 'mode') f.geser = 0; gambar(true); },
  jadwalGeser(d) { F.jadwal.geser += +d.v; gambar(true); },
  // Profil
  profilUbah: () => FORM.profil(),
  keahlianBaru: () => FORM.keahlian(),
  keahlianUbah: d => FORM.keahlian(cari('Keahlian', d.id)),
  keahlianSedia(d) { const k = cari('Keahlian', d.id); kirim('keahlian.simpan', { ...k, tersedia: !k.tersedia }); },
  // Panel
  jamaahBaru: () => FORM.jamaah(),
  jamaahUbah: d => FORM.jamaah(cari('Jamaah', d.id)),
  ahliBidang: d => ubahFilter('keahlian', { kategori: d.v }),
  ahliDetail(d) {
    const k = cari('Keahlian', d.id), j = petaJamaah().get(k.jamaahId) || {}, wa = (j.telepon || '').replace(/^0/, '62');
    dialog(j.nama || k.nama, `<div class="bungkus">${lencana(k.peran, LP[k.peran])}${lencana(k.kategori, 'l-krem')}${lencana(k.tersedia ? 'Tersedia' : 'Tidak tersedia', 'dot ' + (k.tersedia ? 'l-sage' : ''))}</div><p>${e(k.deskripsi)}</p><dl class="pasangan"><dt>Keahlian</dt><dd>${e(k.nama)}</dd><dt>Waktu luang</dt><dd>${e(k.waktu || 'Fleksibel')}</dd><dt>Wilayah</dt><dd>RT ${e(j.rt || '-')} / RW ${e(j.rw || '-')}</dd><dt>Telepon</dt><dd class="num">${e(j.telepon || '-')}</dd></dl>`,
      (boleh('admin') || k.jamaahId === D.aku.jamaahId ? `<button class="btn btn-s" data-act="keahlianUbah" data-id="${e(k.id)}">Ubah</button>` : '') + (wa ? `<a class="btn btn-p" href="${WA + e(wa)}" target="_blank" rel="noopener">${ik('phone')}WhatsApp</a>` : ''));
  },
  mustahikTab: d => ubahFilter('mustahik', { tab: d.v }),
  mustahikBaru: () => FORM.mustahik(),
  mustahikUbah: d => FORM.mustahik(cari('Mustahik', d.id)),
  mustahikVerif: d => HAL.mustahik.panel(d.id),
  tutupVerif: () => HAL.mustahik.panel(''),
  mustahikStatus(d) {
    const c = $('#vCatatan'), id = $('#formVerif').dataset.id, catatan = c.value.trim();
    if (d.v === 'Ditolak' && !catatan) { salahkan(c, 'Tulis alasan penolakan.'); return c.focus(); }
    kirim('mustahik.status', { id, status: d.v, catatan }, d.v === 'Ditolak' ? 'Mustahik ditolak' : 'Mustahik disetujui');
    HAL.mustahik.panel('');
  },
  async lihatNik(d, el) {
    el.disabled = true;
    try { const r = await server('apiLihatNik', token, 'Mustahik', d.id); if (verif === d.id) $('#nikIsi').textContent = r.nik; } catch (err) { el.disabled = false; roti(err.message, true); }
  },
  penyaluranHapus(d) { const p = cari('Penyaluran', d.id); yakin('Batalkan penyaluran?', `${p.jenis} untuk ${p.nama}. ${p.nominal ? `Dana ${rp(p.nominal)} dikembalikan ke Kas ${p.dana}.` : ''}`, () => kirim('penyaluran.hapus', { id: p.id }, 'Penyaluran dibatalkan'), 'Batalkan Penyaluran'); },
  donasiDetail: d => donasiDetail(d.id),
  donasiSah(d) { tutup(); kirim('donasi.verifikasi', { id: d.id, tanggal: kini().tgl }, 'Donasi diverifikasi dan masuk ke Kas ' + danaDonasi(cari('Donasi', d.id))); },
  donasiTolak(d) {
    const a = $('#alasan'), catatan = a.value.trim();
    if (!catatan) { salahkan(a, 'Alasan penolakan wajib diisi.'); return a.focus(); }
    tutup();
    kirim('donasi.tolak', { id: d.id, catatan }, 'Donasi ditolak');
  },
  donasiBatal: d => yakin('Kembalikan ke Menunggu?', 'Catatan kas dari donasi ini akan dihapus.', () => kirim('donasi.batal', { id: d.id }, 'Status donasi dikembalikan'), 'Kembalikan'),
  async unduhBukti(d) {
    const [k, i] = (await ambilBukti(d.k, d.id)).split(','), png = k.includes('png');
    unduh(`${d.id}.${png ? 'png' : 'jpg'}`, new Blob([Uint8Array.from(atob(i), c => c.charCodeAt(0))], { type: png ? 'image/png' : 'image/jpeg' })).catch(() => roti('File tidak jadi diunduh.', true));
  },
  kasTab: d => ubahFilter('kas', { tab: d.v, kategori: '' }),
  kasBaru: () => FORM.kas(),
  kasUbah: d => FORM.kas(cari('Kas', d.id)),
  barangBaru: () => FORM.barang(),
  barangUbah: d => FORM.barang(cari('Inventaris', d.id)),
  jadwalBaru: () => FORM.jadwal(),
  jadwalUbah: d => FORM.jadwal(cari('Jadwal', d.id)),
  penggunaBaru: () => FORM.pengguna(),
  penggunaUbah: d => FORM.pengguna(cari('Pengguna', d.id)),
  penggunaStatus(d) { const u = cari('Pengguna', d.id), aktif = u.status === 'nonaktif'; kirim('pengguna.status', { id: d.id, aktif }, `Akun ${u.nama} ${aktif ? 'diaktifkan' : 'dinonaktifkan'}`); },
  aturUbah: () => FORM.atur(),
  contohHapus: () => yakin('Hapus semua data contoh?', 'Hanya data bawaan yang dihapus. Data yang Anda masukkan sendiri tetap aman.', () => kirim('contoh.hapus', {}, 'Data contoh dihapus'))
};

/* ================= 12. PENDENGAR KEJADIAN ================= */
document.addEventListener('click', ev => {
  const a = ev.target.closest('[data-act]'), k = ev.target.closest('[data-ke]');
  if (!ev.target.closest('.apung, #cariGlobal, [data-act="notif"]')) tutupApung();
  if (a?.matches('a[href^="#"]')) ev.preventDefault();
  if (a) { if (!a.disabled) KLIK[a.dataset.act]?.(a.dataset, a); return; }
  if (!k) return;
  const id = k.dataset.ke;
  if (k.dataset.q !== undefined) {
    // Dari pencarian global: buka halaman dengan filter yang sudah terisi.
    if (!F[id]) HAL[id].rangka();
    Object.assign(F[id], { q: k.dataset.q, hal: 1, status: '', jenis: '', rt: '', rw: '', kategori: '' }, id === 'mustahik' ? { tab: 'data' } : {});
    HAL[id].el?.remove();
    HAL[id].el = null;
    $('#cariGlobal').value = '';
  }
  ke(id);
});
document.addEventListener('submit', ev => {
  ev.preventDefault();
  ({
    formulir: () => kirimFormulir(ev.target),
    formDonasi: kirimDonasi,
    formEmail() {
      msk.email = $('#mEmail').value.trim();
      prosesMasuk(async () => { await server('apiMintaKode', msk.email); HAL.masuk.buka({ tahap: 'kode', kabar: `Jika ${msk.email} terdaftar, kode sudah dikirim. Periksa juga folder spam.` }); });
    },
    formKode() { const kode = $('#mKode').value; prosesMasuk(async () => berhasilMasuk(await server('apiMasukKode', msk.email, kode))); },
    formVerif() {
      const m = cari('Mustahik', ev.target.dataset.id), n = $('#vNominal'), nominal = angkaDari(n?.value || '');
      if (!n) return;
      const dana = $('#vDana').value, barang = $('#vBarang').value.trim(), sisa = saldo(dana), g = foto.vBukti;
      const salah = !nominal && !barang ? 'Isi nominal, atau uraian barang di bawah.' : nominal > sisa ? `Melebihi saldo Kas ${dana} (${rp(sisa)}).` : '';
      salahkan(n, salah);
      salahkan($('#vBukti'), g ? '' : 'Foto bukti wajib dilampirkan.');
      if (salah) return n.focus();
      if (!g) return $('#vBukti').focus();
      kirim('penyaluran.simpan', { id: idBaru(), mustahikId: m.id, dana, jenis: $('#vJenis').value, nominal, barang, penerima: $('#vPenerima').value.trim(), catatan: $('#vCatatan').value.trim(), tanggal: kini().tgl }, `Penyaluran untuk ${m.nama} disimpan`, { ...g, tabel: 'Penyaluran' });
      HAL.mustahik.panel('');
    }
  })[ev.target.id]?.();
});
const cariTabel = tunda((k, q) => ubahFilter(k, { q }), 120);
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.dataset.cari) cariTabel(t.dataset.cari, t.value);
  if (t.dataset.uang !== undefined) t.value = angkaDari(t.value) ? ribu(angkaDari(t.value)) : '';
  if (t.id === 'donNominal') {
    don.nominal = angkaDari(t.value);
    t.value = rp(don.nominal);
    $$('.cepat .chip').forEach(c => c.setAttribute('aria-pressed', String(+c.dataset.v === don.nominal)));
  }
  if (t.id === 'cariGlobal') cariGlobal(t.value);
  if (t.closest('.f.galat')) salahkan(t, '');
});
document.addEventListener('change', async ev => {
  const t = ev.target;
  if (t.dataset.saring) { const [k, n] = t.dataset.saring.split('.'); ubahFilter(k, { [n]: t.value }); }
  if (t.dataset.urut) { const [j, turun] = t.value.split('|'); ubahFilter(t.dataset.urut, { urut: j, turun: !!turun }); }
  if (t.dataset.foto !== undefined && t.files[0]) foto[t.id] = await siapkanFoto(t, t.files[0]);
  if (t.id === 'donBukti') pilihBukti(t.files[0]);
  if (t.id === 'donAnonim') $('#donIdentitas').hidden = t.checked;
  if (t.id === 'qrisFile' && t.files[0]) {
    try {
      let g = '';
      for (const [sisi, mutu] of [[520, .8], [420, .7], [340, .6]]) { g = await kompres(t.files[0], sisi, mutu); if (g.length < 45000) break; }
      if (g.length < 45000) kirim('pengaturan.simpan', { qris: g }, 'Gambar QRIS disimpan');
      else roti('Gambar QRIS terlalu besar. Potong gambar hingga hanya kodenya.', true);
    } catch (_) { roti('Gambar tidak dapat dibaca.', true); }
  }
});
['dragover', 'dragleave', 'drop'].forEach(n => document.addEventListener(n, ev => {
  const u = ev.target.closest?.('#unggah');
  if (!u) return;
  ev.preventDefault();
  u.classList.toggle('seret', n === 'dragover');
  if (n === 'drop') pilihBukti(ev.dataTransfer.files[0]);
}));
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape') { tutupApung(); $('#sisi').classList.remove('buka'); }
  if (ev.key === 'Enter' && ev.target.id === 'cariGlobal') $('#hasilGlobal button')?.click();
});

const cariGlobal = tunda(q => {
  const k = $('#hasilGlobal'), h = [];
  q = q.trim();
  if (q.length < 2) { k.hidden = true; return; }
  const tambah = (ke, i, j, t, saringan) => h.push(`<button data-ke="${ke}" ${saringan !== undefined ? `data-q="${e(saringan)}"` : ''}>${ik(i)}<span><b class="tebal">${e(j)}</b><br><span class="redup kecil">${e(t)}</span></span></button>`);
  MENU_PANEL.filter(m => boleh(...m[3]) && cocok(q, namaMenu(m))).forEach(m => tambah(m[0], m[2], namaMenu(m), 'Menu'));
  if (boleh('admin', 'sekretaris')) D.Jamaah.filter(j => cocok(q, j.nama, j.telepon)).slice(0, 4).forEach(j => tambah('jamaah', 'user', j.nama, 'Jamaah', j.nama));
  donasiUrut().filter(d => cocok(q, d.nama)).slice(0, 3).forEach(d => tambah('verifikasi', 'banknote', `${d.nama}, ${rp(d.nominal)}`, 'Donasi, ' + d.status, d.nama));
  D.Mustahik.filter(m => cocok(q, m.nama)).slice(0, 3).forEach(m => tambah('mustahik', 'heart-handshake', m.nama, 'Mustahik, ' + m.kategori, m.nama));
  if (boleh('admin', 'sekretaris')) D.Jadwal.filter(j => cocok(q, j.judul, j.pengisi)).slice(0, 3).forEach(j => tambah('agenda', 'calendar-days', j.judul, 'Jadwal', j.judul));
  k.innerHTML = h.join('') || kosong('Tidak ditemukan.');
  k.hidden = false;
}, 100);

addEventListener('online', () => { percobaan = 0; kosongkanAntre(); sinkron(); });
addEventListener('beforeunload', ev => { if (don?.kirim === 'proses' || Antre.length) ev.preventDefault(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - sinkronTerakhir > 45000) sinkron(); });
// Pengurus menerima perubahan rekan kerja tanpa memuat ulang halaman.
setInterval(() => { if (!document.hidden && pengurus() && !dlg.open) sinkron(); }, 120000);
dlg.addEventListener('cancel', ev => { ev.preventDefault(); KLIK.tutup(); });

/* ================= 13. MULAI ================= */
$$('[data-ikon]').forEach(el => { el.outerHTML = el.classList.contains('logo') ? `<span class="logo">${ik(el.dataset.ikon)}</span>` : ik(el.dataset.ikon); });
document.documentElement.dataset.theme = Simpan.ambil('tema') || 'light';
// Tautan luar tetap terbuka di tab baru; pindah halaman memakai bagian # pada alamat.
addEventListener('popstate', () => { tutup(); ke(location.hash.slice(1) || 'beranda', { riwayat: false }); });

if (!/^https:\/\/script\.google\.com\/(a\/macros\/[\w.-]+|macros)\/s\/[\w-]+\/exec$/.test(GAS_URL) || GAS_URL.includes('GANTI_')) {
  layarPenuh('settings', 'Alamat backend belum diisi', 'Buka berkas <b>js/config.js</b>, lalu isi GAS_URL dengan URL aplikasi web Apps Script yang berakhiran <b>/exec</b>.');
} else {
  const lama = Simpan.ambil('data'), umum = Simpan.ambil('publik'), antre = Simpan.ambil('antre');
  const tujuan = location.hash.slice(1) || Simpan.ambil('hal') || 'beranda';
  token = Simpan.ambil('token');
  // Tampilkan data terakhir seketika, lalu perbarui dari server.
  if (umum?.skema === SKEMA) { B = Object.assign(kosongkan(), { publik: umum.publik, Jadwal: umum.Jadwal, versi: umum.versi }); clientId = umum.clientId; }
  if (token && lama?.aku && lama.skema === SKEMA) {
    B = Object.assign(kosongkan(), lama);
    if (antre?.oleh === B.aku.id) Antre = antre.isi;
  }
  bangun();
  statusSimpan();
  // Data bisa terlalu besar untuk disimpan di perangkat. Sesi tetap berlaku dan halaman tujuan dibuka setelah sinkron.
  const tunggu = token && !B.aku && (HAL[tujuan]?.wadah === 'panel' || tujuan === 'profil');
  ke(tunggu ? 'beranda' : tujuan, { riwayat: false });
  sinkron().then(() => {
    if (tunggu && D.aku && hal === 'beranda') ke(tujuan, { riwayat: false });
    kosongkanAntre();
  });
}
})();
