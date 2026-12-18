import { registerPlugin } from '@capacitor/core';

const AppBridge = registerPlugin('AppBridge');

const desktop = document.getElementById('desktop');
const windows = document.getElementById('windows');
const startMenu = document.getElementById('start-menu');
const taskItems = document.getElementById('task-items');
const search = document.getElementById('search');
const pinned = document.querySelector('.pinned');
const androidApps = document.getElementById('android-apps');

let zIndex = 200;
let windowCount = 0;
let installedApps = [];
let loadingApps = false;

const builtInApps = {
  explorer: {
    name: 'File Explorer',
    icon: '📁',
    content: `
      <h2>File Explorer</h2>
      <p>WIN11 GAMING FILE MANAGER</p>
      <p>Akses penyimpanan Android akan diintegrasikan melalui Storage Access Framework.</p>
      <p>Fitur pembacaan folder belum aktif pada versi ini.</p>
    `
  },
  settings: {
    name: 'Settings',
    icon: '⚙️',
    content: `
      <h2>Personalization</h2>
      <p>Pilih tema desktop:</p>
      <button data-theme-choice="dark">Dark Theme</button>
      <button data-theme-choice="light">Light Theme</button>
      <button data-theme-choice="default">Default Theme</button>
      <p>Pengaturan tema disimpan otomatis.</p>
    `
  },
  terminal: {
    name: 'Terminal',
    icon: '⌨️',
    content: `
      <h2>WIN11 Terminal</h2>
      <p>WIN11 GAMING DESKTOP</p>
      <p>Terminal Android belum terhubung ke shell native.</p>
    `
  },
  about: {
    name: 'Gaming Hub',
    icon: '🎮',
    content: `
      <h2>Gaming Hub</h2>
      <p>WIN11 GAMING DESKTOP</p>
      <p>Creator: Dodi Ardiansyah</p>
      <p>Game launcher dan optimasi gaming akan dikembangkan berikutnya.</p>
    `
  }
};

function readFavorites() {
  try {
    const value = JSON.parse(localStorage.getItem('win11_favorites') || '[]');
    return new Set(Array.isArray(value) ? value : []);
  } catch {
    return new Set();
  }
}

const favorites = readFavorites();

function saveFavorites() {
  localStorage.setItem('win11_favorites', JSON.stringify([...favorites]));
}

function applyTheme(theme) {
  const allowed = ['dark', 'light', 'default'];
  if (!allowed.includes(theme)) theme = 'dark';

  document.body.dataset.theme = theme;
  localStorage.setItem('win11_theme', theme);
}

applyTheme(localStorage.getItem('win11_theme') || 'dark');

function getAllApps() {
  const builtins = Object.entries(builtInApps).map(([id, app]) => ({
    id: 'builtin:' + id,
    type: 'builtin',
    key: id,
    name: app.name,
    icon: app.icon
  }));

  const android = installedApps.map(app => ({
    id: 'android:' + app.packageName,
    type: 'android',
    key: app.packageName,
    name: app.name,
    icon: '📱'
  }));

  return [...builtins, ...android];
}

function createAppButton(app) {
  const wrapper = document.createElement('div');
  wrapper.className = 'app-entry';

  const open = document.createElement('button');
  open.className = 'app-open';
  open.textContent = app.icon + ' ' + app.name;
  open.title = app.name;

  open.addEventListener('click', () => {
    if (app.type === 'builtin') {
      openApp(app.key);
    } else {
      launchAndroidApp(app.key);
    }
  });

  const star = document.createElement('button');
  star.className = 'app-favorite';
  star.textContent = favorites.has(app.id) ? '★' : '☆';
  star.title = 'Tambah atau hapus favorit';

  star.addEventListener('click', () => {
    if (favorites.has(app.id)) {
      favorites.delete(app.id);
    } else {
      favorites.add(app.id);
    }

    saveFavorites();
    renderAppLists(search.value);
  });

  wrapper.append(open, star);
  return wrapper;
}

function renderAppLists(filter = '') {
  const query = filter.trim().toLowerCase();
  const allApps = getAllApps();

  pinned.replaceChildren();
  androidApps.replaceChildren();

  const favoriteApps = allApps.filter(app =>
    favorites.has(app.id) &&
    app.name.toLowerCase().includes(query)
  );

  if (!favoriteApps.length) {
    const empty = document.createElement('p');
    empty.textContent = query ? 'Tidak ada favorit yang cocok.' : 'Belum ada favorit. Tekan ☆ pada aplikasi.';
    pinned.appendChild(empty);
  } else {
    favoriteApps.forEach(app => pinned.appendChild(createAppButton(app)));
  }

  const filteredApps = allApps.filter(app =>
    app.name.toLowerCase().includes(query)
  );

  if (!filteredApps.length) {
    androidApps.textContent = 'Aplikasi tidak ditemukan.';
  } else {
    filteredApps.forEach(app => androidApps.appendChild(createAppButton(app)));
  }
}

