<?php

namespace App\Domain\Shared\Helpers;

/**
 * CurrencyMath Helper
 *
 * Provides precision fixed-point 2-decimal arithmetic for all financial operations
 * (Revised Contract Value, Expense Allocations, Overtime Calculations, and Wage Runs).
 */
final class CurrencyMath
{
    public static function round(float|int|string|null $amount, int $precision = 2): float
    {
        if ($amount === null || $amount === '') {
            return 0.0;
        }

        return round((float) $amount, $precision);
    }

    public static function add(float|int|string|null $a, float|int|string|null $b, int $precision = 2): float
    {
        return round(((float) ($a ?? 0)) + ((float) ($b ?? 0)), $precision);
    }

    public static function sub(float|int|string|null $a, float|int|string|null $b, int $precision = 2): float
    {
        return round(((float) ($a ?? 0)) - ((float) ($b ?? 0)), $precision);
    }

    public static function mul(float|int|string|null $a, float|int|string|null $b, int $precision = 2): float
    {
        return round(((float) ($a ?? 0)) * ((float) ($b ?? 0)), $precision);
    }

    public static function div(float|int|string|null $a, float|int|string|null $b, int $precision = 2): float
    {
        $divisor = (float) ($b ?? 0);
        if ($divisor == 0.0) {
            return 0.0;
        }

        return round(((float) ($a ?? 0)) / $divisor, $precision);
    }

    public static function percent(float|int|string|null $numerator, float|int|string|null $denominator, int $precision = 2): float
    {
        $den = (float) ($denominator ?? 0);
        if ($den == 0.0) {
            return 0.0;
        }

        return round((((float) ($numerator ?? 0)) / $den) * 100, $precision);
    }
}
