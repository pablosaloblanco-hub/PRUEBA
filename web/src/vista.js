// Elige la vista antes de pintar para que no se vea un salto al cargar:
// «home» es la portada (#inicio), «map» el mapa a pantalla completa (#explorar)
// y «page» el resto de secciones. app.js mantiene la vista al cambiar el enlace.
(() => {
  const hash = location.hash;
  document.documentElement.dataset.view = ['', '#', '#inicio'].includes(hash) ? 'home' : hash === '#explorar' ? 'map' : 'page';
})();
