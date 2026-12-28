// Script katalog bersama untuk halaman anime, drama, manga, dan light novel.
// Jenis konten dibaca dari atribut data-* di <body>.
(function () {
  const type = document.body.dataset.type;               // anime | drama | manga | light novel
  const label = document.body.dataset.label;             // teks untuk pesan di UI
  const placeholder = document.body.dataset.placeholder; // gambar cadangan

  const statusEl = document.getElementById('status');
  const containerEl = document.getElementById('card-container');
  const countEl = document.getElementById('result-count');
  const paginationEl = document.getElementById('pagination');
  const searchInput = document.getElementById('search-input');

  let requestId = 0;
  let debounceTimer;

  document.getElementById('page-subtitle').textContent = `Cari ${label} favoritmu berdasarkan judul.`;
  document.getElementById('search-label').textContent = `Cari judul ${label}`;
  searchInput.placeholder = `Cari judul ${label}...`;

  function showStatus(message, isError = false) {
    statusEl.textContent = message;
    statusEl.classList.remove('hidden');
    statusEl.classList.toggle('text-red-500', isError);
    statusEl.classList.toggle('text-white/75', !isError);
  }

  function hideStatus() {
    statusEl.classList.add('hidden');
  }

  // Kartu dibuat dengan DOM + textContent (bukan innerHTML) supaya aman dari XSS,
  // karena judul bisa diisi bebas oleh creator.
  function createCard(item) {
    const article = document.createElement('article');
    article.className =
      'flex flex-col overflow-hidden rounded-2xl bg-white shadow transition hover:-translate-y-1 hover:shadow-lg';

    const img = document.createElement('img');
    img.src = item.thumbnail_url || placeholder;
    img.alt = item.title;
    img.loading = 'lazy';
    img.className = 'h-56 w-full bg-ink object-cover';
    img.addEventListener('error', () => { img.src = placeholder; }, { once: true });

    const body = document.createElement('div');
    body.className = 'flex flex-1 flex-col p-4';

    const title = document.createElement('h3');
    title.className = 'font-bold leading-snug';
    title.textContent = item.title;
    body.append(title);

    if (item.genre) {
      const genre = document.createElement('p');
      genre.className = 'mt-1 text-sm font-medium text-flip';
      genre.textContent = item.genre;
      body.append(genre);
    }

    if (item.description) {
      const desc = document.createElement('p');
      desc.className = 'mt-2 line-clamp-3 text-sm text-ink/70';
      desc.textContent = item.description;
      body.append(desc);
    }

    // Rating: form untuk user yang login, ajakan login untuk pengunjung
    const ratingArea = document.createElement('div');
    ratingArea.className = 'mt-auto pt-3';

    if (isLoggedIn()) {
      ratingArea.append(createRatingForm(item.id));
    } else {
      const hint = document.createElement('a');
      hint.href = './login.html';
      hint.textContent = 'Masuk untuk memberi rating';
      hint.className = 'text-xs font-medium text-flip underline';
      ratingArea.append(hint);
    }
    body.append(ratingArea);

    article.append(img, body);
    return article;
  }

  function renderPagination(meta) {
    paginationEl.replaceChildren();
    if (!meta || meta.last_page <= 1) return;

    const makeButton = (text, page) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = text;
      btn.className =
        'rounded-full border border-white/30 px-4 py-2 text-sm font-bold text-white hover:border-mint hover:text-mint';
      btn.addEventListener('click', () => loadMedia(page));
      return btn;
    };

    if (meta.current_page > 1) {
      paginationEl.append(makeButton('Sebelumnya', meta.current_page - 1));
    }

    const info = document.createElement('span');
    info.className = 'text-sm text-white/75';
    info.textContent = `Halaman ${meta.current_page} dari ${meta.last_page}`;
    paginationEl.append(info);

    if (meta.current_page < meta.last_page) {
      paginationEl.append(makeButton('Berikutnya', meta.current_page + 1));
    }
  }

  async function loadMedia(page = 1) {
    const thisRequest = ++requestId;

    showStatus('Memuat data...');
    containerEl.replaceChildren();
    countEl.textContent = '';
    paginationEl.replaceChildren();

    const params = new URLSearchParams({ type, page });
    const keyword = searchInput.value.trim();
    if (keyword) params.set('search', keyword);

    try {
      const result = await apiFetch(`/media?${params}`);
      if (thisRequest !== requestId) return; // ada request yang lebih baru, abaikan yang ini

      containerEl.replaceChildren(...result.data.map(createCard));
      countEl.textContent = `Menampilkan ${result.data.length} dari ${result.meta.total} ${label}`;

      if (result.data.length === 0) {
        showStatus(`Tidak ada ${label} yang cocok. Coba kata kunci lain.`);
      } else {
        hideStatus();
      }

      renderPagination(result.meta);
    } catch (error) {
      if (thisRequest !== requestId) return;

      const message =
        error instanceof TypeError
          ? 'Tidak bisa terhubung ke server. Pastikan backend sedang berjalan.'
          : error.message;
      showStatus(`Gagal memuat data: ${message}`, true);
    }
  }

  // Search dengan jeda 400 ms supaya tidak request di setiap ketikan
  searchInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => loadMedia(1), 400);
  });

  loadMedia();
})();
