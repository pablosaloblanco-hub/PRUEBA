// Elige la vista antes de pintar para que no se vea un salto al cargar:
// «home» es el inicio de acceso rápido (#inicio), «map» el mapa a pantalla
// completa (#explorar) y «page» una sección suelta (data-page dice cuál).
// app.js mantiene la vista al cambiar el enlace.
(() => {
  const hash = location.hash;
  const root = document.documentElement;
  root.dataset.view = ['', '#', '#inicio'].includes(hash) ? 'home' : hash === '#explorar' ? 'map' : 'page';
  root.dataset.page = hash.startsWith('#region-') ? 'regiones' : hash.slice(1) || 'inicio';
})();
