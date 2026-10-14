<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProjectVariation extends Model
{
    use HasFactory;

    protected $fillable = [
        'project_id',
        'variation_code',
        'description',
        'variation_amount',
        'state', // Draft, Approved, Rejected
        'decision_date',
    ];

    protected $casts = [
        'variation_amount' => 'decimal:2',
        'decision_date' => 'date',
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }
}
