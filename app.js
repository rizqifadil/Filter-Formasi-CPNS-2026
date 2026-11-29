(() => {
  'use strict';
  const toggle = document.getElementById('menuToggle');
  const navigation = document.getElementById('navigation');
  toggle?.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    toggle.setAttribute('aria-label', expanded ? 'Buka navigasi' : 'Tutup navigasi');
    navigation?.classList.toggle('is-open', !expanded);
  });
  navigation?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    toggle?.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
  }));
  const closeMenu = () => {
    toggle?.setAttribute('aria-expanded', 'false');
    navigation?.classList.remove('is-open');
  };
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  window.matchMedia('(min-width: 701px)').addEventListener('change', closeMenu);
  const topButton = document.createElement('button');
  topButton.type = 'button';
  topButton.className = 'back-to-top';
  topButton.setAttribute('aria-label', 'Kembali ke atas');
  topButton.textContent = '↑';
  document.body.append(topButton);
  topButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  const updateScroll = () => topButton.classList.toggle('visible', window.scrollY > 400);
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();
  window.addEventListener('offline', () => document.documentElement.classList.add('is-offline'));
  window.addEventListener('online', () => document.documentElement.classList.remove('is-offline'));
  let currentRows = [];
  document.addEventListener('formasi:rows', event => { currentRows = event.detail || []; });
  document.getElementById('exportCsv')?.addEventListener('click', () => {
    if (!currentRows.length) return;
    const columns = [['instansi', 'Instansi'], ['nama_jabatan', 'Jabatan'], ['lokasi_formasi', 'Lokasi'], ['jenis_formasi', 'Jenis'], ['jenis_pengadaan', 'Pengadaan'], ['nama_pendidikan', 'Pendidikan'], ['jumlah', 'Kebutuhan'], ['jumlah_pelamar', 'Pelamar']];
    const quote = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const content = [columns.map(([, label]) => quote(label)).join(','), ...currentRows.map(row => columns.map(([key]) => quote(row[key])).join(','))].join('\r\n');
    const url = URL.createObjectURL(new Blob(['\ufeff', content], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `formasi-cpns-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
})();
