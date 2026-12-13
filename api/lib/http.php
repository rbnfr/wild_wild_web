<?php
declare(strict_types=1);

namespace PetApi;

/** An error that becomes a JSON response with its status and a stable code. */
final class HttpError extends \RuntimeException
{
    /** @param array<string, mixed> $details */
    public function __construct(
        public readonly int $status,
        public readonly string $errorCode,
        public readonly array $details = [],
    ) {
        parent::__construct($errorCode, $status);
    }
}

/** A JSON response, built by the handlers and sent by the front controller. */
final class Response
{
    /** @param array<string, string> $headers */
    public function __construct(
        public readonly int $status = 200,
        public readonly mixed $body = null,
        public readonly array $headers = [],
    ) {
    }

    public static function json(mixed $body, int $status = 200): self
    {
        return new self($status, $body);
    }

    public static function noContent(): self
    {
        return new self(204);
    }
}

/** The parts of the incoming request the API uses, so tests can build one. */
final class Request
{
    /**
     * @param array<string, string> $headers lower-case names
     * @param array<string, string> $cookies
     */
    public function __construct(
        public readonly string $method,
        public readonly string $path,
        public readonly array $headers = [],
        public readonly string $body = '',
        public readonly array $cookies = [],
        public readonly string $ip = '',
    ) {
    }

    public static function fromGlobals(): self
    {
        $headers = [];
        foreach ($_SERVER as $key => $value) {
            if (str_starts_with($key, 'HTTP_')) {
                $headers[strtolower(str_replace('_', '-', substr($key, 5)))] = (string) $value;
            }
        }
        if (isset($_SERVER['CONTENT_TYPE'])) {
            $headers['content-type'] = (string) $_SERVER['CONTENT_TYPE'];
        }
        $path = (string) parse_url((string) ($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH);
        return new self(
            strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET')),
            rtrim($path, '/') ?: '/',
            $headers,
            (string) file_get_contents('php://input', length: 64 * 1024),
            array_map('strval', $_COOKIE),
            (string) ($_SERVER['REMOTE_ADDR'] ?? ''),
        );
    }

    public function header(string $name): string
    {
        return $this->headers[strtolower($name)] ?? '';
    }

    /** @return array<string, mixed> */
    public function json(): array
    {
        if ($this->body === '') {
            return [];
        }
        try {
            $data = json_decode($this->body, true, 8, JSON_THROW_ON_ERROR);
        } catch (\JsonException) {
            throw new HttpError(400, 'invalid_json');
        }
        if (!is_array($data) || array_is_list($data) && $data !== []) {
            throw new HttpError(400, 'invalid_json');
        }
        return $data;
    }
}

/** A required string field, trimmed, with a maximum length. */
function stringField(array $data, string $name, int $max, bool $trim = true): string
{
    $value = $data[$name] ?? null;
    if (!is_string($value)) {
        throw new HttpError(422, 'invalid_field', ['field' => $name]);
    }
    if ($trim) {
        $value = trim($value);
    }
    if ($value === '' || mb_strlen($value) > $max) {
        throw new HttpError(422, 'invalid_field', ['field' => $name]);
    }
    return $value;
}
