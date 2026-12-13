<?php
declare(strict_types=1);

namespace PetApi;

/**
 * Fixed-window counters. Keys (IP addresses, emails) are hashed with the
 * server secret, so the table never holds them in clear.
 */
final class RateLimiter
{
    public function __construct(private readonly App $app)
    {
    }

    /** Counts one attempt; throws 429 once $limit attempts were made in the window. */
    public function hit(string $action, string $key, int $limit, int $window): void
    {
        $now = $this->app->clock->now();
        $bucket = hash_hmac('sha256', "{$action}\0" . mb_strtolower($key), $this->app->config->secret(), true);
        $db = $this->app->db();
        $db->prepare(
            'INSERT INTO rate_limits (bucket, hits, window_start) VALUES (?, 1, ?)
             ON DUPLICATE KEY UPDATE
               hits = IF(window_start <= ?, 1, hits + 1),
               window_start = IF(window_start <= ?, VALUES(window_start), window_start)',
        )->execute([$bucket, $now, $now - $window, $now - $window]);
        $statement = $db->prepare('SELECT hits, window_start FROM rate_limits WHERE bucket = ?');
        $statement->execute([$bucket]);
        $row = $statement->fetch();
        if ($row && (int) $row['hits'] > $limit) {
            $retry = max(1, (int) $row['window_start'] + $window - $now);
            throw new HttpError(429, 'too_many_attempts', ['retryAfter' => $retry]);
        }
    }

    public function clear(string $action, string $key): void
    {
        $bucket = hash_hmac('sha256', "{$action}\0" . mb_strtolower($key), $this->app->config->secret(), true);
        $this->app->db()->prepare('DELETE FROM rate_limits WHERE bucket = ?')->execute([$bucket]);
    }
}
