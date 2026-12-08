// VYBRA · Reglas compartidas entre navegador y servidor (una sola fuente de verdad).
// El navegador valida para ayudar; el servidor vuelve a validar SIEMPRE con este mismo código.

// Textos v1.0 aprobados por Luci y Gaby el 21/11/2026 (docs/textos-legales). La revisión del abogado sigue pendiente.
export const VERSION_CONDICIONES = 'condiciones-1.0 (21/11/2026, aprobada por las fundadoras; revisión legal pendiente)';
export const VERSION_PRIVACIDAD = 'privacidad-1.0 (21/11/2026, aprobada por las fundadoras; revisión legal pendiente)';

export const OPCIONES = {
  tipo: ['UGC', 'Creador con audiencia', 'Mixto', 'No estoy seguro'],
  categorias: ['Belleza', 'Moda', 'Lifestyle', 'Gastronomía', 'Tecnología', 'Viajes', 'Deportes', 'Bienestar', 'Educación', 'Gaming', 'Hogar', 'Humor', 'Arte y cultura', 'Negocios', 'Otra'],
  formatos: ['Reels', 'TikToks', 'Reseñas', 'Tutoriales', 'Fotografía', 'Eventos', 'Otros'],
  herramientas: ['Teléfono', 'Cámara', 'Software de edición', 'Iluminación', 'Otros'],
  modalidades: ['UGC', 'Publicaciones', 'Eventos', 'Embajador', 'Otras'],
  experiencia: ['Menos de 6 meses', '6–12 meses', '1–3 años', 'Más de 3 años'],
  remoto: ['Sí', 'No'],
  presencial: ['Sí', 'No', 'Depende de la ubicación'],
  viajes: ['Sí', 'No', 'Según condiciones'],
  entrega: ['1–2 días', '3–5 días', 'Más de 5 días', 'Depende del proyecto'],
  origen: ['Instagram', 'TikTok', 'Invitación', 'Referido', 'Otro'],
  campana: ['OPEN CASTING', 'Registro permanente'],
};

// ---------- Normalización geográfica ----------
const sinAcentos = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const clave = (s) => sinAcentos(String(s ?? '')).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export const limpiar = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();

