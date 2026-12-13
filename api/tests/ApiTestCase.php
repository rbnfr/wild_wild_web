<?php
declare(strict_types=1);

namespace PetApi\Tests;

use PDO;
use PetApi\App;
use PetApi\Config;
use PetApi\Database;
use PetApi\FixedClock;
use PetApi\MemoryMailer;
use PetApi\Request;
use PetApi\Response;
use PHPUnit\Framework\TestCase;

/**
 * Runs the API in process against a real, empty MySQL database
 * (TEST_DB_DSN, TEST_DB_USER, TEST_DB_PASSWORD), with a fixed clock and an
 * in-memory mailer. Cookies set by one request are sent with the next.
 */
abstract class ApiTestCase extends TestCase
{
    protected const ORIGIN = 'https://pets.test';

    protected App $app;
    protected FixedClock $clock;
    protected MemoryMailer $mail;
    protected static ?PDO $pdo = null;

    /** @var array<string, string> */
    protected array $jar = [];

    protected function setUp(): void
    {
        $config = new Config([
            'db' => [
                'dsn' => getenv('TEST_DB_DSN') ?: 'mysql:host=127.0.0.1;port=3306;dbname=pets_test;charset=utf8mb4',
                'user' => getenv('TEST_DB_USER') ?: 'root',
                'password' => getenv('TEST_DB_PASSWORD') ?: 'root',
            ],
            'origin' => self::ORIGIN,
            'secure_cookies' => true,
            'secret' => str_repeat('s', 40),
            'mail' => [],
        ]);
        if (self::$pdo === null) {
            self::$pdo = Database::connect($config);
        }
        $this->resetDatabase(self::$pdo);
        Database::migrate(self::$pdo, __DIR__ . '/../migrations');
        $this->clock = new FixedClock(1_800_000_000);
        $this->mail = new MemoryMailer();
        $this->app = new App($config, $this->clock, $this->mail, self::$pdo);
        \PetApi\registerRoutes($this->app);
        $this->jar = [];
    }

    private function resetDatabase(PDO $pdo): void
    {
        $pdo->exec('SET FOREIGN_KEY_CHECKS = 0');
        foreach ($pdo->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN) as $table) {
            $pdo->exec("DROP TABLE `{$table}`");
        }
        $pdo->exec('SET FOREIGN_KEY_CHECKS = 1');
    }

    /** @param array<string, mixed>|null $json */
    protected function call(string $method, string $path, ?array $json = null, array $headers = []): Response
    {
        $body = $json === null ? '' : json_encode($json, JSON_THROW_ON_ERROR);
        $base = ['origin' => self::ORIGIN, 'x-requested-with' => 'fetch'];
        if ($body !== '') {
            $base['content-type'] = 'application/json';
        }
        $request = new Request($method, $path, array_merge($base, $headers), $body, $this->jar, '203.0.113.7');
        $response = $this->app->handle($request);
        foreach ($this->app->cookies as $cookie) {
            $expires = $cookie['options']['expires'] ?? 0;
            if ($cookie['value'] === '' || ($expires !== 0 && $expires < $this->clock->now())) {
                unset($this->jar[$cookie['name']]);
            } else {
                $this->jar[$cookie['name']] = $cookie['value'];
            }
        }
        return $response;
    }

    protected function assertStatus(int $status, Response $response): void
    {
        $this->assertSame($status, $response->status, json_encode($response->body) ?: '');
    }
}
