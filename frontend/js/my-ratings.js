(function () {
  // Route guard: halaman ini butuh login (role apa pun)
  if (!isLoggedIn()) {
    alert('Silakan login untuk melihat rating kamu.');
    location.replace('./login.html');
    return;
  }

  document.getElementById('ratings-main').classList.remove('hidden');

  const messageEl = document.getElementById('page-message');
  const countEl = document.getElementById('result-count');
  const statusEl = document.getElementById('status');
  const listEl = document.getElementById('ratings-list');
  const paginationEl = document.getElementById('pagination');

  let currentPage = 1;

  function showMessage(text, isError) {
    messageEl.textContent = text;
    messageEl.className =
      'mt-6 rounded-lg p-3 text-sm ' + (isError ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700');
  }

  function showStatus(text) {
    statusEl.textContent = text;
    statusEl.classList.remove('hidden');
  }

  async function loadRatings(page) {
    currentPage = page;
    showStatus('Memuat data...');
    listEl.replaceChildren();
    paginationEl.replaceChildren();
    countEl.textContent = '';

    try {
      const res = await apiFetch('/ratings?page=' + page);
      const items = res.data;
      const meta = res.meta;

      // Kalau halaman terakhir jadi kosong setelah hapus, mundur satu halaman
      if (items.length === 0 && page > 1) {
        return loadRatings(page - 1);
      }
      if (items.length === 0) {
        showStatus('Kamu belum memberi rating. Buka katalog dan beri rating pada konten favoritmu.');
        return;
      }

      statusEl.classList.add('hidden');
      countEl.textContent = meta.total + ' rating';
      items.forEach((item) => listEl.appendChild(createRatingItem(item)));
      renderPagination(meta);
    } catch (error) {
      showStatus(error instanceof TypeError ? 'Tidak dapat terhubung ke server.' : 'Gagal memuat rating.');
    }
  }

  function createRatingItem(item) {
    const media = item.media || {};

    const card = document.createElement('article');
    card.className = 'flex flex-col gap-4 rounded-2xl bg-white p-4 shadow sm:flex-row sm:items-center';

    // Cover
    let cover;
    if (media.thumbnail_url) {
      cover = document.createElement('img');
      cover.src = media.thumbnail_url;
      cover.alt = 'Cover ' + (media.title || '');
      cover.className = 'h-28 w-20 shrink-0 rounded-lg object-cover';
    } else {
      cover = document.createElement('div');
      cover.className = 'flex h-28 w-20 shrink-0 items-center justify-center rounded-lg bg-ink/10 text-xs text-ink/50';
      cover.textContent = 'Tanpa cover';
    }

    // Info
    const info = document.createElement('div');
    info.className = 'min-w-0 flex-1';

    const title = document.createElement('h3');
    title.className = 'truncate text-lg font-extrabold';
    title.textContent = media.title || 'Konten dihapus';

    const meta = document.createElement('p');
    meta.className = 'text-sm text-ink/60';
    meta.textContent = [media.type, media.genre].filter(Boolean).join(' · ');

    const current = document.createElement('p');
    current.className = 'mt-2 text-sm font-bold text-flip';
    current.textContent = 'Rating kamu: ' + ratingText(item.rating);

    info.append(title, meta, current);

    // Kontrol ubah / hapus
    const controls = document.createElement('div');
    controls.className = 'flex flex-wrap items-center gap-2';

    const select = document.createElement('select');
    select.setAttribute('aria-label', 'Nilai rating');
    select.className = 'rounded-lg border border-ink/20 bg-white p-2 text-sm';
    Object.entries(RATING_LABELS).forEach(([value, label]) => {
      select.add(new Option(value + ' - ' + label, value));
    });
    select.value = String(item.rating);

    const updateBtn = document.createElement('button');
    updateBtn.type = 'button';
    updateBtn.textContent = 'Ubah';
    updateBtn.className =
      'rounded-full bg-flip px-4 py-2 text-sm font-bold text-white hover:bg-play disabled:cursor-not-allowed disabled:opacity-60';

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.textContent = 'Hapus';
    deleteBtn.className =
      'rounded-full border border-red-400 px-4 py-2 text-sm font-bold text-red-500 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60';

    updateBtn.addEventListener('click', async () => {
      updateBtn.disabled = true;
      try {
        const res = await apiFetch('/media/' + item.media.id + '/rating', {
          method: 'PUT',
          body: JSON.stringify({ rating: Number(select.value) }),
        });
        current.textContent = 'Rating kamu: ' + ratingText(res.data.rating);
        showMessage('Rating berhasil diubah.', false);
      } catch (error) {
        showMessage(ratingErrorMessage(error), true);
      } finally {
        updateBtn.disabled = false;
      }
    });

    deleteBtn.addEventListener('click', async () => {
      if (!confirm('Hapus rating untuk "' + (media.title || 'konten ini') + '"?')) return;
      deleteBtn.disabled = true;
      try {
        await apiFetch('/media/' + item.media.id + '/rating', { method: 'DELETE' });
        showMessage('Rating berhasil dihapus.', false);
        await loadRatings(currentPage);
      } catch (error) {
        showMessage(ratingErrorMessage(error), true);
        deleteBtn.disabled = false;
      }
    });

    controls.append(select, updateBtn, deleteBtn);
    card.append(cover, info, controls);
    return card;
  }

  function pageButton(text, disabled, onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = text;
    btn.disabled = disabled;
    btn.className =
      'rounded-full border border-white/40 px-4 py-2 text-sm font-bold text-white hover:border-mint disabled:cursor-not-allowed disabled:opacity-40';
    btn.addEventListener('click', onClick);
    return btn;
  }

  function renderPagination(meta) {
    paginationEl.replaceChildren();
    if (meta.last_page <= 1) return;

    const info = document.createElement('span');
    info.className = 'text-sm text-white/75';
    info.textContent = 'Halaman ' + meta.current_page + ' dari ' + meta.last_page;

    paginationEl.append(
      pageButton('Sebelumnya', meta.current_page <= 1, () => loadRatings(meta.current_page - 1)),
      info,
      pageButton('Berikutnya', meta.current_page >= meta.last_page, () => loadRatings(meta.current_page + 1))
    );
  }

  loadRatings(1);
})();
