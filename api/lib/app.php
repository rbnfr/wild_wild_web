<?php
declare(strict_types=1);

namespace PetApi;

use PDO;

/** Everything a handler needs: settings, database, clock and mailer. */
final class App
{
    private ?PDO $pdo = null;

    /** @var array<string, array<string, callable(Request, App, array<string, string>): Response>> */
    private array $routes = [];

    /** @var list<array{string, string, string, callable}> */
    private array $patterns = [];

    /** @var list<array{name: string, value: string, options: array<string, mixed>}> */
    public array $cookies = [];

    public function __construct(
        public readonly Config $config,
        public readonly Clock $clock = new SystemClock(),
        private ?Mailer $mailer = null,
        ?PDO $pdo = null,
    ) {
        $this->pdo = $pdo;
    }

    public function db(): PDO
    {
        if ($this->pdo === null) {
            $this->pdo = Database::connect($this->config);
            Database::migrate($this->pdo, __DIR__ . '/../migrations');
        }
        return $this->pdo;
    }

    public function mailer(): Mailer
    {
        return $this->mailer ??= new SmtpMailer($this->config);
    }

    /** "GET /api/pet/{id}" style paths; {name} matches one path segment. */
    public function route(string $method, string $path, callable $handler): void
    {
        if (str_contains($path, '{')) {
            $regex = '#^' . preg_replace('/\\\{(\w+)\\\}/', '(?P<$1>[^/]+)', preg_quote($path, '#')) . '$#';
            $this->patterns[] = [$method, $path, $regex, $handler];
            return;
        }
        $this->routes[$path][$method] = $handler;
    }

    /** Queues a cookie; the front controller sends it with the response. */
    public function setCookie(string $name, string $value, array $options): void
    {
        $this->cookies[] = ['name' => $name, 'value' => $value, 'options' => $options];
    }

    public function handle(Request $request): Response
    {
        $this->cookies = [];
        try {
            checkSameOrigin($request, $this->config);
            [$handler, $params] = $this->match($request);
            return $handler($request, $this, $params);
        } catch (HttpError $error) {
            return Response::json(['error' => $error->errorCode] + $error->details, $error->status);
        }
    }

    /** @return array{callable, array<string, string>} */
    private function match(Request $request): array
    {
        $methods = $this->routes[$request->path] ?? [];
        foreach ($this->patterns as [$method, , $regex, $handler]) {
            if (preg_match($regex, $request->path, $found)) {
                $methods[$method] = static fn (Request $r, App $a) => $handler(
                    $r,
                    $a,
                    array_filter($found, 'is_string', ARRAY_FILTER_USE_KEY),
                );
            }
        }
        if ($methods === []) {
            throw new HttpError(404, 'not_found');
        }
        $method = $request->method === 'HEAD' ? 'GET' : $request->method;
        if (!isset($methods[$method])) {
            throw new HttpError(405, 'method_not_allowed', ['allow' => array_keys($methods)]);
        }
        return [$methods[$method], []];
    }
}
