import {escapeText} from './routes.js';

const endpoint = '/api/community';
const statusLabel = { pending:'En revisión', published:'Visible en el atlas', archived:'Archivado' };
const kindLabel = { find:'Hallazgo', correction:'Corrección' };
const reasonLabel = { inappropriate:'Contenido inapropiado o acoso', privacy:'Datos personales', rights:'Uso de contenido sin permiso', spam:'Spam o engaño' };
const blockedAuthorsKey = 'atlas-community-blocked-authors';
const el = (selector) => document.querySelector(selector);
const dateFormat = new Intl.DateTimeFormat('es-ES',{dateStyle:'medium',timeZone:'Europe/Madrid'});

function readBlockedAuthors() {
  try {
    const stored = JSON.parse(localStorage.getItem(blockedAuthorsKey));
    if (Array.isArray(stored)) return new Set(stored.filter((tag) => typeof tag === 'string' && /^[a-f0-9]{64}$/.test(tag)));
  } catch {}
  return new Set();
}

export async function communityRequest(path = '',options) {
  const response = await fetch(endpoint + path,{...options,headers:{Accept:'application/json',...options?.headers}});
  const type = response.headers.get('Content-Type') ?? '';
  if (!type.includes('application/json')) throw new Error('El servicio de la comunidad no está disponible.');
  const value = await response.json();
  if (!response.ok) throw new Error(value.error ?? 'No se ha podido completar la solicitud.');
  return value;
}

export function findPhoto(id) {
  return endpoint + '/image/' + encodeURIComponent(id);
}

export function findCard(row,{review = false,reference} = {}) {
  const text = escapeText(row.title);
  const mapped = Number.isInteger(row.x) && Number.isInteger(row.y);
  const id = escapeText(row.id);
  return `<article class="find-card" id="aporte-${id}">
    ${row.image_type ? `<a class="find-image" href="${findPhoto(row.id)}" target="_blank" rel="noopener" aria-label="Ver captura de ${text}"><img loading="lazy" src="${findPhoto(row.id)}" alt="Captura aportada para ${text}"></a>` : ''}
    <div class="find-body"><p class="find-meta">${escapeText(kindLabel[row.kind])} · ${escapeText(row.region)} · ${dateFormat.format(row.created_at)}${row.spoiler ? ' · Spoiler' : ''}</p>
    <span class="trust-badge" data-trust="community">Comunidad · sin verificar</span>
    <h3>${text}</h3><p class="find-copy">${escapeText(row.body)}</p>
    ${review && mapped ? `<small>Punto propuesto en el atlas · ${row.x}, ${row.y}</small>` : ''}
    ${review && row.reference_id ? `<a class="quiet" href="/?p=${encodeURIComponent(row.reference_id)}" target="_blank" rel="noopener">Abrir ficha de referencia</a>` : ''}
    ${!review && row.kind === 'find' && mapped ? `<button class="minor" type="button" data-point="community-${id}">Ver en el mapa</button>` : ''}
    ${!review && row.kind === 'correction' && reference ? `<button class="minor" type="button" data-point="${escapeText(reference)}">Ver ficha relacionada</button>` : ''}
    ${!review ? `<div class="find-controls">
      <button class="quiet" type="button" data-find-report>Enviar aviso</button>
      ${row.author_tag ? '<button class="quiet" type="button" data-find-block>Bloquear autor</button>' : ''}
    </div>` : ''}
    ${review && row.reasons ? `<p><strong>Avisos abiertos</strong> · Hallazgo: ${row.content_count} · Autor: ${row.author_count}<br>${escapeText(row.reasons.split(',').map((reason) => reasonLabel[reason]).join(' · '))}</p>` : ''}
    ${review ? `<div class="find-controls">
      ${row.status !== 'published' ? '<button class="primary" type="button" data-review="published">Aprobar para el atlas</button>' : ''}
      ${row.status !== 'archived' ? '<button class="outline" type="button" data-review="archived">Archivar</button>' : ''}
      ${row.status !== 'pending' ? '<button class="minor" type="button" data-review="pending">Volver a revisión</button>' : ''}
      ${row.reasons ? '<button class="outline" type="button" data-review="resolve">Cerrar avisos</button>' : ''}
    </div>` : ''}</div></article>`;
}

