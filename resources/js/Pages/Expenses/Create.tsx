import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

interface Props {
    vendors: Array<{ id: number; name: string }>;
    projects: Array<{ id: number; title: string; project_code: string }>;
    categories: Array<{ id: number; name: string }>;
    suggestedCode: string;
}

interface ExpenseLine {
    project_id: string;
    category_id: string;
    description: string;
    quantity: number;
    unit_price: number;
    is_overhead: boolean;
}

export default function Create({ vendors, projects, categories, suggestedCode }: Props) {
    const [lines, setLines] = useState<ExpenseLine[]>([
        {
            project_id: projects[0]?.id ? String(projects[0].id) : '',
            category_id: categories[0]?.id ? String(categories[0].id) : '',
            description: '',
            quantity: 1,
            unit_price: 0,
            is_overhead: false,
        },
    ]);

    const { data, setData, post, processing, errors } = useForm({
        expense_code: suggestedCode,
        expense_date: new Date().toISOString().split('T')[0],
        vendor_id: '',
        vendor_name_adhoc: '',
        state: 'Posted',
        invoice_no: '',
        tax_amount: '0.00',
        notes: '',
        receipt_file: null as File | null,
        lines: lines,
    });

    const addLine = () => {
        const newLine: ExpenseLine = {
            project_id: projects[0]?.id ? String(projects[0].id) : '',
            category_id: categories[0]?.id ? String(categories[0].id) : '',
            description: '',
            quantity: 1,
            unit_price: 0,
            is_overhead: false,
        };
        const updated = [...lines, newLine];
        setLines(updated);
        setData('lines', updated);
    };

    const removeLine = (index: number) => {
        if (lines.length === 1) return;
        const updated = lines.filter((_, i) => i !== index);
        setLines(updated);
        setData('lines', updated);
    };

    const updateLine = (index: number, field: keyof ExpenseLine, val: any) => {
        const updated = lines.map((line, i) => {
            if (i === index) {
                return { ...line, [field]: val };
            }
            return line;
        });
        setLines(updated);
        setData('lines', updated);
    };

    const calculateSubtotal = () => {
        return lines.reduce((acc, l) => acc + (Number(l.quantity) * Number(l.unit_price) || 0), 0);
    };

    const calculateTotal = () => {
        return calculateSubtotal() + (parseFloat(data.tax_amount) || 0);
    };

    const formatCurrency = (val: number) => {
        return 'LKR ' + Number(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('expenses.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Record Expense Voucher</h1>
                        <p className="text-sm text-slate-500">Capture purchase invoices, bills, and project cost allocations.</p>
                    </div>
                    <Link
                        href={route('expenses.index')}
                        className="text-sm font-semibold text-slate-600 hover:text-slate-800"
                    >
                        &larr; Back to Register
                    </Link>
                </div>
            }
        >
            <Head title="Log Expense Voucher" />

            <form onSubmit={handleSubmit} className="space-y-6 max-w-5xl mx-auto">
                {/* Header Information */}
                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                    <h2 className="text-base font-bold text-slate-800 mb-4">Voucher Header Details</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Expense Code *</label>
                            <input
                                type="text"
                                value={data.expense_code}
                                onChange={(e) => setData('expense_code', e.target.value)}
                                className="w-full rounded-lg border-slate-300 text-sm font-mono font-bold"
                                required
                            />
                            {errors.expense_code && <p className="text-xs text-red-600 mt-1">{errors.expense_code}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Expense Date *</label>
                            <input
                                type="date"
                                value={data.expense_date}
                                onChange={(e) => setData('expense_date', e.target.value)}
                                className="w-full rounded-lg border-slate-300 text-sm"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Posting State *</label>
                            <select
                                value={data.state}
                                onChange={(e) => setData('state', e.target.value)}
                                className="w-full rounded-lg border-slate-300 text-sm font-bold"
                            >
                                <option value="Posted">Posted (Adds to Incurred Cost)</option>
                                <option value="Draft">Draft (Excluded from Costs)</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Vendor / Subcontractor</label>
                            <select
                                value={data.vendor_id}
                                onChange={(e) => setData('vendor_id', e.target.value)}
                                className="w-full rounded-lg border-slate-300 text-sm"
                            >
                                <option value="">Select Vendor (or enter ad-hoc below)</option>
                                {vendors.map((v) => (
                                    <option key={v.id} value={v.id}>{v.name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Ad-hoc Vendor Name</label>
                            <input
                                type="text"
                                placeholder="If not in master list"
                                value={data.vendor_name_adhoc}
                                onChange={(e) => setData('vendor_name_adhoc', e.target.value)}
                                className="w-full rounded-lg border-slate-300 text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Vendor Invoice / Bill #</label>
                            <input
                                type="text"
                                placeholder="e.g. INV-2026-99"
                                value={data.invoice_no}
                                onChange={(e) => setData('invoice_no', e.target.value)}
                                className="w-full rounded-lg border-slate-300 text-sm"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Attach Receipt / Bill Image (PDF/PNG/JPG)</label>
                            <input
                                type="file"
                                accept=".pdf,.png,.jpg,.jpeg"
                                onChange={(e) => setData('receipt_file', e.target.files ? e.target.files[0] : null)}
                                className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Tax Amount (LKR)</label>
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={data.tax_amount}
                                onChange={(e) => setData('tax_amount', e.target.value)}
                                className="w-full rounded-lg border-slate-300 text-sm font-semibold"
                            />
                        </div>
                    </div>
                </div>

                {/* Line Items & Cost Allocations */}
                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                    <div className="flex justify-between items-center mb-4">
                        <div>
                            <h2 className="text-base font-bold text-slate-800">Multi-Line Cost Allocations</h2>
                            <p className="text-xs text-slate-500">Allocate each cost line to a project or tag as company overhead.</p>
                        </div>
                        <button
                            type="button"
                            onClick={addLine}
                            className="text-xs bg-blue-50 text-blue-700 font-bold px-3 py-1.5 rounded-lg border border-blue-200 hover:bg-blue-100"
                        >
                            + Add Line Item
                        </button>
                    </div>

                    <div className="space-y-4">
                        {lines.map((line, idx) => (
                            <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                                <div className="grid grid-cols-1 md:grid-cols-6 gap-3 items-center">
                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-bold text-slate-500 mb-1">Description</label>
                                        <input
                                            type="text"
                                            placeholder="Item / service description"
                                            value={line.description}
                                            onChange={(e) => updateLine(idx, 'description', e.target.value)}
                                            className="w-full rounded-lg border-slate-300 text-sm"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 mb-1">Category</label>
                                        <select
                                            value={line.category_id}
                                            onChange={(e) => updateLine(idx, 'category_id', e.target.value)}
                                            className="w-full rounded-lg border-slate-300 text-sm"
                                            required
                                        >
                                            {categories.map((c) => (
                                                <option key={c.id} value={c.id}>{c.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 mb-1">Allocated Project</label>
                                        <select
                                            disabled={line.is_overhead}
                                            value={line.project_id}
                                            onChange={(e) => updateLine(idx, 'project_id', e.target.value)}
                                            className="w-full rounded-lg border-slate-300 text-sm disabled:bg-slate-100"
                                        >
                                            {projects.map((p) => (
                                                <option key={p.id} value={p.id}>{p.project_code}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 mb-1">Qty & Unit Price</label>
                                        <div className="flex space-x-1">
                                            <input
                                                type="number"
                                                step="0.1"
                                                min="0.1"
                                                value={line.quantity}
                                                onChange={(e) => updateLine(idx, 'quantity', parseFloat(e.target.value) || 0)}
                                                className="w-16 rounded-lg border-slate-300 text-sm"
                                            />
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                placeholder="Price"
                                                value={line.unit_price}
                                                onChange={(e) => updateLine(idx, 'unit_price', parseFloat(e.target.value) || 0)}
                                                className="w-full rounded-lg border-slate-300 text-sm"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="flex justify-between items-center md:flex-col md:items-end">
                                        <span className="text-xs text-slate-400">Total:</span>
                                        <span className="font-bold text-sm text-slate-900">
                                            {formatCurrency(Number(line.quantity) * Number(line.unit_price))}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                                    <label className="flex items-center space-x-2 text-xs font-semibold text-slate-700 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={line.is_overhead}
                                            onChange={(e) => updateLine(idx, 'is_overhead', e.target.checked)}
                                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                        />
                                        <span>Tag as Company Overhead (Exclude from project direct cost)</span>
                                    </label>

                                    {lines.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => removeLine(idx)}
                                            className="text-xs text-red-600 font-bold hover:underline"
                                        >
                                            Delete Line
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Total Summary */}
                    <div className="mt-6 pt-4 border-t border-slate-200 flex justify-end">
                        <div className="w-72 space-y-2 text-sm">
                            <div className="flex justify-between text-slate-600">
                                <span>Subtotal:</span>
                                <span>{formatCurrency(calculateSubtotal())}</span>
                            </div>
                            <div className="flex justify-between text-slate-600">
                                <span>Tax:</span>
                                <span>{formatCurrency(parseFloat(data.tax_amount) || 0)}</span>
                            </div>
                            <div className="flex justify-between font-extrabold text-base text-slate-900 border-t border-slate-200 pt-2">
                                <span>Total Voucher:</span>
                                <span className="text-blue-700">{formatCurrency(calculateTotal())}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end space-x-3">
                    <Link
                        href={route('expenses.index')}
                        className="px-5 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                    >
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={processing}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg text-sm font-bold shadow-sm disabled:opacity-50"
                    >
                        {processing ? 'Recording...' : 'Save & Post Expense'}
                    </button>
                </div>
            </form>
        </AuthenticatedLayout>
    );
}
