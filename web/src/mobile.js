const menu = document.querySelector('#app-menu');
const install = document.querySelector('#app-install');
const installButton = document.querySelector('#native-install');
const instructions = document.querySelector('#install-steps');
const installStatus = document.querySelector('#app-install-status');
const offlineNotice = document.querySelector('#offline-notice');
const standalone = matchMedia('(display-mode: standalone)');
let installPrompt;

function syncDisplay() {
  const installed = standalone.matches || navigator.standalone === true;
  document.documentElement.classList.toggle('app-standalone',installed);
  install.hidden = installed;
  installButton.hidden = installed || !installPrompt;
  if (installed) {
    installStatus.textContent = 'Atlas Vice City GTAVI está abierto como app.';
    installStatus.hidden = false;
  }
}

function syncConnection() {
  offlineNotice.hidden = navigator.onLine;
}

document.querySelectorAll('[data-app-menu]').forEach((button) => {
  button.addEventListener('click', () => {
    if (!menu.open) menu.showModal();
    if (button.classList.contains('install-shortcut')) {
      instructions.open = !installPrompt;
      (installPrompt ? installButton : instructions.querySelector('summary')).focus();
    }
  });
});

menu.querySelector('.app-menu-links').addEventListener('click', (event) => {
  if (event.target.closest('a')) menu.close();
});
menu.addEventListener('click', (event) => {
  if (event.target !== menu) return;
  const {left,right,top,bottom} = menu.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) menu.close();
});

addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  installPrompt = event;
  installStatus.hidden = true;
  syncDisplay();
});

installButton.addEventListener('click', async () => {
  if (!installPrompt) return;
  const prompt = installPrompt;
  installPrompt = undefined;
  try {
    await prompt.prompt();
    const {outcome} = await prompt.userChoice;
    if (outcome === 'accepted') {
      installStatus.textContent = 'La app está lista para abrir desde tu pantalla de inicio.';
      installStatus.hidden = false;
    } else instructions.open = true;
  } catch {
    instructions.open = true;
  }
  syncDisplay();
});

addEventListener('appinstalled', () => {
  installPrompt = undefined;
  installStatus.textContent = 'Atlas Vice City GTAVI se ha instalado.';
  installStatus.hidden = false;
  syncDisplay();
});
standalone.addEventListener('change', syncDisplay);
addEventListener('online', syncConnection);
addEventListener('offline', syncConnection);
syncDisplay();
syncConnection();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js', {updateViaCache:'none'}).catch(() => {});
}
