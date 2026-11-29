// @ts-check
// TypeScript yang valid sebagai JavaScript agar bisa berjalan tanpa bundler.
// @typedef {{id?: string|number, nama_event?: string, instansi?: string, nama_instansi?: string, nama_jabatan?: string, jabatan?: string, lokasi_formasi?: string, jenis_formasi?: string, jenis_pengadaan?: string, nama_pendidikan?: string, jumlah?: number|string, jumlah_pelamar?: number|string|null, [key: string]: unknown}} Formasi
// @typedef {{data?: Formasi[], error?: boolean, message?: string, meta?: {updated_at?: string, stale?: boolean}}} ApiResponse

(() => {
  'use strict';

  document.getElementById('app').innerHTML = `
    <header class="topbar"><a class="brand" href="#beranda"><b>SSC</b><strong>ASN</strong><small>PEMANTAU FORMASI CASN</small></a><nav id="navigation" class="navigation"><a href="#beranda">Beranda</a><a href="#hasil-formasi">Formasi</a><a href="https://sscasn.bkn.go.id/" target="_blank" rel="noopener">Situs Resmi</a></nav><button id="menuToggle" class="menu-toggle" aria-label="Buka navigasi" aria-expanded="false">☰</button></header>
    <main id="beranda"><section class="hero"><div class="hero-copy"><p class="eyebrow"><span></span> PEMANTAU FORMASI CASN</p><h1>Temukan formasi<br>yang tepat<br>untukmu.</h1><p class="hero-text">Filter kebutuhan berdasarkan instansi, jabatan, lokasi, dan pendidikan. Bandingkan jumlah formasi dan pelamar bila datanya tersedia.</p><div class="hero-actions"><button id="refreshButton" class="button button-light">↻ &nbsp; Perbarui data</button><button id="savedButton" class="button button-light">Formasi Pilihan <span id="savedCount">0</span></button><button id="clearSaved" class="button button-outline">Reset formasi pilihan</button></div></div><div class="hero-art" aria-hidden="true"><span class="map-dots">●　● ●　● ● ●　● ● ● ●　● ● ● ● ●　● ● ● ●　● ● ●</span><div class="art-orbit"></div><div class="art-card"><strong>CPNS<br>2026</strong><span>Temukan peluangmu</span></div><div class="art-badge">FORMASI<br><b>CASN</b></div></div></section>
    <section class="dashboard" id="hasil-formasi"><div class="stats-grid"><article class="stat-card"><span>FORMASI DITEMUKAN</span><strong id="statRows">—</strong><small>baris setelah difilter</small></article><article class="stat-card stat-highlight"><span>TOTAL KEBUTUHAN</span><strong id="statNeeds">—</strong><small>jumlah posisi tersedia</small></article><article class="stat-card"><span>TOTAL PELAMAR</span><strong id="statApplicants">—</strong><small>jika tersedia dari sumber</small></article><article class="stat-card"><span>RASIO PELAMAR / FORMASI</span><strong id="statRatio">—</strong><small>data pelamar tersedia</small></article></div><div id="notice" class="notice" role="status" hidden></div>
    <div class="workspace"><aside class="filters panel"><div class="panel-heading"><div><span class="section-label">PENCARIAN</span><h2>Atur filter</h2></div><button id="resetFilters" class="text-button">Reset semua</button></div>
    <label class="field"><span>Kata kunci</span><input id="query" type="search" placeholder="Cari instansi atau jabatan"></label><label class="field"><span>Periode / seleksi</span><select id="event"><option value="">Semua periode</option></select></label><label class="field"><span>Instansi</span><select id="agency"><option value="">Semua instansi</option></select></label><label class="field"><span>Nama jabatan</span><select id="position"><option value="">Semua jabatan</option></select></label><label class="field"><span>Lokasi penempatan</span><select id="location"><option value="">Semua lokasi</option></select></label><div class="field-row"><label class="field"><span>Jenis formasi</span><select id="type"><option value="">Semua jenis</option></select></label><label class="field"><span>Pengadaan</span><select id="procurement"><option value="">Semua</option></select></label></div><label class="field"><span>Nama pendidikan / jurusan</span><input id="education" type="search" list="educationOptions" placeholder="Ketik pendidikan atau jurusan"><datalist id="educationOptions"></datalist><small id="educationHint">Pendidikan dimuat bersama data formasi.</small></label><div class="field"><span>Jumlah kebutuhan</span><div class="field-row"><input id="minimum" type="number" min="0" placeholder="Minimum"><input id="maximum" type="number" min="0" placeholder="Maksimum"></div></div><p id="dataStatus" class="data-status">Menghubungkan ke data SSCASN…</p></aside>
    <section class="results panel" aria-labelledby="resultsTitle"><div class="results-heading"><h2 id="resultsTitle">Daftar Formasi</h2><div class="result-tools"><label for="sortNeed">Kebutuhan <select id="sortNeed"><option value="desc">Terbanyak</option><option value="asc">Tersedikit</option></select></label><span id="resultCount">Memuat…</span><button id="exportCsv" class="page-button" type="button">Ekspor CSV</button></div></div><div class="table-scroll"><table><thead><tr><th>PANTAU</th><th>INSTANSI / LOKASI</th><th>JABATAN</th><th>JENIS</th><th>PENDIDIKAN</th><th class="numeric">BUTUH</th><th class="numeric">PELAMAR</th></tr></thead><tbody id="rows"><tr><td colspan="7" class="empty">Memuat data formasi…</td></tr></tbody></table></div><div id="mobileRows" class="mobile-rows"></div><div class="pagination"><span id="pageLabel">Halaman 1</span><button id="previousPage" class="page-button" disabled>Sebelumnya</button><button id="nextPage" class="page-button">Berikutnya</button></div></section></div>
    <footer class="footer"><span>Dashboard independen berbasis data publik SSCASN.</span><a href="https://sscasn.bkn.go.id/" target="_blank" rel="noopener">Informasi resmi: SSCASN BKN ↗</a></footer></section></main><dialog id="detailDialog" class="detail-dialog"><form method="dialog"><button class="dialog-close" aria-label="Tutup detail">×</button></form><div id="detailContent"></div></dialog>`;

  /** @param {string} id @returns {HTMLElement} */
  const byId = id => {
    const element = document.getElementById(id);
    if (!element) throw new Error(`Elemen #${id} tidak ditemukan.`);
    return element;
  };
  /** @param {unknown} value @returns {string} */
  const asText = value => value == null ? '' : Array.isArray(value) ? value.map(asText).join(', ') : String(value);
  /** @param {unknown} value @returns {number|null} */
  const asNumber = value => {
    if (value == null || value === '') return null;
    const parsed = Number(String(value).replace(/\./g, '').replace(',', '.'));
    return Number.isFinite(parsed) ? parsed : null;
  };
  /** @param {number|null|undefined} value @returns {string} */
  const formatNumber = value => value == null ? '—' : new Intl.NumberFormat('id-ID').format(value);
  /** @param {unknown} value @returns {string} */
  const escapeHtml = value => asText(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char] || char);
  /** @param {Formasi} row @param {string[]} names @returns {unknown} */
  const pick = (row, names) => {
    for (const name of names) if (row[name] !== undefined && row[name] !== null && row[name] !== '') return row[name];
    return null;
  };
  /** @param {Formasi} row @returns {string} */
  const keyOf = row => asText(pick(row, ['id', 'kode_formasi', 'nama_jabatan'])) + '|' + asText(row.instansi) + '|' + asText(row.lokasi_formasi);
  const fields = {
    event: ['nama_event', 'namaEvent'], agency: ['instansi', 'nama_instansi', 'namaInstansi'],
    position: ['nama_jabatan', 'namaJabatan', 'jabatan'], location: ['lokasi_formasi', 'lokasiFormasi', 'lokasi'],
    type: ['jenis_formasi', 'jenisFormasi'], procurement: ['jenis_pengadaan', 'jenisPengadaan'],
    education: ['nama_pendidikan', 'namaPendidikan', 'pendidikan'], need: ['jumlah', 'jumlah_formasi', 'kebutuhan'],
    applicants: ['jumlah_pelamar', 'jumlah_pendaftar', 'pelamar', 'pendaftar']
  };
  /** @type {Formasi[]} */
  let allRows = [];
  /** @type {Formasi[]} */
  let visibleRows = [];
  let currentPage = 1;
  let showSavedOnly = false;
  const pageSize = 30;
  const storageKey = 'filter-formasi-cpns-2026-saved';
  /** @type {Set<string>} */
  const saved = (() => {
    try { return new Set(JSON.parse(localStorage.getItem(storageKey) || '[]')); }
    catch { return new Set(); }
  })();

  /** @param {string} message @param {boolean} isError */
  function announce(message, isError = false) {
    const box = byId('notice');
    box.textContent = message;
    box.classList.toggle('is-error', isError);
    box.hidden = !message;
  }

  /** @param {string} id @param {unknown[]} values @param {string} placeholder */
  function fillSelect(id, values, placeholder) {
    const select = /** @type {HTMLSelectElement} */ (byId(id));
    const previous = select.value;
    const unique = [...new Set(values.map(asText).map(value => value.trim()).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, 'id'));
    select.replaceChildren(new Option(placeholder, ''));
    for (const value of unique) select.add(new Option(value, value));
    if (unique.includes(previous)) select.value = previous;
  }

  function populateFilters() {
    fillSelect('event', allRows.map(row => pick(row, fields.event)), 'Semua periode');
    fillSelect('agency', allRows.map(row => pick(row, fields.agency)), 'Semua instansi');
    fillSelect('position', allRows.map(row => pick(row, fields.position)), 'Semua jabatan');
    fillSelect('location', allRows.map(row => pick(row, fields.location)), 'Semua lokasi');
    fillSelect('type', allRows.map(row => pick(row, fields.type)), 'Semua jenis');
    fillSelect('procurement', allRows.map(row => pick(row, fields.procurement)), 'Semua');
    const education = [...new Set(allRows.flatMap(row => asText(pick(row, fields.education)).split(/[|/]/).map(value => value.trim()).filter(Boolean)))];
    const options = byId('educationOptions');
    options.replaceChildren(...education.slice(0, 1200).map(value => {
      const option = document.createElement('option');
      option.value = value;
      return option;
    }));
    byId('educationHint').textContent = `${formatNumber(education.length)} nilai pendidikan tersedia.`;
  }

  /** @param {Formasi} row @returns {boolean} */
  function matches(row) {
    const q = /** @type {HTMLInputElement} */ (byId('query')).value.trim().toLocaleLowerCase('id');
    const education = /** @type {HTMLInputElement} */ (byId('education')).value.trim().toLocaleLowerCase('id');
    const haystack = [fields.agency, fields.position, fields.location, fields.education]
      .flatMap(names => asText(pick(row, names))).join(' ').toLocaleLowerCase('id');
    if (q && !haystack.includes(q)) return false;
    for (const [id, key] of [['event', 'event'], ['agency', 'agency'], ['position', 'position'], ['location', 'location'], ['type', 'type'], ['procurement', 'procurement']]) {
      const value = /** @type {HTMLSelectElement} */ (byId(id)).value;
      if (value && asText(pick(row, fields[key])).toLocaleLowerCase('id') !== value.toLocaleLowerCase('id')) return false;
    }
    if (education && !asText(pick(row, fields.education)).toLocaleLowerCase('id').includes(education)) return false;
    const need = asNumber(pick(row, fields.need));
    const min = asNumber(/** @type {HTMLInputElement} */ (byId('minimum')).value);
    const max = asNumber(/** @type {HTMLInputElement} */ (byId('maximum')).value);
    if (min !== null && (need === null || need < min)) return false;
    if (max !== null && (need === null || need > max)) return false;
    if (showSavedOnly && !saved.has(keyOf(row))) return false;
    return true;
  }

  /** @param {Formasi} row @returns {string} */
  function rowMarkup(row) {
    const key = keyOf(row);
    const checked = saved.has(key) ? ' checked' : '';
    const agency = asText(pick(row, fields.agency)) || 'Instansi tidak dicantumkan';
    const location = asText(pick(row, fields.location));
    const job = asText(pick(row, fields.position)) || 'Jabatan tidak dicantumkan';
    const need = asNumber(pick(row, fields.need));
    const applicants = asNumber(pick(row, fields.applicants));
    return `<tr><td><input class="save-choice" type="checkbox" data-key="${escapeHtml(key)}" aria-label="Simpan ${escapeHtml(job)}"${checked}></td><td><strong>${escapeHtml(agency)}</strong><span class="subtext">${escapeHtml(location)}</span></td><td><strong>${escapeHtml(job)}</strong><button class="detail-link" type="button" data-detail="${escapeHtml(key)}">Lihat detail</button></td><td><span class="tag">${escapeHtml(pick(row, fields.type) || '—')}</span></td><td class="education-cell">${escapeHtml(pick(row, fields.education) || '—')}</td><td class="numeric">${formatNumber(need)}</td><td class="numeric">${formatNumber(applicants)}</td></tr>`;
  }

  /** @param {Formasi} row @returns {string} */
  function cardMarkup(row) {
    const key = keyOf(row);
    const job = asText(pick(row, fields.position)) || 'Jabatan tidak dicantumkan';
    return `<article class="formasi-card"><div class="card-top"><span class="tag">${escapeHtml(pick(row, fields.type) || '—')}</span><label class="save-label"><input class="save-choice" type="checkbox" data-key="${escapeHtml(key)}"${saved.has(key) ? ' checked' : ''}> Pantau</label></div><h3>${escapeHtml(job)}</h3><p class="card-agency">${escapeHtml(pick(row, fields.agency) || 'Instansi tidak dicantumkan')}</p><p>${escapeHtml(pick(row, fields.location) || 'Lokasi tidak dicantumkan')}</p><div class="card-metrics"><span>Kebutuhan <b>${formatNumber(asNumber(pick(row, fields.need)))}</b></span><span>Pelamar <b>${formatNumber(asNumber(pick(row, fields.applicants)))}</b></span></div><button class="detail-link" type="button" data-detail="${escapeHtml(key)}">Lihat detail →</button></article>`;
  }

  function updateStatistics() {
    const needs = visibleRows.reduce((sum, row) => sum + (asNumber(pick(row, fields.need)) || 0), 0);
    const applicantValues = visibleRows.map(row => asNumber(pick(row, fields.applicants))).filter(value => value !== null);
    const applicants = applicantValues.reduce((sum, value) => sum + value, 0);
    byId('statRows').textContent = formatNumber(visibleRows.length);
    byId('statNeeds').textContent = formatNumber(needs);
    byId('statApplicants').textContent = applicantValues.length ? formatNumber(applicants) : '—';
    byId('statRatio').textContent = needs && applicantValues.length ? `${(applicants / needs).toFixed(1)}×` : '—';
    byId('resultCount').textContent = `${formatNumber(visibleRows.length)} data`;
    byId('savedCount').textContent = formatNumber(saved.size);
  }

  function render() {
    visibleRows = allRows.filter(matches);
    const sort = /** @type {HTMLSelectElement} */ (byId('sortNeed')).value;
    visibleRows.sort((a, b) => {
      const difference = (asNumber(pick(a, fields.need)) || 0) - (asNumber(pick(b, fields.need)) || 0);
      return sort === 'asc' ? difference : -difference;
    });
    const pages = Math.max(1, Math.ceil(visibleRows.length / pageSize));
    currentPage = Math.min(currentPage, pages);
    const start = (currentPage - 1) * pageSize;
    const pageRows = visibleRows.slice(start, start + pageSize);
    byId('rows').innerHTML = pageRows.length ? pageRows.map(rowMarkup).join('') : '<tr><td class="empty" colspan="7">Tidak ada formasi yang cocok dengan filter.</td></tr>';
    byId('mobileRows').innerHTML = pageRows.map(cardMarkup).join('');
    byId('pageLabel').textContent = `Halaman ${currentPage} dari ${pages}`;
    /** @type {HTMLButtonElement} */ (byId('previousPage')).disabled = currentPage <= 1;
    /** @type {HTMLButtonElement} */ (byId('nextPage')).disabled = currentPage >= pages;
    updateStatistics();
    document.dispatchEvent(new CustomEvent('formasi:rows', { detail: visibleRows }));
  }

  /** @param {Formasi} row */
  function showDetail(row) {
    const title = asText(pick(row, fields.position)) || 'Detail formasi';
    const details = [
      ['Instansi', pick(row, fields.agency)], ['Lokasi penempatan', pick(row, fields.location)],
      ['Periode / seleksi', pick(row, fields.event)], ['Jenis pengadaan', pick(row, fields.procurement)],
      ['Jenis formasi', pick(row, fields.type)], ['Pendidikan / jurusan', pick(row, fields.education)],
      ['Jumlah kebutuhan', pick(row, fields.need)], ['Jumlah pelamar', pick(row, fields.applicants)]
    ];
    byId('detailContent').innerHTML = `<p class="section-label">RINCIAN PELUANG</p><h2>${escapeHtml(title)}</h2><dl>${details.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value ?? 'Tidak dicantumkan')}</dd></div>`).join('')}</dl><p class="official-note">Periksa persyaratan dan pengumuman terbaru di <a href="https://sscasn.bkn.go.id/" target="_blank" rel="noopener">situs resmi SSCASN BKN</a>.</p>`;
    /** @type {HTMLDialogElement} */ (byId('detailDialog')).showModal();
  }

  async function loadData(forceRefresh = false) {
    byId('dataStatus').textContent = 'Menghubungkan ke data SSCASN…';
    /** @type {HTMLButtonElement} */ (byId('refreshButton')).disabled = true;
    try {
      /** @type {ApiResponse} */
      const response = await fetch(`/index.php?api=formasi${forceRefresh ? '&refresh=1' : ''}`, { headers: { Accept: 'application/json' } }).then(result => {
        if (!result.ok) throw new Error(`Server mengembalikan status ${result.status}.`);
        return result.json();
      });
      if (response.error || !Array.isArray(response.data)) throw new Error(response.message || 'Format data tidak dikenali.');
      allRows = response.data;
      populateFilters();
      const updated = response.meta?.updated_at ? new Date(response.meta.updated_at).toLocaleString('id-ID') : 'waktu tidak tersedia';
      byId('dataStatus').textContent = `${formatNumber(allRows.length)} formasi dimuat · pembaruan ${updated}${response.meta?.stale ? ' · menggunakan data terakhir yang tersedia' : ''}`;
      render();
      announce(response.meta?.stale ? 'Sumber data sedang tidak tersedia. Data terakhir yang berhasil dimuat tetap digunakan.' : 'Data formasi berhasil dimuat.');
    } catch (error) {
      byId('dataStatus').textContent = 'Data SSCASN belum dapat dimuat.';
      announce(error instanceof Error ? error.message : 'Terjadi kesalahan saat memuat data.', true);
      byId('rows').innerHTML = '<tr><td class="empty" colspan="7">Data belum tersedia. Periksa koneksi lalu pilih “Perbarui data”.</td></tr>';
    } finally {
      /** @type {HTMLButtonElement} */ (byId('refreshButton')).disabled = false;
    }
  }

  for (const id of ['query', 'event', 'agency', 'position', 'location', 'type', 'procurement', 'education', 'minimum', 'maximum', 'sortNeed']) {
    byId(id).addEventListener('input', () => { currentPage = 1; render(); });
    byId(id).addEventListener('change', () => { currentPage = 1; render(); });
  }
  byId('resetFilters').addEventListener('click', () => {
    for (const id of ['query', 'event', 'agency', 'position', 'location', 'type', 'procurement', 'education', 'minimum', 'maximum']) {
      /** @type {HTMLInputElement|HTMLSelectElement} */ (byId(id)).value = '';
    }
    currentPage = 1;
    showSavedOnly = false;
    render();
  });
  byId('refreshButton').addEventListener('click', () => { void loadData(true); });
  byId('previousPage').addEventListener('click', () => { currentPage = Math.max(1, currentPage - 1); render(); });
  byId('nextPage').addEventListener('click', () => { currentPage += 1; render(); });
  byId('savedButton').addEventListener('click', () => {
    if (!saved.size) { announce('Centang formasi yang ingin dipantau terlebih dahulu.', true); return; }
    showSavedOnly = true;
    currentPage = 1;
    render();
    announce(`${formatNumber(saved.size)} formasi pilihan ditampilkan.`);
    byId('hasil-formasi').scrollIntoView({ behavior: 'smooth' });
  });
  byId('clearSaved').addEventListener('click', () => {
    saved.clear();
    localStorage.setItem(storageKey, '[]');
    showSavedOnly = false;
    render();
    announce('Daftar formasi pilihan telah direset.');
  });
  byId('rows').addEventListener('change', handleSaveChange);
  byId('mobileRows').addEventListener('change', handleSaveChange);
  function handleSaveChange(event) {
    const target = /** @type {HTMLInputElement} */ (event.target);
    if (!target.matches('.save-choice')) return;
    if (target.checked) saved.add(target.dataset.key || '');
    else saved.delete(target.dataset.key || '');
    localStorage.setItem(storageKey, JSON.stringify([...saved]));
    render();
  }
  document.addEventListener('click', event => {
    const target = /** @type {HTMLElement} */ (event.target);
    const button = target.closest('[data-detail]');
    if (!button) return;
    const row = allRows.find(item => keyOf(item) === button.getAttribute('data-detail'));
    if (row) showDetail(row);
  });
  void loadData();
})();
