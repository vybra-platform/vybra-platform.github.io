import { OPCIONES, ESTADOS, CIUDADES, validarInscripcion, VERSION_CONDICIONES, VERSION_PRIVACIDAD, PARAMETROS_PROCEDENCIA, limpiarProcedencia, normalizarPais, PAISES_CON_ESTADO } from './reglas.js';
import { api, nuevaClave, esc, $, $$, API_BASE } from './api.js';

const form = $('#form');
const steps = $$('.step');
const TOTAL = 3; // Tú · Tu contenido · Confirmar (decisión de Luci y Gaby, 10/11/2026)
let actual = 0;
let enviando = false;
const params = new URLSearchParams(location.search);

// La página se abre arriba (antes se desplazaba 200 px fijos y cortaba el titular).
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

// Portada: alternativa A (por defecto) o B (?portada=b), mismo sistema oficial de identidad.
const portada = params.get('portada') === 'b' ? 'b' : 'a';
$('#portada').dataset.portada = portada;
if (portada === 'b') $('#titular').textContent = 'Tu creatividad tiene lugar.';

// Campaña de origen: OPEN CASTING por defecto; ?campana=permanente para el registro continuo.
const campana = params.get('campana') === 'permanente' ? 'Registro permanente' : 'OPEN CASTING';
$('#eyebrow').textContent = campana === 'OPEN CASTING' ? 'OPEN CASTING · INSCRIPCIÓN' : 'VYBRA COMMUNITY · REGISTRO PERMANENTE';

