<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Project extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'project_code',
        'client_id',
        'title',
        'category',
        'site_address',
        'planned_start_date',
        'planned_end_date',
        'actual_start_date',
        'actual_end_date',
        'contract_amount',
        'status',
        'priority',
        'internal_contact',
        'progress_percent',
        'description',
        'closure_notes',
    ];

    protected $casts = [
        'contract_amount' => 'decimal:2',
        'progress_percent' => 'integer',
        'planned_start_date' => 'date',
        'planned_end_date' => 'date',
        'actual_start_date' => 'date',
        'actual_end_date' => 'date',
    ];

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class)->withTrashed();
    }

    public function budgets(): HasMany
    {
        return $this->hasMany(ProjectBudget::class);
    }

    public function variations(): HasMany
    {
        return $this->hasMany(ProjectVariation::class);
    }

    public function tasks(): HasMany
    {
        return $this->hasMany(ProjectTask::class);
    }

    public function expenseAllocations(): HasMany
    {
        return $this->hasMany(ExpenseAllocation::class);
    }

    public function workLogs(): HasMany
    {
        return $this->hasMany(WorkLog::class);
    }

    public function payrollAllocations(): HasMany
    {
        return $this->hasMany(PayrollAllocation::class);
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(ClientInvoice::class);
    }

    public function receipts(): HasMany
    {
        return $this->hasMany(ClientReceipt::class);
    }

    public function workerAssignments(): HasMany
    {
        return $this->hasMany(WorkerAssignment::class);
    }

    public function assignedWorkers(): \Illuminate\Database\Eloquent\Relations\BelongsToMany
    {
        return $this->belongsToMany(Worker::class, 'worker_assignments')
            ->withPivot('start_date', 'end_date', 'work_type')
            ->withTimestamps();
    }

    /**
     * Revised Contract Value (RCV)
     * Original approved contract amount + approved positive variations - approved negative variations.
     */
    public function getRevisedContractValueAttribute(): float
    {
        $base = (float)$this->contract_amount;
        if ($this->relationLoaded('variations')) {
            $approvedVariations = (float)$this->variations
                ->where('state', 'Approved')
                ->sum('variation_amount');
        } else {
            $approvedVariations = (float)$this->variations()
                ->where('state', 'Approved')
                ->sum('variation_amount');
        }

        return round($base + $approvedVariations, 2);
    }

    /**
     * Non-labour Incurred Cost
     * Sum of Posted and non-Voided expense allocations to the project.
     */
    public function getNonLabourIncurredCostAttribute(): float
    {
        if ($this->relationLoaded('expenseAllocations')) {
            return round((float)$this->expenseAllocations
                ->filter(fn($ea) => $ea->expense && $ea->expense->state === 'Posted')
                ->sum('line_total'), 2);
        }

        return round((float)$this->expenseAllocations()
            ->whereHas('expense', function ($query) {
                $query->where('state', 'Posted');
            })
            ->sum('line_total'), 2);
    }

    /**
     * Earned Labour Cost
     * Sum of confirmed, payroll-recognized wage earnings allocated to the project.
     */
    public function getEarnedLabourCostAttribute(): float
    {
        if ($this->relationLoaded('payrollAllocations')) {
            return round((float)$this->payrollAllocations
                ->sum('allocated_amount'), 2);
        }

        return round((float)$this->payrollAllocations()
            ->sum('allocated_amount'), 2);
    }

    /**
     * Project Direct Cost = Non-labour Incurred Cost + Earned Labour Cost
     */
    public function getDirectCostAttribute(): float
    {
        return round($this->non_labour_incurred_cost + $this->earned_labour_cost, 2);
    }

    /**
     * Indicative Gross Profit = RCV - Project Direct Cost
     */
    public function getIndicativeGrossProfitAttribute(): float
    {
        return round($this->revised_contract_value - $this->direct_cost, 2);
    }

    /**
     * Indicative Gross Margin % = (Indicative Gross Profit / RCV) * 100
     */
    public function getIndicativeGrossMarginPercentAttribute(): ?float
    {
        $rcv = $this->revised_contract_value;
        if ($rcv <= 0) {
            return null;
        }
        return round(($this->indicative_gross_profit / $rcv) * 100, 2);
    }

    /**
     * Client Receipts total (non-voided)
     */
    public function getTotalReceiptsAttribute(): float
    {
        if ($this->relationLoaded('receipts')) {
            return round((float)$this->receipts
                ->where('state', 'Confirmed')
                ->sum('amount'), 2);
        }

        return round((float)$this->receipts()
            ->where('state', 'Confirmed')
            ->sum('amount'), 2);
    }

    /**
     * Client Contract Balance = RCV - Client Receipts
     */
    public function getContractBalanceAttribute(): float
    {
        return round($this->revised_contract_value - $this->total_receipts, 2);
    }
}
