<?php
declare(strict_types=1);

namespace PetApi;

/**
 * Account emails in Spanish and English. Links carry the token in the URL
 * fragment, which browsers never send to the server or in Referer headers.
 */
final class Emails
{
    private const PATHS = [
        'verify' => ['es' => '/es/verificar/', 'en' => '/en/verify/'],
        'reset' => ['es' => '/es/recuperar/', 'en' => '/en/reset/'],
        'account' => ['es' => '/es/cuenta/', 'en' => '/en/account/'],
    ];

    private const TEXT = [
        'es' => [
            'verify' => [
                'subject' => 'Confirma tu email',
                'body' => "Hola, {name}:\n\nPara activar tu cuenta y adoptar tu mascota, abre este enlace en las próximas 24 horas:\n\n{link}\n\nSi no has creado una cuenta, ignora este mensaje y no se activará.",
            ],
            'reset' => [
                'subject' => 'Restablece tu contraseña',
                'body' => "Hola, {name}:\n\nPara elegir una contraseña nueva, abre este enlace en la próxima hora:\n\n{link}\n\nSi no lo has pedido tú, ignora este mensaje: tu contraseña no cambia.",
            ],
            'exists' => [
                'subject' => 'Ya tienes una cuenta',
                'body' => "Hola, {name}:\n\nAlguien ha intentado crear una cuenta con este email, pero ya tienes una. Puedes entrar aquí:\n\n{link}\n\nSi has olvidado la contraseña, en esa página puedes pedir una nueva. Si no has sido tú, no tienes que hacer nada.",
            ],
            'signature' => "\n\n— Mary Granero · marywildbehavior.com",
        ],
        'en' => [
            'verify' => [
                'subject' => 'Confirm your email',
                'body' => "Hi {name},\n\nTo activate your account and adopt your pet, open this link within 24 hours:\n\n{link}\n\nIf you did not create an account, ignore this message and it will not be activated.",
            ],
            'reset' => [
                'subject' => 'Reset your password',
                'body' => "Hi {name},\n\nTo choose a new password, open this link within the next hour:\n\n{link}\n\nIf you did not ask for this, ignore this message: your password does not change.",
            ],
            'exists' => [
                'subject' => 'You already have an account',
                'body' => "Hi {name},\n\nSomeone tried to create an account with this email, but you already have one. You can sign in here:\n\n{link}\n\nIf you forgot your password, you can ask for a new one on that page. If it was not you, there is nothing to do.",
            ],
            'signature' => "\n\n— Mary Granero · marywildbehavior.com",
        ],
    ];

    public function __construct(private readonly App $app)
    {
    }

    /** @param array<string, mixed> $user */
    public function send(string $kind, array $user, ?string $token = null): void
    {
        $locale = $user['locale'] === 'en' ? 'en' : 'es';
        $text = self::TEXT[$locale][$kind];
        $page = $kind === 'exists' ? 'account' : $kind;
        $link = $this->app->config->origin() . self::PATHS[$page][$locale] . ($token === null ? '' : "#t={$token}");
        $body = strtr($text['body'], ['{name}' => (string) $user['display_name'], '{link}' => $link]);
        $this->app->mailer()->send((string) $user['email'], $text['subject'], $body . self::TEXT[$locale]['signature']);
    }
}