// ---------- Métricas agregadas (solo contadores; ver migrations/009_metricas_formulario.sql) ----------
// Se envía el nombre del evento y la campaña, nada más: ni respuestas, ni identificadores, ni cookies.
// Cada evento cuenta una vez por pestaña (la marca queda en sessionStorage y se borra al cerrarla).
// Si falla, no pasa nada: nunca bloquea ni retrasa la inscripción.
function metrica(evento) {
  try {
    const k = `vybra-metrica-${evento}`;
    if (sessionStorage.getItem(k)) return;
    sessionStorage.setItem(k, '1');
  } catch { /* sin sessionStorage: se cuenta igual */ }
  fetch(`${API_BASE}/api/metricas`, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', 'X-Vybra': '1' }, body: JSON.stringify({ evento, campana }) }).catch(() => {});
}
// ---------- Página rápida: despertar el servidor mientras la persona llena el formulario ----------
// En la copia estática (data-api), la página abre al instante y el servidor puede estar arrancando (Render gratis
// tarda hasta ~1 minuto). Se le avisa apenas se abre la página; al enviar, se espera a que responda.
const ESPERA_MAXIMA_SERVIDOR = 120_000;
let servidorListo = !API_BASE;
let despertando = null;
function despertar() {
  if (servidorListo) return Promise.resolve(true);
  if (despertando) return despertando;
  const limite = Date.now() + ESPERA_MAXIMA_SERVIDOR;
  despertando = (async () => {
    while (Date.now() < limite) {
      try {
        const r = await fetch(`${API_BASE}/salud`, { cache: 'no-store', credentials: 'omit' });
        if (r.ok && (await r.json())?.ok) { servidorListo = true; return true; }
      } catch { /* arrancando: se vuelve a intentar */ }
      await new Promise((res) => setTimeout(res, 3000));
    }
    return false;
  })().finally(() => { despertando = null; });
  return despertando;
}
despertar();
metrica('vista');
$('#form').addEventListener('input', () => metrica('inicio'), { once: true });
// El servidor marca la página con data-registro="abierto" cuando el formulario recibe inscripciones reales.
const MODO_DEMO = document.documentElement.dataset.registro !== 'abierto';
// Al público se le muestra la versión corta («Versión 1.0 · 21/11/2026»); la base guarda el texto completo.
const versionCorta = (v) => { const m = /-(\d+\.\d+) \((\d{2}\/\d{2}\/\d{4})/.exec(v); return m ? `Versión ${m[1]} · ${m[2]}` : v; };
$('#vCond').textContent = versionCorta(VERSION_CONDICIONES);
$('#vPriv').textContent = versionCorta(VERSION_PRIVACIDAD);

for (const el of $$('[data-checks]')) el.innerHTML = OPCIONES[el.dataset.checks].map((v) => `<label class="choice"><input type="checkbox" name="${el.dataset.checks}" value="${esc(v)}"> ${esc(v)}</label>`).join('');
for (const el of $$('[data-radios]')) el.innerHTML = OPCIONES[el.dataset.radios].map((v) => `<label class="choice"><input type="radio" name="${el.dataset.radios}" value="${esc(v)}"> ${esc(v)}</label>`).join('');
$('#dl-paises').innerHTML = ['Venezuela', 'Colombia', 'México', 'España', 'Estados Unidos', 'Panamá', 'Perú', 'Chile', 'Argentina'].map((p) => `<option value="${p}">`).join('');
$('#dl-estados').innerHTML = Object.values(ESTADOS).flat().map((e) => `<option value="${esc(e)}">`).join('');
$('#dl-ciudades').innerHTML = CIUDADES.map((c) => `<option value="${esc(c)}">`).join('');

// ---------- Procedencia de campaña (solo identificadores del enlace; nunca datos personales) ----------
let procedencia = limpiarProcedencia(Object.fromEntries(PARAMETROS_PROCEDENCIA.map((k) => [k, params.get(k)])));

// ---------- Categorías: máximo 3, con aviso (antes la 4.ª se rechazaba en silencio) ----------
const cats = $$('input[name="categorias"]');
const contarCats = (aviso = '') => {
  const n = cats.filter((x) => x.checked).length;
  $('#catCount').textContent = aviso || `${n} de 3 seleccionadas`;
};
cats.forEach((i) => i.addEventListener('change', () => {
  if (cats.filter((x) => x.checked).length > 3) { i.checked = false; return contarCats('Máximo 3: desmarca una para elegir otra.'); }
  contarCats();
}));
// Estado o provincia: el asterisco solo aparece cuando es obligatorio (Venezuela y Colombia).
const marcarEstado = () => { $('#estadoObligatorio').hidden = !PAISES_CON_ESTADO.includes(normalizarPais($('[name="pais"]').value)); };
$('[name="pais"]').addEventListener('input', marcarEstado);
marcarEstado();
const contarChars = () => { $('#chars').textContent = `${$('[name="diferente"]').value.length} / 500 caracteres`; };
$('[name="diferente"]').addEventListener('input', contarChars);

function leer() {
  const fd = new FormData(form);
  const d = {};
  for (const k of new Set(fd.keys())) {
    const vals = fd.getAll(k);
    d[k] = ['categorias', 'formatos', 'herramientas', 'modalidades'].includes(k) ? vals : vals[0];
  }
  for (const k of ['veracidad', 'condiciones', 'privacidad', 'nogarantia', 'novedades', 'datos_ficticios']) d[k] = !!form.elements[k]?.checked;
  d.campana = campana;
  d.procedencia = procedencia;
  return d;
}

// ---------- Borrador temporal ----------
// sessionStorage: solo esta pestaña y este sitio; se borra al cerrar la pestaña, al enviar y a las 2 horas.
// No se guardan las casillas de consentimiento (se vuelven a marcar conscientemente) ni nada fuera del formulario.
const CLAVE_BORRADOR = 'vybra-open-casting-borrador-v2'; // v2: formulario de 3 pasos
const VIDA_BORRADOR = 2 * 3600_000;
const CONSENTIMIENTOS = ['veracidad', 'condiciones', 'privacidad', 'nogarantia', 'novedades', 'datos_ficticios'];
const almacen = (() => { try { const s = window.sessionStorage; s.setItem('vybra-prueba', '1'); s.removeItem('vybra-prueba'); return s; } catch { return null; } })();

function guardarBorrador() {
  if (!almacen || actual >= TOTAL) return;
  const d = leer();
  for (const k of CONSENTIMIENTOS) delete d[k];
  try { almacen.setItem(CLAVE_BORRADOR, JSON.stringify({ t: Date.now(), paso: actual, datos: d })); } catch { /* sin espacio: no pasa nada */ }
}
function borrarBorrador() { try { almacen?.removeItem(CLAVE_BORRADOR); } catch { /* ignorar */ } olvidarClaveEnvio(); }

// ---------- Clave de reintento del envío ----------
// Se crea al primer intento de envío y se conserva (también si se recarga la pestaña) hasta tener una respuesta
// definitiva. Así, si la inscripción llegó pero se perdió la respuesta, volver a enviarla no la duplica.
const CLAVE_ENVIO = 'vybra-open-casting-envio';
let claveEnMemoria = null;
function claveEnvio() {
  let c = claveEnMemoria;
  try { c = c || almacen?.getItem(CLAVE_ENVIO); } catch { /* sin almacenamiento */ }
  if (!c || !/^[A-Za-z0-9_-]{16,100}$/.test(c)) c = nuevaClave();
  claveEnMemoria = c;
  try { almacen?.setItem(CLAVE_ENVIO, c); } catch { /* queda en memoria */ }
  return c;
}
function olvidarClaveEnvio() { claveEnMemoria = null; try { almacen?.removeItem(CLAVE_ENVIO); } catch { /* ignorar */ } }
function restaurarBorrador() {
  let b;
  try { b = JSON.parse(almacen?.getItem(CLAVE_BORRADOR) || 'null'); } catch { b = null; }
  if (!b || typeof b !== 'object' || Date.now() - b.t > VIDA_BORRADOR) { borrarBorrador(); return 0; }
  const d = b.datos || {};
  for (const el of form.elements) {
    if (!el.name || CONSENTIMIENTOS.includes(el.name) || !(el.name in d)) continue;
    const v = d[el.name];
    if (el.type === 'checkbox' || el.type === 'radio') el.checked = Array.isArray(v) ? v.includes(el.value) : v === el.value;
    else el.value = typeof v === 'string' ? v : '';
  }
  if (!Object.keys(procedencia).length) procedencia = limpiarProcedencia(d.procedencia);
  contarCats(); contarChars(); marcarEstado();
  // Si había respuestas en "Cuéntanos más", el bloque se abre para que se vean.
  if ($$('input,textarea', $('#mas')).some((el) => ((el.type === 'checkbox' || el.type === 'radio') ? el.checked : el.value))) $('#mas').open = true;
  $('#borradorAviso').classList.remove('hidden');
  return Math.min(Math.max(Number(b.paso) || 0, 0), TOTAL - 1);
}
let temporizador;
form.addEventListener('input', () => { clearTimeout(temporizador); temporizador = setTimeout(guardarBorrador, 300); });
form.addEventListener('change', guardarBorrador);
$('#borradorDescartar').addEventListener('click', () => { borrarBorrador(); reiniciar(); });

// ---------- Errores accesibles ----------
function limpiarErrores() {
  $$('.has-error').forEach((el) => el.classList.remove('has-error'));
  $$('[aria-invalid]').forEach((el) => { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); });
  $$('.field-error').forEach((el) => el.remove());
  $('#error').classList.add('hidden');
}
function pintarErrores(errores) {
  let primero = null;
  for (const [campo, msg] of Object.entries(errores)) {
    const cont = $(`[data-f="${campo}"]`);
    if (!cont) continue;
    const plegado = cont.closest('details');
    if (plegado) plegado.open = true; // un error dentro de "Cuéntanos más" no puede quedar oculto
    cont.classList.add('has-error');
    const s = document.createElement('span');
    s.className = 'field-error'; s.id = `error-${campo}`; s.textContent = msg;
    cont.appendChild(s);
    const controles = cont.matches('input,textarea') ? [cont] : $$('input,textarea', cont);
    controles.forEach((c) => { c.setAttribute('aria-invalid', 'true'); c.setAttribute('aria-describedby', s.id); });
    if (!primero && controles[0]) primero = controles[0];
  }
  return primero;
}
// Lleva al primer campo con error: lo enfoca y lo centra en pantalla (también en móvil).
function irAlError(campo) {
  if (!campo) return;
  campo.focus({ preventScroll: true });
  (campo.closest('[data-f]') || campo).scrollIntoView({ block: 'center' });
}
const camposDelPaso = (i) => $$('[data-f]', steps[i]).map((el) => el.dataset.f);

// ---------- Navegación entre pasos ----------
// Desplazamiento instantáneo: el suave no siempre se ejecuta en los navegadores internos de Instagram o TikTok.
function irA(elemento) {
  elemento.scrollIntoView({ block: 'start' });
}
function mostrar(i, { desplazar = true } = {}) {
  actual = i;
  if (i === 1) metrica('paso_2');
  if (i === 2) metrica('paso_3');
  steps.forEach((el, n) => el.classList.toggle('active', n === i));
  const paso = Math.min(i + 1, TOTAL);
  $('#bar').style.width = `${(paso / TOTAL) * 100}%`;
  const nombre = steps[i].dataset.name;
  $('#stepLabel').textContent = i < TOTAL ? `Paso ${paso} de ${TOTAL}` : 'Completado';
  $('#stepName').textContent = nombre;
  const prog = $('#progreso');
  prog.setAttribute('aria-valuenow', String(paso));
  prog.setAttribute('aria-valuetext', i < TOTAL ? `Paso ${paso} de ${TOTAL}: ${nombre}` : 'Inscripción completada');
  $('#nav').classList.toggle('hidden', i === TOTAL);
  $('#prev').disabled = i === 0;
  $('#next').textContent = i === TOTAL - 1 ? 'Enviar mi inscripción' : 'Continuar →';
  limpiarErrores();
  if (!desplazar) return;
  // Al cambiar de paso se muestra el título y las primeras preguntas del paso (antes: 200 px fijos).
  const titulo = $('h2', steps[i]);
  $('#anuncio').textContent = i < TOTAL ? `Paso ${paso} de ${TOTAL}: ${nombre}` : '';
  if (i === TOTAL) { irA($('#bienvenida')); $('#bienvenidaTitulo').focus({ preventScroll: true }); return; }
  irA($('#inscripcion'));
  titulo.focus({ preventScroll: true });
}

function resumen() {
  const d = leer();
  const etiquetas = { nombre: 'Nombre', artistico: 'Nombre artístico', pais: 'País', estado: 'Estado', ciudad: 'Ciudad', correo: 'Correo', whatsapp: 'WhatsApp', tipo: 'Tipo de creador', instagram: 'Instagram', tiktok: 'TikTok', experiencia: 'Tiempo creando', ejemplo1: 'Ejemplo de trabajo', ejemplo2: 'Otro ejemplo', ejemplo3: 'Un ejemplo más', otras: 'Otras redes', portafolio: 'Portafolio', marcas: 'Ha colaborado con marcas', diferente: 'Qué te hace diferente', remoto: 'Trabajo remoto', presencial: 'Presencial', viajes: 'Viajes', entrega: 'Entrega', origen: 'Cómo nos conociste' };
  const nombres = { categorias: 'Temas', formatos: 'Tipos de contenido', herramientas: 'Herramientas', modalidades: 'Modalidades' };
  const out = [];
  for (const [k, l] of Object.entries(etiquetas)) {
    if (d[k]) out.push(`${l}: ${d[k]}`);
    if (k === 'experiencia' && d.categorias?.length) out.push(`${nombres.categorias}: ${d.categorias.join(', ')}`);
  }
  for (const k of ['formatos', 'herramientas', 'modalidades']) if (d[k]?.length) out.push(`${nombres[k]}: ${d[k].join(', ')}`);
  if (![d.ejemplo1, d.ejemplo2, d.ejemplo3].some(Boolean)) out.push('Ejemplo de trabajo: todavía ninguno (podrás enviarlo después).');
  $('#summary').textContent = out.join('\n');
}

function errorGeneral(msg) { const e = $('#error'); e.textContent = msg; e.classList.remove('hidden'); }

async function enviar() {
  if (enviando) return;
  const v = validarInscripcion(leer(), { modoDemo: MODO_DEMO });
  if (!v.ok) {
    const paso = steps.findIndex((s, i) => i < TOTAL && camposDelPaso(i).some((f) => v.errores[f]));
    if (paso !== -1 && paso !== actual) mostrar(paso, { desplazar: false });
    errorGeneral('Te falta completar algo. Te llevamos al primer campo.');
    return irAlError(pintarErrores(v.errores));
  }
  enviando = true;
  const btn = $('#next');
  btn.disabled = true;
  try {
    if (!servidorListo) { btn.textContent = 'Conectando con VYBRA… no cierres la página'; await despertar(); }
    btn.textContent = 'Enviando… no cierres la página';
    const r = await api('/api/registro', { metodo: 'POST', cuerpo: leer(), clave: claveEnvio() });
    $('#codigo').textContent = r.id;
    borrarBorrador();
    mostrar(TOTAL);
  } catch (err) {
    let primero = null;
    if (err.status === 422 && err.datos?.errores) {
      const paso = steps.findIndex((s, i) => i < TOTAL && camposDelPaso(i).some((f) => err.datos.errores[f]));
      if (paso !== -1 && paso !== actual) mostrar(paso, { desplazar: false });
      primero = pintarErrores(err.datos.errores);
    }
    const reutilizada = err.datos?.codigo === 'clave_reutilizada';
    // Respuesta definitiva del servidor (datos inválidos, límite…): no se guardó nada, la próxima vez es un envío nuevo.
    if (err.status !== 0 && !reutilizada) olvidarClaveEnvio();
    errorGeneral(err.status === 0
      ? 'No pudimos confirmar si tu inscripción llegó. Tus respuestas siguen aquí. Puedes volver a enviarla desde esta misma página: si ya había llegado, no se duplicará.'
      : reutilizada
        ? 'Ya habíamos recibido una inscripción enviada desde esta página con otras respuestas, así que no guardamos esta. Si necesitas corregir algún dato, escríbenos a soporte@bravahouse.agency.'
        : `${err.message} Tus respuestas siguen aquí; no se ha registrado la inscripción.`);
    irAlError(primero);
  } finally {
    enviando = false; btn.disabled = false;
    if (actual === TOTAL - 1) btn.textContent = 'Enviar mi inscripción';
  }
}

function avanzar() {
  if (actual === TOTAL - 1) return enviar();
  const v = validarInscripcion(leer(), { modoDemo: MODO_DEMO });
  const propios = Object.fromEntries(Object.entries(v.errores).filter(([k]) => camposDelPaso(actual).includes(k)));
  limpiarErrores();
  if (Object.keys(propios).length) {
    errorGeneral('Revisa los campos marcados antes de continuar.');
    return irAlError(pintarErrores(propios));
  }
  if (actual === TOTAL - 2) resumen();
  mostrar(actual + 1);
  guardarBorrador();
}
$('#next').addEventListener('click', avanzar);
$('#prev').addEventListener('click', () => { mostrar(Math.max(0, actual - 1)); guardarBorrador(); });
// Enter en un campo de texto avanza de paso (no en el texto largo ni en los botones).
form.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.matches('input:not([type="checkbox"]):not([type="radio"])') && actual < TOTAL) { e.preventDefault(); avanzar(); }
});

