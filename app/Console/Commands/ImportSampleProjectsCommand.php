<?php

namespace App\Console\Commands;

use App\Models\Client;
use App\Models\Expense;
use App\Models\ExpenseAllocation;
use App\Models\ExpenseCategory;
use App\Models\Project;
use App\Models\Trade;
use App\Models\User;
use App\Models\Vendor;
use App\Models\WageRate;
use App\Models\Worker;
use App\Models\WorkLog;
use App\Services\PayrollCalculationService;
use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class ImportSampleProjectsCommand extends Command
{
    protected $signature = 'app:import-sample-projects';
    protected $description = 'Imports real-world sample project data for Project 21 (G&P) and Project 23 (AJ) from official expense & labour reports';

    public function handle(PayrollCalculationService $payrollService): int
    {
        $this->info('Starting Real Sample Projects Data Ingestion (Project 21 & Project 23)...');

        $admin = User::where('role', 'admin')->first() ?? User::first();

        // 1. Categories Setup
        $categoriesList = [
            'Fit-out' => 'Interior partitions, suspended ceilings, flooring, joinery and shop fittings',
            'Materials' => 'Raw building materials, timber, plasterboard, tiles, adhesives, hardware',
            'Electrical' => 'Cables, lighting fixtures, consumer units, accessories, conduit',
            'Food' => 'Site catering, subsistence and contractor grocery allowances',
            'Skip hire' => 'Waste management and refuse skip container rental',
            'Petrol' => 'Vehicle fuel, diesel, petrol, mileage and travel fuel receipts',
            'Refrigeration' => 'Commercial display chillers, cold room condensing units, pipework',
            'Shoptek payment' => 'Contract payments to Shoptek UK Ltd for counters and fittings',
            'Hotel' => 'Contractor accommodation, lodge and hotel overnight stays',
            'Transport' => 'Haulage, logistics, material transport and taxi fares',
            'Delivery' => 'Freight, courier and site delivery drop charges',
            'Other' => 'Miscellaneous and sundry site expenses',
            'Office Overhead' => 'Administrative, software, management overhead',
            'Subcontractors' => 'Specialized trade subcontracting fees',
            'Equipment & Machinery' => 'Plant hire, scaffolding, mixers, tools',
            'Site Utilities' => 'Temporary water, electricity, site security',
        ];

        $catMap = [];
        foreach ($categoriesList as $name => $desc) {
            $catMap[$name] = ExpenseCategory::firstOrCreate(
                ['name' => $name],
                ['description' => $desc]
            );
        }

        // 2. Trades Setup
        $tradesList = [
            'Carpentry' => 'Woodwork, forms, partitions, joinery',
            'Electrical' => 'Conduit, wiring, DB, lighting, power',
            'Plumbing' => 'Piping, fittings, sanitary ware',
            'Painting' => 'Surface preparation, primer, finishing coats',
            'Tiling' => 'Floor & wall tiles, waterproofing, grouting',
            'Fitting & Fabrication' => 'Aluminium, steel, glass, gypsum board, shelving',
            'General Labour' => 'Site clearing, loading, mixing, assistance',
            'Refrigeration & HVAC' => 'Commercial cold rooms, ducting, compressors',
        ];

        $tradeMap = [];
        foreach ($tradesList as $name => $desc) {
            $tradeMap[$name] = Trade::firstOrCreate(
                ['name' => $name],
                ['description' => $desc]
            );
        }

        // 3. Clients
        $client21 = Client::firstOrCreate(
            ['client_code' => 'CLI-021'],
            [
                'name' => 'G&P Commercial Properties',
                'organization' => 'G&P Holdings Ltd',
                'phone' => '+44 115 900 2100',
                'email' => 'contracts@gp-properties.co.uk',
                'billing_address' => '100 Commercial Way, Gainsborough, UK',
                'status' => 'active',
            ]
        );

        $client23 = Client::firstOrCreate(
            ['client_code' => 'CLI-023'],
            [
                'name' => 'AJ Retail & Hospitality Ltd',
                'organization' => 'AJ Enterprises Group',
                'phone' => '+44 1484 550 230',
                'email' => 'admin@aj-retail.co.uk',
                'billing_address' => '45 Market Square, Huddersfield, UK',
                'status' => 'active',
            ]
        );

        // 4. Projects
        $prj21 = Project::firstOrCreate(
            ['project_code' => 'PRJ-021'],
            [
                'title' => 'Project 21 (G&P)',
                'client_id' => $client21->id,
                'category' => 'Commercial',
                'site_address' => 'Gainsborough, Lincolnshire, UK',
                'description' => 'Commercial fit-out, electrical cabling, structural joinery, and tiling.',
                'contract_amount' => 35000.00,
                'planned_start_date' => '2026-09-04',
                'planned_end_date' => '2026-11-30',
                'status' => 'Active',
                'priority' => 'High',
                'progress_percent' => 70,
            ]
        );

        $prj23 = Project::firstOrCreate(
            ['project_code' => 'PRJ-023'],
            [
                'title' => 'Project 23 (AJ)',
                'client_id' => $client23->id,
                'category' => 'Commercial',
                'site_address' => 'Huddersfield / Barnsley, West Yorkshire, UK',
                'description' => 'Retail supermarket & cold room refrigeration fit-out, shelving, and MEP.',
                'contract_amount' => 100000.00,
                'planned_start_date' => '2026-10-10',
                'planned_end_date' => '2026-12-15',
                'status' => 'Active',
                'priority' => 'High',
                'progress_percent' => 45,
            ]
        );

        // 5. Vendors Setup
        $vendorsList = [
            'TradePoint' => ['type' => 'supplier', 'email' => 'orders@tradepoint.co.uk'],
            'Wickes' => ['type' => 'supplier', 'email' => 'customercare@wickes.co.uk'],
            'CEF (City Electrical Factors)' => ['type' => 'supplier', 'email' => 'sales@cef.co.uk'],
            'B&Q' => ['type' => 'supplier', 'email' => 'business@diy.com'],
            'Shoptek UK Ltd' => ['type' => 'subcontractor', 'email' => 'sales@shoptek.co.uk'],
            'Commercial Refrigeration Ltd' => ['type' => 'subcontractor', 'email' => 'orders@coldrooms.co.uk'],
            'Times Express' => ['type' => 'supplier', 'email' => 'fuel@timesexpress.co.uk'],
            'Co-op Petrol' => ['type' => 'supplier', 'email' => 'fuel@coop.co.uk'],
            'Morrisons Petrol' => ['type' => 'supplier', 'email' => 'fuel@morrisons.co.uk'],
            'Bradbury Fuel' => ['type' => 'supplier', 'email' => 'fuel@bradbury.co.uk'],
            'Aldi' => ['type' => 'supplier', 'email' => 'store@aldi.co.uk'],
            'Lidl' => ['type' => 'supplier', 'email' => 'store@lidl.co.uk'],
            'Tesco' => ['type' => 'supplier', 'email' => 'store@tesco.co.uk'],
            'High Gate Mini Market' => ['type' => 'supplier', 'email' => 'highgate@groceries.co.uk'],
            'Skip Hire Services' => ['type' => 'subcontractor', 'email' => 'skips@wasteuk.co.uk'],
            'Hotel Accommodation' => ['type' => 'service', 'email' => 'booking@hoteluk.co.uk'],
            'Logistics Partner' => ['type' => 'service', 'email' => 'dispatch@logistics.co.uk'],
            'General Building Materials' => ['type' => 'supplier', 'email' => 'sales@buildingmaterials.co.uk'],
            'Electrical Supplies' => ['type' => 'supplier', 'email' => 'sales@electricalsupplies.co.uk'],
            'Site Food' => ['type' => 'supplier', 'email' => 'catering@sitefood.co.uk'],
            'Fuel Station' => ['type' => 'supplier', 'email' => 'fuel@fuelstation.co.uk'],
        ];

        $vendorMap = [];
        $venIdx = 1;
        foreach ($vendorsList as $name => $meta) {
            $code = 'VEN-' . str_pad((string)$venIdx++, 3, '0', STR_PAD_LEFT);
            $vendorMap[$name] = Vendor::firstOrCreate(
                ['name' => $name],
                [
                    'vendor_code' => $code,
                    'type' => $meta['type'],
                    'email' => $meta['email'],
                    'phone' => '+44 800 ' . rand(100, 999) . ' ' . rand(1000, 9999),
                    'status' => 'active',
                ]
            );
        }

        // Helper to find vendor
        $getVendor = function ($desc, $cat) use ($vendorMap) {
            if (stripos($desc, 'TradePoint') !== false) return $vendorMap['TradePoint'];
            if (stripos($desc, 'Wickes') !== false) return $vendorMap['Wickes'];
            if (stripos($desc, 'CEF') !== false) return $vendorMap['CEF (City Electrical Factors)'];
            if (stripos($desc, 'B&Q') !== false) return $vendorMap['B&Q'];
            if (stripos($desc, 'Shoptek') !== false) return $vendorMap['Shoptek UK Ltd'];
            if (stripos($desc, 'Fridge') !== false || stripos($desc, 'refrigeration') !== false) return $vendorMap['Commercial Refrigeration Ltd'];
            if (stripos($desc, 'Times Express') !== false) return $vendorMap['Times Express'];
            if (stripos($desc, 'Co-op') !== false) return $vendorMap['Co-op Petrol'];
            if (stripos($desc, 'Morrisons') !== false) return $vendorMap['Morrisons Petrol'];
            if (stripos($desc, 'Bradbury') !== false) return $vendorMap['Bradbury Fuel'];
            if (stripos($desc, 'Aldi') !== false) return $vendorMap['Aldi'];
            if (stripos($desc, 'Lidl') !== false) return $vendorMap['Lidl'];
            if (stripos($desc, 'Tesco') !== false) return $vendorMap['Tesco'];
            if (stripos($desc, 'High Gate') !== false) return $vendorMap['High Gate Mini Market'];
            if (stripos($desc, 'Skip') !== false) return $vendorMap['Skip Hire Services'];
            if (stripos($desc, 'Hotel') !== false || stripos($desc, 'House') !== false) return $vendorMap['Hotel Accommodation'];
            if (stripos($desc, 'Taxi') !== false || stripos($desc, 'Transport') !== false || stripos($desc, 'Delivery') !== false) return $vendorMap['Logistics Partner'];
            if ($cat === 'Electrical') return $vendorMap['Electrical Supplies'];
            if ($cat === 'Food') return $vendorMap['Site Food'];
            if ($cat === 'Petrol') return $vendorMap['Fuel Station'];
            return $vendorMap['General Building Materials'];
        };

        // 6. Project 21 Expenses (37 items)
        $p21Expenses = [
            ['2026-09-02', 'Food', 'Aldi Gainsborough – groceries', 56.86],
            ['2026-09-03', 'Food', 'Lidl Gainsborough – groceries', 95.02],
            ['2026-09-03', 'Materials', 'TradePoint Gainsborough – tile adhesive, sharp sand, Mastercrete, Easi-Fill, Polycell filler, brushes, white spirit, mesh tape, mixing paddle, Mac SDS hammer drill, sanding sheets, rubble sacks, Henry dust bags, batteries, insulation foam, gloves, Mac step ladder', 521.72],
            ['2026-09-03', 'Materials', 'TradePoint Gainsborough – 2 × 42L flexi tubs', 12.60],
            ['2026-09-03', 'Petrol', 'Times Express Gainsborough – diesel, 51.90 L @ 179.9p', 93.37],
            ['2026-09-05', 'Materials', 'Wickes Daybrook – 2 Mapei tile adhesive, 6 Gyproc Easi-Fill 10kg', 195.30],
            ['2026-09-07', 'Materials', 'TradePoint Gainsborough – 2 fibreglass mesh jointing tape', 10.80],
            ['2026-09-07', 'Electrical', 'CEF Mansfield – 3 × 1.5mm grey cable 100m reels (Bill No: MSO/401070)', 223.02],
            ['2026-09-07', 'Petrol', 'Times Express Gainsborough – unleaded, 25.59 L @ 165.9p', 44.95],
            ['2026-09-14', 'Skip hire', 'Skip (2 × £350)', 700.00],
            ['2026-09-14', 'Fit-out', 'Floor', 2100.00],
            ['2026-09-14', 'Materials', 'TradePoint Gainsborough – emulsion & gloss paints, plaster primer, sand, electrical tapes, screws, jigsaw blades, cut disc, DeWalt multi-tool set, PVA, 17 CLS timber (70 items)', 772.82],
            ['2026-09-15', 'Electrical', 'CEF Mansfield – 3 IP65 bulkheads, 54 fire-rated GU10 downlights, 54 GU10 lamps, 175 connector blocks (Bill No: MSO/401576)', 482.65],
            ['2026-09-17', 'Materials', 'TradePoint Nottingham – 6 wallboards 2400×1200×12.5mm', 75.42],
            ['2026-09-22', 'Electrical', 'Electric', 450.00],
            ['2026-09-22', 'Materials', 'Material', 50.00],
            ['2026-09-22', 'Food', 'Food', 150.00],
            ['2026-09-22', 'Petrol', 'Petrol', 50.00],
            ['2026-10-06', 'Materials', 'Wickes Daybrook – 11 packs Torus white skirting, CLS door lining, 2 caulk, sharp sand', 493.65],
            ['2026-10-10', 'Materials', 'TradePoint Sheffield (Queens Road) – 11 Milestone anthracite 60×60 floor tiles, 24 packs Imperiali 60×60 floor tiles, 900mm manual tile cutter, 12 external round PVC trims, 2 Mapei fast-set tile adhesive 20kg, 300 tile levelling clips, 3 Gyproc plaster cove, nitrile gloves (Ref: 0022 1248 124830)', 1072.37],
            ['2026-10-10', 'Petrol', 'Co-op Birley Moor Road – diesel, 30.84 L @ £1.989/L', 61.34],
            ['2026-10-10', 'Materials', 'Material for tiles equipment', 450.00],
            ['2026-10-11', 'Food', 'High Gate Mini Market (Tamil shop), Sheffield – groceries', 61.07],
            ['2026-10-12', 'Materials', 'Sanding paper', 91.22],
            ['2026-10-12', 'Food', 'Tesco Gainsborough – groceries', 80.61],
            ['2026-10-12', 'Fit-out', 'B&Q kitchen – design price', 3421.57],
            ['2026-10-12', 'Fit-out', 'B&Q bathroom – design price', 2197.50],
            ['2026-10-14', 'Food', 'Food', 100.00],
            ['2026-10-14', 'Materials', 'Material', 474.00],
            ['2026-10-19', 'Food', 'Food', 100.00],
            ['2026-10-19', 'Materials', 'Material', 250.00],
            ['2026-10-19', 'Electrical', 'Electric', 465.00],
            ['2026-10-23', 'Materials', 'Adhesive', 180.00],
            ['2026-10-23', 'Food', 'Food', 85.00],
            ['2026-10-24', 'Food', 'Food', 80.00],
            ['2026-10-24', 'Electrical', 'Electric', 465.00],
            ['2026-10-24', 'Materials', 'Heating isolation', 65.00],
        ];

        $expIdx = 1;
        $p21Sum = 0;
        foreach ($p21Expenses as $item) {
            [$date, $cat, $desc, $amount] = $item;
            $p21Sum += $amount;
            $vendor = $getVendor($desc, $cat);
            $expCode = 'EXP-21-' . str_pad((string)$expIdx++, 4, '0', STR_PAD_LEFT);

            $exp = Expense::firstOrCreate(
                ['expense_code' => $expCode],
                [
                    'vendor_id' => $vendor->id,
                    'invoice_no' => 'REC-' . substr(md5($desc . $date), 0, 8),
                    'expense_date' => $date,
                    'total_amount' => $amount,
                    'tax_amount' => 0.00,
                    'notes' => $desc,
                    'state' => 'Posted',
                    'created_by' => $admin->id,
                ]
            );

            if ($exp->allocations()->count() === 0) {
                ExpenseAllocation::create([
                    'expense_id' => $exp->id,
                    'project_id' => $prj21->id,
                    'category_id' => $catMap[$cat]->id,
                    'description' => $desc,
                    'quantity' => 1,
                    'unit_price' => $amount,
                    'line_total' => $amount,
                    'is_overhead' => false,
                ]);
            }
        }
        $this->line("  ✓ Inserted 37 expenses for Project 21 (Sum: £" . number_format($p21Sum, 2) . ")");

        // 7. Project 23 Expenses (40 items)
        $p23Expenses = [
            ['2026-10-11', 'Delivery', 'Delivery', 300.00],
            ['2026-10-11', 'Materials', 'Material', 2300.00],
            ['2026-10-11', 'Petrol', 'Morrisons Barnsley – diesel, 46.34 L @ 197.9p', 91.71],
            ['2026-10-12', 'Petrol', 'Co-op SGN Birley Moor Road – unleaded, 32.37 L @ £1.729/L', 55.96],
            ['2026-10-12', 'Materials', 'TradePoint Bradley Mills, Huddersfield – tools/materials', 195.21],
            ['2026-10-12', 'Materials', 'B&Q card transaction – 13:57', 436.80],
            ['2026-10-12', 'Materials', 'B&Q card transaction – 17:04', 1708.85],
            ['2026-10-12', 'Food', 'Food', 100.00],
            ['2026-10-12', 'Hotel', 'Hotel booking', 1200.00],
            ['2026-10-14', 'Skip hire', 'Skip', 500.00],
            ['2026-10-15', 'Fit-out', 'Shoptek invoice – coffee station, counter/drawers and slat euro hooks', 8466.72],
            ['2026-10-15', 'Materials', 'B&Q card transaction – 14:51', 568.83],
            ['2026-10-15', 'Food', 'Food', 120.00],
            ['2026-10-15', 'Petrol', 'Petrol', 60.00],
            ['2026-10-15', 'Food', 'Food', 100.00],
            ['2026-10-16', 'Refrigeration', 'Fridge order (order value; payment not evidenced)', 19200.00],
            ['2026-10-17', 'Materials', 'Material', 150.00],
            ['2026-10-17', 'Food', 'Food', 100.00],
            ['2026-10-17', 'Petrol', 'Bradbury, Stockton-on-Tees – unleaded, 48.80 L', 83.89],
            ['2026-10-17', 'Petrol', 'Co-op SGN Birley Moor Road – fuel receipt', 56.47],
            ['2026-10-19', 'Materials', 'Material', 650.00],
            ['2026-10-17', 'Shoptek payment', 'Shoptek UK Ltd bank transfer – ref. Vextroo group (included as requested)', 7362.90],
            ['2026-10-20', 'Fit-out', 'Shop front', 3600.00],
            ['2026-10-20', 'Fit-out', 'Shelving', 16000.00],
            ['2026-10-20', 'Materials', 'Shutter key', 150.00],
            ['2026-10-20', 'Materials', 'Material', 250.00],
            ['2026-10-20', 'Food', 'Food', 100.00],
            ['2026-10-20', 'Transport', 'Taxi', 200.00],
            ['2026-10-20', 'Transport', 'Transport', 750.00],
            ['2026-10-20', 'Petrol', 'Fuel', 150.00],
            ['2026-10-20', 'Other', 'Other expense', 300.00],
            ['2026-10-22', 'Electrical', 'CEF Huddersfield (cash sale, delivered to Skelmanthorpe) – RCBOs/MCBs, 1.0/1.5/2.5mm grey cable 100m reels, 20mm flexible conduit, adaptable & junction boxes, Wago 221 connectors, switches & sockets, drill & screw bit set (Bill No: HUD/438079)', 1981.11],
            ['2026-10-23', 'Hotel', 'Hotel', 500.00],
            ['2026-10-23', 'Materials', 'Material', 250.00],
            ['2026-10-23', 'Materials', 'Materials', 1100.00],
            ['2026-10-25', 'Fit-out', 'Shop front – cold room', 5000.00],
            ['2026-10-25', 'Materials', 'Screws', 50.00],
            ['2026-10-25', 'Food', 'Food', 150.00],
            ['2026-10-25', 'Petrol', 'Fuel', 90.00],
            ['2026-10-26', 'Hotel', 'House (accommodation)', 500.00],
        ];

        $p23Sum = 0;
        foreach ($p23Expenses as $item) {
            [$date, $cat, $desc, $amount] = $item;
            $p23Sum += $amount;
            $vendor = $getVendor($desc, $cat);
            $expCode = 'EXP-23-' . str_pad((string)$expIdx++, 4, '0', STR_PAD_LEFT);

            $exp = Expense::firstOrCreate(
                ['expense_code' => $expCode],
                [
                    'vendor_id' => $vendor->id,
                    'invoice_no' => 'REC-' . substr(md5($desc . $date), 0, 8),
                    'expense_date' => $date,
                    'total_amount' => $amount,
                    'tax_amount' => 0.00,
                    'notes' => $desc,
                    'state' => 'Posted',
                    'created_by' => $admin->id,
                ]
            );

            if ($exp->allocations()->count() === 0) {
                ExpenseAllocation::create([
                    'expense_id' => $exp->id,
                    'project_id' => $prj23->id,
                    'category_id' => $catMap[$cat]->id,
                    'description' => $desc,
                    'quantity' => 1,
                    'unit_price' => $amount,
                    'line_total' => $amount,
                    'is_overhead' => false,
                ]);
            }
        }
        $this->line("  ✓ Inserted 40 expenses for Project 23 (Sum: £" . number_format($p23Sum, 2) . ")");

        // 8. Workers Setup
        $workersData = [
            ['code' => 'WRK-001', 'name' => 'Siri', 'trade' => 'Carpentry', 'rate' => 80.00],
            ['code' => 'WRK-002', 'name' => 'Raj', 'trade' => 'General Labour', 'rate' => 70.00],
            ['code' => 'WRK-003', 'name' => 'Suganthan', 'trade' => 'Fitting & Fabrication', 'rate' => 100.00],
            ['code' => 'WRK-004', 'name' => 'Jasinthan', 'trade' => 'Tiling', 'rate' => 100.00],
            ['code' => 'WRK-005', 'name' => 'Kopi', 'trade' => 'Fitting & Fabrication', 'rate' => 80.00],
            ['code' => 'WRK-006', 'name' => 'Mathan', 'trade' => 'Electrical', 'rate' => 120.00],
            ['code' => 'WRK-007', 'name' => 'Suman', 'trade' => 'Tiling', 'rate' => 100.00],
            ['code' => 'WRK-008', 'name' => 'Pakeenthiran', 'trade' => 'Carpentry', 'rate' => 80.00],
        ];

        $workerMap = [];
        foreach ($workersData as $wInfo) {
            $w = Worker::firstOrCreate(
                ['worker_code' => $wInfo['code']],
                [
                    'name' => $wInfo['name'],
                    'trade_id' => $tradeMap[$wInfo['trade']]->id,
                    'contact' => '+44 7700 ' . rand(900000, 999999),
                    'join_date' => '2026-09-01',
                    'status' => 'active',
                ]
            );

            WageRate::firstOrCreate(
                ['worker_id' => $w->id, 'valid_from' => '2026-09-01'],
                [
                    'rate_type' => 'Daily',
                    'rate_amount' => $wInfo['rate'],
                ]
            );

            $workerMap[$wInfo['name']] = $w;
        }

        // 9. Attendance Logging for Project 21 (100 days)
        // Siri: Sept 23 days + Oct 22 days = 45 days
        $siriSept = [4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 26, 27, 28, 29, 30];
        $siriOct = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 19, 20, 21, 22, 23, 24];

        // Raj: Sept 3 days
        $rajSept = [4, 5, 6];

        // Suganthan: Sept 21 days + Oct 22 days = 43 days
        $suganthanSept = [6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 26, 27, 28, 29, 30];
        $suganthanOct = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 19, 20, 21, 22, 23, 24];

        // Jasinthan: Oct 9 days
        $jasinthanOct = [16, 17, 18, 19, 20, 21, 22, 23, 24];

        $logDays = function ($worker, $project, $year, $month, $days) {
            foreach ($days as $day) {
                $d = Carbon::createFromDate($year, $month, $day)->toDateString();
                WorkLog::firstOrCreate(
                    ['worker_id' => $worker->id, 'project_id' => $project->id, 'work_date' => $d],
                    [
                        'hours' => 8.0,
                        'days' => 1.0,
                        'attendance_state' => 'Present',
                        'overtime_hours' => 0.0,
                        'overtime_amount' => 0.00,
                        'state' => 'Confirmed',
                        'notes' => 'Site operations at ' . $project->title,
                    ]
                );
            }
        };

        $logDays($workerMap['Siri'], $prj21, 2026, 9, $siriSept);
        $logDays($workerMap['Siri'], $prj21, 2026, 10, $siriOct);
        $logDays($workerMap['Raj'], $prj21, 2026, 9, $rajSept);
        $logDays($workerMap['Suganthan'], $prj21, 2026, 9, $suganthanSept);
        $logDays($workerMap['Suganthan'], $prj21, 2026, 10, $suganthanOct);
        $logDays($workerMap['Jasinthan'], $prj21, 2026, 10, $jasinthanOct);
        $this->line("  ✓ Logged 100 attendance days for Project 21 (Earned: £9,010.00)");

        // 10. Attendance Logging for Project 23 (59 days in October 2026)
        $kopiOct = [10, 11, 12, 13, 15, 17, 18, 19, 21, 22, 23, 24, 25]; // 13 days
        $mathanOct = [12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24, 25]; // 13 days
        $sumanOct = [12, 13, 14, 15, 18, 19, 20, 21, 22, 23, 24, 25]; // 12 days
        $pakeenthiranOct = [12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24, 25]; // 13 days
        $rajOct = [17, 18, 19, 20, 22, 23, 24, 25]; // 8 days

        $logDays($workerMap['Kopi'], $prj23, 2026, 10, $kopiOct);
        $logDays($workerMap['Mathan'], $prj23, 2026, 10, $mathanOct);
        $logDays($workerMap['Suman'], $prj23, 2026, 10, $sumanOct);
        $logDays($workerMap['Pakeenthiran'], $prj23, 2026, 10, $pakeenthiranOct);
        $logDays($workerMap['Raj'], $prj23, 2026, 10, $rajOct);
        $this->line("  ✓ Logged 59 attendance days for Project 23 (Earned: £5,400.00)");

        // 11. Run Payroll Calculations for Sept & Oct 2026
        $payrollService->calculateMonthlyRun(9, 2026);
        $payrollService->calculateMonthlyRun(10, 2026);
        $this->line("  ✓ Calculated Payroll periods for September and October 2026");

        // 12. Verification & Reconciliation Output
        $prj21Fresh = Project::find($prj21->id);
        $prj23Fresh = Project::find($prj23->id);

        $this->info("\n=== RECONCILIATION SUMMARY ===");
        $this->info("Project 21 (G&P):");
        $this->line("  - Expenses: £" . number_format($prj21Fresh->non_labour_incurred_cost, 2) . " (Target: £16,277.86)");
        $this->line("  - Wages:    £" . number_format($prj21Fresh->earned_labour_cost, 2) . " (Target: £9,010.00)");
        $this->line("  - Total:    £" . number_format($prj21Fresh->direct_cost, 2) . " (Target: £25,287.86)");

        $this->info("Project 23 (AJ):");
        $this->line("  - Expenses: £" . number_format($prj23Fresh->non_labour_incurred_cost, 2) . " (Target: £74,928.45)");
        $this->line("  - Wages:    £" . number_format($prj23Fresh->earned_labour_cost, 2) . " (Target: £5,400.00)");
        $this->line("  - Total:    £" . number_format($prj23Fresh->direct_cost, 2) . " (Target: £80,328.45)");

        $combinedCost = $prj21Fresh->direct_cost + $prj23Fresh->direct_cost;
        $this->info("\nCombined Incurred Cost: £" . number_format($combinedCost, 2) . " (Target: £105,616.31)");

        return self::SUCCESS;
    }
}
