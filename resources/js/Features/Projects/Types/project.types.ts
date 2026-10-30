export interface TaskItem {
    id: number;
    name: string;
    description?: string;
    due_date?: string;
    status: 'Pending' | 'In Progress' | 'Completed';
    progress_percent: number;
    assignee?: string;
    is_overdue: boolean;
    days_overdue: number;
    completed_at?: string;
    completed_by_name?: string;
}

export interface VariationItem {
    id: number;
    variation_code: string;
    description: string;
    variation_amount: number;
    state: string;
    decision_date?: string;
}

export interface BudgetItem {
    id: number;
    category_id: number;
    budget_amount: number;
    category: { name: string };
}

export interface ExpenseAllocationItem {
    id: number;
    description?: string;
    line_total: number;
    category: { name: string };
    expense: {
        id: number;
        expense_code: string;
        state: string;
        expense_date: string;
        vendor_name_adhoc?: string;
        vendor?: { name: string };
    };
}

export interface WorkerWageSummaryItem {
    worker_id: number;
    worker_code: string;
    worker_name: string;
    trade_name?: string;
    days_worked: number;
    hours_worked: number;
    daily_rate: number;
    total_wages: number;
}

export interface ProjectWorkLogItem {
    id: number;
    work_date: string;
    worker_code: string;
    worker_name: string;
    trade_name?: string;
    attendance_state: string;
    days: number;
    hours: number;
    overtime_hours: number;
    state: string;
}

export interface InvoiceItem {
    id: number;
    invoice_number: string;
    issue_date: string;
    amount: number;
    status: string;
}

export interface ReceiptItem {
    id: number;
    receipt_date: string;
    amount: number;
    method: string;
    reference?: string;
    state: string;
}

export interface ProjectDetail {
    id: number;
    project_code: string;
    title: string;
    category?: string;
    site_address?: string;
    planned_start_date?: string;
    planned_end_date?: string;
    actual_start_date?: string;
    actual_end_date?: string;
    contract_amount: number;
    revised_contract_value: number;
    non_labour_incurred_cost: number;
    earned_labour_cost: number;
    direct_cost: number;
    indicative_profit: number;
    margin_percent: number | null;
    total_receipts: number;
    contract_balance: number;
    status: string;
    priority: string;
    progress_percent: number;
    internal_contact?: string;
    description?: string;
    closure_notes?: string;
    client: { id: number; name: string; phone?: string; email?: string } | null;
    budgets: BudgetItem[];
    variations: VariationItem[];
    tasks: TaskItem[];
    expense_allocations: ExpenseAllocationItem[];
    worker_wages_summary?: WorkerWageSummaryItem[];
    work_logs?: ProjectWorkLogItem[];
    invoices: InvoiceItem[];
    receipts: ReceiptItem[];
}

export interface ProjectShowProps {
    project: ProjectDetail;
    categories: Array<{ id: number; name: string }>;
    staffUsers?: Array<{ id: number; name: string }>;
}
