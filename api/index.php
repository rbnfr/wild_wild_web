<?php
declare(strict_types=1);

// Front controller: .htaccess rewrites every /api/... request here, so no
// other PHP file in this folder is ever reachable from the web.

use PetApi\App;
use PetApi\Config;
use PetApi\Request;

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

require __DIR__ . '/vendor/autoload.php';
require __DIR__ . '/lib/bootstrap.php';

try {
    $app = new App(Config::load());
    PetApi\registerRoutes($app);
    $response = $app->handle(Request::fromGlobals());
} catch (Throwable $error) {
    error_log('[pet-api] ' . $error::class . ': ' . $error->getMessage() . ' @ ' . $error->getFile() . ':' . $error->getLine());
    http_response_code(500);
    echo '{"error":"server_error"}';
    exit;
}

foreach ($app->cookies as $cookie) {
    setcookie($cookie['name'], $cookie['value'], $cookie['options']);
}
foreach ($response->headers as $name => $value) {
    header("{$name}: {$value}");
}
http_response_code($response->status);
if ($response->status !== 204 && ($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'HEAD') {
    echo json_encode($response->body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
}
