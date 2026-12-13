<?php
declare(strict_types=1);

namespace PetApi;

/**
 * Requests that change data must be same-origin JSON sent by fetch(). A plain
 * HTML form from another site can send neither the JSON content type nor the
 * custom header without a CORS preflight, which this API never answers.
 */
function checkSameOrigin(Request $request, Config $config): void
{
    if (in_array($request->method, ['GET', 'HEAD', 'OPTIONS'], true)) {
        return;
    }
    $origin = $request->header('origin');
    if ($origin === '' || rtrim($origin, '/') !== $config->origin()) {
        throw new HttpError(403, 'bad_origin');
    }
    if ($request->header('x-requested-with') !== 'fetch') {
        throw new HttpError(403, 'bad_origin');
    }
    if ($request->body !== '' && !str_starts_with(strtolower($request->header('content-type')), 'application/json')) {
        throw new HttpError(415, 'json_required');
    }
}
