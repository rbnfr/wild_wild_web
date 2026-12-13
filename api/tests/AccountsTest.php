<?php
declare(strict_types=1);

namespace PetApi\Tests;

use PetApi\Accounts;

final class AccountsTest extends ApiTestCase
{
    private const EMAIL = 'luna@example.com';
    private const PASSWORD = 'correct horse battery';

    private function signUp(string $email = self::EMAIL, string $locale = 'es'): \PetApi\Response
    {
        return $this->call('POST', '/api/auth/register', [
            'email' => $email,
            'password' => self::PASSWORD,
            'displayName' => 'Luna',
            'locale' => $locale,
            'acceptPrivacy' => true,
            'ageConfirmed' => true,
        ]);
    }

    /** The token in the link of the last email sent. */
    private function lastToken(): string
    {
        $mail = end($this->mail->sent);
        $this->assertNotFalse($mail);
        $this->assertMatchesRegularExpression('/#t=([A-Za-z0-9_-]{43})/', $mail['text']);
        preg_match('/#t=([A-Za-z0-9_-]{43})/', $mail['text'], $match);
        return $match[1];
    }

    private function signedUpAndVerified(): void
    {
        $this->assertStatus(202, $this->signUp());
        $this->assertStatus(200, $this->call('POST', '/api/auth/verify', ['token' => $this->lastToken()]));
    }

    public function testSignUpVerifyAndSessionCookies(): void
    {
        $this->assertStatus(202, $this->signUp('Luna@Example.com'));
        $this->assertCount(1, $this->mail->sent);
        $mail = $this->mail->sent[0];
        $this->assertSame(self::EMAIL, $mail['to']);
        $this->assertSame('Confirma tu email', $mail['subject']);
        $this->assertStringContainsString(self::ORIGIN . '/es/verificar/#t=', $mail['text']);
        $this->assertArrayNotHasKey('__Host-sid', $this->jar, 'no session before verification');

        $this->assertStatus(403, $this->call('POST', '/api/auth/login', ['email' => self::EMAIL, 'password' => self::PASSWORD]));

        $token = $this->lastToken();
        $verified = $this->call('POST', '/api/auth/verify', ['token' => $token]);
        $this->assertStatus(200, $verified);
        $this->assertSame('Luna', $verified->body['user']['displayName']);
        $this->assertArrayHasKey('__Host-sid', $this->jar);
        $this->assertSame('1', $this->jar['pet']);
        $cookie = $this->app->cookies[0];
        $this->assertSame('__Host-sid', $cookie['name']);
        $this->assertTrue($cookie['options']['httponly']);
        $this->assertTrue($cookie['options']['secure']);
        $this->assertSame('/', $cookie['options']['path']);
        $this->assertSame('Lax', $cookie['options']['samesite']);
        $this->assertFalse($this->app->cookies[1]['options']['httponly'], 'the hint cookie is readable');

        $this->assertStatus(400, $this->call('POST', '/api/auth/verify', ['token' => $token]), 'single use');

        $me = $this->call('GET', '/api/me');
        $this->assertStatus(200, $me);
        $this->assertSame(self::EMAIL, $me->body['user']['email']);
        $this->assertArrayNotHasKey('password_hash', $me->body['user']);
    }

    public function testValidation(): void
    {
        $base = [
            'email' => self::EMAIL, 'password' => self::PASSWORD, 'displayName' => 'Luna',
            'acceptPrivacy' => true, 'ageConfirmed' => true,
        ];
        foreach ([
            ['email', 'not-an-email', 'invalid_field'],
            ['password', 'short', 'password_too_short'],
            ['displayName', str_repeat('x', 41), 'invalid_field'],
            ['acceptPrivacy', false, 'invalid_field'],
            ['ageConfirmed', null, 'invalid_field'],
            ['locale', 'fr', 'invalid_field'],
        ] as [$field, $value, $error]) {
            $response = $this->call('POST', '/api/auth/register', [$field => $value] + $base);
            $this->assertStatus(422, $response);
            $this->assertSame($error, $response->body['error'], $field);
        }
        $this->assertCount(0, $this->mail->sent);
    }

    public function testSignUpNeverRevealsAnExistingEmail(): void
    {
        $this->signedUpAndVerified();
        $again = $this->signUp(self::EMAIL, 'en');
        $this->assertStatus(202, $again);
        $this->assertSame(['status' => 'check_email'], $again->body);
        $this->assertSame('Ya tienes una cuenta', end($this->mail->sent)['subject'], 'mail in the account language');
        $this->assertSame(1, (int) self::$pdo->query('SELECT COUNT(*) FROM users')->fetchColumn());
    }

