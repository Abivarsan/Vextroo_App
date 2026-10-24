<?php

namespace App\Domain\Projects\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateTaskRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'due_date' => ['nullable', 'date'],
            'assignee' => ['nullable', 'string', 'max:150'],
            'status' => ['required', 'string', 'in:Pending,In Progress,Completed'],
            'progress_percent' => ['required', 'integer', 'between:0,100'],
        ];
    }
}
