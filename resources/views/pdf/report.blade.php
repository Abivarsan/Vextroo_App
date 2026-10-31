<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>{{ $reportData['title'] ?? 'Vextroo Operational Report' }}</title>
    <style>
        @page {
            margin: 24px 30px;
        }
        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            font-size: 11px;
            color: #1a1a1a;
            line-height: 1.35;
        }
        .header-table {
            width: 100%;
            border-bottom: 2px solid #161616;
            padding-bottom: 12px;
            margin-bottom: 14px;
        }
        .brand-name {
            font-size: 20px;
            font-weight: 800;
            color: #161616;
            letter-spacing: -0.5px;
        }
        .brand-tagline {
            font-size: 10px;
            color: #666666;
            margin-top: 2px;
        }
        .report-badge {
            display: inline-block;
            background-color: #161616;
            color: #ffffff;
            font-weight: bold;
            font-size: 10px;
            padding: 2px 6px;
            border-radius: 4px;
            margin-bottom: 4px;
        }
        .report-title {
            font-size: 15px;
            font-weight: bold;
            color: #161616;
        }
        .meta-strip {
            width: 100%;
            background-color: #f4f4f5;
            border: 1px solid #e4e4e7;
            border-radius: 6px;
            padding: 8px 12px;
            margin-bottom: 14px;
            font-size: 10px;
        }
        .meta-strip td {
            padding: 2px 6px;
        }
        .data-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
        }
        .data-table th {
            background-color: #161616;
            color: #ffffff;
            font-weight: 700;
            font-size: 9.5px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            padding: 7px 8px;
            border: 1px solid #161616;
        }
        .data-table td {
            border: 1px solid #e5e7eb;
            padding: 6px 8px;
            font-size: 10px;
        }
        .data-table tr:nth-child(even) td {
            background-color: #fafafa;
        }
        .text-left { text-align: left; }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .footer {
            margin-top: 20px;
            font-size: 9px;
            color: #71717a;
            border-top: 1px solid #e4e4e7;
            padding-top: 8px;
            text-align: center;
        }
    </style>
</head>
<body>
    <table class="header-table">
        <tr>
            <td style="width: 50%; vertical-align: top;">
                <div class="brand-name">VEXTROO</div>
                <div class="brand-tagline">Construction &bull; Renovation &bull; Fitting Management System</div>
            </td>
            <td style="width: 50%; text-align: right; vertical-align: top;">
                <div class="report-badge">{{ $reportCode }}</div>
                <div class="report-title">{{ $reportData['title'] ?? 'Operational Report' }}</div>
            </td>
        </tr>
    </table>

    <table class="meta-strip">
        <tr>
            <td style="width: 25%;"><strong>Period:</strong> {{ \Carbon\Carbon::parse($startDate)->format('d M Y') }} &ndash; {{ \Carbon\Carbon::parse($endDate)->format('d M Y') }}</td>
            <td style="width: 25%;"><strong>Project:</strong> {{ $project ? "{$project->title} ({$project->project_code})" : 'All Projects' }}</td>
            <td style="width: 25%;"><strong>Total Records:</strong> {{ count($reportData['rows'] ?? []) }}</td>
            <td style="width: 25%; text-align: right;"><strong>Generated:</strong> {{ $generatedAt }}</td>
        </tr>
    </table>

    @if (empty($reportData['rows']))
        <div style="padding: 40px; text-align: center; color: #71717a; font-style: italic;">
            No records found for the selected filter parameters.
        </div>
    @else
        <table class="data-table">
            <thead>
                <tr>
                    @foreach ($reportData['columns'] as $col)
                        @php
                            $isNumeric = str_contains($col['key'], 'cost') ||
                                         str_contains($col['key'], 'amount') ||
                                         str_contains($col['key'], 'rcv') ||
                                         str_contains($col['key'], 'margin') ||
                                         str_contains($col['key'], 'profit') ||
                                         str_contains($col['key'], 'gross') ||
                                         str_contains($col['key'], 'net') ||
                                         str_contains($col['key'], 'total') ||
                                         str_contains($col['key'], 'variance') ||
                                         str_contains($col['key'], 'receipts') ||
                                         str_contains($col['key'], 'paid') ||
                                         str_contains($col['key'], 'balance') ||
                                         str_contains($col['key'], 'value');
                        @endphp
                        <th class="{{ $isNumeric ? 'text-right' : 'text-left' }}">{{ $col['label'] }}</th>
                    @endforeach
                </tr>
            </thead>
            <tbody>
                @foreach ($reportData['rows'] as $row)
                    <tr>
                        @foreach ($reportData['columns'] as $col)
                            @php
                                $val = $row[$col['key']] ?? '—';
                                $isNumeric = str_contains($col['key'], 'cost') ||
                                             str_contains($col['key'], 'amount') ||
                                             str_contains($col['key'], 'rcv') ||
                                             str_contains($col['key'], 'margin') ||
                                             str_contains($col['key'], 'profit') ||
                                             str_contains($col['key'], 'gross') ||
                                             str_contains($col['key'], 'net') ||
                                             str_contains($col['key'], 'total') ||
                                             str_contains($col['key'], 'variance') ||
                                             str_contains($col['key'], 'receipts') ||
                                             str_contains($col['key'], 'paid') ||
                                             str_contains($col['key'], 'balance') ||
                                             str_contains($col['key'], 'value');
                            @endphp
                            <td class="{{ $isNumeric ? 'text-right' : 'text-left' }}">{{ $val }}</td>
                        @endforeach
                    </tr>
                @endforeach
            </tbody>
        </table>
    @endif

    <div class="footer">
        Vextroo Financial Intelligence &bull; Confidential Executive Report &bull; Page generated on {{ $generatedAt }}
    </div>
</body>
</html>
