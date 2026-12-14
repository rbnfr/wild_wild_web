<?php
declare(strict_types=1);

namespace PetApi;

/**
 * How a pet's needs and growth change with time. Pure: it works on the
 * stored row and a timestamp, so reads need no cron job and tests can jump
 * days ahead with a fixed clock.
 *
 * Care is gentle. Needs fall from full to empty in a day or two but never
 * below FLOOR; a neglected pet looks sad and stops growing, nothing worse.
 * It grows one point per hour while its average need is at least
 * GOOD_AVERAGE, at most DAILY_GROWTH points per UTC day, and becomes an
 * adult at ADULT_AT points: two weeks of regular care.
 */
final class PetLife
{
    public const STATS = ['satiety', 'happiness', 'energy'];
    /** Points lost per hour. */
    public const DECAY = ['satiety' => 100 / 30, 'happiness' => 100 / 36, 'energy' => 100 / 48];
    public const FLOOR = 10.0;
    public const START = 80.0;
    public const GOOD_AVERAGE = 50.0;
    public const DAILY_GROWTH = 6.0;
    public const ADULT_AT = 84.0;

    /**
     * What each care action does, and how long until it can be repeated.
     * `needs` is the least energy the action takes.
     */
    public const ACTIONS = [
        'feed' => ['column' => 'fed_at', 'cooldown' => 7200, 'effects' => ['satiety' => 35, 'happiness' => 5]],
        'play' => ['column' => 'played_at', 'cooldown' => 2700, 'effects' => ['happiness' => 25, 'energy' => -15], 'needs' => 25],
        'pet' => ['column' => 'petted_at', 'cooldown' => 900, 'effects' => ['happiness' => 10]],
        'rest' => ['column' => 'rested_at', 'cooldown' => 10800, 'effects' => ['energy' => 40]],
    ];

    /**
     * The row as it is at `$now`: needs decayed and growth added for the
     * time since stats_at.
     *
     * @param array<string, mixed> $pet
     * @return array<string, mixed>
     */
    public static function advance(array $pet, int $now): array
    {
        $from = (int) $pet['stats_at'];
        $elapsed = max(0, $now - $from);
        $start = [];
        foreach (self::STATS as $stat) {
            $start[$stat] = (float) $pet[$stat];
        }
        $good = self::goodSeconds($start, $elapsed);
        if ($pet['adult_at'] === null && $good > 0) {
            $pet = self::grow($pet, $from, $from + $good);
        }
        foreach (self::STATS as $stat) {
            $pet[$stat] = self::decayed($start[$stat], $stat, $elapsed);
        }
        $pet['stats_at'] = max($from, $now);
        return $pet;
    }

    /** @param array<string, float> $stats */
    public static function average(array $stats): float
    {
        return array_sum(array_map(static fn (string $stat) => (float) $stats[$stat], self::STATS)) / count(self::STATS);
    }

    private static function decayed(float $value, string $stat, int $seconds): float
    {
        if ($value <= self::FLOOR) {
            return $value;
        }
        return max(self::FLOOR, $value - self::DECAY[$stat] * $seconds / 3600);
    }

    /**
     * How long, out of `$elapsed`, the average need stayed good. Needs only
     * fall, so the average is non-increasing and a bisection finds the edge.
     *
     * @param array<string, float> $start
     */
    private static function goodSeconds(array $start, int $elapsed): int
    {
        $averageAt = static function (int $seconds) use ($start): float {
            $now = [];
            foreach (self::STATS as $stat) {
                $now[$stat] = self::decayed($start[$stat], $stat, $seconds);
            }
            return self::average($now);
        };
        if ($averageAt(0) < self::GOOD_AVERAGE) {
            return 0;
        }
        if ($averageAt($elapsed) >= self::GOOD_AVERAGE) {
            return $elapsed;
        }
        [$low, $high] = [0, $elapsed];
        while ($high - $low > 1) {
            $middle = intdiv($low + $high, 2);
            if ($averageAt($middle) >= self::GOOD_AVERAGE) {
                $low = $middle;
            } else {
                $high = $middle;
            }
        }
        return $low;
    }

