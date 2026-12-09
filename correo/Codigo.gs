/**
 * Recibe los mensajes del formulario de akthamghanam.vercel.app y los envía, con formato, al correo de Aktham.
 *
 * Se publica como «Aplicación web» de Google Apps Script (ver correo/README.md). El destinatario está fijo aquí:
 * nada de lo que llegue en la petición decide a quién se le escribe.
 */

var DESTINO = 'ghanamaktham@gmail.com';
var SITIO = 'https://akthamghanam.vercel.app/';
var LOGO = SITIO + 'assets/brand/aktham-isotipo-correo.png';
var ZONA = 'America/Caracas';

var MAXIMO = { nombre: 80, correo: 120, tel: 24, empresa: 80, tema: 60, mensaje: 1200 };
/* Los temas que ofrece hoy el formulario y, después, los de la versión anterior de la página, para que un mensaje
   enviado desde una copia vieja no pierda su tema. */
var TEMAS = ['una página web', 'un sistema a la medida', 'un análisis económico', 'otra cosa',
  'un problema de mi empresa', 'un proyecto o una idea', 'una charla o un evento', 'una colaboración', 'saludarte'];
var CORREO_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
var NOMBRE_MIN = 2;
var TEL_MIN_DIGITOS = 7;
var MENSAJES_POR_MINUTO = 6;
var CARGA_MAXIMA = 6000;

var COLOR = { onix: '#0B0B0C', verde: '#509E2F', verdeBytes: '#19510A', papel: '#F4F4F5', tinta: '#0B0B0C', gris: '#55555B', linea: '#E2E2E4', oro: '#BD9B60' };
var SERIF = "'Playfair Display',Georgia,'Times New Roman',serif";
var SANS = "Montserrat,'Segoe UI',Helvetica,Arial,sans-serif";

/** Punto de entrada: una petición POST con los datos del formulario en JSON. */
function doPost(e) {
  try {
    var cruda = e && e.postData && e.postData.contents;
    if (!cruda || cruda.length > CARGA_MAXIMA) return responder({ ok: false, error: 'datos' });
    var datos = limpiar(JSON.parse(cruda));
    /* el campo «web» es una trampa invisible: solo lo llenan los robots, y a ellos se les dice que sí */
    if (datos.trampa) return responder({ ok: true });
    if (validar(datos)) return responder({ ok: false, error: 'datos' });
    if (!hayCupo()) return responder({ ok: false, error: 'limite' });
    MailApp.sendEmail({
      to: DESTINO,
      replyTo: datos.correo,
      name: datos.nombre + ' (desde tu sitio)',
      subject: asunto(datos),
      body: textoPlano(datos),
      htmlBody: correoHtml(datos, new Date())
    });
    return responder({ ok: true });
  } catch (err) {
    console.error('No se pudo procesar el mensaje: ' + err);
    return responder({ ok: false, error: 'interno' });
  }
}

/** Abrir la dirección en el navegador sirve para comprobar que el servicio está publicado. */
function doGet() {
  return responder({ ok: true, servicio: 'formulario de akthamghanam.vercel.app' });
}

function responder(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto)).setMimeType(ContentService.MimeType.JSON);
}

/** Deja cada campo como texto de una línea (salvo el mensaje), recortado a su máximo. */
function limpiar(d) {
  d = d && typeof d === 'object' ? d : {};
  function texto(v, max) { return (typeof v === 'string' ? v : '').slice(0, max); }
  function linea(v, max) { return texto(v, max).replace(/\s+/g, ' ').trim(); }
  var tema = linea(d.tema, MAXIMO.tema);
  return {
    nombre: linea(d.nombre, MAXIMO.nombre),
    correo: linea(d.correo, MAXIMO.correo),
    tel: linea(d.tel, MAXIMO.tel),
    empresa: linea(d.empresa, MAXIMO.empresa),
    tema: TEMAS.indexOf(tema) >= 0 ? tema : '',
    mensaje: texto(d.mensaje, MAXIMO.mensaje).replace(/\r\n?/g, '\n').trim(),
    trampa: !!linea(d.web, 200)
  };
}

/** Devuelve el nombre del primer campo que no cumple, o '' si todo está bien. */
function validar(d) {
  if (d.nombre.length < NOMBRE_MIN) return 'nombre';
  if (!CORREO_OK.test(d.correo)) return 'correo';
  if (d.tel && d.tel.replace(/\D/g, '').length < TEL_MIN_DIGITOS) return 'tel';
  if (!d.mensaje) return 'mensaje';
  return '';
}

/** Tope sencillo contra ráfagas: unos pocos mensajes por minuto en total. */
function hayCupo() {
  var candado = LockService.getScriptLock();
  candado.waitLock(5000);
  try {
    var cache = CacheService.getScriptCache();
    var clave = 'minuto-' + Math.floor(Date.now() / 60000);
    var cuenta = Number(cache.get(clave) || 0);
    if (cuenta >= MENSAJES_POR_MINUTO) return false;
    cache.put(clave, String(cuenta + 1), 120);
    return true;
  } finally {
    candado.releaseLock();
  }
}

