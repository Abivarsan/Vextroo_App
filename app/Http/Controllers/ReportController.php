<?php

namespace App\Http\Controllers;

use App\Domain\Reports\Actions\GenerateReportAction;
use App\Models\Project;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function __construct(
        protected GenerateReportAction $generateReportAction
    ) {}

    public function index(Request $request): Response
    {
        $reportCode = $request->get('code', 'R01');
        $projectId = $request->get('project_id');
        $startDate = $request->get('start_date', Carbon::now()->startOfMonth()->toDateString());
        $endDate = $request->get('end_date', Carbon::now()->endOfMonth()->toDateString());

        $reportData = $this->generateReportAction->execute($reportCode, $projectId, $startDate, $endDate);
        $projects = Project::select('id', 'title', 'project_code')->get();

        return Inertia::render('Reports/Index', [
            'reportCode' => $reportCode,
            'reportData' => $reportData,
            'projects' => $projects,
            'filters' => [
                'code' => $reportCode,
                'project_id' => $projectId ? (int)$projectId : null,
                'start_date' => $startDate,
                'end_date' => $endDate,
            ],
        ]);
    }

    public function exportCsv(Request $request): StreamedResponse
    {
        $reportCode = $request->get('code', 'R01');
        $projectId = $request->get('project_id');
        $startDate = $request->get('start_date', Carbon::now()->startOfMonth()->toDateString());
        $endDate = $request->get('end_date', Carbon::now()->endOfMonth()->toDateString());

        $reportData = $this->generateReportAction->execute($reportCode, $projectId, $startDate, $endDate);
        $filename = "vextroo-report-{$reportCode}-" . date('Ymd-His') . ".csv";

        return response()->streamDownload(function () use ($reportData) {
            $handle = fopen('php://output', 'w');
            if (!empty($reportData['columns'])) {
                fputcsv($handle, array_column($reportData['columns'], 'label'));
            }
            if (!empty($reportData['rows'])) {
                foreach ($reportData['rows'] as $row) {
                    $values = [];
                    foreach ($reportData['columns'] as $col) {
                        $values[] = $row[$col['key']] ?? '';
                    }
                    fputcsv($handle, $values);
                }
            }
            fclose($handle);
        }, $filename, ['Content-Type' => 'text/csv']);
    }

    public function exportPdf(Request $request): HttpResponse
    {
        $reportCode = $request->get('code', 'R01');
        $projectId = $request->get('project_id');
        $startDate = $request->get('start_date', Carbon::now()->startOfMonth()->toDateString());
        $endDate = $request->get('end_date', Carbon::now()->endOfMonth()->toDateString());

        $reportData = $this->generateReportAction->execute($reportCode, $projectId, $startDate, $endDate);
        $project = $projectId ? Project::find($projectId) : null;
        $filename = "vextroo-report-{$reportCode}-" . date('Ymd-His') . ".pdf";

        $pdf = Pdf::loadView('pdf.report', [
            'reportCode' => $reportCode,
            'reportData' => $reportData,
            'project' => $project,
            'startDate' => $startDate,
            'endDate' => $endDate,
            'generatedAt' => Carbon::now()->format('d M Y, H:i'),
        ])->setPaper('a4', 'landscape');

        return $pdf->download($filename);
    }
}
