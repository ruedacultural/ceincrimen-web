<?php
// CEINCRIMEN · receptor del formulario de contacto (para hosting con PHP).
// Guarda cada mensaje en un CSV fuera de la carpeta pública y además lo envía por correo.
// Para activarlo: 1) escribe el correo de destino abajo; 2) en src/data/sitio.json pon
// "endpoint": "/api/contacto.php"; 3) vuelve a construir y subir el sitio.

const DESTINO = '';            // correo que recibe los mensajes, por ejemplo el correo general
const REMITENTE = '';          // un correo del mismo dominio del sitio, por ejemplo web@tudominio
const CARPETA = __DIR__ . '/../../ceincrimen-mensajes'; // fuera de public_html
const MIN_SEGUNDOS = 3;        // un humano tarda más que esto en llenar el formulario
const LIMITE = 5;              // mensajes por IP...
const VENTANA = 600;           // ...cada 10 minutos

header('Content-Type: application/json; charset=utf-8');
function salir($ok, $error = '', $codigo = 200) { http_response_code($codigo); echo json_encode($ok ? ['ok' => true] : ['ok' => false, 'error' => $error]); exit; }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') salir(false, 'Método no permitido.', 405);
if (DESTINO === '') salir(false, 'El formulario aún no está configurado.', 503);

// Trampa para robots: este campo está oculto para las personas.
if (!empty($_POST['sitio_web'])) salir(true);
$t0 = (int)($_POST['t0'] ?? 0);
if ($t0 > 0 && (microtime(true) * 1000 - $t0) < MIN_SEGUNDOS * 1000) salir(true);

$limpiar = fn($v, $max) => mb_substr(trim(str_replace(["\r", "\0"], '', (string)$v)), 0, $max);
$nombre  = $limpiar($_POST['nombre'] ?? '', 120);
$correo  = $limpiar($_POST['correo'] ?? '', 160);
$motivo  = $limpiar($_POST['motivo'] ?? '', 40);
$curso   = $limpiar($_POST['curso'] ?? '', 80);
$mensaje = $limpiar($_POST['mensaje'] ?? '', 3000);
if ($nombre === '' || $mensaje === '' || !filter_var($correo, FILTER_VALIDATE_EMAIL)) salir(false, 'Revisa tu nombre, tu correo y tu mensaje.', 422);
if (empty($_POST['acepto'])) salir(false, 'Debes aceptar la política de privacidad.', 422);

if (!is_dir(CARPETA)) @mkdir(CARPETA, 0750, true);

// Límite de envíos por IP
$ipHash = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . 'ceincrimen');
$archivoIp = CARPETA . '/limite-' . substr($ipHash, 0, 16) . '.json';
$marcas = is_file($archivoIp) ? (json_decode(file_get_contents($archivoIp), true) ?: []) : [];
$marcas = array_values(array_filter($marcas, fn($m) => $m > time() - VENTANA));
if (count($marcas) >= LIMITE) salir(false, 'Recibimos varios mensajes seguidos. Inténtalo en unos minutos.', 429);
$marcas[] = time();
@file_put_contents($archivoIp, json_encode($marcas), LOCK_EX);

// Respaldo: una fila por mensaje, aunque el correo falle
$fila = [date('c'), $nombre, $correo, $motivo, $curso, $mensaje];
$csv = CARPETA . '/mensajes.csv';
$nuevo = !is_file($csv);
$fh = @fopen($csv, 'a');
if ($fh) {
  flock($fh, LOCK_EX);
  if ($nuevo) fputcsv($fh, ['fecha', 'nombre', 'correo', 'motivo', 'curso', 'mensaje']);
  fputcsv($fh, array_map(fn($v) => preg_match('/^[=+\-@]/', $v) ? "'" . $v : $v, $fila));
  flock($fh, LOCK_UN); fclose($fh);
}

$asunto = 'Web CEINCRIMEN: ' . $motivo . ($curso ? " ($curso)" : '');
$cuerpo = "Nombre: $nombre\nCorreo: $correo\nMotivo: $motivo\nCurso: $curso\n\n$mensaje\n";
$cab = ['Content-Type: text/plain; charset=utf-8', 'Reply-To: ' . $correo];
if (REMITENTE !== '') $cab[] = 'From: CEINCRIMEN web <' . REMITENTE . '>';
$enviado = @mail(DESTINO, '=?UTF-8?B?' . base64_encode($asunto) . '?=', $cuerpo, implode("\r\n", $cab));

if (!$enviado && !$fh) salir(false, 'No pudimos guardar tu mensaje. Escríbenos por correo.', 500);
salir(true);
