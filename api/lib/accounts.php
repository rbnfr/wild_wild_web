<?php
declare(strict_types=1);

namespace PetApi;

/**
 * Registration with email verification, sign-in, password reset and the
 * account itself. Answers never reveal whether an email is registered.
 */
final class Accounts
{
    public const PASSWORD_MIN = 10;
    public const PASSWORD_MAX = 200;
    public const NAME_MAX = 40;
    public const VERIFY_TTL = 86400;
    public const RESET_TTL = 3600;
    // Accounts never confirmed are removed after this long.
    public const UNVERIFIED_TTL = 7 * 86400;

    private static ?string $dummyHash = null;

    private readonly Sessions $sessions;
    private readonly RateLimiter $limits;
    private readonly Emails $emails;

    public function __construct(private readonly App $app)
    {
        $this->sessions = new Sessions($app);
        $this->limits = new RateLimiter($app);
        $this->emails = new Emails($app);
    }

    public static function register(App $app): void
    {
        $handler = static fn (string $method) => static fn (Request $request, App $app): Response => (new self($app))->{$method}($request);
        $app->route('POST', '/api/auth/register', $handler('signUp'));
        $app->route('POST', '/api/auth/resend', $handler('resend'));
        $app->route('POST', '/api/auth/verify', $handler('verify'));
        $app->route('POST', '/api/auth/login', $handler('login'));
        $app->route('POST', '/api/auth/logout', $handler('logout'));
        $app->route('POST', '/api/auth/forgot', $handler('forgot'));
        $app->route('POST', '/api/auth/reset', $handler('reset'));
        $app->route('GET', '/api/me', $handler('me'));
        $app->route('PATCH', '/api/me', $handler('update'));
        $app->route('DELETE', '/api/me', $handler('delete'));
    }

    public function signUp(Request $request): Response
    {
        $data = $request->json();
        $this->limits->hit('register-ip', $request->ip, 10, 3600);
        $email = $this->email($data);
        $password = $this->password($data, 'password');
        $name = stringField($data, 'displayName', self::NAME_MAX);
        $locale = $this->locale($data);
        if (($data['acceptPrivacy'] ?? false) !== true) {
            throw new HttpError(422, 'invalid_field', ['field' => 'acceptPrivacy']);
        }
        if (($data['ageConfirmed'] ?? false) !== true) {
            throw new HttpError(422, 'invalid_field', ['field' => 'ageConfirmed']);
        }
        $this->limits->hit('register-email', $email, 3, 3600);
        $this->maintenance();
        $existing = $this->findByEmail($email);
        if ($existing !== null) {
            // Same answer as a new account; the owner is told by email.
            if ($existing['verified_at'] === null) {
                $this->emails->send('verify', $existing, $this->issueToken((int) $existing['id'], 'verify'));
            } else {
                $this->emails->send('exists', $existing);
            }
            return Response::json(['status' => 'check_email'], 202);
        }
        $this->app->db()->prepare(
            'INSERT INTO users (email, password_hash, display_name, locale, created_at) VALUES (?, ?, ?, ?, ?)',
        )->execute([$email, $this->hash($password), $name, $locale, $this->app->clock->now()]);
        $user = $this->findByEmail($email);
        $this->emails->send('verify', $user, $this->issueToken((int) $user['id'], 'verify'));
        return Response::json(['status' => 'check_email'], 202);
    }

    public function resend(Request $request): Response
    {
        $email = $this->email($request->json());
        $this->limits->hit('resend-ip', $request->ip, 10, 3600);
        $this->limits->hit('resend-email', $email, 3, 3600);
        $user = $this->findByEmail($email);
        if ($user !== null && $user['verified_at'] === null) {
            $this->emails->send('verify', $user, $this->issueToken((int) $user['id'], 'verify'));
        }
        return Response::json(['status' => 'check_email'], 202);
    }

    public function verify(Request $request): Response
    {
        $this->limits->hit('token-ip', $request->ip, 30, 3600);
        $userId = $this->consumeToken(stringField($request->json(), 'token', 100), 'verify');
        $this->app->db()->prepare('UPDATE users SET verified_at = COALESCE(verified_at, ?) WHERE id = ?')
            ->execute([$this->app->clock->now(), $userId]);
        $this->sessions->start($userId);
        return Response::json(['user' => $this->publicUser($this->findById($userId))]);
    }

