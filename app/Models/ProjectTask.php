<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProjectTask extends Model
{
    use HasFactory;

    protected $fillable = [
        'project_id',
        'name',
        'description',
        'due_date',
        'status', // Pending, In Progress, Completed
        'progress_percent',
        'assignee',
        'completed_at',
        'completed_by',
    ];

    protected $casts = [
        'due_date' => 'date',
        'progress_percent' => 'integer',
        'completed_at' => 'datetime',
    ];

    protected $appends = [
        'is_overdue',
        'days_overdue',
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function completedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'completed_by');
    }

    public function getIsOverdueAttribute(): bool
    {
        if (empty($this->due_date) || $this->status === 'Completed') {
            return false;
        }

        return Carbon::parse($this->due_date)->endOfDay()->isPast();
    }

    public function getDaysOverdueAttribute(): int
    {
        if (!$this->is_overdue) {
            return 0;
        }

        return (int)Carbon::parse($this->due_date)->startOfDay()->diffInDays(now()->startOfDay());
    }
}
