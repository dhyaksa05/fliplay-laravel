// Menyimpan dan membaca data sesi login dari localStorage

function saveSession(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('userRole', user.role);
  localStorage.setItem('userName', user.name);
}

function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('userRole');
  localStorage.removeItem('userName');
}

function isLoggedIn() {
  return Boolean(localStorage.getItem('token'));
}

function getRole() {
  return localStorage.getItem('userRole');
}


async function logout() {
  try {
    await apiFetch('/auth/logout', { method: 'POST' });
  } catch (error) {
  } finally {
    clearSession();
    window.location.href = './login.html';
  }
}
