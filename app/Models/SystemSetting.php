<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SystemSetting extends Model
{
    protected $fillable = [
        'key',
        'value',
        'effective_date',
    ];

    public static function get(string $key, mixed $default = null): mixed
    {
        $setting = static::where('key', $key)->first();
        if (!$setting) {
            return $default;
        }

        $decoded = json_decode($setting->value, true);
        return json_last_error() === JSON_ERROR_NONE ? $decoded : $setting->value;
    }

    public static function set(string $key, mixed $value, ?string $effectiveDate = null): static
    {
        $encoded = is_array($value) || is_object($value) ? json_encode($value) : (string)$value;
        return static::updateOrCreate(
            ['key' => $key],
            [
                'value' => $encoded,
                'effective_date' => $effectiveDate ?? now()->toDateString(),
            ]
        );
    }
}
