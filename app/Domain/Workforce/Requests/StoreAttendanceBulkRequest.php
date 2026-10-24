<?php

namespace App\Domain\Workforce\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreAttendanceBulkRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'work_date' => ['required', 'date'],
            'project_id' => ['required', 'exists:projects,id'],
            'entries' => ['required', 'array', 'min:1'],
            'entries.*.worker_id' => ['required', 'exists:workers,id'],
            'entries.*.attendance_state' => ['required', 'string', 'in:Present,Half Day,Absent,Leave'],
            'entries.*.hours' => ['required', 'numeric', 'min:0', 'max:24'],
            'entries.*.overtime_hours' => ['nullable', 'numeric', 'min:0', 'max:12'],
            'entries.*.notes' => ['nullable', 'string'],
        ];
    }
}
