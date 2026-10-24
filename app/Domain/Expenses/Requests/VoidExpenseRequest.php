<?php

namespace App\Domain\Expenses\Requests;

use Illuminate\Foundation\Http\FormRequest;

class VoidExpenseRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'void_reason' => ['required', 'string', 'min:5'],
        ];
    }
}
