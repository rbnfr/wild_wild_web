<?php
declare(strict_types=1);

namespace PetApi;

/** Every endpoint of the API. Handlers live next to their feature. */
function registerRoutes(App $app): void
{
    $app->route('GET', '/api/health', static function (Request $request, App $app): Response {
        $app->db();
        return Response::json(['ok' => true]);
    });
    Accounts::register($app);
    Pets::register($app);
}
