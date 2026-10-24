<?php

namespace App\Domain\Projects\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTaskRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'due_date' => ['nullable', 'date'],
            'assignee' => ['nullable', 'string', 'max:150'],
            'status' => ['nullable', 'string', 'in:Pending,In Progress,Completed'],
            'progress_percent' => ['nullable', 'integer', 'between:0,100'],
        ];
    }
}
