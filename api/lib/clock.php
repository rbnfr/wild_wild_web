<?php
declare(strict_types=1);

namespace PetApi;

/** Current time, replaceable in tests to simulate hours or weeks passing. */
interface Clock
{
    public function now(): int;
}

final class SystemClock implements Clock
{
    public function now(): int
    {
        return time();
    }
}

final class FixedClock implements Clock
{
    public function __construct(private int $time)
    {
    }

    public function now(): int
    {
        return $this->time;
    }

    public function advance(int $seconds): void
    {
        $this->time += $seconds;
    }
}
