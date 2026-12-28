const RATING_LABELS = {
  1: 'Sangat buruk',
  2: 'Buruk',
  3: 'Cukup',
  4: 'Baik',
  5: 'Sangat baik',
};

function ratingText(value) {
  return value + ' - ' + (RATING_LABELS[value] || '');
}

function ratingErrorMessage(error) {
  if (error instanceof TypeError) return 'Tidak dapat terhubung ke server.';
  if (error.status === 409) return 'Kamu sudah memberi rating pada konten ini. Ubah lewat halaman Rating Saya.';
  if (error.status === 404) return 'Rating atau konten tidak ditemukan.';
  if (error.status === 422) {
    const errors = error.body && error.body.errors;
    if (errors && errors.rating) return errors.rating[0];
    return 'Data tidak valid.';
  }
  return (error.body && error.body.message) || 'Terjadi kesalahan.';
}

function createRatingForm(mediaId) {
  const wrap = document.createElement('div');
  wrap.className = 'mt-3 space-y-2';

  const row = document.createElement('div');
  row.className = 'flex gap-2';

  const select = document.createElement('select');
  select.setAttribute('aria-label', 'Pilih rating');
  select.className = 'min-w-0 flex-1 rounded-lg border border-ink/20 bg-white p-2 text-sm';
  select.add(new Option('Pilih rating', ''));
  Object.entries(RATING_LABELS).forEach(([value, label]) => {
    select.add(new Option(value + ' - ' + label, value));
  });

  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Kirim';
  button.className =
    'rounded-full bg-flip px-4 py-2 text-sm font-bold text-white hover:bg-play disabled:cursor-not-allowed disabled:opacity-60';

  const message = document.createElement('p');
  message.className = 'text-xs';

  button.addEventListener('click', async () => {
    message.textContent = '';
    if (!select.value) {
      message.className = 'text-xs text-red-500';
      message.textContent = 'Pilih nilai rating dulu.';
      return;
    }

    button.disabled = true;
    try {
      await apiFetch('/media/' + mediaId + '/rating', {
        method: 'POST',
        body: JSON.stringify({ rating: Number(select.value) }),
      });
      message.className = 'text-xs text-green-600';
      message.textContent = 'Rating tersimpan.';
    } catch (error) {
      message.className = 'text-xs text-red-500';
      message.textContent = ratingErrorMessage(error);
    } finally {
      button.disabled = false;
    }
  });

  row.append(select, button);
  wrap.append(row, message);
  return wrap;
}
