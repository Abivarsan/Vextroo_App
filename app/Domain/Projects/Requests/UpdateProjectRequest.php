<?php

namespace App\Domain\Projects\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProjectRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'category' => ['nullable', 'string', 'max:100'],
            'site_address' => ['nullable', 'string'],
            'planned_start_date' => ['nullable', 'date'],
            'planned_end_date' => ['nullable', 'date'],
            'actual_start_date' => ['nullable', 'date'],
            'actual_end_date' => ['nullable', 'date'],
            'contract_amount' => ['required', 'numeric', 'min:0'],
            'status' => ['required', 'string', 'in:Draft,Quoted,Approved,Active,On Hold,Completed,Closed,Cancelled'],
            'priority' => ['required', 'string', 'in:Low,Medium,High'],
            'progress_percent' => ['required', 'integer', 'between:0,100'],
            'internal_contact' => ['nullable', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
        ];
    }
}
