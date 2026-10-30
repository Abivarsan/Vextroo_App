<?php

namespace App\Domain\Workforce\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateWorkerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        $workerId = $this->route('worker')?->id ?? $this->route('worker');

        return [
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('workers', 'name')->ignore($workerId)->whereNull('deleted_at'),
            ],
            'contact' => ['nullable', 'string', 'max:50'],
            'rate_type' => ['required', 'string', 'in:Daily,Hourly,Monthly'],
            'rate_amount' => ['required', 'numeric', 'min:0'],
            'join_date' => ['nullable', 'date'],
            'payment_details' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
        ];
    }
}
