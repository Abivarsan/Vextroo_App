<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Vextroo Payslip - {{ $worker->worker_code }} - {{ $period->period_name }}</title>
    <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; font-size: 13px; color: #333; line-height: 1.4; margin: 20px; }
        .header { border-bottom: 2px solid #2563eb; padding-bottom: 12px; margin-bottom: 20px; }
        .company-name { font-size: 22px; font-weight: bold; color: #1e3a8a; }
        .doc-title { font-size: 16px; font-weight: bold; text-align: right; color: #4b5563; }
        .meta-table, .data-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        .meta-table td { padding: 4px 8px; }
        .data-table th, .data-table td { border: 1px solid #e5e7eb; padding: 8px 10px; }
        .data-table th { background-color: #f3f4f6; text-align: left; font-weight: bold; }
        .text-right { text-align: right; }
        .total-row { font-weight: bold; background-color: #f8fafc; }
        .highlight { font-size: 15px; font-weight: bold; color: #1e40af; }
        .footer { margin-top: 40px; font-size: 11px; color: #9ca3af; text-align: center; border-top: 1px solid #e5e7eb; padding-top: 10px; }
    </style>
</head>
<body>
    <div class="header">
        <table style="width: 100%;">
            <tr>
                <td>
                    <div class="company-name">VEXTROO</div>
                    <div>Construction • Renovation • Fitting Management</div>
                </td>
                <td class="text-right">
                    <div class="doc-title">WORKER PAYSLIP</div>
                    <div>Period: {{ $period->period_name }}</div>
                </td>
            </tr>
        </table>
    </div>

    <table class="meta-table">
        <tr>
            <td style="width: 20%;"><strong>Worker Name:</strong></td>
            <td style="width: 30%;">{{ $worker->name }}</td>
            <td style="width: 20%;"><strong>Worker Code:</strong></td>
            <td style="width: 30%;">{{ $worker->worker_code }}</td>
        </tr>
        <tr>
            <td><strong>Trade:</strong></td>
            <td>{{ $worker->trade?->name ?? 'General' }}</td>
            <td><strong>Rate Model:</strong></td>
            <td>{{ $earning->rate_type }} (LKR {{ number_format((float)$earning->rate_applied, 2) }})</td>
        </tr>
        <tr>
            <td><strong>Payable Units:</strong></td>
            <td>{{ $earning->payable_days }} days ({{ $earning->payable_hours }} hrs)</td>
            <td><strong>Payment Status:</strong></td>
            <td>{{ $earning->outstanding_due <= 0 ? 'Fully Paid' : 'Pending Settlement' }}</td>
        </tr>
    </table>

    <h3>Earnings Breakdown</h3>
    <table class="data-table">
        <thead>
            <tr>
                <th>Description</th>
                <th class="text-right">Amount (LKR)</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Base Wages (Confirmed Attendance)</td>
                <td class="text-right">{{ number_format((float)$earning->base_pay, 2) }}</td>
            </tr>
            <tr>
                <td>Overtime Earnings</td>
                <td class="text-right">{{ number_format((float)$earning->overtime_pay, 2) }}</td>
            </tr>
            <tr class="total-row">
                <td><strong>Gross Earnings</strong></td>
                <td class="text-right"><strong>LKR {{ number_format((float)$earning->gross_earning, 2) }}</strong></td>
            </tr>
            <tr>
                <td>Less: Salary Advances Deducted</td>
                <td class="text-right" style="color: #dc2626;">- {{ number_format((float)$earning->applied_advances, 2) }}</td>
            </tr>
            <tr class="total-row highlight">
                <td><strong>Net Payable</strong></td>
                <td class="text-right"><strong>LKR {{ number_format((float)$earning->net_payable, 2) }}</strong></td>
            </tr>
            <tr>
                <td>Payouts Settled</td>
                <td class="text-right">{{ number_format((float)$earning->payouts_settled, 2) }}</td>
            </tr>
            <tr class="total-row">
                <td><strong>Balance Due to Worker</strong></td>
                <td class="text-right"><strong>LKR {{ number_format($earning->outstanding_due, 2) }}</strong></td>
            </tr>
        </tbody>
    </table>

    <h3>Project Labour Cost Allocation</h3>
    <table class="data-table">
        <thead>
            <tr>
                <th>Project Code</th>
                <th>Project Name</th>
                <th class="text-right">Allocated Labour Cost (LKR)</th>
            </tr>
        </thead>
        <tbody>
            @foreach($allocations as $alloc)
            <tr>
                <td>{{ $alloc->project?->project_code ?? 'Overhead' }}</td>
                <td>{{ $alloc->project?->title ?? 'Company Overhead' }}</td>
                <td class="text-right">{{ number_format((float)$alloc->allocated_amount, 2) }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>

    <div class="footer">
        Generated electronically by Vextroo Web Application on {{ now()->format('Y-m-d H:i') }}. Confidential document.
    </div>
</body>
</html>
