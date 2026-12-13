<?php
declare(strict_types=1);

namespace PetApi;

/** Server settings, read from a PHP file that lives outside the web root. */
final class Config
{
    /** @param array<string, mixed> $values */
    public function __construct(private readonly array $values)
    {
        foreach (['db', 'origin', 'secret', 'mail'] as $key) {
            if (!array_key_exists($key, $values)) {
                throw new \RuntimeException("Missing config key: {$key}");
            }
        }
        if (strlen((string) $values['secret']) < 32) {
            throw new \RuntimeException('Config secret must have at least 32 characters');
        }
    }

    public static function load(): self
    {
        $path = getenv('PET_API_CONFIG') ?: dirname((string) ($_SERVER['DOCUMENT_ROOT'] ?? '')) . '/private/config.php';
        if (!is_file($path)) {
            throw new \RuntimeException('API config not found');
        }
        $values = require $path;
        if (!is_array($values)) {
            throw new \RuntimeException('API config must return an array');
        }
        return new self($values);
    }

    /** @return array{dsn: string, user: string, password: string} */
    public function db(): array
    {
        return $this->values['db'];
    }

    public function origin(): string
    {
        return rtrim((string) $this->values['origin'], '/');
    }

    public function secret(): string
    {
        return (string) $this->values['secret'];
    }

    public function secureCookies(): bool
    {
        return (bool) ($this->values['secure_cookies'] ?? true);
    }

    /** @return array<string, mixed> */
    public function mail(): array
    {
        return $this->values['mail'];
    }
}
