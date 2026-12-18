import { registerPlugin } from '@capacitor/core';

const windows = document.getElementById('windows');
const startMenu = document.getElementById('start-menu');
const taskItems = document.getElementById('task-items');

document.getElementById('desktop').style.display = 'block';
startMenu.classList.add('hidden');

let zIndex = 200;
let windowCount = 0;

const apps = {
  explorer: {
    name: 'File Explorer',
    content: `
      <h2>File Explorer</h2>
      <p>WIN11 GAMING FILE MANAGER</p>
      <p>Android Storage</p>
      <button onclick="alert('Integrasi penyimpanan Android menyusul')">Internal Storage</button>
      <button onclick="alert('Integrasi folder Download menyusul')">Downloads</button>
    `
  },
  settings: {
    name: 'Settings',
    content: `
      <h2>Settings</h2>
      <p>Personalization</p>
      <button onclick="document.body.style.filter='brightness(.7)'">Dark Mode</button>
      <button onclick="document.body.style.filter='none'">Normal Mode</button>
    `
  },
  terminal: {
    name: 'Terminal',
    content: `
      <h2>WIN11 Terminal</h2>
      <p>WIN11 GAMING DESKTOP</p>
      <p>System initialized.</p>
    `
  },
  about: {
    name: 'Gaming Hub',
    content: `
      <h2>Gaming Hub</h2>
      <p>Welcome to WIN11 Gaming Desktop</p>
      <p>Creator: Dodi Ardiansyah</p>
    `
  }
};

function openApp(id) {
  const app = apps[id];
  if (!app) return;

  startMenu.classList.add('hidden');

  const win = document.createElement('div');
  const windowId = 'window-' + (++windowCount);

  win.className = 'window';
  win.id = windowId;
  win.style.zIndex = ++zIndex;

  win.innerHTML = `
    <div class="window-header">
      <span>${app.name}</span>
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
  task.textContent = app.name.slice(0, 2);
  task.title = app.name;
  task.onclick = () => {
    win.style.display = 'block';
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

  makeDraggable(win);
}

function makeDraggable(win) {
  const bar = win.querySelector('.window-header');

  let startX = 0;
  let startY = 0;
  let originalX = 0;
  let originalY = 0;

  bar.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    if (win.classList.contains('maximized')) return;

    win.style.zIndex = ++zIndex;

    startX = e.clientX;
    startY = e.clientY;
    originalX = win.offsetLeft;
    originalY = win.offsetTop;

    bar.setPointerCapture(e.pointerId);
  });

  bar.addEventListener('pointermove', e => {
    if (!bar.hasPointerCapture(e.pointerId)) return;

    win.style.left =
      originalX + e.clientX - startX + 'px';

    win.style.top =
      originalY + e.clientY - startY + 'px';
  });
}

document.querySelectorAll('[data-app]').forEach(button => {
  button.addEventListener('click', () => {
    openApp(button.dataset.app);
  });
});

document.getElementById('start-button').onclick = () => {
  startMenu.classList.toggle('hidden');
};

document.getElementById('home-button').onclick = () => {
  windows.querySelectorAll('.window').forEach(win => {
    win.style.display = 'none';
  });

  startMenu.classList.add('hidden');
};

function updateClock() {
  const now = new Date();

  const time = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit'
  });

  document.getElementById('clock').textContent = time;
  document.getElementById('task-clock').textContent = time;
}

updateClock();
setInterval(updateClock, 1000);


// ANDROID APPLICATION LAUNCHER
const AppBridge = registerPlugin('AppBridge');

(function initAndroidApps() {
    if (document.getElementById('android-apps-button')) return;

    const button = document.createElement('button');
    button.id = 'android-apps-button';
    button.textContent = '▦ Apps';

    Object.assign(button.style, {
        position: 'fixed',
        bottom: '12px',
        left: '15px',
        zIndex: '99999',
        padding: '11px 20px',
        borderRadius: '12px',
        border: '1px solid #444',
        background: '#202638',
        color: 'white',
        fontSize: '14px'
    });

    const panel = document.createElement('div');
    panel.id = 'android-apps-panel';

    Object.assign(panel.style, {
        display: 'none',
        position: 'fixed',
        left: '15px',
        bottom: '65px',
        width: 'min(340px, 88vw)',
        maxHeight: '65vh',
        overflowY: 'auto',
        padding: '15px',
        borderRadius: '15px',
        background: '#151b2b',
        color: 'white',
        border: '1px solid #46516a',
        zIndex: '99998',
        boxShadow: '0 8px 30px #0009'
    });

    const heading = document.createElement('h3');
    heading.textContent = 'Installed Android Apps';
    heading.style.margin = '0 0 12px';
    panel.appendChild(heading);

    const list = document.createElement('div');
    list.style.display = 'grid';
    list.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
    list.style.gap = '8px';
    panel.appendChild(list);

    button.addEventListener('click', async () => {
        panel.style.display =
            panel.style.display === 'none' ? 'block' : 'none';

        if (list.dataset.loaded === 'yes') return;

        list.textContent = 'Memuat aplikasi...';

        try {
            if (!window.Capacitor || !window.Capacitor.isNativePlatform()) {
                throw new Error('Jalankan melalui APK Android.');
            }

            const result = await Promise.race([
                AppBridge.listApps(),
                new Promise((_, reject) =>
                    setTimeout(() => reject(new Error('Waktu pemuatan habis')), 8000)
                )
            ]);
            const apps = result.apps || [];

            list.textContent = '';

            apps.sort((a, b) => a.name.localeCompare(b.name));

            for (const app of apps) {
                const item = document.createElement('button');
                item.textContent = app.name;

                Object.assign(item.style, {
                    padding: '12px 7px',
                    borderRadius: '9px',
                    border: '1px solid #46516a',
                    background: '#27334b',
                    color: 'white',
                    overflowWrap: 'anywhere'
                });

                item.addEventListener('click', async () => {
                    try {
                        await AppBridge.launchApp({
                            packageName: app.packageName
                        });
                    } catch (error) {
                        alert('Gagal membuka aplikasi: ' + error);
                    }
                });

                list.appendChild(item);
            }

            if (!apps.length) list.textContent = 'Tidak ada aplikasi ditemukan.';
            list.dataset.loaded = 'yes';

        } catch (error) {
            list.textContent =
                'Gagal memuat aplikasi. Ketuk Apps untuk mencoba lagi.';
            list.dataset.loaded = 'no';
        }
    });

    document.body.appendChild(panel);
    document.body.appendChild(button);
})();
