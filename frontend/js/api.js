// Satu tempat untuk alamat API. Ganti di sini saja kalau backend pindah.
const API_BASE_URL = 'http://127.0.0.1:8000/api';

// Dipanggil saat token kedaluwarsa / tidak valid (401)
function handleExpiredSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('userRole');

  alert('Sesi kamu telah berakhir, silakan login kembali.');
  window.location.href = './login.html';
}

// Pembungkus fetch: semua request ke backend lewat sini
async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('token');

  const headers = {
    Accept: 'application/json',
    ...options.headers,
  };

  // JSON biasa butuh Content-Type; FormData TIDAK boleh diisi manual
  if (!(options.body instanceof FormData) && options.body) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    handleExpiredSession();
    throw new Error('Sesi berakhir, silakan login ulang.');
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null);
    const error = new Error(errorBody?.message || 'Terjadi kesalahan pada server');
    error.status = response.status;
    error.body = errorBody;
    throw error;
  }

  if (response.status === 204) return null;

  return response.json();
}
