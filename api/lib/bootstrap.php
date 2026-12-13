<?php
declare(strict_types=1);

// The API's own code. Composer's autoloader only serves third-party packages,
// so vendor/ stays portable: the export copies a --no-dev install (vendor-prod)
// into out/api/vendor.
require_once __DIR__ . '/http.php';
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/clock.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/csrf.php';
require_once __DIR__ . '/mailer.php';
require_once __DIR__ . '/app.php';
require_once __DIR__ . '/session.php';
require_once __DIR__ . '/ratelimit.php';
require_once __DIR__ . '/emails.php';
require_once __DIR__ . '/accounts.php';
require_once __DIR__ . '/pet.php';
require_once __DIR__ . '/routes.php';
