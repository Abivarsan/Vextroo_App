<?php

namespace App\Domain\Projects\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreVariationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'description' => ['required', 'string'],
            'variation_amount' => ['required', 'numeric'],
            'state' => ['required', 'string', 'in:Draft,Approved,Rejected'],
            'decision_date' => ['nullable', 'date'],
        ];
    }
}