    /**
     * Adds a point per good hour between `$from` and `$to`, day by day.
     *
     * @param array<string, mixed> $pet
     * @return array<string, mixed>
     */
    private static function grow(array $pet, int $from, int $to): array
    {
        while ($from < $to) {
            $day = intdiv($from, 86400);
            $until = min($to, ($day + 1) * 86400);
            if ((int) $pet['growth_day'] !== $day) {
                $pet['growth_day'] = $day;
                $pet['growth_today'] = 0.0;
            }
            $room = min(self::DAILY_GROWTH - (float) $pet['growth_today'], self::ADULT_AT - (float) $pet['growth']);
            $points = min(($until - $from) / 3600, max(0.0, $room));
            $pet['growth'] = (float) $pet['growth'] + $points;
            $pet['growth_today'] = (float) $pet['growth_today'] + $points;
            if ($pet['growth'] >= self::ADULT_AT - 1e-9) {
                $pet['growth'] = self::ADULT_AT;
                $pet['adult_at'] = $from + (int) ceil($points * 3600);
                break;
            }
            $from = $until;
        }
        return $pet;
    }
}

/** The pet endpoints: adopt up to two pets, look after, dress up and rename each. */
final class Pets
{
    public const NAME_MAX = 24;
    /** How many pets one account can have at once. */
    public const MAX_PETS = 2;
    /** Kept in step with src/lib/pet/breeds.ts (a unit test checks it). */
    public const BREEDS = [
        'dog' => ['labrador', 'german-shepherd', 'beagle', 'border-collie', 'chihuahua', 'galgo', 'corgi', 'husky', 'dalmatian'],
        'cat' => ['european-shorthair', 'siamese', 'persian', 'maine-coon', 'bengal', 'british-shorthair', 'ragdoll', 'russian-blue', 'turkish-van'],
    ];
    /** Accessory kind => where it is worn; one per place. Mirrors src/lib/pet/accessories.ts. */
    public const ACCESSORIES = ['collar' => 'neck', 'bandana' => 'neck', 'scarf' => 'neck', 'bowtie' => 'neck', 'bow' => 'head', 'hat' => 'head', 'crown' => 'head', 'flower' => 'head', 'beanie' => 'head', 'glasses' => 'face', 'shades' => 'face', 'monocle' => 'face'];
    public const COLOURS = ['red', 'blue', 'green', 'yellow', 'pink', 'purple', 'black', 'mint', 'orange', 'ivory'];

    private readonly Sessions $sessions;

    public function __construct(private readonly App $app)
    {
        $this->sessions = new Sessions($app);
    }

    public static function register(App $app): void
    {
        $handler = static fn (string $method) => static fn (Request $request, App $app, array $params = []): Response
            => (new self($app))->{$method}($request, $params);
        $app->route('GET', '/api/pets', $handler('list'));
        $app->route('POST', '/api/pets', $handler('adopt'));
        $app->route('PATCH', '/api/pets/{id}', $handler('update'));
        $app->route('POST', '/api/pets/{id}/action', $handler('act'));
    }

    public function list(Request $request): Response
    {
        $user = $this->sessions->requireUser($request);
        $statement = $this->app->db()->prepare('SELECT * FROM pets WHERE user_id = ? ORDER BY slot');
        $statement->execute([$user['id']]);
        return Response::json(['pets' => array_map(fn (array $pet) => $this->publicPet($pet), $statement->fetchAll())]);
    }