    public function login(Request $request): Response
    {
        $data = $request->json();
        $email = $this->email($data);
        $password = stringField($data, 'password', self::PASSWORD_MAX, trim: false);
        $this->limits->hit('login-ip', $request->ip, 30, 900);
        $this->limits->hit('login-email', $email, 8, 900);
        $user = $this->findByEmail($email);
        // Verify against a real hash for unknown emails, so timing reveals nothing.
        $hash = $user['password_hash'] ?? (self::$dummyHash ??= $this->hash(bin2hex(random_bytes(16))));
        if (!password_verify($password, $hash) || $user === null) {
            throw new HttpError(401, 'bad_credentials');
        }
        if ($user['verified_at'] === null) {
            throw new HttpError(403, 'email_not_verified');
        }
        if (password_needs_rehash($hash, PASSWORD_DEFAULT)) {
            $this->app->db()->prepare('UPDATE users SET password_hash = ? WHERE id = ?')
                ->execute([$this->hash($password), $user['id']]);
        }
        $this->limits->clear('login-email', $email);
        $this->maintenance();
        $this->sessions->start((int) $user['id']);
        return Response::json(['user' => $this->publicUser($user)]);
    }

    public function logout(Request $request): Response
    {
        $this->sessions->end($request);
        return Response::noContent();
    }

    public function forgot(Request $request): Response
    {
        $email = $this->email($request->json());
        $this->limits->hit('forgot-ip', $request->ip, 10, 3600);
        $this->limits->hit('forgot-email', $email, 3, 3600);
        $user = $this->findByEmail($email);
        if ($user !== null) {
            $this->emails->send('reset', $user, $this->issueToken((int) $user['id'], 'reset'));
        }
        return Response::json(['status' => 'check_email'], 202);
    }

    public function reset(Request $request): Response
    {
        $data = $request->json();
        $this->limits->hit('token-ip', $request->ip, 30, 3600);
        $password = $this->password($data, 'password');
        $userId = $this->consumeToken(stringField($data, 'token', 100), 'reset');
        // Following the emailed link also proves the address.
        $this->app->db()->prepare(
            'UPDATE users SET password_hash = ?, verified_at = COALESCE(verified_at, ?) WHERE id = ?',
        )->execute([$this->hash($password), $this->app->clock->now(), $userId]);
        $this->sessions->endAll($userId);
        $this->sessions->start($userId);
        return Response::json(['user' => $this->publicUser($this->findById($userId))]);
    }

    public function me(Request $request): Response
    {
        return Response::json(['user' => $this->publicUser($this->sessions->requireUser($request))]);
    }

    public function update(Request $request): Response
    {
        $user = $this->sessions->requireUser($request);
        $data = $request->json();
        $changes = [];
        if (array_key_exists('displayName', $data)) {
            $changes['display_name'] = stringField($data, 'displayName', self::NAME_MAX);
        }
        if (array_key_exists('locale', $data)) {
            $changes['locale'] = $this->locale($data);
        }
        if (array_key_exists('newPassword', $data)) {
            $this->checkPassword($user, $data);
            $changes['password_hash'] = $this->hash($this->password($data, 'newPassword'));
        }
        if ($changes === []) {
            throw new HttpError(422, 'nothing_to_change');
        }
        $set = implode(', ', array_map(static fn (string $column) => "{$column} = ?", array_keys($changes)));
        $this->app->db()->prepare("UPDATE users SET {$set} WHERE id = ?")
            ->execute([...array_values($changes), $user['id']]);
        if (isset($changes['password_hash'])) {
            // Other devices sign in again with the new password.
            $this->sessions->endAll((int) $user['id']);
            $this->sessions->start((int) $user['id']);
        }
        return Response::json(['user' => $this->publicUser($this->findById((int) $user['id']))]);
    }

    public function delete(Request $request): Response
    {
        $user = $this->sessions->requireUser($request);
        $this->checkPassword($user, $request->json());
        // Sessions, tokens and the pet go with it (ON DELETE CASCADE).
        $this->app->db()->prepare('DELETE FROM users WHERE id = ?')->execute([$user['id']]);
        $this->sessions->clearCookies();
        return Response::noContent();
    }

