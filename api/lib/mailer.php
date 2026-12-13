<?php
declare(strict_types=1);

namespace PetApi;

use PHPMailer\PHPMailer\PHPMailer;

interface Mailer
{
    /** Plain-text email to one recipient. */
    public function send(string $to, string $subject, string $text): void;
}

/** SMTP through PHPMailer, with the sender configured on the server. */
final class SmtpMailer implements Mailer
{
    public function __construct(private readonly Config $config)
    {
    }

    public function send(string $to, string $subject, string $text): void
    {
        $settings = $this->config->mail();
        $mail = new PHPMailer(true);
        $mail->isSMTP();
        $mail->Host = (string) $settings['host'];
        $mail->Port = (int) $settings['port'];
        $encryption = (string) ($settings['encryption'] ?? 'tls');
        if ($encryption === 'none') {
            $mail->SMTPAutoTLS = false;
        } else {
            $mail->SMTPSecure = $encryption === 'ssl' ? PHPMailer::ENCRYPTION_SMTPS : PHPMailer::ENCRYPTION_STARTTLS;
        }
        if (($settings['user'] ?? '') !== '') {
            $mail->SMTPAuth = true;
            $mail->Username = (string) $settings['user'];
            $mail->Password = (string) $settings['password'];
        }
        $mail->CharSet = PHPMailer::CHARSET_UTF8;
        $mail->setFrom((string) $settings['from'], (string) ($settings['from_name'] ?? ''));
        $mail->addAddress($to);
        $mail->Subject = $subject;
        $mail->Body = $text;
        $mail->send();
    }
}

/** Keeps messages in memory, for tests. */
final class MemoryMailer implements Mailer
{
    /** @var list<array{to: string, subject: string, text: string}> */
    public array $sent = [];

    public function send(string $to, string $subject, string $text): void
    {
        $this->sent[] = ['to' => $to, 'subject' => $subject, 'text' => $text];
    }
}