const MINUSCULAS = new Set(['de', 'del', 'la', 'las', 'los', 'el', 'y']);
export function tituloEs(s) {
  return limpiar(s).toLowerCase().split(' ').map((w, i) =>
    i > 0 && MINUSCULAS.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

export const PAISES = { venezuela: 'Venezuela', vzla: 'Venezuela', ve: 'Venezuela', colombia: 'Colombia', co: 'Colombia', mexico: 'México', mx: 'México', espana: 'España', 'estados unidos': 'Estados Unidos', usa: 'Estados Unidos', eeuu: 'Estados Unidos', panama: 'Panamá', peru: 'Perú', chile: 'Chile', argentina: 'Argentina', ecuador: 'Ecuador', 'republica dominicana': 'República Dominicana' };

export const ESTADOS = {
  Venezuela: ['Amazonas', 'Anzoátegui', 'Apure', 'Aragua', 'Barinas', 'Bolívar', 'Carabobo', 'Cojedes', 'Delta Amacuro', 'Distrito Capital', 'Falcón', 'Guárico', 'La Guaira', 'Lara', 'Mérida', 'Miranda', 'Monagas', 'Nueva Esparta', 'Portuguesa', 'Sucre', 'Táchira', 'Trujillo', 'Yaracuy', 'Zulia'],
  Colombia: ['Antioquia', 'Atlántico', 'Bogotá D.C.', 'Bolívar', 'Cundinamarca', 'Santander', 'Valle del Cauca'],
};
const ALIAS_ESTADO = { 'dtto capital': 'Distrito Capital', 'distrito federal': 'Distrito Capital', dc: 'Distrito Capital', vargas: 'La Guaira', margarita: 'Nueva Esparta', bogota: 'Bogotá D.C.', 'bogota dc': 'Bogotá D.C.', valle: 'Valle del Cauca' };

export const CIUDADES = ['Caracas', 'Maracaibo', 'Valencia', 'Barquisimeto', 'Maracay', 'Mérida', 'Puerto La Cruz', 'Barcelona', 'Lechería', 'Porlamar', 'San Cristóbal', 'Ciudad Guayana', 'Puerto Ordaz', 'Maturín', 'Cumaná', 'Los Teques', 'Bogotá', 'Medellín', 'Cali', 'Barranquilla', 'Cartagena', 'Bucaramanga'];
const ALIAS_CIUDAD = { ccs: 'Caracas', mcbo: 'Maracaibo', bqto: 'Barquisimeto', 'pto la cruz': 'Puerto La Cruz', plc: 'Puerto La Cruz', 'pto ordaz': 'Puerto Ordaz', 'san cristobal': 'San Cristóbal', bogota: 'Bogotá', medellin: 'Medellín' };

function buscar(valor, lista, alias) {
  const k = clave(valor);
  if (!k) return '';
  if (alias[k]) return alias[k];
  const exacto = lista.find((x) => clave(x) === k);
  return exacto || tituloEs(valor);
}
export const normalizarPais = (v) => { const k = clave(v); return PAISES[k] || tituloEs(v); };
export const normalizarEstado = (v, pais) => buscar(v, ESTADOS[pais] || Object.values(ESTADOS).flat(), ALIAS_ESTADO);
export const normalizarCiudad = (v) => buscar(v, CIUDADES, ALIAS_CIUDAD);

// ---------- Contacto y redes ----------
export const normalizarEmail = (v) => limpiar(v).toLowerCase();
/**
 * WhatsApp: acepta el formato internacional (+58 412…, 0058 412…) y los formatos locales venezolanos habituales
 * (0412-1234567, 0412 123 4567, 412 1234567, 58 412 1234567). Sin "+" solo se interpreta como número venezolano;
 * los números de otros países deben llevar su código con "+". Devuelve "+<dígitos>" o null.
 */
export function normalizarWhatsapp(v) {
  const s = limpiar(v);
  if (!s || /[^0-9+\s().\-]/.test(s)) return null;
  let d = s.replace(/[^0-9]/g, '');
  if (s.startsWith('+')) return d.length >= 8 && d.length <= 15 ? '+' + d : null;
  if (d.startsWith('00')) { d = d.slice(2); return d.length >= 8 && d.length <= 15 ? '+' + d : null; }
  // Venezuela: 11 dígitos con 0 inicial (0412…, 0212…), 10 sin el 0 (412…), o 12 con el 58 delante.
  if (/^0[24]\d{9}$/.test(d)) return '+58' + d.slice(1);
  if (/^[24]\d{9}$/.test(d)) return '+58' + d;
  if (/^58[24]\d{9}$/.test(d)) return '+' + d;
  return null;
}

// Redes sociales: se valida el usuario COMPLETO (antes "…/esto no es valido!" se guardaba como "esto").
const REDES = {
  'instagram.com': { re: /^(?!.*\.\.)(?!\.)[a-z0-9._]{1,30}(?<!\.)$/, reservados: ['p', 'reel', 'reels', 'stories', 'explore', 'tv', 'accounts', 'direct'] },
  'tiktok.com': { re: /^(?!.*\.$)[a-z0-9._]{2,24}$/, reservados: ['video', 'tag', 'music', 'discover', 'foryou', 't'] },
};
export function handleRed(valor, dominio) {
  const s = limpiar(valor);
  if (!s || /\s/.test(s)) return null;
  const red = REDES[dominio];
  let usuario;
  const url = s.match(/^(?:https?:\/\/)?(?:www\.|m\.|vm\.)?([a-z]+\.com)(\/.*)?$/i);
  if (url) {
    if (url[1].toLowerCase() !== dominio) return null;
    // Solo el perfil: /usuario o /@usuario, con barra final y parámetros (?igsh=…) opcionales.
    const ruta = (url[2] || '').replace(/[?#].*$/, '').replace(/\/+$/, '');
    const m = ruta.match(/^\/(@?)([^/]+)$/);
    if (!m) return null;
    if (dominio === 'tiktok.com' && !m[1]) return null; // los perfiles de TikTok llevan @
    usuario = m[2];
  } else {
    usuario = s.replace(/^@/, '');
  }
  usuario = usuario.toLowerCase();
  if (!red.re.test(usuario) || red.reservados.includes(usuario)) return null;
  return usuario;
}
export function esUrl(v) {
  try { const u = new URL(v); return (u.protocol === 'https:' || u.protocol === 'http:') && u.hostname.includes('.'); } catch { return false; }
}
/** Completa "www.sitio.com/x" o "sitio.com/x" con https://. No inventa nada si el texto no parece un enlace. */
export function completarUrl(v) {
  const s = limpiar(v);
  if (!s || /^https?:\/\//i.test(s) || /\s/.test(s)) return s;
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(s) ? 'https://' + s : s;
}

// ---------- Procedencia de campaña ----------
// Solo identificadores de campaña escritos por VYBRA en sus enlaces (?origen=reel-lanzamiento, utm_*).
// Nunca datos personales: valores cortos en minúsculas, letras, números, guiones y guiones bajos.
export const PARAMETROS_PROCEDENCIA = ['origen', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
export function limpiarProcedencia(entrada) {
  const out = {};
  if (!entrada || typeof entrada !== 'object' || Array.isArray(entrada)) return out;
  for (const k of PARAMETROS_PROCEDENCIA) {
    const v = String(entrada[k] ?? '').trim().toLowerCase();
    if (/^[a-z0-9][a-z0-9_-]{0,59}$/.test(v)) out[k] = v;
  }
  return out;
}

// Modo DEMO: solo se aceptan dominios reservados para pruebas (RFC 2606), así no puede entrar un correo real.
export function esCorreoDePrueba(email) {
  return /@(example\.(com|org|net)|[a-z0-9-]+\.(test|example|invalid))$/i.test(email);
}

// Estado o provincia: obligatorio solo donde VYBRA lo usa para organizar (Venezuela y Colombia).
export const PAISES_CON_ESTADO = ['Venezuela', 'Colombia'];

const arr = (v) => (Array.isArray(v) ? v : v == null || v === '' ? [] : [v]).map(limpiar).filter(Boolean);
const deLista = (vals, lista) => vals.every((x) => lista.includes(x));

/**
 * Valida y normaliza una inscripción. Devuelve { ok, errores: {campo: mensaje}, datos }.
 * modoDemo=true exige confirmación de datos ficticios y correo de dominio de prueba.
 */
export function validarInscripcion(entrada, { modoDemo = true } = {}) {
  const e = {};
  const f = entrada || {};
  const t = (k) => limpiar(f[k]);

  const nombre = t('nombre');
  if (nombre.length < 2 || nombre.length > 120) e.nombre = 'Escribe nombre y apellido (2 a 120 caracteres).';
  const artistico = t('artistico');
  if (artistico.length > 80) e.artistico = 'Máximo 80 caracteres.';
  const pais = normalizarPais(t('pais'));
  if (!pais) e.pais = 'Indica el país de residencia.';
  const estado = normalizarEstado(t('estado'), pais);
  if (!estado && PAISES_CON_ESTADO.includes(pais)) e.estado = 'Indica el estado o provincia.';
  const ciudad = normalizarCiudad(t('ciudad'));
  if (!ciudad) e.ciudad = 'Indica la ciudad.';
  const correo = normalizarEmail(f.correo);
  if (!correo) e.correo = 'Escribe tu correo para poder contactarte.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) e.correo = 'Revisa tu correo: parece incompleto.';
  else if (modoDemo && !esCorreoDePrueba(correo)) e.correo = 'Modo DEMO: usa un correo ficticio terminado en @example.com.';
  const whatsapp = normalizarWhatsapp(f.whatsapp);
  if (!t('whatsapp')) e.whatsapp = 'Escribe tu número de WhatsApp.';
  else if (!whatsapp) e.whatsapp = 'Revisa tu número: escríbelo como 0412 123 4567 o con el código de tu país, por ejemplo +58 412 123 4567.';
  if (t('mayor') !== 'Sí') e.mayor = 'En esta edición solo se tramitan solicitudes de mayores de 18 años.';

  const tipo = t('tipo');
  if (!OPCIONES.tipo.includes(tipo)) e.tipo = 'Indica cómo te identificas.';
  const igRaw = t('instagram'), ttRaw = t('tiktok');
  const ig = igRaw ? handleRed(igRaw, 'instagram.com') : null;
  const tt = ttRaw ? handleRed(ttRaw, 'tiktok.com') : null;
  if (igRaw && !ig) e.instagram = 'Revisa tu Instagram: escribe solo tu usuario (por ejemplo @mi_usuario) o el enlace a tu perfil.';
  if (ttRaw && !tt) e.tiktok = 'Revisa tu TikTok: escribe solo tu usuario (por ejemplo @mi_usuario) o el enlace a tu perfil.';
  if (!igRaw && !ttRaw) e.instagram = 'Indica al menos Instagram o TikTok.';
  const otras = (Array.isArray(f.otras) ? f.otras : String(f.otras ?? '').split(/[,\s]+/)).map(completarUrl).filter(Boolean);
  if (otras.some((u) => !esUrl(u))) e.otras = 'Otras redes: pega los enlaces separados por comas o espacios.';
  const categorias = [...new Set(arr(f.categorias))];
  if (categorias.length < 1 || categorias.length > 3 || !deLista(categorias, OPCIONES.categorias)) e.categorias = 'Selecciona de 1 a 3 categorías.';
  const portafolio = completarUrl(t('portafolio'));
  if (portafolio && !esUrl(portafolio)) e.portafolio = 'Ese enlace de portafolio no parece completo.';

  const experiencia = t('experiencia');
  if (!OPCIONES.experiencia.includes(experiencia)) e.experiencia = 'Indica cuánto tiempo llevas creando.';
  // Ejemplos de trabajo: opcionales al inscribirse. Sin ninguno, el perfil queda "Pendiente de completar"
  // y no se puede aprobar hasta que el equipo reciba al menos uno.
  const ejemplos = [];
  for (const k of ['ejemplo1', 'ejemplo2', 'ejemplo3']) {
    const u = completarUrl(t(k));
    if (!u) continue;
    if (!esUrl(u)) e[k] = 'Ese enlace no parece completo. Cópialo directamente desde la app o la página.';
    else ejemplos.push(u);
  }

  // ---- "Cuéntanos más": todo opcional; si se responde, se valida igual que antes ----
  const formatos = [...new Set(arr(f.formatos))];
  if (!deLista(formatos, OPCIONES.formatos)) e.formatos = 'Elige tipos de contenido de la lista.';
  const marcas = t('marcas');
  if (marcas && !['Sí', 'No'].includes(marcas)) e.marcas = 'Elige Sí o No.';
  const diferente = String(f.diferente ?? '').trim();
  if (diferente.length > 500) e.diferente = 'Máximo 500 caracteres.';
  const herramientas = [...new Set(arr(f.herramientas))];
  if (!deLista(herramientas, OPCIONES.herramientas)) e.herramientas = 'Elige herramientas de la lista.';
  const modalidades = [...new Set(arr(f.modalidades))];
  if (!deLista(modalidades, OPCIONES.modalidades)) e.modalidades = 'Elige modalidades de la lista.';
  for (const k of ['remoto', 'presencial', 'viajes', 'entrega', 'origen']) {
    if (t(k) && !OPCIONES[k].includes(t(k))) e[k] = 'Elige una opción de la lista.';
  }
  const campana = OPCIONES.campana.includes(t('campana')) ? t('campana') : 'OPEN CASTING';

  for (const k of ['veracidad', 'condiciones', 'privacidad', 'nogarantia']) {
    if (f[k] !== true && f[k] !== 'on' && f[k] !== 'true') e[k] = 'Para enviar tu inscripción necesitamos que marques esta casilla.';
  }
  if (modoDemo && f.datos_ficticios !== true && f.datos_ficticios !== 'on' && f.datos_ficticios !== 'true') {
    e.datos_ficticios = 'Modo DEMO: confirma que todos los datos son ficticios.';
  }

  const ok = Object.keys(e).length === 0;
  return {
    ok, errores: e,
    datos: ok ? {
      nombre, nombre_artistico: artistico || null, pais, estado_region: estado || null, ciudad,
      email: correo, email_norm: correo, whatsapp, mayor_edad: true, tipo_creador: tipo,
      fuente: t('origen') || null, campana_origen: campana, procedencia: limpiarProcedencia(f.procedencia),
      instagram: ig ? `https://instagram.com/${ig}` : null, instagram_handle: ig,
      tiktok: tt ? `https://tiktok.com/@${tt}` : null, tiktok_handle: tt,
      otras_redes: otras, categorias, formatos, portafolio_url: portafolio || null,
      ejemplos_url: ejemplos, diferenciador: diferente || null, herramientas, experiencia,
      ha_trabajado_marcas: marcas ? marcas === 'Sí' : null, modalidades, remoto: t('remoto') ? t('remoto') === 'Sí' : null,
      presencial: t('presencial') || null, viaja: t('viajes') || null, plazo_pieza: t('entrega') || null,
      acepta_comunicaciones: f.novedades === true || f.novedades === 'on' || f.novedades === 'true',
    } : null,
  };
}

// ---------- Portafolio del creador verificado (cuenta propia) ----------
// Mismas reglas que la inscripción para los campos que el creador puede actualizar. No incluye nombre legal,
// correo, WhatsApp ni tipo de creador (esos cambios se piden a soporte), ni nada de estado, aprobación o precios.
// Un perfil verificado necesita al menos un ejemplo de trabajo: el portafolio no puede quedarse sin ninguno.
export const CAMPOS_PORTAFOLIO = ['nombre_artistico', 'pais', 'estado_region', 'ciudad',
  'instagram', 'instagram_handle', 'tiktok', 'tiktok_handle', 'otras_redes', 'portafolio_url', 'ejemplos_url',
  'categorias', 'formatos', 'herramientas', 'diferenciador', 'experiencia', 'ha_trabajado_marcas',
  'modalidades', 'remoto', 'presencial', 'viaja', 'plazo_pieza'];

export function validarPortafolio(entrada) {
  const e = {};
  const f = entrada || {};
  const t = (k) => limpiar(f[k]);
  const artistico = t('artistico');
  if (artistico.length > 80) e.artistico = 'Máximo 80 caracteres.';
  const pais = normalizarPais(t('pais'));
  if (!pais) e.pais = 'Indica el país de residencia.';
  const estado = normalizarEstado(t('estado'), pais);
  if (!estado && PAISES_CON_ESTADO.includes(pais)) e.estado = 'Indica el estado o provincia.';
  const ciudad = normalizarCiudad(t('ciudad'));
  if (!ciudad) e.ciudad = 'Indica la ciudad.';

  const igRaw = t('instagram'), ttRaw = t('tiktok');
  const ig = igRaw ? handleRed(igRaw, 'instagram.com') : null;
  const tt = ttRaw ? handleRed(ttRaw, 'tiktok.com') : null;
  if (igRaw && !ig) e.instagram = 'Revisa tu Instagram: escribe solo tu usuario (por ejemplo @mi_usuario) o el enlace a tu perfil.';
  if (ttRaw && !tt) e.tiktok = 'Revisa tu TikTok: escribe solo tu usuario (por ejemplo @mi_usuario) o el enlace a tu perfil.';
  if (!igRaw && !ttRaw) e.instagram = 'Indica al menos Instagram o TikTok.';
  const otras = (Array.isArray(f.otras) ? f.otras : String(f.otras ?? '').split(/[,\s]+/)).map(completarUrl).filter(Boolean);
  if (otras.some((u) => !esUrl(u))) e.otras = 'Otras redes: pega los enlaces separados por comas o espacios.';
  if (otras.length > 5) e.otras = 'Máximo 5 enlaces de otras redes.';
  const portafolio = completarUrl(t('portafolio'));
  if (portafolio && !esUrl(portafolio)) e.portafolio = 'Ese enlace de portafolio no parece completo.';

  const ejemplos = [];
  for (const k of ['ejemplo1', 'ejemplo2', 'ejemplo3']) {
    const u = completarUrl(t(k));
    if (!u) continue;
    if (!esUrl(u)) e[k] = 'Ese enlace no parece completo. Cópialo directamente desde la app o la página.';
    else if (!ejemplos.includes(u)) ejemplos.push(u);
  }
  if (!ejemplos.length && !e.ejemplo1 && !e.ejemplo2 && !e.ejemplo3) e.ejemplo1 = 'Tu perfil verificado necesita al menos un ejemplo de trabajo.';

  const categorias = [...new Set(arr(f.categorias))];
  if (categorias.length < 1 || categorias.length > 3 || !deLista(categorias, OPCIONES.categorias)) e.categorias = 'Selecciona de 1 a 3 categorías.';
  const formatos = [...new Set(arr(f.formatos))];
  if (!deLista(formatos, OPCIONES.formatos)) e.formatos = 'Elige tipos de contenido de la lista.';
  const herramientas = [...new Set(arr(f.herramientas))];
  if (!deLista(herramientas, OPCIONES.herramientas)) e.herramientas = 'Elige herramientas de la lista.';
  const modalidades = [...new Set(arr(f.modalidades))];
  if (!deLista(modalidades, OPCIONES.modalidades)) e.modalidades = 'Elige modalidades de la lista.';
  const diferente = String(f.diferente ?? '').trim();
  if (diferente.length > 500) e.diferente = 'Máximo 500 caracteres.';
  const experiencia = t('experiencia');
  if (!OPCIONES.experiencia.includes(experiencia)) e.experiencia = 'Indica cuánto tiempo llevas creando.';
  const marcas = t('marcas');
  if (marcas && !['Sí', 'No'].includes(marcas)) e.marcas = 'Elige Sí o No.';
  for (const k of ['remoto', 'presencial', 'viajes', 'entrega']) {
    if (t(k) && !OPCIONES[k].includes(t(k))) e[k] = 'Elige una opción de la lista.';
  }

  const ok = Object.keys(e).length === 0;
  return {
    ok, errores: e,
    datos: ok ? {
      nombre_artistico: artistico || null, pais, estado_region: estado || null, ciudad,
      instagram: ig ? `https://instagram.com/${ig}` : null, instagram_handle: ig,
      tiktok: tt ? `https://tiktok.com/@${tt}` : null, tiktok_handle: tt,
      otras_redes: otras, portafolio_url: portafolio || null, ejemplos_url: ejemplos,
      categorias, formatos, herramientas, diferenciador: diferente || null, experiencia,
      ha_trabajado_marcas: marcas ? marcas === 'Sí' : null, modalidades,
      remoto: t('remoto') ? t('remoto') === 'Sí' : null, presencial: t('presencial') || null,
      viaja: t('viajes') || null, plazo_pieza: t('entrega') || null,
    } : null,
  };
}

/** Campos del portafolio (con nombres de la base) que cambian entre dos versiones. */
export function camposCambiados(antes, despues) {
  const igual = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
  return CAMPOS_PORTAFOLIO.filter((k) => k in despues && !igual(antes?.[k], despues[k]));
}

// ---------- Brief de la campaña (cuentas de marca) ----------
// Todo lo que la marca y el creador necesitan para hacer el trabajo. El presupuesto solo lo ve VYBRA.
export const OPCIONES_BRIEF = {
  objetivo: ['Lanzar un producto', 'Dar a conocer la marca', 'Vender más', 'Promocionar un evento', 'Contenido para las redes de la marca', 'Otro'],
  formato: ['Reel', 'TikTok', 'Historia', 'Foto', 'Carrusel', 'Reseña', 'Video largo', 'Transmisión en vivo', 'Otro'],
  publicacion: ['En las redes del creador', 'En las redes de la marca', 'En ambas', 'Solo para anuncios de la marca'],
  modalidad: ['Remoto', 'Presencial', 'Remoto o presencial'],
  envio: ['Sí, enviamos el producto', 'No hace falta'],
  uso: ['Solo publicación orgánica', 'Orgánico y anuncios pagados', 'Por definir con VYBRA'],
};
export const CAMPOS_OBLIGATORIOS_BRIEF = ['objetivo', 'producto', 'mensaje', 'entregables', 'publicacion', 'fecha_entrega', 'modalidad'];
const fechaIso = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v + 'T00:00:00Z')) ? v : '';

/**
 * Valida y normaliza el brief. Con paraEnviar=true exige los campos obligatorios y una fecha de entrega
 * que no haya pasado (hoy en formato AAAA-MM-DD). Devuelve { ok, errores, datos, faltan }.
 */
export function validarBrief(entrada, { paraEnviar = false, hoy = new Date().toISOString().slice(0, 10) } = {}) {
  const e = {};
  const f = entrada && typeof entrada === 'object' && !Array.isArray(entrada) ? entrada : {};
  const t = (k, max) => { const v = String(f[k] ?? '').trim(); if (v.length > max) e[k] = `Máximo ${max} caracteres.`; return v.slice(0, max); };
  const opcion = (k, lista) => { const v = limpiar(f[k]); if (v && !lista.includes(v)) e[k] = 'Elige una opción de la lista.'; return lista.includes(v) ? v : ''; };

  const d = {
    objetivo: opcion('objetivo', OPCIONES_BRIEF.objetivo),
    producto: t('producto', 200),
    mensaje: t('mensaje', 1500),
    publico: t('publico', 300),
    publicacion: opcion('publicacion', OPCIONES_BRIEF.publicacion),
    modalidad: opcion('modalidad', OPCIONES_BRIEF.modalidad),
    ciudad: t('ciudad', 80),
    envio: opcion('envio', OPCIONES_BRIEF.envio),
    tono: t('tono', 300),
    si_no: t('si_no', 1000),
    hashtags: t('hashtags', 300),
    uso: opcion('uso', OPCIONES_BRIEF.uso),
    presupuesto: t('presupuesto', 100),
    fecha_entrega: '', fecha_publicacion: '', entregables: [], referencias: [],
  };
  for (const k of ['fecha_entrega', 'fecha_publicacion']) {
    const v = limpiar(f[k]);
    if (v && !fechaIso(v)) e[k] = 'Elige una fecha válida.'; else d[k] = v;
  }
  if (d.fecha_entrega && d.fecha_publicacion && d.fecha_publicacion < d.fecha_entrega) e.fecha_publicacion = 'La publicación no puede ser antes de la entrega.';

  const lista = Array.isArray(f.entregables) ? f.entregables : [];
  if (lista.length > 10) e.entregables = 'Máximo 10 tipos de entregable.';
  for (const x of lista.slice(0, 10)) {
    const formato = limpiar(x?.formato);
    const cantidad = Number(x?.cantidad);
    const detalle = String(x?.detalle ?? '').trim().slice(0, 200);
    if (!formato && !detalle) continue;
    if (!OPCIONES_BRIEF.formato.includes(formato)) { e.entregables = 'Elige el formato de cada entregable.'; continue; }
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 20) { e.entregables = 'La cantidad de cada entregable va de 1 a 20.'; continue; }
    d.entregables.push({ formato, cantidad, detalle });
  }
  const refs = (Array.isArray(f.referencias) ? f.referencias : String(f.referencias ?? '').split(/[\s,]+/)).map(completarUrl).filter(Boolean);
  if (refs.some((u) => !esUrl(u))) e.referencias = 'Pega enlaces completos, separados por espacios.';
  else if (refs.length > 5) e.referencias = 'Máximo 5 referencias.';
  else d.referencias = refs;

  const faltan = CAMPOS_OBLIGATORIOS_BRIEF.filter((k) => (k === 'entregables' ? !d.entregables.length : !d[k]));
  if (paraEnviar) {
    const NOMBRE = { objetivo: 'el objetivo', producto: 'el producto o servicio', mensaje: 'el mensaje', entregables: 'al menos un entregable', publicacion: 'dónde se publica', fecha_entrega: 'la fecha de entrega', modalidad: 'la modalidad' };
    for (const k of faltan) e[k] ||= `Falta ${NOMBRE[k]}.`;
    if (d.fecha_entrega && d.fecha_entrega < hoy) e.fecha_entrega = 'La fecha de entrega ya pasó.';
    if (d.modalidad && d.modalidad !== 'Remoto' && !d.ciudad) e.ciudad = 'Indica la ciudad para lo presencial.';
  }
  const ok = Object.keys(e).length === 0;
  return { ok, errores: e, datos: ok ? d : null, faltan };
}

/** Porcentaje del brief completo (obligatorios 80 %, el resto suma 20 %). */
export function progresoBrief(b) {
  const v = validarBrief(b);
  const d = v.datos || b || {};
  const obligatorios = CAMPOS_OBLIGATORIOS_BRIEF.length - v.faltan.length;
  const extras = ['publico', 'tono', 'si_no', 'hashtags', 'referencias', 'uso'].filter((k) => (Array.isArray(d[k]) ? d[k].length : d[k])).length;
  return Math.round((obligatorios / CAMPOS_OBLIGATORIOS_BRIEF.length) * 80 + (extras / 6) * 20);
}

// ---------- Pautas para el creador (fase 3) ----------
// Monto que VYBRA le paga al creador por la pauta (lo fijan las fundadoras). Nunca es el presupuesto de la marca.
export const MONEDAS_PAUTA = ['USD', 'EUR', 'COP', 'MXN', 'ARS', 'CLP', 'PEN', 'VES'];
/** Valida el pago y la nota de una pauta. Devuelve { ok, errores, datos }. */
export function validarPago({ monto, moneda, nota } = {}) {
  const e = {};
  const n = Number(String(monto ?? '').replace(',', '.'));
  if (!Number.isFinite(n) || n <= 0 || n > 1000000) e.monto = 'Escribe cuánto le paga VYBRA (mayor que 0).';
  else if (Math.abs(Math.round(n * 100) - n * 100) > 1e-6) e.monto = 'Usa como máximo dos decimales.';
  const m = limpiar(moneda).toUpperCase();
  if (!MONEDAS_PAUTA.includes(m)) e.moneda = 'Elige la moneda.';
  const t = String(nota ?? '').trim();
  if (t.length > 1000) e.nota = 'Máximo 1000 caracteres.';
  const ok = Object.keys(e).length === 0;
  return { ok, errores: e, datos: ok ? { monto: Math.round(n * 100) / 100, moneda: m, nota: t || null } : null };
}
/** «150 USD», «1.250,50 COP»… para mostrar el pago. */
export const formatoPago = (monto, moneda) =>
  `${Number(monto).toLocaleString('es-VE', { minimumFractionDigits: Number(monto) % 1 ? 2 : 0, maximumFractionDigits: 2 })} ${moneda}`;

// ---------- Cotización a la marca (precio por creador y total; la marca no ve lo que gana cada creador) ----------
export const DIAS_MAX_COTIZACION = 90;
const precioValido = (v) => {
  const n = Number(String(v ?? '').trim().replace(',', '.'));
  if (!Number.isFinite(n) || n <= 0 || n > 1000000) return null;
  if (Math.abs(Math.round(n * 100) - n * 100) > 1e-6) return null;
  return Math.round(n * 100) / 100;
};
const diaISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** Fecha local en formato AAAA-MM-DD, `dias` días desde hoy (para el vencimiento por defecto). */
export const diaDesdeHoy = (dias = 0, hoy = new Date()) => { const d = new Date(hoy); d.setDate(d.getDate() + dias); return diaISO(d); };
/**
 * Valida la cotización que VYBRA envía a la marca.
 * items: [{ creator_id, precio }] · moneda · vence_en (AAAA-MM-DD, entre hoy y 90 días) · nota opcional.
 * Los errores por creador quedan en errores['precio:<creator_id>'].
 */
export function validarCotizacion({ items, moneda, vence_en, nota } = {}, { hoy = new Date() } = {}) {
  const e = {};
  const lista = [];
  if (!Array.isArray(items) || !items.length) e.items = 'Pon el precio de al menos un creador.';
  else if (items.length > 50) e.items = 'Máximo 50 creadores por cotización.';
  else {
    const vistos = new Set();
    for (const it of items) {
      const id = String(it?.creator_id ?? '');
      if (!/^VYB-[0-9A-Z]{8}$/.test(id) || vistos.has(id)) { e.items = 'Hay un creador no válido o repetido.'; break; }
      vistos.add(id);
      const p = precioValido(it?.precio);
      if (p === null) e[`precio:${id}`] = 'Escribe el precio (mayor que 0, hasta dos decimales).';
      else lista.push({ creator_id: id, precio: p });
    }
  }
  const m = limpiar(moneda).toUpperCase();
  if (!MONEDAS_PAUTA.includes(m)) e.moneda = 'Elige la moneda.';
  const v = String(vence_en ?? '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v + 'T12:00:00'))) e.vence_en = 'Elige hasta cuándo vale la cotización.';
  else if (v < diaDesdeHoy(0, hoy) || v > diaDesdeHoy(DIAS_MAX_COTIZACION, hoy)) e.vence_en = `Elige una fecha entre hoy y ${DIAS_MAX_COTIZACION} días.`;
  const t = String(nota ?? '').trim();
  if (t.length > 1000) e.nota = 'Máximo 1000 caracteres.';
  const ok = Object.keys(e).length === 0;
  const total = Math.round(lista.reduce((s, x) => s + x.precio * 100, 0)) / 100;
  return { ok, errores: e, datos: ok ? { items: lista, moneda: m, vence_en: v, nota: t || null, total } : null };
}

// ---------- Entregas del creador: cada pieza se entrega con un enlace (la plataforma no guarda archivos) ----------
export const RONDAS_CAMBIOS_MARCA = 2;
/** Enlace https a la pieza (Drive, Dropbox, WeTransfer o la publicación). Devuelve el enlace limpio o null. */
export function enlacePieza(v) {
  const t = String(v ?? '').trim();
  if (!t || t.length > 500 || /\s/.test(t)) return null;
  try { const u = new URL(t); return u.protocol === 'https:' && u.hostname.includes('.') ? t : null; } catch { return null; }
}

// ---------- Fechas en que el creador no está disponible (solo las ve VYBRA) ----------
export function validarNoDisponible({ desde, hasta, nota } = {}, { hoy = new Date() } = {}) {
  const e = {};
  const fecha = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v ?? '')) && !Number.isNaN(Date.parse(v + 'T12:00:00')) ? String(v) : null);
  const d = fecha(desde), h = fecha(hasta);
  if (!d) e.desde = 'Elige desde cuándo.';
  if (!h) e.hasta = 'Elige hasta cuándo.';
  if (d && h) {
    const dias = (Date.parse(h + 'T12:00:00') - Date.parse(d + 'T12:00:00')) / 86_400_000;
    if (dias < 0) e.hasta = 'La fecha final debe ser igual o posterior a la inicial.';
    else if (dias > 180) e.hasta = 'Máximo 180 días seguidos.';
    else if (h < diaDesdeHoy(0, hoy)) e.hasta = 'Esas fechas ya pasaron.';
    else if (d > diaDesdeHoy(365, hoy)) e.desde = 'Solo hasta un año adelante.';
  }
  const t = String(nota ?? '').trim();
  if (t.length > 200) e.nota = 'Máximo 200 caracteres.';
  const ok = Object.keys(e).length === 0;
  return { ok, errores: e, datos: ok ? { desde: d, hasta: h, nota: t || null } : null };
}
/** ¿La fecha (AAAA-MM-DD) cae dentro de alguno de los rangos? Devuelve el rango o null. */
export const rangoQueIncluye = (fecha, rangos = []) => (fecha ? rangos.find((r) => r.desde <= fecha && fecha <= r.hasta) || null : null);
