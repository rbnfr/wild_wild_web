<?php
// Local development only (docker/compose.yml). Production reads its own file
// outside public_html; see api/config.example.php.
$port = getenv('SITE_PORT') ?: '8080';
return [
    'db' => [
        'dsn' => 'mysql:host=db;port=3306;dbname=pets;charset=utf8mb4',
        'user' => 'root',
        'password' => 'root',
    ],
    'origin' => "http://localhost:{$port}",
    'secure_cookies' => false,
    'secret' => 'local-development-secret-not-for-production',
    'mail' => [
        'host' => 'mail',
        'port' => 1025,
        'encryption' => 'none',
        'user' => '',
        'password' => '',
        'from' => 'no-reply@marywildbehavior.com',
        'from_name' => 'Mary Granero',
    ],
];
