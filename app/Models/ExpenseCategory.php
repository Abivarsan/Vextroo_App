<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class ExpenseCategory extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'description',
        'status',
    ];

    public function allocations(): HasMany
    {
        return $this->hasMany(ExpenseAllocation::class, 'category_id');
    }

    public function budgets(): HasMany
    {
        return $this->hasMany(ProjectBudget::class, 'category_id');
    }
}
