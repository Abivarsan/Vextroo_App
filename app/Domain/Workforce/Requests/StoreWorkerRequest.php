<?php

namespace App\Domain\Workforce\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreWorkerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'worker_code' => ['required', 'string', 'unique:workers,worker_code'],
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('workers', 'name')->whereNull('deleted_at'),
            ],
            'contact' => ['nullable', 'string', 'max:50'],
            'trade_id' => ['nullable'],
            'join_date' => ['nullable', 'date'],
            'rate_type' => ['required', 'string', 'in:Daily,Hourly,Monthly'],
            'rate_amount' => ['required', 'numeric', 'min:0'],
            'payment_details' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
        ];
    }
}
