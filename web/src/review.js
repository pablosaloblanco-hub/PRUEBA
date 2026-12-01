import {communityRequest,findCard} from './community.js';

const el = (selector) => document.querySelector(selector);
const status = el('#review-status');
const list = el('#review-results');
const filter = el('#review-filter');
let loading = false;
let current = [];

async function load(message = '') {
  loading = true;
  list.setAttribute('aria-busy','true');
  list.replaceChildren();
  status.textContent = 'Cargando aportaciones…';
  try {
    const state = filter.value;
    const {results} = await communityRequest('/review?status=' + state);
    if (state !== filter.value) return;
    current = results;
    list.innerHTML = current.map((row) => findCard(row,{review:true})).join('');
    status.textContent = [message, !current.length ? 'No hay aportaciones en este estado.' : ''].filter(Boolean).join(' ');
  } catch (error) { status.textContent = error.message; }
  finally { loading = false; list.removeAttribute('aria-busy'); }
}

filter.onchange = () => load();
el('#review-refresh').onclick = () => load();
list.onclick = async (event) => {
  const button = event.target.closest('[data-review]');
  if (!button || loading) return;
  const id = button.closest('.find-card').id.slice('aporte-'.length);
  const row = current.find((item) => item.id === id);
  if (!row) return;
  loading = true;
  button.disabled = true;
  const action = button.dataset.review;
  const path = '/review/' + encodeURIComponent(id);
  const body = new FormData();
  body.set('status',action);
  body.set('previous',row.status);
  try {
    await communityRequest(action === 'resolve' ? path + '/reports' : path,{method:'POST',body});
    await load({published:'Aportación publicada.',archived:'Aportación archivada.',pending:'Aportación devuelta a revisión.',resolve:'Avisos cerrados.'}[action]);
  } catch (error) { status.textContent = error.message; }
  finally { loading = false; button.disabled = false; }
};

try {
  const session = await communityRequest('/session');
  if (!session.signedIn) {
    status.textContent = 'Inicia sesión con la cuenta propietaria del atlas.';
    el('#review-signin').hidden = false;
  } else if (!session.moderator) status.textContent = 'La bandeja está reservada a la cuenta propietaria del atlas.';
  else {
    el('#review-toolbar').hidden = false;
    await load();
  }
} catch (error) { status.textContent = error.message; }