export function setupCommunity({regions,isSpoilerFree,pickPoint,hydrate,canOpen}) {
  const list = el('#find-list');
  const dialog = el('#find-dialog');
  const form = el('#find-form');
  const status = el('#find-status');
  const signedOut = el('#find-signin');
  const personal = el('#find-personal');
  const mineButton = el('#my-finds');
  const submit = form.querySelector('[type=submit]');
  const clearBlocks = el('#clear-find-blocks');
  const feedback = el('#find-feedback');
  const reportDialog = el('#report-dialog');
  const reportForm = el('#report-form');
  const reportSignIn = el('#report-signin');
  const reportStatus = el('#report-status');
  const reportSubmit = reportForm.querySelector('[type=submit]');
  const blockedAuthors = readBlockedAuthors();
  let rows = [];
  let session;
  let posting = false;
  let reporting = false;
  let reportTarget;

  for (const region of regions) form.elements.region.add(new Option(region,region));

  function render() {
    const visible = rows.filter((row) => !blockedAuthors.has(row.author_tag) && (!isSpoilerFree() || !row.spoiler));
    clearBlocks.hidden = !blockedAuthors.size;
    list.removeAttribute('aria-busy');
    list.innerHTML = visible.length ? visible.map((row) => findCard(row,{
      reference: row.reference_id && canOpen(row.reference_id) ? row.reference_id : null
    })).join('') : `<p class="community-box">${rows.length ? 'No hay hallazgos visibles con tus preferencias actuales.' : 'Todavía no hay hallazgos publicados.'}</p>`;
  }

  function updateVisibleFinds() {
    hydrate(rows.filter((row) => !blockedAuthors.has(row.author_tag)));
    render();
  }

  function saveBlocks(message) {
    try { localStorage.setItem(blockedAuthorsKey,JSON.stringify([...blockedAuthors])); }
    catch { message += ' El cambio se aplica mientras tengas abierta esta página.'; }
    updateVisibleFinds();
    feedback.textContent = message;
  }

  async function refresh() {
    try {
      ({results:rows} = await communityRequest());
      updateVisibleFinds();
    } catch (error) {
      list.replaceChildren();
      list.removeAttribute('aria-busy');
      const message = document.createElement('p');
      message.className = 'community-box';
      message.textContent = error.message;
      list.append(message);
    }
  }

  async function getSession() {
    if (!session) session = await communityRequest('/session');
    el('#review-link').hidden = !session.moderator;
    return session;
  }

  async function openReport(row) {
    if (reporting) return;
    reportTarget = row.id;
    el('#report-target').textContent = row.title;
    reportForm.reset();
    reportForm.hidden = true;
    reportSignIn.hidden = true;
    reportStatus.textContent = 'Comprobando tu sesión…';
    reportDialog.showModal();
    try {
      const current = await getSession();
      if (reportTarget !== row.id) return;
      reportForm.hidden = !current.signedIn;
      reportSignIn.hidden = current.signedIn;
      reportSignIn.href = '/signin-with-chatgpt?return_to=' + encodeURIComponent('/?avisar=' + row.id + '#hallazgos');
      reportStatus.textContent = '';
    } catch (error) { reportStatus.textContent = error.message; }
  }

  reportForm.onsubmit = async (event) => {
    event.preventDefault();
    if (reporting) return;
    reporting = reportSubmit.disabled = true;
    reportStatus.textContent = 'Enviando aviso…';
    try {
      await communityRequest('/report/' + encodeURIComponent(reportTarget),{method:'POST',body:new FormData(reportForm)});
      reportForm.hidden = true;
      reportStatus.textContent = 'Aviso recibido. El equipo de moderación lo revisará.';
    } catch (error) { reportStatus.textContent = error.message; }
    finally { reporting = reportSubmit.disabled = false; }
  };

  list.addEventListener('click',(event) => {
    const button = event.target.closest('[data-find-report], [data-find-block]');
    if (!button) return;
    const id = button.closest('.find-card').id.slice('aporte-'.length);
    const row = rows.find((item) => item.id === id);
    if (!row) return;
    if (button.hasAttribute('data-find-report')) openReport(row);
    else if (row.author_tag) {
      blockedAuthors.add(row.author_tag);
      saveBlocks('Has bloqueado al autor de este hallazgo.');
      clearBlocks.focus();
    }
  });

  clearBlocks.onclick = () => {
    blockedAuthors.clear();
    saveBlocks('Se han desbloqueado los autores.');
    el('#new-find').focus();
  };

  function setPoint(x,y,reference = '') {
    form.elements.x.value = x ?? '';
    form.elements.y.value = y ?? '';
    form.elements.reference.value = reference;
    const chosen = Number.isInteger(x) && Number.isInteger(y);
    el('#find-point').textContent = chosen ? 'Punto seleccionado en el atlas' : 'Punto opcional';
    el('#clear-find-point').hidden = !chosen;
  }

  async function open(details = {}) {
    if (posting) return;
    form.reset();
    form.hidden = true;
    signedOut.hidden = true;
    status.textContent = 'Comprobando tu sesión…';
    dialog.showModal();
    form.elements.kind.value = details.kind ?? 'find';
    form.elements.title.value = (details.title ?? '').slice(0,90);
    form.elements.region.value = details.region ?? '';
    setPoint(details.x,details.y,details.reference);
    try {
      const current = await getSession();
      form.hidden = !current.signedIn;
      signedOut.hidden = current.signedIn;
      status.textContent = '';
      if (current.signedIn && dialog.open) form.elements.title.focus();
    } catch (error) { status.textContent = error.message; }
  }

  async function showMine() {
    try {
      const current = await getSession();
      if (!current.signedIn) {
        personal.innerHTML = '<p><a class="outline" href="/signin-with-chatgpt?return_to=%2F%23hallazgos" target="_top">Iniciar sesión</a> para ver el estado de tus aportaciones.</p>';
        return;
      }
      const {results} = await communityRequest('/mine');
      personal.innerHTML = results.length ? `<ul class="my-finds-list">${results.map((row) => `<li><span>${escapeText(row.title)}</span><strong data-status="${escapeText(row.status)}">${escapeText(statusLabel[row.status])}</strong></li>`).join('')}</ul>`
        : '<p>Aquí aparecerán tus aportaciones y el estado de su revisión.</p>';
    } catch (error) { personal.textContent = error.message; }
  }

  el('#new-find').onclick = () => open();
  el('#clear-find-point').onclick = () => setPoint(null,null,form.elements.reference.value);
  el('#pick-find-point').onclick = () => {
    dialog.close();
    pickPoint((point) => {
      if (point) setPoint(point.x,point.y,form.elements.reference.value);
      dialog.showModal();
      el('#pick-find-point').focus();
    });
  };
  mineButton.onclick = () => {
    personal.hidden = !personal.hidden;
    mineButton.setAttribute('aria-expanded',String(!personal.hidden));
    if (!personal.hidden) {
      personal.textContent = 'Cargando tus aportaciones…';
      showMine();
    }
  };
  form.onsubmit = async (event) => {
    event.preventDefault();
    if (posting) return;
    const photo = form.elements.photo.files[0];
    if (photo?.size > 2 * 1024 * 1024) {
      status.textContent = 'La captura supera el límite de 2 MB.';
      return;
    }
    posting = true;
    submit.disabled = true;
    status.textContent = 'Enviando para revisar…';
    try {
      await communityRequest('',{method:'POST',body:new FormData(form)});
      form.reset();
      form.hidden = true;
      status.textContent = 'Aportación recibida. Puedes seguir su estado en «Mis aportaciones».';
      if (!personal.hidden) showMine();
    } catch (error) { status.textContent = error.message; }
    finally { posting = submit.disabled = false; }
  };
  getSession().catch(() => {});
  const ready = refresh();
  addEventListener('online',refresh);
  const url = new URL(location.href);
  const reportAfterSignIn = url.searchParams.get('avisar');
  if (url.searchParams.has('aportar')) {
    url.searchParams.delete('aportar');
    history.replaceState(null,'',url);
    open();
  } else if (reportAfterSignIn) {
    url.searchParams.delete('avisar');
    history.replaceState(null,'',url);
    ready.then(() => {
      const row = rows.find((item) => item.id === reportAfterSignIn && !blockedAuthors.has(item.author_tag) && (!isSpoilerFree() || !item.spoiler));
      if (row) openReport(row);
      else feedback.textContent = 'El hallazgo ya no está visible con tus preferencias actuales.';
    });
  }
  return {open,render};
}
