<?php

namespace App\Domain\Projects\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreProjectRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'project_code' => ['required', 'string', 'unique:projects,project_code'],
            'client_id' => ['required_without:new_client_name', 'nullable', 'exists:clients,id'],
            'new_client_name' => ['required_without:client_id', 'nullable', 'string', 'max:255'],
            'title' => ['required', 'string', 'max:255'],
            'category' => ['nullable', 'string', 'max:100'],
            'site_address' => ['nullable', 'string'],
            'planned_start_date' => ['nullable', 'date'],
            'planned_end_date' => ['nullable', 'date'],
            'contract_amount' => ['required', 'numeric', 'min:0'],
            'status' => ['required', 'string', 'in:Draft,Quoted,Approved,Active,On Hold,Completed,Closed,Cancelled'],
            'priority' => ['required', 'string', 'in:Low,Medium,High'],
            'internal_contact' => ['nullable', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
        ];
    }
}
