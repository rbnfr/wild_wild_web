<?php
declare(strict_types=1);

namespace PetApi\Tests;

use PetApi\Response;

final class PetTest extends ApiTestCase
{
    private const PASSWORD = 'correct horse battery';
    private const HOUR = 3600;
    private const DAY = 86400;

    protected function setUp(): void
    {
        parent::setUp();
        $this->assertStatus(202, $this->call('POST', '/api/auth/register', [
            'email' => 'luna@example.com',
            'password' => self::PASSWORD,
            'displayName' => 'Luna',
            'locale' => 'es',
            'acceptPrivacy' => true,
            'ageConfirmed' => true,
        ]));
        preg_match('/#t=([A-Za-z0-9_-]{43})/', end($this->mail->sent)['text'], $match);
        $this->assertStatus(200, $this->call('POST', '/api/auth/verify', ['token' => $match[1]]));
    }

    private function adopt(string $species = 'cat', string $breed = 'siamese', string $name = 'Miso'): Response
    {
        return $this->call('POST', '/api/pet', ['species' => $species, 'breed' => $breed, 'name' => $name]);
    }

    /** @return array<string, mixed> */
    private function pet(): array
    {
        $response = $this->call('GET', '/api/pet');
        $this->assertStatus(200, $response);
        return $response->body['pet'];
    }

    private function act(string $action): Response
    {
        return $this->call('POST', '/api/pet/action', ['action' => $action]);
    }

    public function testNeedsASession(): void
    {
        $this->jar = [];
        $this->assertStatus(401, $this->call('GET', '/api/pet'));
        $this->assertStatus(401, $this->adopt());
    }

    public function testAdoptOnce(): void
    {
        $this->assertSame(['pet' => null], $this->call('GET', '/api/pet')->body);
        $this->assertStatus(422, $this->adopt('cat', 'labrador'));
        $this->assertStatus(422, $this->adopt('hamster', 'siamese'));
        $this->assertStatus(422, $this->adopt(name: "Mi\u{0007}so"));
        $this->assertStatus(422, $this->adopt(name: str_repeat('a', 25)));

        $adopted = $this->adopt(name: '  Miso  ');
        $this->assertStatus(201, $adopted);
        $pet = $adopted->body['pet'];
        $this->assertSame(['cat', 'siamese', 'Miso', 'young'], [$pet['species'], $pet['breed'], $pet['name'], $pet['stage']]);
        $this->assertSame(['satiety' => 80, 'happiness' => 80, 'energy' => 80], $pet['stats']);
        $this->assertSame('happy', $pet['mood']);
        $this->assertSame([], $pet['accessories']);
        $this->assertFalse($pet['walkHidden']);
        $this->assertSame(['feed' => 0, 'play' => 0, 'pet' => 0, 'rest' => 0], $pet['cooldowns']);

        $this->assertSame('already_adopted', $this->adopt('dog', 'beagle')->body['error']);
        $this->assertSame('siamese', $this->pet()['breed']);
    }

    public static function newBreeds(): iterable
    {
        foreach (['corgi', 'husky', 'dalmatian'] as $breed) {
            yield $breed => ['dog', $breed];
        }
        foreach (['ragdoll', 'russian-blue', 'turkish-van'] as $breed) {
            yield $breed => ['cat', $breed];
        }
    }

    #[\PHPUnit\Framework\Attributes\DataProvider('newBreeds')]
    public function testNewBreedAndOutfit(string $species, string $breed): void
    {
        $this->assertStatus(422, $this->adopt($species === 'dog' ? 'cat' : 'dog', $breed));
        $this->assertStatus(201, $this->adopt($species, $breed));
        $outfit = [
            ['kind' => 'crown', 'colour' => 'mint'],
            ['kind' => 'bowtie', 'colour' => 'orange'],
            ['kind' => 'monocle', 'colour' => 'ivory'],
        ];
        $this->assertStatus(200, $this->call('PATCH', '/api/pet', ['accessories' => $outfit]));
        $pet = $this->pet();
        $this->assertSame($breed, $pet['breed']);
        $this->assertSame($outfit, $pet['accessories']);
    }

    public function testNeedsFallWithTimeButNeverBelowTheFloor(): void
    {
        $this->adopt();
        $this->clock->advance(12 * self::HOUR);
        $this->assertSame(['satiety' => 40, 'happiness' => 47, 'energy' => 55], $this->pet()['stats']);

        $this->clock->advance(5 * self::DAY);
        $pet = $this->pet();
        $this->assertSame(['satiety' => 10, 'happiness' => 10, 'energy' => 10], $pet['stats']);
        $this->assertSame('sad', $pet['mood']);
        $this->assertSame('young', $pet['stage']);
    }