// ---------- Portada: el botón lleva al primer campo ----------
$('#cta').addEventListener('click', (e) => {
  e.preventDefault();
  irA($('#inscripcion'));
  ($('input', steps[actual]) || $('#inscripcion')).focus({ preventScroll: true });
});

// ---------- Confirmación: copiar el código ----------
$('#copiar').addEventListener('click', async () => {
  const codigo = $('#codigo').textContent.trim();
  try { await navigator.clipboard.writeText(codigo); $('#copiado').textContent = '¡Copiado!'; }
  catch {
    const r = document.createRange(); r.selectNodeContents($('#codigo'));
    const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
    $('#copiado').textContent = 'Código seleccionado: cópialo con tu teléfono.';
  }
});

function reiniciar() {
  form.reset();
  contarCats(); contarChars(); marcarEstado();
  $('#mas').open = false;
  $('#borradorAviso').classList.add('hidden');
  $('#copiado').textContent = '';
  mostrar(0, { desplazar: false });
  irA($('#inscripcion'));
}
$('#restart').addEventListener('click', () => { borrarBorrador(); reiniciar(); });
form.addEventListener('submit', (e) => e.preventDefault());

const hayBorrador = !!almacen?.getItem(CLAVE_BORRADOR);
const pasoGuardado = restaurarBorrador();
if (pasoGuardado === TOTAL - 1) resumen();
mostrar(pasoGuardado, { desplazar: false });
// Si se recuperó un borrador (p. ej. el navegador de Instagram recargó la página), se vuelve directo al formulario.
if (hayBorrador && !$('#borradorAviso').classList.contains('hidden')) irA($('#inscripcion'));
