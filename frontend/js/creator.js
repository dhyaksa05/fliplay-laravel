// Logika halaman Creator Studio
(function () {
  // ===== ROUTE GUARD =====
  // Belum login atau bukan creator -> dialihkan ke halaman login.
  // Catatan: ini hanya untuk pengalaman pengguna. Yang benar-benar menjaga data
  // tetap middleware role:creator di backend (akan membalas 403).
  if (!isLoggedIn()) {
    alert('Silakan login terlebih dahulu untuk membuka Creator Studio.');
    window.location.replace('./login.html');
    return;
  }

  if (getRole() !== 'creator') {
    alert('Creator Studio hanya bisa diakses oleh akun creator.');
    window.location.replace('./login.html');
    return;
  }

  document.getElementById('creator-main').classList.remove('hidden');

  // ===== ELEMEN =====
  const form = document.getElementById('media-form');
  const fields = form.elements;
  const formTitle = document.getElementById('form-title');
  const submitBtn = form.querySelector('button[type="submit"]');
  const cancelBtn = document.getElementById('cancel-edit');
  const thumbnailHint = document.getElementById('thumbnail-hint');
  const messageEl = document.getElementById('page-message');

  const listEl = document.getElementById('media-list');
  const statusEl = document.getElementById('status');
  const countEl = document.getElementById('result-count');
  const paginationEl = document.getElementById('pagination');
  const searchInput = document.getElementById('search-input');

  const DEFAULT_HINT = 'Format jpg, jpeg, png, atau webp. Maksimal 10 MB.';

  const items = new Map(); // data halaman yang sedang tampil, kunci = id
  let editingId = null;    // null = mode tambah, angka = mode ubah
  let currentPage = 1;
  let requestId = 0;
  let debounceTimer;

  // ===== PESAN & ERROR =====
  function showMessage(text, isError = false) {
    messageEl.textContent = text;
    messageEl.className =
      'mt-6 rounded-lg p-3 text-sm ' +
      (isError ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-700');
  }

  function clearMessages() {
    messageEl.className = 'mt-6 hidden rounded-lg p-3 text-sm';
    messageEl.textContent = '';
    form.querySelectorAll('[id^="error-"]').forEach((el) => (el.textContent = ''));
  }

  function showFieldErrors(errors) {
    Object.entries(errors).forEach(([field, messages]) => {
      const el = document.getElementById(`error-${field}`);
      if (el) el.textContent = messages[0];
    });
  }

  function handleError(error) {
    if (error.status === 422) {
      showFieldErrors(error.body.errors);
      showMessage('Data belum valid, periksa kolom yang ditandai.', true);
    } else if (error.status === 403) {
      showMessage('Kamu tidak punya akses creator untuk melakukan aksi ini.', true);
    } else if (error.status === 404) {
      showMessage('Konten tidak ditemukan, mungkin sudah dihapus sebelumnya.', true);
      loadMedia(currentPage);
    } else if (error instanceof TypeError) {
      showMessage('Tidak bisa terhubung ke server. Pastikan backend sedang berjalan.', true);
    } else {
      showMessage(error.message, true);
    }
  }

  // ===== MODE TAMBAH / UBAH =====
  function enterEditMode(item) {
    editingId = item.id;
    clearMessages();

    fields.title.value = item.title;
    fields.type.value = item.type;
    fields.genre.value = item.genre || '';
    fields.description.value = item.description || '';
    fields.thumbnail.value = '';

    formTitle.textContent = 'Ubah Konten';
    submitBtn.textContent = 'Simpan Perubahan';
    cancelBtn.classList.remove('hidden');
    thumbnailHint.textContent = item.thumbnail_url
      ? 'Kosongkan jika tidak ingin mengganti gambar yang sekarang.'
      : DEFAULT_HINT;

    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function exitEditMode() {
    editingId = null;
    form.reset();
    formTitle.textContent = 'Tambah Konten';
    submitBtn.textContent = 'Simpan';
    cancelBtn.classList.add('hidden');
    thumbnailHint.textContent = DEFAULT_HINT;
  }

  cancelBtn.addEventListener('click', () => {
    clearMessages();
    exitEditMode();
  });

  // ===== SUBMIT (TAMBAH / UBAH) =====
  function setSubmitting(isSubmitting) {
    submitBtn.disabled = isSubmitting;
    cancelBtn.disabled = isSubmitting;
    if (isSubmitting) {
      submitBtn.textContent = 'Menyimpan...';
    } else {
      submitBtn.textContent = editingId === null ? 'Simpan' : 'Simpan Perubahan';
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearMessages();
    setSubmitting(true);

    const isEdit = editingId !== null;
    const formData = new FormData(form);

    // Kalau tidak ada file dipilih, jangan kirim field thumbnail sama sekali
    const file = formData.get('thumbnail');
    if (!file || !file.name) formData.delete('thumbnail');

    try {
      if (isEdit) {
        // Update dengan file: kirim POST + _method=PATCH (method spoofing)
        formData.append('_method', 'PATCH');
        await apiFetch(`/creator/media/${editingId}`, { method: 'POST', body: formData });

        exitEditMode();
        showMessage('Konten berhasil diperbarui.');
        await loadMedia(currentPage);
      } else {
        const result = await apiFetch('/creator/media', { method: 'POST', body: formData });

        exitEditMode();
        showMessage(`Konten "${result.data.title}" berhasil ditambahkan.`);

        // Cari judul yang baru dibuat supaya langsung kelihatan di daftar
        searchInput.value = result.data.title;
        await loadMedia(1);
      }
    } catch (error) {
      handleError(error);
    } finally {
      setSubmitting(false);
    }
  });

  // ===== DAFTAR KONTEN =====
  function createRow(item) {
    const row = document.createElement('article');
    row.className = 'flex items-center gap-4 rounded-2xl bg-white p-4 shadow';

    const img = document.createElement('img');
    img.src = item.thumbnail_url || `./img/${item.type.replace(' ', '-')}.jpg`;
    img.alt = item.title;
    img.loading = 'lazy';
    img.className = 'h-20 w-16 shrink-0 rounded-lg bg-ink object-cover';

    const info = document.createElement('div');
    info.className = 'min-w-0 flex-1';

    const title = document.createElement('h3');
    title.className = 'truncate font-bold';
    title.textContent = item.title;

    const meta = document.createElement('p');
    meta.className = 'text-sm capitalize text-ink/60';
    meta.textContent = `${item.type} · ${item.genre || '-'}`;

    info.append(title, meta);

    const actions = document.createElement('div');
    actions.className = 'flex shrink-0 gap-2';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.textContent = 'Ubah';
    editBtn.className =
      'rounded-full border border-flip px-4 py-2 text-sm font-bold text-flip hover:bg-flip hover:text-white';
    editBtn.addEventListener('click', () => enterEditMode(item));

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.textContent = 'Hapus';
    deleteBtn.className =
      'rounded-full border border-red-500 px-4 py-2 text-sm font-bold text-red-500 hover:bg-red-500 hover:text-white disabled:opacity-60';
    deleteBtn.addEventListener('click', () => deleteMedia(item, deleteBtn));

    actions.append(editBtn, deleteBtn);
    row.append(img, info, actions);
    return row;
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

  function showStatus(text, isError = false) {
    statusEl.textContent = text;
    statusEl.classList.remove('hidden');
    statusEl.classList.toggle('text-red-500', isError);
    statusEl.classList.toggle('text-white/75', !isError);
  }

  async function loadMedia(page = 1) {
    const thisRequest = ++requestId;

    showStatus('Memuat data...');
    listEl.replaceChildren();
    countEl.textContent = '';
    paginationEl.replaceChildren();

    const params = new URLSearchParams({ page });
    const keyword = searchInput.value.trim();
    if (keyword) params.set('search', keyword);

    try {
      const result = await apiFetch(`/creator/media?${params}`);
      if (thisRequest !== requestId) return;

      // Halaman kosong karena item terakhirnya baru dihapus -> mundur satu halaman
      if (result.data.length === 0 && page > 1) {
        return loadMedia(page - 1);
      }

      currentPage = result.meta.current_page;
      items.clear();
      result.data.forEach((item) => items.set(item.id, item));

      listEl.replaceChildren(...result.data.map(createRow));
      countEl.textContent = `Menampilkan ${result.data.length} dari ${result.meta.total} konten`;

      if (result.data.length === 0) {
        showStatus('Tidak ada konten yang cocok.');
      } else {
        statusEl.classList.add('hidden');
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

  // ===== HAPUS =====
  async function deleteMedia(item, button) {
    const confirmed = confirm(`Yakin ingin menghapus "${item.title}"? Tindakan ini tidak bisa dibatalkan.`);
    if (!confirmed) return; // dibatalkan -> tidak ada request terkirim

    clearMessages();
    button.disabled = true;
    button.textContent = 'Menghapus...';

    try {
      await apiFetch(`/creator/media/${item.id}`, { method: 'DELETE' });

      if (editingId === item.id) exitEditMode();
      showMessage(`Konten "${item.title}" berhasil dihapus.`);
      await loadMedia(currentPage);
    } catch (error) {
      button.disabled = false;
      button.textContent = 'Hapus';
      handleError(error);
    }
  }

  // ===== PENCARIAN =====
  searchInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => loadMedia(1), 400);
  });

  loadMedia();
})();