function escapar(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function mayuscula(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

/** «saludarte» es como se guarda el tema; en el correo se lee «Un saludo». */
function tituloTema(d) {
  if (!d.tema) return 'Un mensaje nuevo';
  return d.tema === 'saludarte' ? 'Un saludo' : mayuscula(d.tema);
}

function asunto(d) {
  return 'Nuevo mensaje de ' + d.nombre + ' · ' + tituloTema(d);
}

function textoPlano(d) {
  var l = [tituloTema(d), '', d.mensaje, '', 'De: ' + d.nombre + (d.empresa ? ' (' + d.empresa + ')' : ''), 'Correo: ' + d.correo];
  if (d.tel) l.push('Teléfono: ' + d.tel);
  l.push('', 'Enviado desde el formulario de ' + SITIO);
  return l.join('\n');
}

/** El correo con la identidad AKTHAM: cabecera ónix con el isotipo, el mensaje y los datos para responder. */
function correoHtml(d, fecha) {
  var cuando = Utilities.formatDate(fecha, ZONA, "d/MM/yyyy 'a las' h:mm a");
  var primerNombre = d.nombre.split(' ')[0];
  var responderA = 'mailto:' + encodeURIComponent(d.correo) + '?subject=' + encodeURIComponent('Re: ' + tituloTema(d));
  var avance = d.mensaje.replace(/\s+/g, ' ').slice(0, 110);
  function fila(etiqueta, valorHtml) {
    return '<tr>' +
      '<td style="padding:12px 0;border-bottom:1px solid ' + COLOR.linea + ';font:400 12px/1.4 Menlo,Consolas,monospace;color:' + COLOR.gris + ';width:96px;vertical-align:top">' + etiqueta + '</td>' +
      '<td style="padding:12px 0;border-bottom:1px solid ' + COLOR.linea + ';font:500 15px/1.45 ' + SANS + ';color:' + COLOR.tinta + ';vertical-align:top">' + valorHtml + '</td>' +
      '</tr>';
  }
  var filas = fila('De', escapar(d.nombre)) +
    (d.empresa ? fila('Empresa', escapar(d.empresa)) : '') +
    fila('Correo', '<a href="mailto:' + encodeURIComponent(d.correo) + '" style="color:' + COLOR.verdeBytes + ';text-decoration:underline">' + escapar(d.correo) + '</a>') +
    (d.tel ? fila('Teléfono', '<a href="tel:' + escapar(d.tel.replace(/[^\d+]/g, '')) + '" style="color:' + COLOR.verdeBytes + ';text-decoration:underline">' + escapar(d.tel) + '</a>') : '') +
    fila('Recibido', escapar(cuando));
  return '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>' + escapar(asunto(d)) + '</title></head>' +
    '<body style="margin:0;padding:0;background:' + COLOR.papel + '">' +
    '<div style="display:none;max-height:0;overflow:hidden;opacity:0">' + escapar(avance) + '</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + COLOR.papel + '"><tr><td align="center" style="padding:28px 14px">' +
    '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:22px;overflow:hidden">' +
    /* cabecera */
    '<tr><td style="background:' + COLOR.onix + ';padding:26px 32px">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>' +
    '<td style="width:40px;vertical-align:middle"><img src="' + LOGO + '" width="30" height="42" alt="AKTHAM" style="display:block;border:0"></td>' +
    '<td style="vertical-align:middle;font:500 19px/1.2 ' + SERIF + ';color:#ffffff">Aktham Ghanam</td>' +
    '<td align="right" style="vertical-align:middle;font:400 12px/1.3 Menlo,Consolas,monospace;color:' + COLOR.oro + '">Mensaje desde tu sitio</td>' +
    '</tr></table></td></tr>' +
    /* mensaje */
    '<tr><td style="padding:34px 32px 8px">' +
    '<p style="margin:0 0 6px;font:italic 400 16px/1.3 ' + SERIF + ';color:' + COLOR.gris + '">' + escapar(primerNombre) + ' te escribe por</p>' +
    '<h1 style="margin:0 0 22px;font:500 30px/1.12 ' + SERIF + ';color:' + COLOR.tinta + '">' + escapar(tituloTema(d)) + '</h1>' +
    '<div style="border-left:3px solid ' + COLOR.verde + ';background:' + COLOR.papel + ';border-radius:0 14px 14px 0;padding:18px 20px;font:400 16px/1.6 ' + SANS + ';color:' + COLOR.tinta + ';white-space:pre-wrap;word-break:break-word">' + escapar(d.mensaje) + '</div>' +
    '</td></tr>' +
    /* datos */
    '<tr><td style="padding:14px 32px 6px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ' + COLOR.tinta + '">' + filas + '</table></td></tr>' +
    /* responder */
    '<tr><td style="padding:22px 32px 34px"><a href="' + responderA + '" style="display:inline-block;background:' + COLOR.verde + ';color:#ffffff;font:600 15px/1 ' + SANS + ';text-decoration:none;padding:16px 26px;border-radius:99px">Responder a ' + escapar(primerNombre) + ' &rarr;</a></td></tr>' +
    /* pie */
    '<tr><td style="background:' + COLOR.onix + ';padding:18px 32px;font:400 12px/1.5 ' + SANS + ';color:#a9a9ad">Enviado desde el formulario de <a href="' + SITIO + '" style="color:#ffffff;text-decoration:underline">akthamghanam.vercel.app</a>. Al responder, tu respuesta le llega directo a ' + escapar(d.correo) + '.</td></tr>' +
    '</table></td></tr></table></body></html>';
}
