import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { formatCurrency, getLondonTodayDate } from '@/utils/formatters';
import { Receipt, SlidersHorizontal, Plus, Trash2, ArrowLeft, CheckCircle2 } from 'lucide-react';

interface Props {
    vendors: Array<{ id: number; name: string }>;
    projects: Array<{ id: number; title: string; project_code: string }>;
    categories: Array<{ id: number; name: string }>;
    suggestedCode: string;
    selectedProjectId?: number | null;
}

interface ExpenseLine {
    project_id: string;
    category_id: string;
    description: string;
    quantity: number;
    unit_price: number;
    is_overhead: boolean;
}

export default function Create({
    vendors,
    projects,
    categories,
    suggestedCode,
    selectedProjectId = null,
}: Props) {
    const initialProjectId = selectedProjectId
        ? String(selectedProjectId)
        : projects[0]?.id
        ? String(projects[0].id)
        : '';

    const initialCategoryId = categories[0]?.id ? String(categories[0].id) : '';

    const [isAdvancedMode, setIsAdvancedMode] = useState(false);
    const [useCustomVendor, setUseCustomVendor] = useState(false);

    const [lines, setLines] = useState<ExpenseLine[]>([
        {
            project_id: initialProjectId,
            category_id: initialCategoryId,
            description: '',
            quantity: 1,
            unit_price: 0,
            is_overhead: false,
        },
    ]);

    const { data, setData, post, processing, errors } = useForm({
        expense_code: suggestedCode,
        expense_date: getLondonTodayDate(),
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
            project_id: initialProjectId,
            category_id: initialCategoryId,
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
        return lines.reduce(
            (acc, l) => acc + (Number(l.quantity) * Number(l.unit_price) || 0),
            0
        );
    };

    const calculateTotal = () => {
        return calculateSubtotal() + (parseFloat(data.tax_amount) || 0);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('expenses.store'));
    };

    const primaryLine = lines[0];

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap justify-between items-center gap-4">
                    <div className="flex items-center gap-3">
                        <Link
                            href={
                                selectedProjectId
                                    ? route('projects.show', selectedProjectId)
                                    : route('expenses.index')
                            }
                            className="inline-flex items-center justify-center p-1.5 rounded-lg border border-[#D1D1D1] bg-[#FFFFFF] text-[#666666] hover:text-[#161616] hover:bg-[#F5F5F5] transition"
                        >
                            <ArrowLeft className="w-4 h-4" />
                        </Link>
                        <div>
                            <h1 className="text-xl font-extrabold text-[#161616] flex items-center gap-2">
                                <Receipt className="w-5 h-5 text-[#161616]" />
                                <span>Log Site Expense</span>
                            </h1>
                            <p className="text-xs text-[#666666]">
                                Quickly record a store receipt, material purchase, or supplier invoice.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setIsAdvancedMode(!isAdvancedMode)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                            isAdvancedMode
                                ? 'bg-[#161616] text-white border-[#161616]'
                                : 'bg-[#FFFFFF] text-[#161616] border-[#D1D1D1] hover:bg-[#F5F5F5]'
                        }`}
                    >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span>
                            {isAdvancedMode
                                ? 'Switch to Quick Simple Mode'
                                : 'Advanced / Multi-Line Split'}
                        </span>
                    </button>
                </div>
            }
        >
            <Head title="Log Site Expense" />

            <div className="max-w-3xl mx-auto animate-fade-in">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* SIMPLE MODE (DEFAULT: 10-Second Entry) */}
                    {!isAdvancedMode ? (
                        <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
                            {/* Step 1: Project & Date */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-bold uppercase text-[#161616] mb-1.5 tracking-wider">
                                        1. Project Site *
                                    </label>
                                    <select
                                        value={primaryLine.project_id}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            if (val === 'OVERHEAD') {
                                                const updated = lines.map((l, idx) =>
                                                    idx === 0
                                                        ? { ...l, is_overhead: true, project_id: '' }
                                                        : l
                                                );
                                                setLines(updated);
                                                setData('lines', updated);
                                            } else {
                                                const updated = lines.map((l, idx) =>
                                                    idx === 0
                                                        ? { ...l, is_overhead: false, project_id: val }
                                                        : l
                                                );
                                                setLines(updated);
                                                setData('lines', updated);
                                            }
                                        }}
                                        className="w-full h-11 bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm font-bold focus:ring-[#161616] focus:border-[#161616]"
                                        required={!primaryLine.is_overhead}
                                    >
                                        {projects.map((p) => (
                                            <option key={p.id} value={p.id}>
                                                {p.project_code} — {p.title}
                                            </option>
                                        ))}
                                        <option value="OVERHEAD">
                                            General Company Overhead (Non-Project)
                                        </option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase text-[#161616] mb-1.5 tracking-wider">
                                        2. Purchase Date *
                                    </label>
                                    <input
                                        type="date"
                                        value={data.expense_date}
                                        onChange={(e) => setData('expense_date', e.target.value)}
                                        className="w-full h-11 bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm font-medium focus:ring-[#161616] focus:border-[#161616]"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Step 2: Supplier / Store */}
                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label className="block text-xs font-bold uppercase text-[#161616] tracking-wider">
                                        3. Supplier / Store Name *
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setUseCustomVendor(!useCustomVendor);
                                            setData('vendor_id', '');
                                            setData('vendor_name_adhoc', '');
                                        }}
                                        className="text-xs font-bold text-[#161616] hover:underline"
                                    >
                                        {useCustomVendor
                                            ? '← Select from Saved Suppliers'
                                            : '+ Type New / Custom Store Name'}
                                    </button>
                                </div>

                                {!useCustomVendor ? (
                                    <select
                                        value={data.vendor_id}
                                        onChange={(e) => {
                                            setData('vendor_id', e.target.value);
                                            setData('vendor_name_adhoc', '');
                                        }}
                                        className="w-full h-11 bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                                    >
                                        <option value="">Select a supplier (e.g. Wickes, TradePoint, B&amp;Q)...</option>
                                        {vendors.map((v) => (
                                            <option key={v.id} value={v.id}>
                                                {v.name}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <input
                                        type="text"
                                        value={data.vendor_name_adhoc}
                                        onChange={(e) => {
                                            setData('vendor_name_adhoc', e.target.value);
                                            setData('vendor_id', '');
                                        }}
                                        placeholder="Type store or supplier name (e.g. Shell Fuel, Tesco, Local Hardware)..."
                                        className="w-full h-11 bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                                        autoFocus
                                    />
                                )}
                                {errors.vendor_id && (
                                    <p className="text-xs text-[#DF0A14] mt-1 font-semibold">{errors.vendor_id}</p>
                                )}
                                {errors.vendor_name_adhoc && (
                                    <p className="text-xs text-[#DF0A14] mt-1 font-semibold">
                                        {errors.vendor_name_adhoc}
                                    </p>
                                )}
                            </div>

                            {/* Step 3: 1-Click Category Pills */}
                            <div>
                                <label className="block text-xs font-bold uppercase text-[#161616] mb-2 tracking-wider">
                                    4. Expense Category *
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {categories.map((c) => {
                                        const isSelected = String(primaryLine.category_id) === String(c.id);
                                        return (
                                            <button
                                                key={c.id}
                                                type="button"
                                                onClick={() => updateLine(0, 'category_id', String(c.id))}
                                                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                                                    isSelected
                                                        ? 'bg-[#161616] text-white border-[#161616] shadow-sm'
                                                        : 'bg-[#F8F9FA] text-[#444444] border-[#D1D1D1] hover:border-[#888888] hover:text-[#161616]'
                                                }`}
                                            >
                                                {c.name}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Step 4: Amount & Description */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-2 border-t border-[#E5E5E5]">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-[#161616] mb-1.5 tracking-wider">
                                        5. Total Amount (£) *
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0.01"
                                        value={primaryLine.unit_price || ''}
                                        onChange={(e) => {
                                            const val = parseFloat(e.target.value) || 0;
                                            const updated = lines.map((l, idx) =>
                                                idx === 0
                                                    ? { ...l, quantity: 1, unit_price: val }
                                                    : l
                                            );
                                            setLines(updated);
                                            setData('lines', updated);
                                        }}
                                        placeholder="0.00"
                                        className="w-full h-12 bg-[#FFFFFF] border-2 border-[#D1D1D1] text-[#161616] rounded-xl text-base font-extrabold focus:ring-[#161616] focus:border-[#161616]"
                                        required
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-bold uppercase text-[#161616] mb-1.5 tracking-wider">
                                        6. Item Description / Note (Optional)
                                    </label>
                                    <input
                                        type="text"
                                        value={primaryLine.description}
                                        onChange={(e) => updateLine(0, 'description', e.target.value)}
                                        placeholder="e.g. Timber, plasterboard, diesel fuel, crew lunch..."
                                        className="w-full h-12 bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                                    />
                                </div>
                            </div>

                            {/* Optional Receipt Attachment */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[#E5E5E5]">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-[#666666] mb-1 tracking-wider">
                                        Attach Receipt Photo / PDF (Optional)
                                    </label>
                                    <input
                                        type="file"
                                        accept=".pdf,.jpg,.jpeg,.png"
                                        onChange={(e) =>
                                            setData('receipt_file', e.target.files ? e.target.files[0] : null)
                                        }
                                        className="text-xs text-[#666666] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-[#D1D1D1] file:text-xs file:font-bold file:bg-[#F5F5F5] file:text-[#161616] hover:file:bg-[#E5E5E5]"
                                    />
                                </div>

                                <div className="text-right">
                                    <div className="text-[11px] font-bold uppercase text-[#888888]">
                                        Voucher Total
                                    </div>
                                    <div className="text-2xl font-black text-[#161616]">
                                        {formatCurrency(calculateTotal())}
                                    </div>
                                </div>
                            </div>

                            {/* Submit Bar */}
                            <div className="pt-4 border-t border-[#E5E5E5] flex items-center justify-end gap-3">
                                <Link
                                    href={
                                        selectedProjectId
                                            ? route('projects.show', selectedProjectId)
                                            : route('expenses.index')
                                    }
                                    className="px-4 py-2.5 rounded-xl border border-[#D1D1D1] text-xs font-bold text-[#666666] hover:text-[#161616] hover:bg-[#F5F5F5] transition"
                                >
                                    Cancel
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex items-center gap-2 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] font-bold px-6 py-3 rounded-xl text-sm shadow-md shadow-[#DF0A14]/20 transition active:scale-95 disabled:opacity-50"
                                >
                                    <CheckCircle2 className="w-4 h-4" />
                                    <span>{processing ? 'Saving Expense...' : 'Save Expense'}</span>
                                </button>
                            </div>
                        </div>
                    ) : (
                        /* ADVANCED / MULTI-LINE MODE */
                        <div className="space-y-6">
                            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-6 shadow-sm space-y-4">
                                <h2 className="text-base font-bold text-[#161616] border-b border-[#D1D1D1] pb-2">
                                    1. Voucher Header &amp; Supplier Details
                                </h2>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-[#161616] mb-1">
                                            Expense Code *
                                        </label>
                                        <input
                                            type="text"
                                            value={data.expense_code}
                                            onChange={(e) => setData('expense_code', e.target.value)}
                                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm font-mono focus:ring-[#161616] focus:border-[#161616]"
                                            required
                                        />
                                        {errors.expense_code && (
                                            <p className="text-xs text-[#DF0A14] mt-1 font-semibold">
                                                {errors.expense_code}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold uppercase text-[#161616] mb-1">
                                            Expense Date *
                                        </label>
                                        <input
                                            type="date"
                                            value={data.expense_date}
                                            onChange={(e) => setData('expense_date', e.target.value)}
                                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold uppercase text-[#161616] mb-1">
                                            Voucher State *
                                        </label>
                                        <select
                                            value={data.state}
                                            onChange={(e) => setData('state', e.target.value)}
                                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm font-bold focus:ring-[#161616] focus:border-[#161616]"
                                        >
                                            <option value="Posted">Posted (Confirm Cost Immediately)</option>
                                            <option value="Draft">Draft (Hold from Costing)</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold uppercase text-[#161616] mb-1">
                                            Registered Vendor
                                        </label>
                                        <select
                                            value={data.vendor_id}
                                            onChange={(e) => {
                                                setData('vendor_id', e.target.value);
                                                if (e.target.value) setData('vendor_name_adhoc', '');
                                            }}
                                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                                        >
                                            <option value="">-- Select Registered Vendor --</option>
                                            {vendors.map((v) => (
                                                <option key={v.id} value={v.id}>
                                                    {v.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold uppercase text-[#161616] mb-1">
                                            Or Ad-Hoc Store Name
                                        </label>
                                        <input
                                            type="text"
                                            value={data.vendor_name_adhoc}
                                            onChange={(e) => {
                                                setData('vendor_name_adhoc', e.target.value);
                                                if (e.target.value) setData('vendor_id', '');
                                            }}
                                            placeholder="If one-off store..."
                                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold uppercase text-[#161616] mb-1">
                                            Supplier Invoice / Bill #
                                        </label>
                                        <input
                                            type="text"
                                            value={data.invoice_no}
                                            onChange={(e) => setData('invoice_no', e.target.value)}
                                            placeholder="e.g. INV-99201"
                                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Multi-Line Allocations */}
                            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-6 shadow-sm space-y-4">
                                <div className="flex justify-between items-center border-b border-[#D1D1D1] pb-2">
                                    <h2 className="text-base font-bold text-[#161616]">
                                        2. Cost Line Allocations
                                    </h2>
                                    <button
                                        type="button"
                                        onClick={addLine}
                                        className="inline-flex items-center gap-1 bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] text-xs font-bold px-3 py-1.5 rounded-xl transition"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                        <span>Add Allocation Line</span>
                                    </button>
                                </div>

                                <div className="space-y-3">
                                    {lines.map((line, index) => (
                                        <div
                                            key={index}
                                            className="p-4 bg-[#F9F9F9] rounded-xl border border-[#D1D1D1] grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
                                        >
                                            <div className="md:col-span-3">
                                                <div className="flex items-center justify-between mb-1">
                                                    <label className="text-xs font-bold text-[#161616]">
                                                        Target Project
                                                    </label>
                                                    <label className="flex items-center space-x-1 text-xs text-[#666666] cursor-pointer">
                                                        <input
                                                            type="checkbox"
                                                            checked={line.is_overhead}
                                                            onChange={(e) =>
                                                                updateLine(index, 'is_overhead', e.target.checked)
                                                            }
                                                            className="rounded border-[#D1D1D1] text-[#161616] focus:ring-[#161616]"
                                                        />
                                                        <span>Overhead</span>
                                                    </label>
                                                </div>
                                                <select
                                                    disabled={line.is_overhead}
                                                    value={line.is_overhead ? '' : line.project_id}
                                                    onChange={(e) =>
                                                        updateLine(index, 'project_id', e.target.value)
                                                    }
                                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-xs disabled:opacity-40"
                                                >
                                                    <option value="">-- Non-Project Overhead --</option>
                                                    {projects.map((p) => (
                                                        <option key={p.id} value={p.id}>
                                                            {p.project_code} - {p.title}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div className="md:col-span-2">
                                                <label className="block text-xs font-bold text-[#161616] mb-1">
                                                    Category *
                                                </label>
                                                <select
                                                    value={line.category_id}
                                                    onChange={(e) =>
                                                        updateLine(index, 'category_id', e.target.value)
                                                    }
                                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-xs"
                                                    required
                                                >
                                                    {categories.map((c) => (
                                                        <option key={c.id} value={c.id}>
                                                            {c.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div className="md:col-span-3">
                                                <label className="block text-xs font-bold text-[#161616] mb-1">
                                                    Item Description
                                                </label>
                                                <input
                                                    type="text"
                                                    value={line.description}
                                                    onChange={(e) =>
                                                        updateLine(index, 'description', e.target.value)
                                                    }
                                                    placeholder="Details..."
                                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-xs"
                                                />
                                            </div>

                                            <div className="md:col-span-1">
                                                <label className="block text-xs font-bold text-[#161616] mb-1">
                                                    Qty *
                                                </label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    min="0.01"
                                                    value={line.quantity}
                                                    onChange={(e) =>
                                                        updateLine(index, 'quantity', parseFloat(e.target.value) || 0)
                                                    }
                                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-xs"
                                                    required
                                                />
                                            </div>

                                            <div className="md:col-span-2">
                                                <label className="block text-xs font-bold text-[#161616] mb-1">
                                                    Unit Price (£) *
                                                </label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    min="0"
                                                    value={line.unit_price}
                                                    onChange={(e) =>
                                                        updateLine(index, 'unit_price', parseFloat(e.target.value) || 0)
                                                    }
                                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-xs"
                                                    required
                                                />
                                            </div>

                                            <div className="md:col-span-1 flex justify-between items-center">
                                                <div className="text-xs font-bold text-[#161616]">
                                                    {formatCurrency((line.quantity || 0) * (line.unit_price || 0))}
                                                </div>
                                                {lines.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeLine(index)}
                                                        className="text-[#DF0A14] hover:text-[#B80810] p-1"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="flex flex-col md:flex-row justify-between items-start md:items-end pt-4 border-t border-[#D1D1D1] gap-4">
                                    <div className="w-full md:w-1/2 space-y-3">
                                        <div>
                                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1">
                                                Attach Receipt / Invoice (PDF, JPG, PNG)
                                            </label>
                                            <input
                                                type="file"
                                                accept=".pdf,.jpg,.jpeg,.png"
                                                onChange={(e) =>
                                                    setData(
                                                        'receipt_file',
                                                        e.target.files ? e.target.files[0] : null
                                                    )
                                                }
                                                className="text-xs text-[#666666]"
                                            />
                                        </div>
                                    </div>

                                    <div className="w-full md:w-72 bg-[#F9F9F9] p-4 rounded-xl border border-[#D1D1D1] space-y-2 text-sm">
                                        <div className="flex justify-between text-[#666666]">
                                            <span>Lines Subtotal:</span>
                                            <span className="font-semibold text-[#161616]">
                                                {formatCurrency(calculateSubtotal())}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center text-[#666666]">
                                            <span>Tax / VAT (£):</span>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={data.tax_amount}
                                                onChange={(e) => setData('tax_amount', e.target.value)}
                                                className="w-24 bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-lg text-xs text-right py-1 px-2"
                                            />
                                        </div>
                                        <div className="flex justify-between text-base font-bold text-[#161616] border-t border-[#D1D1D1] pt-2">
                                            <span>Total Voucher:</span>
                                            <span className="text-[#DF0A14]">
                                                {formatCurrency(calculateTotal())}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-end pt-2">
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] font-bold px-6 py-2.5 rounded-xl text-sm shadow-md transition disabled:opacity-50"
                                    >
                                        {processing ? 'Saving Voucher...' : 'Save Expense Voucher'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
