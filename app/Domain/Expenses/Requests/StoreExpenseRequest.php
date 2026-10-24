<?php

namespace App\Domain\Expenses\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreExpenseRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'expense_code' => ['required', 'string', 'unique:expenses,expense_code'],
            'expense_date' => ['required', 'date'],
            'vendor_id' => ['nullable', 'exists:vendors,id'],
            'vendor_name_adhoc' => ['nullable', 'string', 'max:255'],
            'state' => ['required', 'string', 'in:Draft,Posted'],
            'invoice_no' => ['nullable', 'string', 'max:100'],
            'tax_amount' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string'],
            'receipt_file' => ['nullable', 'file', 'mimes:jpeg,png,jpg,pdf', 'max:10240'],
            'lines' => ['required', 'array', 'min:1'],
            'lines.*.project_id' => ['nullable', 'exists:projects,id'],
            'lines.*.category_id' => ['required', 'exists:expense_categories,id'],
            'lines.*.description' => ['nullable', 'string'],
            'lines.*.quantity' => ['required', 'numeric', 'min:0.01'],
            'lines.*.unit_price' => ['required', 'numeric', 'min:0'],
            'lines.*.is_overhead' => ['boolean'],
        ];
    }
}
