<?php
declare(strict_types=1);

namespace PetApi;

/**
 * Server-side sessions in MySQL. The HttpOnly cookie carries a random token
 * whose SHA-256 is the row key. A second, readable cookie ("pet=1") holds no
 * data: it only tells the static pages that a session exists, so visitors
 * without an account never call the API.
 */
final class Sessions
{
    public const TTL = 30 * 86400;
    public const HINT_COOKIE = 'pet';

    public function __construct(private readonly App $app)
    {
    }

    public function cookieName(): string
    {
        // __Host- cookies require Secure, a path of "/" and no Domain.
        return $this->app->config->secureCookies() ? '__Host-sid' : 'sid';
    }

    /** @return array<string, mixed>|null the user row */
    public function user(Request $request): ?array
    {
        $token = $request->cookies[$this->cookieName()] ?? '';
        if (!preg_match('/^[A-Za-z0-9_-]{43}$/', $token)) {
            return null;
        }
        $statement = $this->app->db()->prepare(
            'SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
             WHERE s.token_hash = ? AND s.expires_at > ?',
        );
        $statement->execute([hash('sha256', $token, true), $this->app->clock->now()]);
        return $statement->fetch() ?: null;
    }

    /** @return array<string, mixed> the user row, or 401 */
    public function requireUser(Request $request): array
    {
        $user = $this->user($request);
        if ($user === null) {
            $this->clearCookies();
            throw new HttpError(401, 'not_signed_in');
        }
        return $user;
    }

    public function start(int $userId): void
    {
        $token = rtrim(strtr(base64_encode(random_bytes(32)), '+/', '-_'), '=');
        $now = $this->app->clock->now();
        $this->app->db()->prepare(
            'INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)',
        )->execute([hash('sha256', $token, true), $userId, $now, $now + self::TTL]);
        $this->setCookies($token, $now + self::TTL);
    }

    public function end(Request $request): void
    {
        $token = $request->cookies[$this->cookieName()] ?? '';
        if ($token !== '') {
            $this->app->db()->prepare('DELETE FROM sessions WHERE token_hash = ?')
                ->execute([hash('sha256', $token, true)]);
        }
        $this->clearCookies();
    }

    public function endAll(int $userId): void
    {
        $this->app->db()->prepare('DELETE FROM sessions WHERE user_id = ?')->execute([$userId]);
    }

    public function clearCookies(): void
    {
        $this->setCookies('', 1);
    }

    private function setCookies(string $token, int $expires): void
    {
        $secure = $this->app->config->secureCookies();
        $base = ['expires' => $expires, 'path' => '/', 'secure' => $secure, 'samesite' => 'Lax'];
        $this->app->setCookie($this->cookieName(), $token, $base + ['httponly' => true]);
        $this->app->setCookie(self::HINT_COOKIE, $token === '' ? '' : '1', $base + ['httponly' => false]);
    }
}
