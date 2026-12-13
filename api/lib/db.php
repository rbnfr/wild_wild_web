<?php
declare(strict_types=1);

namespace PetApi;

use PDO;

final class Database
{
    private const LOCK = 'pet_api_migrations';

    public static function connect(Config $config): PDO
    {
        $db = $config->db();
        return new PDO($db['dsn'], $db['user'], $db['password'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
            PDO::ATTR_STRINGIFY_FETCHES => false,
        ]);
    }

    /**
     * Applies the SQL files in migrations/ that are newer than the stored
     * version, in order. Shared hosting has no deploy hook, so the first
     * request after a deploy does it; a named lock keeps two requests from
     * running the same migration.
     */
    public static function migrate(PDO $pdo, string $directory): int
    {
        $files = glob(rtrim($directory, '/') . '/[0-9][0-9][0-9]_*.sql') ?: [];
        sort($files);
        $latest = $files === [] ? 0 : (int) basename(end($files));
        $pdo->exec('CREATE TABLE IF NOT EXISTS schema_version (version INT NOT NULL) ENGINE=InnoDB');
        if (self::current($pdo) >= $latest) {
            return $latest;
        }
        $locked = $pdo->query("SELECT GET_LOCK('" . self::LOCK . "', 10)")->fetchColumn();
        if ((int) $locked !== 1) {
            throw new \RuntimeException('Could not lock the schema for migration');
        }
        try {
            $current = self::current($pdo);
            foreach ($files as $file) {
                $version = (int) basename($file);
                if ($version <= $current) {
                    continue;
                }
                // DDL commits implicitly in MySQL, so each statement runs alone
                // and the version is stored after the whole file succeeded.
                foreach (self::statements((string) file_get_contents($file)) as $statement) {
                    $pdo->exec($statement);
                }
                $pdo->exec('DELETE FROM schema_version');
                $pdo->prepare('INSERT INTO schema_version (version) VALUES (?)')->execute([$version]);
                $current = $version;
            }
            return $current;
        } finally {
            $pdo->query("SELECT RELEASE_LOCK('" . self::LOCK . "')");
        }
    }

    private static function current(PDO $pdo): int
    {
        return (int) ($pdo->query('SELECT MAX(version) FROM schema_version')->fetchColumn() ?: 0);
    }

    /** @return list<string> */
    private static function statements(string $sql): array
    {
        $sql = preg_replace('/^\s*--.*$/m', '', $sql) ?? '';
        return array_values(array_filter(array_map('trim', explode(';', $sql))));
    }
}
