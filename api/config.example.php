<?php
// Copy to the server OUTSIDE public_html, as
//   /home/<user>/domains/marywildbehavior.com/private/config.php
// (the API looks for it at dirname(DOCUMENT_ROOT)/private/config.php, or at
// the path in the PET_API_CONFIG environment variable). Never commit the copy.
return [
    // MySQL on the same server: always 127.0.0.1, never the srvNNNN.hstgr.io host.
    'db' => [
        'dsn' => 'mysql:host=127.0.0.1;port=3306;dbname=u000000000_pets;charset=utf8mb4',
        'user' => 'u000000000_pets',
        'password' => 'change-me',
    ],
    // Public origin of the site: checked against the Origin header of every
    // request that changes data, and used in the links sent by email.
    'origin' => 'https://marywildbehavior.com',
    // false only for local http development without TLS.
    'secure_cookies' => true,
    // Random string of at least 32 characters, used to hash IP addresses for
    // rate limiting (they are never stored in clear).
    'secret' => 'change-me-to-a-long-random-string',
    'mail' => [
        'host' => 'smtp.example.com',
        'port' => 587,
        'encryption' => 'tls', // tls (STARTTLS), ssl, or none for a local catcher
        'user' => 'no-reply@marywildbehavior.com',
        'password' => 'change-me',
        'from' => 'no-reply@marywildbehavior.com',
        'from_name' => 'Mary Granero',
    ],
];