async function loadAndroidApps() {
  if (loadingApps) return;
  loadingApps = true;

  androidApps.textContent = 'Memuat aplikasi Android...';

  try {
    if (!window.Capacitor?.isNativePlatform?.()) {
      throw new Error('Fitur ini harus dijalankan melalui APK Android.');
    }

    const result = await Promise.race([
      AppBridge.listApps(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Waktu pemuatan habis')), 10000)
      )
    ]);

    installedApps = (result.apps || [])
      .filter(app => app.name && app.packageName)
      .sort((a, b) => a.name.localeCompare(b.name));

    renderAppLists(search.value);

  } catch (error) {
    androidApps.textContent = error.message || 'Gagal memuat aplikasi Android.';
  } finally {
    loadingApps = false;
  }
}

async function launchAndroidApp(packageName) {
  try {
    await AppBridge.launchApp({ packageName });
  } catch (error) {
    alert('Gagal membuka aplikasi: ' + error);
  }
}

function openApp(id) {
  const app = builtInApps[id];
  if (!app) return;

  startMenu.classList.add('hidden');

  const win = document.createElement('div');
  win.className = 'window';
  win.id = 'window-' + (++windowCount);
  win.style.zIndex = ++zIndex;

  win.innerHTML = `
    <div class="window-header">
      <span>${app.icon} ${app.name}</span>
      <div>
        <button data-action="minimize">−</button>
        <button data-action="maximize">□</button>
        <button data-action="close">×</button>
      </div>
    </div>
    <div class="window-content">${app.content}</div>
  `;

  windows.appendChild(win);

  const task = document.createElement('button');
  task.textContent = app.icon;
  task.title = app.name;

  task.onclick = () => {
    if (win.style.display === 'none') {
      win.style.display = 'block';
    }
    win.style.zIndex = ++zIndex;
  };

  taskItems.appendChild(task);

  win.querySelector('[data-action="close"]').onclick = () => {
    win.remove();
    task.remove();
  };

  win.querySelector('[data-action="minimize"]').onclick = () => {
    win.style.display = 'none';
  };

  win.querySelector('[data-action="maximize"]').onclick = () => {
    if (!win.classList.contains('maximized')) {
      win.dataset.oldStyle = JSON.stringify({
        top: win.style.top,
        left: win.style.left,
        width: win.style.width,
        height: win.style.height
      });

      Object.assign(win.style, {
        top: '43px',
        left: '0',
        width: '100%',
        height: 'calc(100% - 101px)'
      });

      win.classList.add('maximized');
    } else {
      Object.assign(win.style, JSON.parse(win.dataset.oldStyle));
      win.classList.remove('maximized');
    }
  };

  win.addEventListener('pointerdown', () => {
    win.style.zIndex = ++zIndex;
  });

  win.querySelectorAll('[data-theme-choice]').forEach(button => {
    button.addEventListener('click', () => {
      applyTheme(button.dataset.themeChoice);
    });
  });

  makeDraggable(win);
}

function makeDraggable(win) {
  const bar = win.querySelector('.window-header');

  let startX = 0;
  let startY = 0;
  let originalX = 0;
  let originalY = 0;

  bar.addEventListener('pointerdown', event => {
    if (event.target.closest('button')) return;
    if (win.classList.contains('maximized')) return;

    startX = event.clientX;
    startY = event.clientY;
    originalX = win.offsetLeft;
    originalY = win.offsetTop;

    win.style.zIndex = ++zIndex;
    bar.setPointerCapture(event.pointerId);
  });

  bar.addEventListener('pointermove', event => {
    if (!bar.hasPointerCapture(event.pointerId)) return;

    win.style.left = originalX + event.clientX - startX + 'px';
    win.style.top = originalY + event.clientY - startY + 'px';
  });
}

document.querySelectorAll('[data-app]').forEach(button => {
  button.addEventListener('click', () => {
    openApp(button.dataset.app);
  });
});

document.getElementById('start-button').onclick = () => {
  startMenu.classList.toggle('hidden');

  if (!startMenu.classList.contains('hidden')) {
    renderAppLists(search.value);
    search.focus();
  }
};

document.getElementById('home-button').onclick = () => {
  windows.querySelectorAll('.window').forEach(win => {
    win.style.display = 'none';
  });

  startMenu.classList.add('hidden');
};

search.addEventListener('input', () => {
  renderAppLists(search.value);
});

function updateClock() {
  const time = new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit'
  });

  document.getElementById('clock').textContent = time;
  document.getElementById('task-clock').textContent = time;
}

desktop.style.display = 'block';
startMenu.classList.add('hidden');

const androidHeading = androidApps.previousElementSibling;
if (androidHeading) androidHeading.textContent = 'All Applications';

updateClock();
setInterval(updateClock, 1000);

renderAppLists();
loadAndroidApps();
