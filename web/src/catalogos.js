// Inicio de acceso rápido, buscador global y vistas de catálogo (armas,
// vehículos, emisoras y personajes). Los datos grandes se cargan bajo demanda
// con import(): catalogo.js, radio.js y personajes.js no entran en la primera
// carga. Todo respeta «Sin spoilers» (capítulo 2 en adelante y lo marcado
// `spoiler`) y «+18».
import { destacadas, foto } from './medios.js';
import { escapeText } from './routes.js';
import { coincide, variantes } from './nombres.js';

const el = (selector, root = document) => root.querySelector(selector);
const normal = (text) => String(text ?? '').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[’']/g,"'").trim();
const fmt = new Intl.NumberFormat('es-ES');

// Fotos del pack oficial para cada acceso (nunca Lucia ni Jason): medios.js.
const fotosAccesos = destacadas.accesos;

const colorClase = ['#b7a2ff','#ff8fc4','#65efda','#ffc06b','#74b8ff','#ff9f7a','#d4ff3a','#9be7ff','#f6a6ff','#7dd3a8'];

let datos = {};
const cargas = {};
function cargar(nombre) {
  cargas[nombre] ??= import(`./${nombre}.js`).then((module) => (datos[nombre] = module));
  return cargas[nombre];
}

export function iniciarCatalogos(ctx) {
  const {icon} = ctx;
  let medios = null;
  const estado = {
    armas:{q:'',clase:'',tipo:'',mapa:false,limite:60,foco:null},
    vehiculos:{q:'',clase:'',tipo:'',mapa:false,limite:60,foco:null},
    personajes:{q:'',region:''},
    emisoras:{abierta:null,q:''}
  };
  const visible = (item) => ctx.visibleItem(item);
  // Con `spoiler` y capítulo 1 (tras una misión de capítulo desconocido): «Contiene spoilers».
  const badges = (item) => `${item.capitulo > 1 ? `<span class="content-badge" data-content="spoiler">${item.capitulo >= 9 ? 'Tras la historia' : `Capítulo ${item.capitulo}`}${item.nota ? ' · ' + escapeText(item.nota) : ''} · spoiler</span>` : item.spoiler ? '<span class="content-badge" data-content="spoiler">Contiene spoilers</span>' : ''}${item.adulto ? '<span class="content-badge" data-content="adult">+18</span>' : ''}`;
  const confianza = (item) => item.unaFuente
    ? '<span class="trust-badge" data-trust="single" title="Solo una fuente seria recoge este dato.">Pendiente de verificación · 1 fuente</span>'
    : '<span class="trust-badge" data-trust="reported" title="Dos o más guías coinciden. No es un dato oficial.">Probable · 2 fuentes</span>';
  const enlaces = (fuentes) => `<span class="item-fuentes"><span>Fuentes:</span> ${fuentes.map(([texto,url]) => `<a class="source" href="${escapeText(url)}" target="_blank" rel="noopener">${escapeText(texto)}</a>`).join('')}</span>`;
  const ocultos = (lista) => {
    const spoiler = lista.filter((item) => !visible({...item,adulto:false})).length;
    const adulto = lista.filter((item) => visible({...item,adulto:false}) && !visible(item)).length;
    if (!spoiler && !adulto) return '';
    return `<p class="ocultos" role="note">${icon('eye-off')} ${[spoiler ? `${spoiler} con spoilers ocultos por «Sin spoilers»` : '',adulto ? `${adulto} ocultos por «+18»` : ''].filter(Boolean).join(' · ')}.</p>`;
  };

  // ---------------------------------------------------------------- Inicio
  function cifras() {
    const lista = el('#inicio-cifras');
    if (!lista) return;
    const fichas = ctx.entries.filter(ctx.visible).length;
    const cat = datos.catalogo;
    const radio = datos.radio;
    const gente = datos.personajes;
    const items = [
      ['explorar',fmt.format(fichas),'fichas en el mapa','map'],
      ['armas',cat ? fmt.format(cat.armas.filter(visible).length) : '—','armas','target'],
      ['vehiculos',cat ? fmt.format(cat.vehiculos.filter(visible).length) : '—','vehículos','car'],
      ['emisoras',radio ? fmt.format(radio.emisoras.filter(visible).reduce((sum,emisora) => sum + emisora.canciones.length,0)) : '—','canciones','music'],
      ['personajes',gente ? fmt.format(gente.personajes.filter(visible).length + 2) : '—','personajes','users']
    ];
    lista.innerHTML = items.map(([href,n,label,symbol]) => `<li><a href="#${href}" class="cifra">${icon(symbol)}<strong>${n}</strong><span>${label}</span></a></li>`).join('');
  }

  function fotosInicio(loaded) {
    medios = loaded;
    for (const node of document.querySelectorAll('[data-acceso]')) {
      const image = medios?.get(fotosAccesos[node.dataset.acceso]);
      const fondo = node.querySelector('.acceso-fondo');
      if (!image || fondo.querySelector('img')) continue;
      fondo.innerHTML = foto(image,{sizes:'(max-width: 760px) 92vw, 33vw',alt:'',tag:'span',loading:'eager'});
      node.classList.add('has-photo');
    }
    el('#inicio-credito').hidden = !medios;
    if (location.hash === '#personajes') renderPersonajes();
  }

  // Efecto de profundidad en los accesos: sigue al puntero (solo ratón).
  for (const node of document.querySelectorAll('[data-acceso]')) {
    node.addEventListener('pointermove',(event) => {
      if (event.pointerType !== 'mouse' || ctx.reduceMotion.matches) return;
      const box = node.getBoundingClientRect();
      node.style.setProperty('--px',((event.clientX - box.left) / box.width - .5).toFixed(3));
      node.style.setProperty('--py',((event.clientY - box.top) / box.height - .5).toFixed(3));
    });
    node.addEventListener('pointerleave',() => {
      node.style.removeProperty('--px');
      node.style.removeProperty('--py');
    });
  }

  // ---------------------------------------------------------------- Buscador
  const campo = el('#buscar-todo');
  const caja = el('#buscar-resultados');
  const estadoBusqueda = el('#buscar-estado');
  let opciones = [];
  let activa = -1;
  let ultimo = '';

  function indice() {
    const out = [];
    // Las fichas que ya son un arma o un vehículo del catálogo salen una sola
    // vez, como elemento del catálogo con «Ver en el mapa».
    const cat = datos.catalogo ? [...datos.catalogo.armas,...datos.catalogo.vehiculos] : [];
    const enCatalogo = new Set(cat.map((item) => item.ficha).filter(Boolean));
    const fichas = new Map();
    for (const entry of ctx.entries) {
      fichas.set(entry.id,entry);
      if (!ctx.visible(entry) || enCatalogo.has(entry.id)) continue;
      out.push({tipo:'ficha',titulo:entry.rawTitle ?? entry.title,sub:`${entry.etiqueta ?? ctx.groups[entry.type].one} · ${entry.region}`,icono:ctx.glyph(entry),color:ctx.groups[entry.type].color,
        clave:normal(`${entry.rawTitle ?? entry.title} ${entry.subtype ?? ''} ${entry.region} ${ctx.groups[entry.type].label}`),ref:entry.id});
    }
    if (datos.catalogo) {
      const enMapa = (item) => item.ficha && ctx.fichaVisible(item.ficha) ? fichas.get(item.ficha) : null;
      for (const arma of datos.catalogo.armas) {
        if (!visible(arma)) continue;
        const ficha = enMapa(arma);
        out.push({tipo:'arma',titulo:arma.nombre,sub:`Arma · ${arma.clase}${arma.tipo === 'unica' ? ' · variante única' : ''}${ficha ? ' · Ver en el mapa' : ''}`,icono:'target',color:'#b7a2ff',
          clave:normal(`${arma.nombre} ${arma.clase} arma ${ficha?.region ?? ''}`),ref:arma.id,mapa:ficha?.id});
      }
      for (const vehiculo of datos.catalogo.vehiculos) {
        if (!visible(vehiculo)) continue;
        const ficha = enMapa(vehiculo);
        out.push({tipo:'vehiculo',titulo:vehiculo.nombre,sub:`Vehículo · ${vehiculo.clase}${vehiculo.tipo === 'destacado' ? ' · destacado' : ''}${ficha ? ' · Ver en el mapa' : ''}`,icono:'car',color:'#74b8ff',
          clave:normal(`${vehiculo.nombre} ${vehiculo.clase} vehiculo coche ${ficha?.region ?? ''}`),ref:vehiculo.id,mapa:ficha?.id});
      }
    }
    if (datos.radio) {
      for (const emisora of datos.radio.emisoras) {
        if (!visible(emisora)) continue;
        out.push({tipo:'emisora',titulo:emisora.nombre,sub:`Emisora · ${emisora.genero}`,icono:'radio',color:'#d4ff3a',clave:normal(`${emisora.nombre} ${emisora.genero} emisora radio`),ref:emisora.id});
        for (const [artista,titulo,anio] of emisora.canciones) out.push({tipo:'cancion',titulo:`${artista} – ${titulo}`,sub:`Canción · ${emisora.nombre}${anio ? ' · ' + anio : ''}`,icono:'music',color:'#d4ff3a',clave:normal(`${artista} ${titulo}`),ref:emisora.id,cancion:titulo});
      }
    }
    if (datos.personajes) {
      for (const persona of datos.personajes.protagonistas) out.push({tipo:'personaje',titulo:persona.nombre,sub:'Protagonista · atributos',icono:'users',color:persona.color,clave:normal(`${persona.nombre} protagonista`),ref:persona.id});
      for (const persona of datos.personajes.personajes) if (visible(persona)) out.push({tipo:'personaje',titulo:persona.nombre,sub:`Personaje · ${persona.region}`,icono:'users',color:'#ff8fc4',clave:normal(`${persona.nombre} ${persona.rol}`),ref:persona.id});
    }
    return out;
  }

  const limites = {ficha:7,arma:4,vehiculo:4,personaje:3,emisora:2,cancion:4};
  const nombres = {ficha:'Sitios del mapa',arma:'Armas',vehiculo:'Vehículos',personaje:'Personajes',emisora:'Emisoras',cancion:'Canciones'};

  function buscar() {
    const query = normal(campo.value);
    ultimo = query;
    if (query.length < 2) {
      cerrar();
      return;
    }
    // Con los alias de nombres.js («Cayo Lento» encuentra «Key Lento»).
    const consultas = variantes(query);
    const frases = consultas.map((variante) => variante.texto);
    const rank = (item) => {
      const title = normal(item.titulo);
      return Math.min(...frases.map((frase) => title.startsWith(frase) ? 0 : title.includes(frase) ? 1 : 2));
    };
    // Al rehacer la lista (por ejemplo, cuando llega el catálogo) se conserva la opción marcada.
    const previa = activa >= 0 ? opciones[activa] : null;
    const encontrados = indice().filter((item) => coincide(item.clave,consultas));
    const grupos = Object.keys(limites).map((tipo) => {
      const lista = encontrados.filter((item) => item.tipo === tipo).sort((a,b) => rank(a) - rank(b) || Boolean(b.mapa) - Boolean(a.mapa) || a.titulo.localeCompare(b.titulo,'es'));
      return [tipo,lista.slice(0,limites[tipo]),lista.length];
    }).filter(([,lista]) => lista.length);
    opciones = grupos.flatMap(([,lista]) => lista);
    activa = -1;
    const cargando = !datos.catalogo || !datos.radio || !datos.personajes;
    caja.innerHTML = grupos.length ? grupos.map(([tipo,lista,total]) => `<div role="group" aria-label="${nombres[tipo]}" class="resultado-grupo">
      <p class="resultado-titulo" aria-hidden="true">${nombres[tipo]}<span>${total > lista.length ? `${lista.length} de ${total}` : total}</span></p>
      ${lista.map((item) => {
        const i = opciones.indexOf(item);
        return `<div role="option" id="opcion-${i}" class="resultado" data-opcion="${i}" aria-selected="false" style="--accent:${item.color}">
          <span class="resultado-icono">${icon(item.icono)}</span><span class="resultado-texto"><strong>${resaltar(item.titulo,consultas)}</strong><small>${escapeText(item.sub)}</small></span>${icon('chevron-right')}</div>`;
      }).join('')}</div>`).join('') + (cargando ? '<p class="resultado-nota">Cargando armas, vehículos, canciones y personajes…</p>' : '')
      : `<p class="resultado-vacio">${cargando ? 'Buscando en todos los catálogos…' : `No hay resultados para «${escapeText(campo.value.trim())}» con los filtros actuales.`}</p>`;
    caja.hidden = false;
    campo.setAttribute('aria-expanded','true');
    campo.removeAttribute('aria-activedescendant');
    estadoBusqueda.textContent = grupos.length ? `${opciones.length} resultados.` : 'Sin resultados.';
    const misma = previa ? opciones.findIndex((item) => item.tipo === previa.tipo && item.ref === previa.ref && item.titulo === previa.titulo) : -1;
    if (misma >= 0) marcar(misma);
  }

  // Resalta lo primero que coincide: el nombre del sitio en la forma que trae
  // el título («Key Lento» al buscar «Cayo Lento») o, si no, la primera
  // palabra buscada. Cada letra se normaliza por separado para volver a su
  // sitio del título (las tildes y el «·» no descuadran el resaltado).
  function resaltar(texto,consultas) {
    let plano = '';
    const sitio = [];
    let desde = 0;
    for (const letra of texto) {
      const parte = letra.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[’']/g,"'");
      for (let i = 0; i < parte.length; i++) sitio.push([desde,desde + letra.length]);
      desde += letra.length;
      plano += parte;
    }
    for (const trozo of [...consultas.flatMap((variante) => variante.formas),consultas[0].palabras[0]].filter(Boolean)) {
      const at = plano.indexOf(trozo);
      if (at < 0) continue;
      const [inicio,fin] = [sitio[at][0],sitio[at + trozo.length - 1][1]];
      return `${escapeText(texto.slice(0,inicio))}<mark>${escapeText(texto.slice(inicio,fin))}</mark>${escapeText(texto.slice(fin))}`;
    }
    return escapeText(texto);
  }

  function cerrar() {
    caja.hidden = true;
    caja.innerHTML = '';
    opciones = [];
    activa = -1;
    campo.setAttribute('aria-expanded','false');
    campo.removeAttribute('aria-activedescendant');
  }

  function marcar(i) {
    activa = i;
    for (const node of caja.querySelectorAll('[role="option"]')) node.setAttribute('aria-selected',String(Number(node.dataset.opcion) === i));
    const node = el(`#opcion-${i}`,caja);
    if (node) {
      campo.setAttribute('aria-activedescendant',node.id);
      node.scrollIntoView({block:'nearest'});
    }
  }

  function abrir(item) {
    if (!item) return;
    cerrar();
    if (item.tipo === 'ficha' || item.mapa) ctx.openOnMap(item.mapa ?? item.ref);
    else if (item.tipo === 'arma' || item.tipo === 'vehiculo') abrirCatalogo(item.tipo === 'arma' ? 'armas' : 'vehiculos',item.ref,item.titulo);
    else if (item.tipo === 'emisora' || item.tipo === 'cancion') {
      location.hash = '#emisoras';
      cargar('radio').then(() => abrirEmisora(item.ref,item.cancion ?? ''));
    } else if (item.tipo === 'personaje') {
      location.hash = '#personajes';
      cargar('personajes').then(() => {
        renderPersonajes();
        requestAnimationFrame(() => {
          const card = document.getElementById('persona-' + item.ref);
          card?.scrollIntoView({block:'center',behavior:ctx.reduceMotion.matches ? 'instant' : 'smooth'});
          card?.focus({preventScroll:true});
          card?.classList.add('is-destacado');
          setTimeout(() => card?.classList.remove('is-destacado'),1800);
        });
      });
    }
  }

  function cargarTodo() {
    return Promise.all(['catalogo','radio','personajes'].map(cargar)).then(() => ctx.catalogoCargado()).then(() => {
      cifras();
      if (ultimo) buscar();
    });
  }

  campo.addEventListener('focus',() => { cargarTodo(); },{once:true});
  campo.addEventListener('input',() => {
    cargarTodo();
    buscar();
  });
  campo.addEventListener('keydown',(event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (caja.hidden) buscar();
      if (!opciones.length) return;
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      marcar((activa + step + opciones.length) % opciones.length);
    } else if (event.key === 'Enter') {
      if (activa >= 0) {
        event.preventDefault();
        abrir(opciones[activa]);
      } else if (opciones.length) {
        event.preventDefault();
        abrir(opciones[0]);
      }
    } else if (event.key === 'Escape') {
      if (!caja.hidden) {
        event.preventDefault();
        event.stopPropagation();
        cerrar();
      } else campo.value = '';
    }
  });
  caja.addEventListener('pointerdown',(event) => event.preventDefault());
  caja.addEventListener('click',(event) => {
    const node = event.target.closest('[data-opcion]');
    if (node) abrir(opciones[Number(node.dataset.opcion)]);
  });
  campo.addEventListener('blur',() => setTimeout(() => { if (document.activeElement !== campo) cerrar(); },120));
  document.addEventListener('click',(event) => {
    const chip = event.target.closest('[data-busqueda]');
    if (!chip) return;
    campo.value = chip.dataset.busqueda;
    campo.focus();
    cargarTodo();
    buscar();
  });

  function enfocarBuscador() {
    campo.focus({preventScroll:true});
    campo.scrollIntoView({block:'center',behavior:'instant'});
  }

  // ---------------------------------------------------------------- Catálogos
  function abrirCatalogo(nombre,id,titulo) {
    const st = estado[nombre];
    st.q = titulo ?? '';
    st.clase = '';
    st.tipo = '';
    st.mapa = false;
    const mostrar = () => {
      st.foco = id ?? null;
      cargar('catalogo').then(() => {
        renderCatalogo(nombre,true);
        requestAnimationFrame(() => {
          const card = id && document.getElementById('item-' + id);
          if (card) {
            card.scrollIntoView({block:'center',behavior:ctx.reduceMotion.matches ? 'instant' : 'smooth'});
            card.focus({preventScroll:true});
          }
        });
      });
    };
    // Desde otra vista, la tarjeta se marca y se enfoca cuando la vista ya está
    // puesta (atlas:view): al ponerla se repinta la lista y se perdería el foco.
    if (document.documentElement.dataset.page !== nombre) {
      addEventListener('atlas:view',mostrar,{once:true});
      if (location.hash !== '#' + nombre) location.hash = '#' + nombre;
    } else mostrar();
  }

  const config = {
    armas:{
      lista:() => datos.catalogo.armas,
      tipos:[['','Todas'],['normal','De tienda y mundo'],['unica','Variantes únicas']],
      placeholder:'Busca un arma: Kozlov, escopeta, 556…',
      icono:'target',
      tipoTexto:(item) => item.tipo === 'unica' ? 'Variante única' : 'Arma',
      nota:'Datos de PowerPyx, GTABase y Dexerto cruzados entre sí (consulta del 14/12/2026). Nada es oficial de Rockstar. Para el 100 % basta desbloquear 50 de las 66 armas normales. Precios en dólares del juego.'
    },
    vehiculos:{
      lista:() => datos.catalogo.vehiculos,
      tipos:[['','Todos'],['destacado','Destacados'],['base','Modelos base']],
      placeholder:'Busca un vehículo: Infernus, Banshee, Squalo…',
      icono:'car',
      tipoTexto:(item) => item.tipo === 'destacado' ? 'Destacado' : 'Modelo base',
      nota:'Datos de PowerPyx y Dexerto (consulta del 14/12/2026). Para el 100 % hay que escanear con WAiNK o conducir 200 de los 277 modelos base; los destacados no cuentan. Nada es oficial de Rockstar.'
    }
  };

  function renderCatalogo(nombre, rehacer = false) {
    const section = document.getElementById(nombre);
    const cuerpo = el('[data-catalogo-cuerpo]',section);
    if (!datos.catalogo) {
      cargar('catalogo').then(() => ctx.catalogoCargado()).then(() => renderCatalogo(nombre,true));
      return;
    }
    const cfg = config[nombre];
    const st = estado[nombre];
    if (rehacer || !el('.catalogo-herramientas',cuerpo)) {
      cuerpo.innerHTML = `<div class="catalogo-herramientas">
        <label class="search"><span>${icon('search')}</span><input type="search" data-cat-buscar placeholder="${cfg.placeholder}" aria-label="Buscar en ${nombre === 'armas' ? 'armas' : 'vehículos'}" autocomplete="off" value="${escapeText(st.q)}"></label>
        <div class="segmented" role="group" aria-label="Tipo">${cfg.tipos.map(([valor,texto]) => `<button type="button" data-cat-tipo="${valor}" aria-pressed="${st.tipo === valor}">${texto}</button>`).join('')}</div>
        <label class="panel-check"><input type="checkbox" data-cat-mapa ${st.mapa ? 'checked' : ''}> Solo con ubicación en el mapa</label>
      </div>
      <div class="chips-clase" role="group" aria-label="Clase" data-cat-clases></div>
      <p class="catalogo-recuento" role="status" aria-live="polite" data-cat-recuento></p>
      <div data-cat-ocultos></div>
      <ul class="catalogo-lista" data-cat-lista></ul>
      <div class="catalogo-pie"><button type="button" class="outline" data-cat-mas hidden>Mostrar más</button></div>
      ${nombre === 'armas' ? armeriasMarkup() : aeronavesMarkup()}
      <p class="section-note">${cfg.nota}</p>`;
    }
    pintarLista(nombre);
  }

  function filtrar(nombre) {
    const cfg = config[nombre];
    const st = estado[nombre];
    const consultas = variantes(normal(st.q));
    const base = cfg.lista().filter((item) => (!st.tipo || item.tipo === st.tipo) && (!st.mapa || (item.ficha && ctx.fichaVisible(item.ficha))) &&
      coincide(normal(`${item.nombre} ${item.clase} ${item.detalle}`),consultas));
    // Primero lo que tiene ubicación (destacados y variantes únicas), luego el resto.
    const peso = (item) => item.ficha ? 0 : 1;
    return {base,lista:base.filter((item) => (!st.clase || item.clase === st.clase) && visible(item)).sort((a,b) => peso(a) - peso(b))};
  }

  function pintarLista(nombre) {
    const section = document.getElementById(nombre);
    const cfg = config[nombre];
    const st = estado[nombre];
    const {base,lista} = filtrar(nombre);
    const clases = new Map();
    for (const item of base) if (visible(item)) clases.set(item.clase,(clases.get(item.clase) ?? 0) + 1);
    const orden = [...clases].sort((a,b) => b[1] - a[1]);
    const todas = [...new Set(cfg.lista().map((item) => item.clase))];
    el('[data-cat-clases]',section).innerHTML = `<button type="button" class="chip" data-cat-clase="" aria-pressed="${!st.clase}">Todas <span>${fmt.format([...clases.values()].reduce((a,b) => a + b,0))}</span></button>` +
      orden.map(([clase,n]) => `<button type="button" class="chip" data-cat-clase="${escapeText(clase)}" aria-pressed="${st.clase === clase}" style="--accent:${colorClase[todas.indexOf(clase) % colorClase.length]}">${escapeText(clase)} <span>${n}</span></button>`).join('');
    el('[data-cat-recuento]',section).textContent = `${fmt.format(lista.length)} ${nombre === 'armas' ? (lista.length === 1 ? 'arma' : 'armas') : (lista.length === 1 ? 'vehículo' : 'vehículos')}${st.q ? ` para «${st.q}»` : ''}`;
    el('[data-cat-ocultos]',section).innerHTML = ocultos(base.filter((item) => !st.clase || item.clase === st.clase));
    if (st.foco) {
      const at = lista.findIndex((item) => item.id === st.foco);
      if (at >= st.limite) st.limite = at + 12;
    }
    const mostrar = lista.slice(0,st.limite);
    el('[data-cat-lista]',section).innerHTML = mostrar.length ? mostrar.map((item) => {
      const color = colorClase[todas.indexOf(item.clase) % colorClase.length];
      const enMapa = item.ficha && ctx.fichaVisible(item.ficha);
      return `<li class="item-card${item.id === st.foco ? ' is-destacado' : ''}" id="item-${item.id}" tabindex="-1" style="--accent:${color}">
        <div class="item-top"><span class="item-icono">${icon(cfg.icono)}</span><div class="item-nombre"><h3>${escapeText(item.nombre)}</h3><p>${escapeText(item.clase)} · ${cfg.tipoTexto(item)}</p></div>${item.precio ? `<span class="item-precio">${escapeText(item.precio)}</span>` : ''}</div>
        ${item.detalle ? `<p class="item-detalle">${escapeText(item.detalle)}</p>` : ''}
        <div class="evidence-line">${confianza(item)}${badges(item)}</div>
        <div class="item-acciones">${enMapa ? `<button type="button" class="minor" data-point="${item.ficha}">${icon('pin')} Ver en el mapa</button>` : item.ficha ? '' : `<span class="item-sin-mapa">${item.unaFuente && item.tipo === 'destacado' ? 'Sin punto en el mapa hasta verificarlo' : 'Sin ubicación fija'}</span>`}${enlaces(item.fuentes)}</div>
      </li>`;
    }).join('') : `<li class="empty-state">${icon('search')}<p>No hay resultados con estos filtros.</p><p class="empty-hint">Prueba con otra palabra, otra clase o activa los spoilers.</p></li>`;
    const mas = el('[data-cat-mas]',section);
    mas.hidden = lista.length <= st.limite;
    mas.textContent = `Mostrar más (${fmt.format(lista.length - mostrar.length)} restantes)`;
    st.foco = null;
  }

  function armeriasMarkup() {
    const filas = datos.catalogo.armerias;
    return `<details class="catalogo-extra"><summary>${icon('armeria')} Armerías y su variante exclusiva <span>${filas.length}</span></summary>
      <ul class="armerias">${filas.map((tienda) => {
        const enMapa = tienda.ficha && ctx.fichaVisible(tienda.ficha);
        return `<li><div><strong>${escapeText(tienda.nombre)}</strong><small>${escapeText(tienda.inventario)} · ${escapeText(tienda.zona)}</small>${tienda.exclusiva ? `<span>Vende: ${escapeText(tienda.exclusiva)}</span>` : ''}</div>
        ${enMapa ? `<button type="button" class="minor" data-point="${tienda.ficha}">${icon('pin')} Mapa</button>` : ''}</li>`;
      }).join('')}</ul>
      <p class="section-note">Solo las armerías «Expanded» venden ametralladoras, fusiles de precisión, lanzagranadas y lanzacohetes. Fuentes: ${enlaces([['PowerPyx · Ammu-Nation','https://www.powerpyx.com/gta-6-all-ammu-nation-gun-stores-locations/']])}</p>
      <h4>Equipo y objetos</h4><ul class="equipo">${datos.catalogo.equipo.map((item) => `<li><strong>${escapeText(item.nombre)}</strong> ${escapeText(item.detalle)} ${item.unaFuente ? '<span class="trust-badge" data-trust="single">1 fuente</span>' : ''}</li>`).join('')}</ul></details>`;
  }

  function aeronavesMarkup() {
    const puntos = ctx.entries.filter((entry) => entry.type === 'vehicle' && entry.subtype === 'Aeronaves' && ctx.visible(entry));
    if (!puntos.length) return '';
    return `<details class="catalogo-extra"><summary>${icon('plane')} Dónde coger aviones y helicópteros <span>${puntos.length}</span></summary>
      <ul class="armerias">${puntos.map((entry) => `<li><div><strong>${escapeText(entry.rawTitle ?? entry.title)}</strong><small>${escapeText(entry.region)}</small><span>${escapeText(entry.rawBody ?? entry.body)}</span></div><button type="button" class="minor" data-point="${entry.id}">${icon('pin')} Mapa</button></li>`).join('')}</ul></details>`;
  }

  for (const nombre of ['armas','vehiculos']) {
    const section = document.getElementById(nombre);
    section.addEventListener('input',(event) => {
      if (!event.target.matches('[data-cat-buscar]')) return;
      estado[nombre].q = event.target.value;
      estado[nombre].limite = 60;
      pintarLista(nombre);
    });
    section.addEventListener('change',(event) => {
      if (!event.target.matches('[data-cat-mapa]')) return;
      estado[nombre].mapa = event.target.checked;
      pintarLista(nombre);
    });
    section.addEventListener('click',(event) => {
      const tipo = event.target.closest('[data-cat-tipo]');
      const clase = event.target.closest('[data-cat-clase]');
      const mas = event.target.closest('[data-cat-mas]');
      if (tipo) {
        estado[nombre].tipo = tipo.dataset.catTipo;
        estado[nombre].clase = '';
        estado[nombre].limite = 60;
        for (const node of section.querySelectorAll('[data-cat-tipo]')) node.setAttribute('aria-pressed',String(node === tipo));
        pintarLista(nombre);
      } else if (clase) {
        estado[nombre].clase = clase.dataset.catClase;
        estado[nombre].limite = 60;
        pintarLista(nombre);
        el(`[data-cat-clase="${CSS.escape(clase.dataset.catClase)}"]`,section)?.focus({preventScroll:true});
      } else if (mas) {
        const antes = estado[nombre].limite;
        estado[nombre].limite += 60;
        pintarLista(nombre);
        section.querySelectorAll('.item-card')[antes]?.focus({preventScroll:true});
      }
    });
  }

  // ---------------------------------------------------------------- Emisoras
  const tono = (texto) => [...texto].reduce((sum,char) => (sum * 31 + char.charCodeAt(0)) % 360,7);
  function discoArte(emisora) {
    const hue = tono(emisora.id);
    const iniciales = emisora.nombre.replace(/^(The|Radio)\s+/i,'').split(/[\s-]+/).filter((word) => /^[\p{L}\d]/u.test(word)).slice(0,2).map((word) => word[0]).join('').toUpperCase();
    return `<svg class="disco" viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="d-${emisora.id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 85% 62%)"/><stop offset="1" stop-color="hsl(${(hue + 70) % 360} 80% 45%)"/></linearGradient></defs>
      <circle cx="60" cy="60" r="56" fill="#0b0d16"/><circle cx="60" cy="60" r="56" fill="none" stroke="url(#d-${emisora.id})" stroke-width="3"/>
      ${[46,38,30].map((r) => `<circle cx="60" cy="60" r="${r}" fill="none" stroke="#ffffff" stroke-opacity=".08"/>`).join('')}
      <circle cx="60" cy="60" r="28" fill="url(#d-${emisora.id})"/>
      <text x="60" y="68" text-anchor="middle" font-family="Space, Inter, sans-serif" font-weight="700" font-size="${iniciales.length > 1 ? 22 : 26}" fill="#0b0d16">${escapeText(iniciales)}</text></svg>`;
  }

  function renderEmisoras() {
    const cuerpo = el('#emisoras-cuerpo');
    if (!datos.radio) {
      cargar('radio').then(() => { renderEmisoras(); cifras(); });
      return;
    }
    const todas = datos.radio.emisoras;
    const lista = todas.filter(visible);
    cuerpo.innerHTML = `${ocultos(todas)}<ul class="emisoras-grid">${lista.map((emisora) => `<li><button type="button" class="emisora" data-emisora="${emisora.id}" aria-haspopup="dialog" style="--hue:${tono(emisora.id)}">
        ${discoArte(emisora)}<span class="emisora-texto"><strong>${escapeText(emisora.nombre)}</strong><small>${escapeText(emisora.genero)}</small>
        <span class="emisora-meta">${emisora.canciones.length ? `${emisora.canciones.length} temas verificados` : emisora.hablada ? 'Radio hablada' : 'Lista en las fuentes'}${emisora.secreta ? ' · secreta' : ''}${emisora.album ? ' · álbum' : ''}</span></span></button></li>`).join('')}</ul>
      <p class="section-note">${datos.radio.notaSeleccion}: en cada emisora solo mostramos los temas que coinciden en la muestra de Dexerto y en la lista de GTABase. La lista completa está enlazada en las fuentes de cada emisora. Sin audio: escúchalas en el juego. No incluimos rumores ni frecuencias sin confirmar.</p>`;
  }

  const dialogo = el('#emisora-dialog');
  let disparador;
  function abrirEmisora(id, filtro = '') {
    const emisora = datos.radio?.emisoras.find((item) => item.id === id);
    if (!emisora || !visible(emisora)) return;
    estado.emisoras = {abierta:id,q:filtro};
    disparador = document.activeElement;
    dialogo.innerHTML = `<header class="dialog-heading emisora-cabecera" style="--hue:${tono(emisora.id)}">${discoArte(emisora)}<div><p class="emisora-genero">${escapeText(emisora.genero)}</p><h2 id="emisora-title">${escapeText(emisora.nombre)}</h2></div>
        <button type="button" class="icon-button" data-close-dialog aria-label="Cerrar emisora">${icon('x')}</button></header>
      <dl class="emisora-datos">${emisora.presentadores ? `<dt>Presentan</dt><dd>${escapeText(emisora.presentadores)}</dd>` : ''}${emisora.como ? `<dt>Cómo se escucha</dt><dd>${escapeText(emisora.como)}</dd>` : ''}</dl>
      <div class="evidence-line">${confianza(emisora)}${badges(emisora)}</div>
      ${emisora.canciones.length ? `<p class="seleccion-nota">${icon('check')} ${datos.radio.notaSeleccion} · ${emisora.canciones.length} temas</p>
      <label class="search"><span>${icon('search')}</span><input type="search" data-cancion-buscar placeholder="Buscar artista o canción" aria-label="Buscar en ${escapeText(emisora.nombre)}" autocomplete="off" value="${escapeText(filtro)}"></label>
      <p class="catalogo-recuento" role="status" aria-live="polite" data-cancion-recuento></p><ol class="canciones" data-canciones></ol>`
        : `<p class="empty-hint">${emisora.hablada ? 'Radio hablada: no tiene lista de canciones.' : 'Todavía no hay temas confirmados en dos fuentes. Consulta la lista en las fuentes.'}</p>`}
      <p class="section-note">${emisora.hablada ? '' : 'Lista completa: '}${enlaces(emisora.fuentes)}</p>`;
    pintarCanciones();
    dialogo.showModal();
    (el('[data-cancion-buscar]',dialogo) ?? el('[data-close-dialog]',dialogo)).focus();
  }

  function pintarCanciones() {
    const lista = el('[data-canciones]',dialogo);
    if (!lista) return;
    const emisora = datos.radio.emisoras.find((item) => item.id === estado.emisoras.abierta);
    const tokens = normal(estado.emisoras.q).split(/\s+/).filter(Boolean);
    const canciones = emisora.canciones.filter(([artista,titulo]) => tokens.every((token) => normal(`${artista} ${titulo}`).includes(token)));
    lista.innerHTML = canciones.map(([artista,titulo,anio]) => `<li><span class="cancion-titulo">${escapeText(titulo)}</span><span class="cancion-artista">${escapeText(artista)}</span>${anio ? `<span class="cancion-anio">${anio}</span>` : ''}</li>`).join('') || '<li class="empty-hint">Ninguna canción coincide.</li>';
    el('[data-cancion-recuento]',dialogo).textContent = `${canciones.length} de ${emisora.canciones.length} canciones`;
  }

  dialogo.addEventListener('input',(event) => {
    if (!event.target.matches('[data-cancion-buscar]')) return;
    estado.emisoras.q = event.target.value;
    pintarCanciones();
  });
  dialogo.addEventListener('click',(event) => { if (event.target === dialogo) dialogo.close(); });
  dialogo.addEventListener('close',() => {
    estado.emisoras.abierta = null;
    (disparador?.isConnected ? disparador : el(`[data-emisora]`))?.focus({preventScroll:true});
  });
  el('#emisoras').addEventListener('click',(event) => {
    const boton = event.target.closest('[data-emisora]');
    if (boton) abrirEmisora(boton.dataset.emisora);
  });

  // ---------------------------------------------------------------- Personajes
  const clave = 'gta6espa-atlas:niveles';
  const leerNiveles = () => { try { return JSON.parse(localStorage.getItem(clave)) ?? {}; } catch { return {}; } };
  let niveles = leerNiveles();

  function retrato(persona) {
    return `<svg class="retrato" viewBox="0 0 160 160" aria-hidden="true"><defs><linearGradient id="r-${persona.id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${persona.color}"/><stop offset="1" stop-color="#2a1c4a"/></linearGradient>
      <clipPath id="rc-${persona.id}"><rect width="160" height="160" rx="28"/></clipPath></defs>
      <g clip-path="url(#rc-${persona.id})"><rect width="160" height="160" fill="#12142a"/><circle cx="118" cy="44" r="30" fill="url(#r-${persona.id})" opacity=".9"/>
      ${[0,1,2,3].map((i) => `<path d="M-10 ${112 + i * 12} Q 40 ${100 + i * 12} 80 ${112 + i * 12} T 170 ${112 + i * 12}" fill="none" stroke="${persona.color}" stroke-opacity="${.5 - i * .1}" stroke-width="3"/>`).join('')}
      <path d="M22 150 C30 112 50 92 66 86 M66 86 C56 80 40 82 30 90 M66 86 C64 74 54 64 40 62 M66 86 C74 76 88 72 100 76" fill="none" stroke="#0b0d16" stroke-width="4" stroke-linecap="round" opacity=".55"/></g>
      <text x="80" y="98" text-anchor="middle" font-family="Space, Inter, sans-serif" font-weight="700" font-size="54" fill="#ffffff" letter-spacing="-2">${persona.iniciales}</text></svg>`;
  }

  function barra(persona, atributo) {
    const actual = niveles[persona.id]?.[atributo.id] ?? 0;
    return `<div class="atributo" style="--accent:${atributo.color}">
      <div class="atributo-cabeza"><span class="atributo-icono">${icon({fuerza:'heart',cardio:'bolt',focus:'focus'}[atributo.id])}</span><strong>${atributo.nombre}</strong><small>${atributo.efecto}</small></div>
      <div class="niveles" role="group" aria-label="${atributo.nombre} de ${persona.nombre}: marca tu nivel actual (de 1 a ${atributo.niveles})">
        ${Array.from({length:atributo.niveles},(_,i) => `<button type="button" class="nivel" data-nivel="${persona.id}:${atributo.id}:${i + 1}" aria-pressed="${i < actual}" aria-label="Nivel ${i + 1}"></button>`).join('')}
        <span class="nivel-texto">${actual ? `Nivel ${actual} de ${atributo.niveles}` : `${atributo.niveles} niveles`}</span>
      </div></div>`;
  }

  function renderPersonajes() {
    const cuerpo = el('#personajes-cuerpo');
    if (!datos.personajes) {
      cargar('personajes').then(() => { renderPersonajes(); cifras(); });
      return;
    }
    const {protagonistas,atributos,reglas,mejoras,fuentesMejoras,fuentesArmasPropias,personajes} = datos.personajes;
    const fila = ([titulo,texto,capitulo,adulto,fuentes,unaFuente]) => ({titulo,texto,capitulo,adulto:Boolean(adulto),fuentes,unaFuente:Boolean(unaFuente)});
    const reglasVisibles = reglas.map(fila);
    const mejorasLista = mejoras.map(([nombre,efecto,capitulo,adulto]) => ({nombre,efecto,capitulo,adulto:Boolean(adulto)}));
    const st = estado.personajes;
    const regiones = [...new Set(personajes.filter(visible).map((persona) => persona.region.split(' (')[0]))];
    const tokens = normal(st.q).split(/\s+/).filter(Boolean);
    const gente = personajes.filter((persona) => (!st.region || persona.region.startsWith(st.region)) && tokens.every((token) => normal(`${persona.nombre} ${persona.rol} ${persona.region}`).includes(token)));
    const visibles = gente.filter(visible);
    cuerpo.innerHTML = `<div class="protagonistas">${protagonistas.map((persona) => `<article class="protagonista" id="persona-${persona.id}" tabindex="-1" style="--accent:${persona.color}">
        <div class="protagonista-arte">${retrato(persona)}<span class="protagonista-nota">Ilustración propia · sin fotos de los protagonistas</span></div>
        <div class="protagonista-cuerpo"><p class="kicker"><span></span> Protagonista</p><h3>${persona.nombre}</h3><p>${escapeText(persona.resumen)}</p>
          <p class="item-fuentes-linea">${enlaces(persona.fuentesResumen)}</p>
          <div class="atributos">${atributos.map((atributo) => barra(persona,atributo)).join('')}</div>
          <p class="atributos-ayuda">Toca los segmentos para apuntar tu nivel: se guarda solo en este dispositivo.</p>
          <h4>Armas propias</h4><ul class="armas-propias">${persona.armas.map((arma) => `<li>${icon('target')} ${escapeText(arma)}</li>`).join('')}</ul>
          ${persona.extra.map(([texto,capitulo,fuentes,unaFuente]) => ({texto,capitulo,fuentes,unaFuente:Boolean(unaFuente),adulto:false})).filter(visible).map((item) => `<p class="protagonista-extra">${escapeText(item.texto)} ${item.unaFuente ? '<span class="trust-badge" data-trust="single">1 fuente</span>' : ''}</p>`).join('')}
        </div></article>`).join('')}</div>
      <p class="section-note">Armas propias: solo con la Ultimate Edition. ${enlaces(fuentesArmasPropias)}</p>
      <section class="como-subir" aria-labelledby="como-subir-title"><h3 id="como-subir-title">Cómo se suben los atributos</h3>
        <div class="como-grid">${atributos.map((atributo) => `<article class="como-card" style="--accent:${atributo.color}"><span class="atributo-icono">${icon({fuerza:'heart',cardio:'bolt',focus:'focus'}[atributo.id])}</span><h4>${atributo.nombre}</h4><p class="como-efecto">${atributo.efecto}</p><p>${escapeText(atributo.mejora)}</p></article>`).join('')}</div>
        <p class="section-note">${enlaces(atributos[0].fuentes)}</p>
        <div class="reglas">${reglasVisibles.filter(visible).map((regla) => `<article class="regla"><h4>${escapeText(regla.titulo)}</h4><p>${escapeText(regla.texto)}</p><div class="evidence-line">${regla.unaFuente ? '<span class="trust-badge" data-trust="single">Pendiente de verificación · 1 fuente</span>' : ''}${badges(regla)}</div>${enlaces(regla.fuentes)}</article>`).join('')}</div>
        ${ocultos(reglasVisibles)}
        <h4 class="mejoras-titulo">Mejoras permanentes</h4>
        <ul class="mejoras">${mejorasLista.filter(visible).map((mejora) => `<li><strong>${escapeText(mejora.nombre)}</strong><span>${escapeText(mejora.efecto)}</span>${badges(mejora)}</li>`).join('')}</ul>
        ${ocultos(mejorasLista)}<p class="section-note">${enlaces(fuentesMejoras)}</p>
      </section>
      <section class="reparto" aria-labelledby="reparto-title"><div class="reparto-cabeza"><h3 id="reparto-title">Personajes de la historia</h3><p>Solo quién es cada uno, sin escenas. Los de capítulos posteriores se ocultan con «Sin spoilers».</p></div>
        <div class="catalogo-herramientas"><label class="search"><span>${icon('search')}</span><input type="search" data-persona-buscar placeholder="Busca un personaje" aria-label="Buscar personajes" autocomplete="off" value="${escapeText(st.q)}"></label></div>
        <div class="chips-clase" role="group" aria-label="Región"><button type="button" class="chip" data-persona-region="" aria-pressed="${!st.region}">Todas</button>${regiones.map((nombre) => `<button type="button" class="chip" data-persona-region="${escapeText(nombre)}" aria-pressed="${st.region === nombre}">${escapeText(nombre)}</button>`).join('')}</div>
        ${ocultos(gente)}
        <ul class="reparto-grid">${visibles.map((persona) => {
          const image = persona.foto && medios?.persona(persona.foto);
          return `<li class="persona-card" id="persona-${persona.id}" tabindex="-1">
            <div class="persona-avatar">${image ? foto(image,{sizes:'(max-width: 760px) 40vw, 220px',alt:''}) : `<span class="persona-iniciales" style="--hue:${tono(persona.id)}">${escapeText(persona.nombre.replace(/[«»()]/g,'').split(/\s+/).filter((word) => /^\p{Lu}/u.test(word)).slice(0,2).map((word) => word[0]).join(''))}</span>`}</div>
            <div class="persona-texto"><h4>${escapeText(persona.nombre)}</h4><p class="persona-region">${icon('pin')} ${escapeText(persona.region)}</p><p>${escapeText(persona.rol)}</p>
            <div class="evidence-line">${persona.oficial ? '<span class="trust-badge" data-trust="official">Presentado por Rockstar Games</span>' : confianza(persona)}${badges(persona)}</div>${enlaces(persona.fuentes)}</div></li>`;
        }).join('') || `<li class="empty-state">${icon('users')}<p>No hay personajes visibles con estos filtros.</p></li>`}</ul>
      </section>`;
  }

  const personasSection = el('#personajes');
  personasSection.addEventListener('click',(event) => {
    const nivel = event.target.closest('[data-nivel]');
    const region = event.target.closest('[data-persona-region]');
    if (nivel) {
      const [persona,atributo,valor] = nivel.dataset.nivel.split(':');
      niveles[persona] ??= {};
      niveles[persona][atributo] = niveles[persona][atributo] === Number(valor) ? Number(valor) - 1 : Number(valor);
      try { localStorage.setItem(clave,JSON.stringify(niveles)); } catch { /* sin almacenamiento: vale para esta visita */ }
      renderPersonajes();
      el(`[data-nivel="${nivel.dataset.nivel}"]`)?.focus({preventScroll:true});
    } else if (region) {
      estado.personajes.region = region.dataset.personaRegion;
      renderPersonajes();
      el(`[data-persona-region="${CSS.escape(region.dataset.personaRegion)}"]`)?.focus({preventScroll:true});
    }
  });
  personasSection.addEventListener('input',(event) => {
    if (!event.target.matches('[data-persona-buscar]')) return;
    estado.personajes.q = event.target.value;
    const at = event.target.selectionStart;
    renderPersonajes();
    const nuevo = el('[data-persona-buscar]',personasSection);
    nuevo.focus();
    nuevo.setSelectionRange(at,at);
  });

  // ---------------------------------------------------------------- Vista activa
  // La animación de entrada de las tarjetas solo se ve la primera vez que se
  // abre cada vista; luego buscar, filtrar o marcar niveles repinta sin animar.
  const vistasVistas = new Set();
  function animarEntrada(page) {
    const section = document.getElementById(page);
    if (!section || vistasVistas.has(page)) return;
    vistasVistas.add(page);
    section.classList.add('entrando');
    setTimeout(() => section.classList.remove('entrando'),900);
  }
  function renderVista() {
    const page = document.documentElement.dataset.page;
    if (['armas','vehiculos','emisoras','personajes'].includes(page)) animarEntrada(page);
    if (page === 'armas' || page === 'vehiculos') renderCatalogo(page);
    else if (page === 'emisoras') renderEmisoras();
    else if (page === 'personajes') renderPersonajes();
  }
  // app.js avisa al cambiar de vista (con o sin View Transitions).
  addEventListener('atlas:view',renderVista);
  renderVista();
  cifras();

  return {
    cifras,
    fotos:fotosInicio,
    enfocarBuscador,
    cargarMapa:() => cargar('catalogo'),
    cargarTodo,
    // Abre la tarjeta de un arma o un vehículo (enlaces antiguos sin punto en el mapa).
    abrir:abrirCatalogo,
    // Tras cambiar «Sin spoilers» o «+18»: rehace lo que esté a la vista.
    contenidoCambiado() {
      cifras();
      renderVista();
      if (!caja.hidden) buscar();
      if (dialogo.open) {
        const id = estado.emisoras.abierta;
        const emisora = datos.radio?.emisoras.find((item) => item.id === id);
        if (!emisora || !visible(emisora)) dialogo.close();
      }
    }
  };
}
