// Cliente HTTP común. Nunca se declara "guardado" sin la confirmación del servidor.
export class ErrorApi extends Error {
  constructor(mensaje, status, datos) { super(mensaje); this.status = status; this.datos = datos; }
}
export const MENSAJE_SIN_CONEXION = 'No hay conexión con el servidor de VYBRA. Revisa que la aplicación esté abierta y vuelve a intentarlo.';
// Si una escritura no recibe respuesta, el servidor pudo haberla guardado igual: no se afirma lo que no se sabe.
export const MENSAJE_SIN_CONFIRMAR = 'No pudimos confirmar con el servidor de VYBRA si se guardó. Revisa antes de repetirlo.';

/** Clave aleatoria para que el servidor reconozca un reintento de la misma operación (no es un secreto de acceso). */
export const nuevaClave = () => (crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join(''));
// Esperas entre reintentos automáticos cuando una escritura no recibe respuesta (solo si lleva clave).
export const ESPERAS_REINTENTO = [600, 1800];
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Llama a la API. Con "clave", una escritura sin respuesta se reintenta sola con la MISMA clave: si el servidor
 * ya la había guardado, devuelve el mismo resultado sin duplicarla. Si aun así no hay respuesta, no se afirma nada.
 */
/** Vista previa de las fundadoras (?vista=marca-12 o ?vista=creador-VYB-…): solo para mirar. */
export const VISTA_PREVIA = (() => { try { return new URLSearchParams(location.search).get('vista'); } catch { return null; } })();
export const MENSAJE_VISTA = 'Vista previa: solo para mirar. Este paso lo hace la propia cuenta desde su app.';

// Servidor de la API. Vacío = el mismo sitio. La copia estática del formulario (página rápida, otro sitio) lo indica
// en <html data-api="https://…">: ahí la página carga al instante aunque el servidor esté arrancando.
export const API_BASE = (() => { try { return (document.documentElement.dataset.api || '').replace(/\/+$/, ''); } catch { return ''; } })();

export async function api(ruta, { metodo = 'GET', cuerpo, clave } = {}) {
  const headers = { 'Content-Type': 'application/json', 'X-Vybra': '1' };
  if (VISTA_PREVIA) {
    if (metodo !== 'GET') throw new ErrorApi(MENSAJE_VISTA, 403);
    headers['X-Vybra-Vista'] = VISTA_PREVIA;
  }
  if (clave) headers['Idempotency-Key'] = clave;
  const intentos = clave ? ESPERAS_REINTENTO.length + 1 : 1;
  let r;
  for (let i = 0; i < intentos && !r; i++) {
    if (i) await dormir(ESPERAS_REINTENTO[i - 1]);
    try {
      r = await fetch(API_BASE + ruta, {
        method: metodo, headers, credentials: API_BASE ? 'omit' : 'same-origin',
        body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      });
    } catch { /* sin respuesta: se reintenta si hay clave */ }
  }
  if (!r) throw new ErrorApi(metodo === 'GET' ? MENSAJE_SIN_CONEXION : MENSAJE_SIN_CONFIRMAR, 0);
  let datos = null;
  try { datos = await r.json(); } catch { /* respuesta sin JSON */ }
  if (!r.ok) throw new ErrorApi(datos?.error || `Error ${r.status}. No se guardó ningún cambio.`, r.status, datos);
  return datos;
}

/** En la vista previa, la cinta de arriba dice de quién es la app que se está mirando y lleva de vuelta al panel. */
export function avisoVistaPrevia(yo) {
  if (!yo?.vista_previa) return;
  document.body.classList.add('vista-previa');
  document.title = `Vista previa · ${yo.nombre} · VYBRA`;
  const cinta = document.querySelector('.app-demo');
  if (!cinta) return;
  cinta.textContent = '';
  const texto = document.createElement('span');
  texto.textContent = `Vista previa: así ve la app ${yo.nombre}. Solo para mirar. `;
  const volver = document.createElement('a');
  volver.href = '/panel#marcas';
  volver.textContent = 'Volver al panel';
  cinta.append(texto, volver);
  cinta.setAttribute('role', 'status');
}

export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fecha = (v) => (v ? new Date(v).toLocaleString('es-VE', { dateStyle: 'medium', timeStyle: 'short' }) : '—');
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
