<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Request;

class AuditEvent extends Model
{
    use HasFactory;

    public $timestamps = false;

    protected $fillable = [
        'actor_id',
        'action', // created, updated, posted, voided, paid, locked, closed
        'entity_type',
        'entity_id',
        'before_state',
        'after_state',
        'ip_address',
        'created_at',
    ];

    protected $casts = [
        'created_at' => 'datetime',
    ];

    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_id');
    }

    public static function log(string $action, string $entityType, int $entityId, mixed $before = null, mixed $after = null): static
    {
        return static::create([
            'actor_id' => Auth::id(),
            'action' => $action,
            'entity_type' => $entityType,
            'entity_id' => $entityId,
            'before_state' => $before ? (is_string($before) ? $before : json_encode($before)) : null,
            'after_state' => $after ? (is_string($after) ? $after : json_encode($after)) : null,
            'ip_address' => Request::ip(),
            'created_at' => now(),
        ]);
    }
}
