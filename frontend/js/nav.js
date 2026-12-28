// Navbar bersama untuk semua halaman.
// Tiap halaman cukup punya <div id="site-header"></div>.
(function () {
  const placeholder = document.getElementById('site-header');
  if (!placeholder) return;

  // Halaman beranda dikenali dari adanya section #beranda
  const isHome = Boolean(document.getElementById('beranda'));
  const home = isHome ? '' : './index.html';
  const logoHref = isHome ? '#beranda' : './index.html';
  const onCreatorPage = window.location.pathname.endsWith('creator.html');
  const onRatingsPage = window.location.pathname.endsWith('my-ratings.html');

  // Isi di bawah ini statis (tidak berisi data pengguna), jadi aman memakai innerHTML.
  placeholder.innerHTML = `
<header class="fixed inset-x-0 top-4 z-50 px-4">
  <nav class="mx-auto flex max-w-5xl items-center justify-between rounded-full bg-navbar px-6 py-3 text-white shadow-lg" aria-label="Navigasi utama">
    <a href="${logoHref}" class="text-xl font-extrabold tracking-tight">
      Flip<span class="text-play">Play</span>
    </a>

    <ul class="hidden items-center gap-4 text-sm font-medium sm:flex sm:gap-6">
      <li><a href="${home}#beranda" class="hover:text-play focus-visible:outline-2 focus-visible:outline-mint">Beranda</a></li>
      <li><a href="${home}#konten" class="hover:text-play focus-visible:outline-2 focus-visible:outline-mint">Konten</a></li>
      <li id="ratings-menu" class="hidden">
        <a href="./my-ratings.html" class="hover:text-play focus-visible:outline-2 focus-visible:outline-mint ${onRatingsPage ? 'font-bold text-play' : ''}">Rating Saya</a>
      </li>
      <li id="creator-studio-menu" class="hidden">
        <a href="./creator.html" class="hover:text-play focus-visible:outline-2 focus-visible:outline-mint ${onCreatorPage ? 'font-bold text-play' : ''}">Creator Studio</a>
      </li>
      <li><a href="${home}#kontak" class="hover:text-play focus-visible:outline-2 focus-visible:outline-mint">Kontak</a></li>
      <li id="auth-links" class="flex items-center gap-3"></li>
    </ul>

    <button id="menu-toggle" type="button"
      class="flex h-9 w-9 items-center justify-center rounded-full text-white sm:hidden"
      aria-label="Buka menu navigasi" aria-expanded="false" aria-controls="mobile-menu">
      <svg id="icon-open" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
      </svg>
      <svg id="icon-close" class="hidden h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
      </svg>
    </button>
  </nav>

  <div id="mobile-menu" class="hidden mx-auto mt-2 max-w-5xl rounded-2xl bg-navbar px-6 py-4 text-white shadow-lg sm:hidden">
    <ul class="flex flex-col gap-3 text-sm font-medium">
      <li><a href="${home}#beranda" class="block hover:text-play">Beranda</a></li>
      <li><a href="${home}#konten" class="block hover:text-play">Konten</a></li>
      <li id="mobile-ratings-menu" class="hidden">
        <a href="./my-ratings.html" class="block hover:text-play">Rating Saya</a>
      </li>
      <li id="mobile-creator-menu" class="hidden">
        <a href="./creator.html" class="block hover:text-play">Creator Studio</a>
      </li>
      <li><a href="${home}#kontak" class="block hover:text-play">Kontak</a></li>
      <li id="mobile-auth-links" class="flex flex-col gap-3"></li>
    </ul>
  </div>
</header>`;

  // Navbar fixed tidak memakan tempat, jadi halaman selain beranda
  // (yang tidak punya hero penuh) diberi ruang kosong di atasnya.
  if (!isHome) {
    const spacer = document.createElement('div');
    spacer.className = 'h-16';
    placeholder.after(spacer);
  }

  // ===== Tombol menu di layar kecil =====
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconOpen = document.getElementById('icon-open');
  const iconClose = document.getElementById('icon-close');

  menuToggle.addEventListener('click', () => {
    const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isExpanded));
    mobileMenu.classList.toggle('hidden');
    iconOpen.classList.toggle('hidden');
    iconClose.classList.toggle('hidden');
  });

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.classList.add('hidden');
      iconOpen.classList.remove('hidden');
      iconClose.classList.add('hidden');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // ===== Status login: Masuk/Daftar atau nama + Keluar =====
  function buildAuthLinks(container) {
    container.replaceChildren();

    if (isLoggedIn()) {
      const name = document.createElement('span');
      name.className = 'text-sm text-white/90';
      name.textContent = localStorage.getItem('userName') || 'Pengguna';

      const logoutBtn = document.createElement('button');
      logoutBtn.type = 'button';
      logoutBtn.textContent = 'Keluar';
      logoutBtn.className =
        'rounded-full border border-white/50 px-4 py-2 text-sm font-bold text-white hover:border-play hover:text-play';
      logoutBtn.addEventListener('click', logout);

      container.append(name, logoutBtn);
    } else {
      const loginLink = document.createElement('a');
      loginLink.href = './login.html';
      loginLink.textContent = 'Masuk';
      loginLink.className = 'hover:text-play';

      const registerLink = document.createElement('a');
      registerLink.href = './register.html';
      registerLink.textContent = 'Daftar';
      registerLink.className =
        'rounded-full bg-play px-4 py-2 font-bold text-white hover:bg-flip';

      container.append(loginLink, registerLink);
    }
  }

  // Menu Rating Saya untuk semua pengguna yang login (user maupun creator).
  // Murni tampilan; proteksi aslinya ada di backend (auth:api).
  ['ratings-menu', 'mobile-ratings-menu'].forEach((id) => {
    document.getElementById(id).classList.toggle('hidden', !isLoggedIn());
  });

  // Menu Creator Studio hanya untuk role creator.
  // Ini murni tampilan; proteksi aslinya ada di backend (role:creator).
  const isCreator = isLoggedIn() && getRole() === 'creator';
  ['creator-studio-menu', 'mobile-creator-menu'].forEach((id) => {
    document.getElementById(id).classList.toggle('hidden', !isCreator);
  });

  buildAuthLinks(document.getElementById('auth-links'));
  buildAuthLinks(document.getElementById('mobile-auth-links'));
})();