    public function testLoginLogoutAndWrongPassword(): void
    {
        $this->signedUpAndVerified();
        $this->assertStatus(204, $this->call('POST', '/api/auth/logout'));
        $this->assertArrayNotHasKey('__Host-sid', $this->jar);
        $this->assertArrayNotHasKey('pet', $this->jar);
        $this->assertStatus(401, $this->call('GET', '/api/me'));

        $wrong = $this->call('POST', '/api/auth/login', ['email' => self::EMAIL, 'password' => 'wrong password!']);
        $this->assertStatus(401, $wrong);
        $unknown = $this->call('POST', '/api/auth/login', ['email' => 'nobody@example.com', 'password' => 'wrong password!']);
        $this->assertSame($wrong->body, $unknown->body);

        $this->assertStatus(200, $this->call('POST', '/api/auth/login', ['email' => self::EMAIL, 'password' => self::PASSWORD]));
        $this->assertStatus(200, $this->call('GET', '/api/me'));
    }

    public function testLoginIsRateLimitedPerEmail(): void
    {
        $this->signedUpAndVerified();
        for ($i = 0; $i < 8; $i++) {
            $this->call('POST', '/api/auth/login', ['email' => self::EMAIL, 'password' => 'wrong password!']);
        }
        $blocked = $this->call('POST', '/api/auth/login', ['email' => self::EMAIL, 'password' => self::PASSWORD]);
        $this->assertStatus(429, $blocked);
        $this->assertGreaterThan(0, $blocked->body['retryAfter']);
        $this->clock->advance(901);
        $this->assertStatus(200, $this->call('POST', '/api/auth/login', ['email' => self::EMAIL, 'password' => self::PASSWORD]));
    }

    public function testPasswordResetEndsOtherSessions(): void
    {
        $this->signedUpAndVerified();
        $otherDevice = $this->jar;
        $this->jar = [];
        $this->assertStatus(202, $this->call('POST', '/api/auth/forgot', ['email' => self::EMAIL]));
        $this->assertStatus(202, $this->call('POST', '/api/auth/forgot', ['email' => 'nobody@example.com']));
        $mail = end($this->mail->sent);
        $this->assertSame('Restablece tu contraseña', $mail['subject']);
        $token = $this->lastToken();

        $this->assertStatus(422, $this->call('POST', '/api/auth/reset', ['token' => $token, 'password' => 'short']));
        $this->assertStatus(200, $this->call('POST', '/api/auth/reset', ['token' => $token, 'password' => 'a brand new passphrase']));
        $this->assertStatus(200, $this->call('GET', '/api/me'));

        $mine = $this->jar;
        $this->jar = $otherDevice;
        $this->assertStatus(401, $this->call('GET', '/api/me'), 'other devices are signed out');
        $this->jar = $mine;
        $this->assertStatus(401, $this->call('POST', '/api/auth/login', ['email' => self::EMAIL, 'password' => self::PASSWORD]));
    }

    public function testResetLinksExpire(): void
    {
        $this->signedUpAndVerified();
        $this->call('POST', '/api/auth/forgot', ['email' => self::EMAIL]);
        $token = $this->lastToken();
        $this->clock->advance(Accounts::RESET_TTL + 1);
        $this->assertStatus(400, $this->call('POST', '/api/auth/reset', ['token' => $token, 'password' => 'a brand new passphrase']));
    }

    public function testUpdateAndDeleteNeedTheCurrentPassword(): void
    {
        $this->signedUpAndVerified();
        $renamed = $this->call('PATCH', '/api/me', ['displayName' => '  Kira ', 'locale' => 'en']);
        $this->assertStatus(200, $renamed);
        $this->assertSame('Kira', $renamed->body['user']['displayName']);
        $this->assertSame('en', $renamed->body['user']['locale']);

        $this->assertStatus(403, $this->call('PATCH', '/api/me', ['newPassword' => 'another long one', 'currentPassword' => 'nope']));
        $this->assertStatus(200, $this->call('PATCH', '/api/me', ['newPassword' => 'another long one', 'currentPassword' => self::PASSWORD]));

        $this->assertStatus(403, $this->call('DELETE', '/api/me', ['currentPassword' => self::PASSWORD]));
        $this->assertStatus(204, $this->call('DELETE', '/api/me', ['currentPassword' => 'another long one']));
        $this->assertArrayNotHasKey('__Host-sid', $this->jar);
        $this->assertSame(0, (int) self::$pdo->query('SELECT COUNT(*) FROM users')->fetchColumn());
        $this->assertSame(0, (int) self::$pdo->query('SELECT COUNT(*) FROM sessions')->fetchColumn());
    }

    public function testUnverifiedAccountsAreRemovedAfterAWeek(): void
    {
        $this->assertStatus(202, $this->signUp());
        $this->clock->advance(Accounts::UNVERIFIED_TTL + 1);
        $this->assertStatus(202, $this->signUp('other@example.com'));
        $emails = self::$pdo->query('SELECT email FROM users')->fetchAll(\PDO::FETCH_COLUMN);
        $this->assertSame(['other@example.com'], $emails);
    }

    public function testTamperedSessionCookiesAreRejected(): void
    {
        $this->signedUpAndVerified();
        $this->jar['__Host-sid'] = str_repeat('A', 43);
        $this->assertStatus(401, $this->call('GET', '/api/me'));
        $this->jar['__Host-sid'] = "' OR 1=1 --";
        $this->assertStatus(401, $this->call('GET', '/api/me'));
    }
}