    public function adopt(Request $request): Response
    {
        $user = $this->sessions->requireUser($request);
        $data = $request->json();
        $species = $data['species'] ?? null;
        if (!is_string($species) || !isset(self::BREEDS[$species])) {
            throw new HttpError(422, 'invalid_field', ['field' => 'species']);
        }
        $breed = $data['breed'] ?? null;
        if (!in_array($breed, self::BREEDS[$species], true)) {
            throw new HttpError(422, 'invalid_field', ['field' => 'breed']);
        }
        $name = $this->name($data);
        $db = $this->app->db();
        $taken = $db->prepare('SELECT slot FROM pets WHERE user_id = ?');
        $taken->execute([$user['id']]);
        $free = array_values(array_diff(range(1, self::MAX_PETS), array_map('intval', $taken->fetchAll(\PDO::FETCH_COLUMN))));
        if ($free === []) {
            throw new HttpError(409, 'pet_limit', ['max' => self::MAX_PETS]);
        }
        $now = $this->app->clock->now();
        // The unique (user_id, slot) key turns a racing second request into
        // an ignored insert rather than a third pet.
        $insert = $db->prepare(
            'INSERT IGNORE INTO pets (user_id, slot, species, breed, name, born_at, satiety, happiness, energy, stats_at, growth_day)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        );
        $insert->execute([$user['id'], $free[0], $species, $breed, $name, $now, PetLife::START, PetLife::START, PetLife::START, $now, intdiv($now, 86400)]);
        if ($insert->rowCount() === 0) {
            throw new HttpError(409, 'pet_limit', ['max' => self::MAX_PETS]);
        }
        $pet = $this->find((int) $user['id'], (int) $db->lastInsertId());
        return Response::json(['pet' => $this->publicPet($pet)], 201);
    }

    /** @param array<string, string> $params */
    public function update(Request $request, array $params): Response
    {
        $user = $this->sessions->requireUser($request);
        $id = $this->petId($params);
        $data = $request->json();
        $changes = [];
        if (array_key_exists('name', $data)) {
            $changes['name'] = $this->name($data);
        }
        if (array_key_exists('accessories', $data)) {
            $changes['accessories'] = json_encode($this->accessories($data['accessories']), JSON_THROW_ON_ERROR);
        }
        if (array_key_exists('walkHidden', $data)) {
            if (!is_bool($data['walkHidden'])) {
                throw new HttpError(422, 'invalid_field', ['field' => 'walkHidden']);
            }
            $changes['walk_hidden'] = (int) $data['walkHidden'];
        }
        if ($changes === []) {
            throw new HttpError(422, 'nothing_to_change');
        }
        $this->find((int) $user['id'], $id) ?? throw new HttpError(404, 'no_pet');
        $set = implode(', ', array_map(static fn (string $column) => "{$column} = ?", array_keys($changes)));
        $this->app->db()->prepare("UPDATE pets SET {$set} WHERE id = ? AND user_id = ?")
            ->execute([...array_values($changes), $id, $user['id']]);
        return Response::json(['pet' => $this->publicPet($this->find((int) $user['id'], $id))]);
    }

    /** @param array<string, string> $params */
    public function act(Request $request, array $params): Response
    {
        $user = $this->sessions->requireUser($request);
        $id = $this->petId($params);
        $action = $request->json()['action'] ?? null;
        if (!is_string($action) || !isset(PetLife::ACTIONS[$action])) {
            throw new HttpError(422, 'invalid_field', ['field' => 'action']);
        }
        $rule = PetLife::ACTIONS[$action];
        $db = $this->app->db();
        $now = $this->app->clock->now();
        $db->beginTransaction();
        try {
            $pet = $this->find((int) $user['id'], $id, lock: true) ?? throw new HttpError(404, 'no_pet');
            $wait = $this->cooldowns($pet, $now)[$action];
            if ($wait > 0) {
                throw new HttpError(409, 'cooldown', ['retryAfter' => $wait]);
            }
            $pet = PetLife::advance($pet, $now);
            if (isset($rule['needs']) && $pet['energy'] < $rule['needs']) {
                throw new HttpError(409, 'too_tired');
            }
            foreach ($rule['effects'] as $stat => $change) {
                $pet[$stat] = min(100.0, max(PetLife::FLOOR, $pet[$stat] + $change));
            }
            $pet[$rule['column']] = $now;
            $db->prepare(
                "UPDATE pets SET satiety = ?, happiness = ?, energy = ?, stats_at = ?, growth = ?, growth_day = ?,
                 growth_today = ?, adult_at = ?, {$rule['column']} = ? WHERE id = ? AND user_id = ?",
            )->execute([
                $pet['satiety'], $pet['happiness'], $pet['energy'], $pet['stats_at'], $pet['growth'],
                $pet['growth_day'], $pet['growth_today'], $pet['adult_at'], $now, $id, $user['id'],
            ]);
            $db->commit();
        } catch (\Throwable $error) {
            $db->rollBack();
            throw $error;
        }
        return Response::json(['pet' => $this->publicPet($pet)]);
    }

    /** One of the user's pets; another user's id finds nothing. @return array<string, mixed>|null */
    private function find(int $userId, int $id, bool $lock = false): ?array
    {
        $statement = $this->app->db()->prepare('SELECT * FROM pets WHERE id = ? AND user_id = ?' . ($lock ? ' FOR UPDATE' : ''));
        $statement->execute([$id, $userId]);
        return $statement->fetch() ?: null;
    }

    /** @param array<string, string> $params */
    private function petId(array $params): int
    {
        $id = $params['id'] ?? '';
        if (preg_match('/^[1-9][0-9]{0,9}$/', $id) !== 1) {
            throw new HttpError(404, 'no_pet');
        }
        return (int) $id;
    }

    private function name(array $data): string
    {
        $name = stringField($data, 'name', self::NAME_MAX);
        if (preg_match('/\p{C}/u', $name) === 1) {
            throw new HttpError(422, 'invalid_field', ['field' => 'name']);
        }
        return $name;
    }

    /** @return list<array{kind: string, colour: string}> */
    private function accessories(mixed $value): array
    {
        $invalid = new HttpError(422, 'invalid_field', ['field' => 'accessories']);
        if (!is_array($value) || !array_is_list($value) || count($value) > 3) {
            throw $invalid;
        }
        $worn = [];
        $result = [];
        foreach ($value as $item) {
            $kind = is_array($item) ? ($item['kind'] ?? null) : null;
            $colour = is_array($item) ? ($item['colour'] ?? null) : null;
            if (!is_string($kind) || !isset(self::ACCESSORIES[$kind]) || !in_array($colour, self::COLOURS, true)) {
                throw $invalid;
            }
            $place = self::ACCESSORIES[$kind];
            if (isset($worn[$place])) {
                throw $invalid;
            }
            $worn[$place] = true;
            $result[] = ['kind' => $kind, 'colour' => $colour];
        }
        return $result;
    }

    /**
     * Seconds until each action can be done again.
     *
     * @param array<string, mixed> $pet
     * @return array<string, int>
     */
    private function cooldowns(array $pet, int $now): array
    {
        $result = [];
        foreach (PetLife::ACTIONS as $action => $rule) {
            $last = $pet[$rule['column']];
            $result[$action] = $last === null ? 0 : max(0, (int) $last + $rule['cooldown'] - $now);
        }
        return $result;
    }

    /** @param array<string, mixed> $pet */
    private function publicPet(array $pet): array
    {
        $now = $this->app->clock->now();
        $pet = PetLife::advance($pet, $now);
        $stats = [];
        foreach (PetLife::STATS as $stat) {
            $stats[$stat] = (int) round($pet[$stat]);
        }
        $average = PetLife::average($pet);
        return [
            'id' => (int) $pet['id'],
            'species' => $pet['species'],
            'breed' => $pet['breed'],
            'name' => $pet['name'],
            'stage' => $pet['adult_at'] === null ? 'young' : 'adult',
            'bornAt' => (int) $pet['born_at'],
            'adultAt' => $pet['adult_at'] === null ? null : (int) $pet['adult_at'],
            'stats' => $stats,
            'mood' => $average >= 70 ? 'happy' : ($average >= PetLife::GOOD_AVERAGE ? 'content' : 'sad'),
            'growth' => [
                'points' => floor((float) $pet['growth'] * 10) / 10,
                'adultAt' => PetLife::ADULT_AT,
                'today' => intdiv($now, 86400) === (int) $pet['growth_day'] ? floor((float) $pet['growth_today'] * 10) / 10 : 0,
                'dailyMax' => PetLife::DAILY_GROWTH,
            ],
            'cooldowns' => $this->cooldowns($pet, $now),
            'accessories' => json_decode((string) $pet['accessories'], true, 4, JSON_THROW_ON_ERROR),
            'walkHidden' => (bool) $pet['walk_hidden'],
        ];
    }
}