    public function testCareActionsAndCooldowns(): void
    {
        $this->adopt();
        $this->clock->advance(6 * self::HOUR);
        $fed = $this->act('feed');
        $this->assertStatus(200, $fed);
        $this->assertSame(80 - 20 + 35, $fed->body['pet']['stats']['satiety']);
        $this->assertSame(2 * self::HOUR, $fed->body['pet']['cooldowns']['feed']);

        $again = $this->act('feed');
        $this->assertStatus(409, $again);
        $this->assertSame(['error' => 'cooldown', 'retryAfter' => 2 * self::HOUR], $again->body);

        $this->clock->advance(2 * self::HOUR);
        $this->assertStatus(200, $this->act('feed'));
        $this->assertSame(100, $this->pet()['stats']['satiety'], 'capped at 100');
        $this->assertStatus(422, $this->act('dance'));
    }

    public function testATiredPetRestsBeforePlaying(): void
    {
        $this->adopt('dog', 'beagle', 'Toby');
        $this->clock->advance(30 * self::HOUR);
        $this->assertSame('too_tired', $this->act('play')->body['error']);
        $this->assertStatus(200, $this->act('rest'));
        $played = $this->act('play');
        $this->assertStatus(200, $played);
        $this->assertSame(18 + 40 - 15, $played->body['pet']['stats']['energy']);
    }

    public function testGrowsIntoAnAdultWithTwoWeeksOfCare(): void
    {
        $adoptedAt = $this->clock->now();
        $this->adopt('dog', 'labrador', 'Kira');
        $adultAt = null;
        for ($check = 0; $check < 15 * 8; $check++) {
            $this->clock->advance(3 * self::HOUR);
            foreach (['feed', 'rest', 'play', 'pet'] as $action) {
                $this->act($action);
            }
            $pet = $this->pet();
            $this->assertGreaterThanOrEqual(50, array_sum($pet['stats']) / 3);
            $this->assertLessThanOrEqual(6, $pet['growth']['today']);
            if ($pet['stage'] === 'adult') {
                $adultAt = $pet['adultAt'];
                break;
            }
        }
        // Six points on each of 14 days: from 08:00 UTC on the first day to
        // 06:00 on the fourteenth.
        $this->assertSame($adoptedAt + 13 * self::DAY - 2 * self::HOUR, $adultAt);
        $this->assertSame(84.0, (float) $this->pet()['growth']['points']);
    }

    public function testANeglectedPetIsSadAndStopsGrowingUntilCaredFor(): void
    {
        $this->adopt();
        $this->clock->advance(3 * self::DAY);
        $pet = $this->pet();
        $this->assertSame('sad', $pet['mood']);
        $points = $pet['growth']['points'];
        $this->assertLessThanOrEqual(6, $points);

        $this->clock->advance(self::DAY);
        $this->assertSame($points, $this->pet()['growth']['points']);

        // One round of care helps; a second, two hours later, cheers it up.
        foreach (['feed', 'rest', 'pet', 'play'] as $action) {
            $this->assertStatus(200, $this->act($action));
        }
        $this->assertSame('sad', $this->pet()['mood']);
        $this->clock->advance(2 * self::HOUR);
        foreach (['feed', 'pet', 'play'] as $action) {
            $this->assertStatus(200, $this->act($action));
        }
        $this->assertSame('content', $this->pet()['mood']);
        $this->clock->advance(self::HOUR);
        $this->assertGreaterThan($points, $this->pet()['growth']['points']);
    }

    public function testNameAccessoriesAndWalkSetting(): void
    {
        $this->assertStatus(404, $this->call('PATCH', '/api/pet', ['name' => 'Nube']));
        $this->adopt();
        $this->assertStatus(422, $this->call('PATCH', '/api/pet', []));
        $updated = $this->call('PATCH', '/api/pet', [
            'name' => 'Nube',
            'accessories' => [['kind' => 'bandana', 'colour' => 'red'], ['kind' => 'hat', 'colour' => 'blue']],
            'walkHidden' => true,
        ]);
        $this->assertStatus(200, $updated);
        $pet = $updated->body['pet'];
        $this->assertSame('Nube', $pet['name']);
        $this->assertSame([['kind' => 'bandana', 'colour' => 'red'], ['kind' => 'hat', 'colour' => 'blue']], $pet['accessories']);
        $this->assertTrue($pet['walkHidden']);

        foreach ([
            [['kind' => 'collar', 'colour' => 'red'], ['kind' => 'bandana', 'colour' => 'blue']],
            [['kind' => 'unknown', 'colour' => 'red']],
            [['kind' => 'hat', 'colour' => 'gold']],
            ['hat'],
            ['kind' => 'hat', 'colour' => 'red'],
        ] as $invalid) {
            $this->assertStatus(422, $this->call('PATCH', '/api/pet', ['accessories' => $invalid]));
        }
        $this->assertStatus(422, $this->call('PATCH', '/api/pet', ['walkHidden' => 'yes']));
        $this->assertSame([], $this->call('PATCH', '/api/pet', ['accessories' => []])->body['pet']['accessories']);
    }

    public function testDeletingTheAccountDeletesThePet(): void
    {
        $this->adopt();
        $this->assertStatus(204, $this->call('DELETE', '/api/me', ['currentPassword' => self::PASSWORD]));
        $this->assertSame(0, (int) self::$pdo->query('SELECT COUNT(*) FROM pets')->fetchColumn());
    }
}
