<?php
declare(strict_types=1);

namespace PetApi\Tests;

use PetApi\Database;

final class InfrastructureTest extends ApiTestCase
{
    public function testHealthAnswersAndMigrationsAreIdempotent(): void
    {
        $this->assertStatus(200, $this->call('GET', '/api/health'));
        $version = Database::migrate(self::$pdo, __DIR__ . '/../migrations');
        $this->assertSame($version, Database::migrate(self::$pdo, __DIR__ . '/../migrations'));
        $this->assertSame(
            $version,
            (int) self::$pdo->query('SELECT MAX(version) FROM schema_version')->fetchColumn(),
        );
    }

    public function testUnknownPathsAndMethods(): void
    {
        $this->assertStatus(404, $this->call('GET', '/api/nope'));
        $response = $this->call('DELETE', '/api/health');
        $this->assertStatus(405, $response);
        $this->assertSame(['GET'], $response->body['allow']);
    }

    public function testChangesNeedSameOriginFetch(): void
    {
        $this->assertStatus(403, $this->call('POST', '/api/health', [], ['origin' => 'https://evil.test']));
        $this->assertStatus(403, $this->call('POST', '/api/health', [], ['x-requested-with' => '']));
        $this->assertStatus(415, $this->call('POST', '/api/health', ['a' => 1], ['content-type' => 'text/plain']));
        // Same-origin JSON passes the check and reaches routing.
        $this->assertStatus(405, $this->call('POST', '/api/health', ['a' => 1]));
    }
}