    /** Removes expired rows and accounts never confirmed. Cheap; runs on sign-up and sign-in. */
    public function maintenance(): void
    {
        $now = $this->app->clock->now();
        $db = $this->app->db();
        $db->prepare('DELETE FROM sessions WHERE expires_at <= ?')->execute([$now]);
        $db->prepare('DELETE FROM email_tokens WHERE expires_at <= ?')->execute([$now]);
        $db->prepare('DELETE FROM rate_limits WHERE window_start <= ?')->execute([$now - 86400]);
        $db->prepare('DELETE FROM users WHERE verified_at IS NULL AND created_at <= ?')
            ->execute([$now - self::UNVERIFIED_TTL]);
    }

    /** @param array<string, mixed> $user */
    private function checkPassword(array $user, array $data): void
    {
        $this->limits->hit('password-check', (string) $user['id'], 8, 900);
        $current = $data['currentPassword'] ?? null;
        if (!is_string($current) || !password_verify($current, (string) $user['password_hash'])) {
            throw new HttpError(403, 'bad_credentials');
        }
    }

    private function email(array $data): string
    {
        $email = mb_strtolower(stringField($data, 'email', 254));
        if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            throw new HttpError(422, 'invalid_field', ['field' => 'email']);
        }
        return $email;
    }

    private function password(array $data, string $field): string
    {
        $password = stringField($data, $field, self::PASSWORD_MAX, trim: false);
        if (mb_strlen($password) < self::PASSWORD_MIN) {
            throw new HttpError(422, 'password_too_short', ['field' => $field, 'min' => self::PASSWORD_MIN]);
        }
        return $password;
    }

    private function locale(array $data): string
    {
        $locale = $data['locale'] ?? 'es';
        if (!in_array($locale, ['es', 'en'], true)) {
            throw new HttpError(422, 'invalid_field', ['field' => 'locale']);
        }
        return $locale;
    }

    private function hash(string $password): string
    {
        return password_hash($password, defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_DEFAULT);
    }

    private function issueToken(int $userId, string $purpose): string
    {
        $token = rtrim(strtr(base64_encode(random_bytes(32)), '+/', '-_'), '=');
        $ttl = $purpose === 'reset' ? self::RESET_TTL : self::VERIFY_TTL;
        $db = $this->app->db();
        // Only the newest link of each kind works.
        $db->prepare('DELETE FROM email_tokens WHERE user_id = ? AND purpose = ?')->execute([$userId, $purpose]);
        $db->prepare('INSERT INTO email_tokens (token_hash, user_id, purpose, expires_at) VALUES (?, ?, ?, ?)')
            ->execute([hash('sha256', $token, true), $userId, $purpose, $this->app->clock->now() + $ttl]);
        return $token;
    }

    private function consumeToken(string $token, string $purpose): int
    {
        $db = $this->app->db();
        $hash = hash('sha256', $token, true);
        $statement = $db->prepare('SELECT user_id FROM email_tokens WHERE token_hash = ? AND purpose = ? AND expires_at > ?');
        $statement->execute([$hash, $purpose, $this->app->clock->now()]);
        $userId = $statement->fetchColumn();
        $delete = $db->prepare('DELETE FROM email_tokens WHERE token_hash = ?');
        $delete->execute([$hash]);
        // The row count makes a token single use even under concurrent requests.
        if ($userId === false || $delete->rowCount() !== 1) {
            throw new HttpError(400, 'invalid_token');
        }
        return (int) $userId;
    }

    /** @return array<string, mixed>|null */
    private function findByEmail(string $email): ?array
    {
        $statement = $this->app->db()->prepare('SELECT * FROM users WHERE email = ?');
        $statement->execute([$email]);
        return $statement->fetch() ?: null;
    }

    /** @return array<string, mixed> */
    private function findById(int $id): array
    {
        $statement = $this->app->db()->prepare('SELECT * FROM users WHERE id = ?');
        $statement->execute([$id]);
        return $statement->fetch() ?: throw new HttpError(404, 'not_found');
    }

    /** @param array<string, mixed> $user */
    private function publicUser(array $user): array
    {
        return [
            'email' => $user['email'],
            'displayName' => $user['display_name'],
            'locale' => $user['locale'],
            'createdAt' => (int) $user['created_at'],
        ];
    }
}
