<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ExpenseController;
use App\Http\Controllers\FinanceController;
use App\Http\Controllers\MasterRecordController;
use App\Http\Controllers\PayrollController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\WorkforceController;
use Illuminate\Support\Facades\Route;

Route::get('/welcome', function () {
    return Inertia\Inertia::render('Welcome');
})->name('welcome');

Route::middleware(['auth'])->group(function () {
    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Projects
    Route::resource('projects', ProjectController::class)->only(['index', 'create', 'store', 'show', 'update']);
    Route::post('/projects/{project}/variations', [ProjectController::class, 'storeVariation'])->name('projects.variations.store');
    Route::post('/projects/{project}/budgets', [ProjectController::class, 'storeBudget'])->name('projects.budgets.store');
    Route::post('/projects/{project}/tasks', [ProjectController::class, 'storeTask'])->name('projects.tasks.store');
    Route::put('/projects/{project}/tasks/{task}', [ProjectController::class, 'updateTask'])->name('projects.tasks.update');
    Route::delete('/projects/{project}/tasks/{task}', [ProjectController::class, 'destroyTask'])->name('projects.tasks.destroy');

    // Expenses
    Route::resource('expenses', ExpenseController::class)->only(['index', 'create', 'store', 'show']);
    Route::post('/expenses/{expense}/post', [ExpenseController::class, 'post'])->name('expenses.post');
    Route::post('/expenses/{expense}/void', [ExpenseController::class, 'void'])->name('expenses.void');
    Route::post('/expenses/{expense}/settle', [ExpenseController::class, 'storeSettlement'])->name('expenses.settle');

    // Workforce & Attendance
    Route::get('/workforce', [WorkforceController::class, 'index'])->name('workforce.index');
    Route::post('/workforce', [WorkforceController::class, 'store'])->name('workforce.store');
    Route::put('/workforce/{worker}', [WorkforceController::class, 'update'])->name('workforce.update');
    Route::post('/workforce/{worker}/status', [WorkforceController::class, 'updateStatus'])->name('workforce.status');
    Route::get('/attendance', [WorkforceController::class, 'attendanceIndex'])->name('attendance.index');
    Route::post('/attendance/bulk', [WorkforceController::class, 'storeAttendanceBulk'])->name('attendance.bulk');

    // Payroll & Advances
    Route::get('/payroll', [PayrollController::class, 'index'])->name('payroll.index');
    Route::post('/payroll/calculate', [PayrollController::class, 'calculate'])->name('payroll.calculate');
    Route::get('/payroll/{period}', [PayrollController::class, 'show'])->name('payroll.show');
    Route::post('/payroll/{period}/lock', [PayrollController::class, 'lock'])->name('payroll.lock');
    Route::post('/payroll/{period}/settle', [PayrollController::class, 'storeSettlement'])->name('payroll.settle');
    Route::get('/payroll/earnings/{earning}/payslip', [PayrollController::class, 'payslip'])->name('payroll.payslip');
    Route::get('/advances', [PayrollController::class, 'advancesIndex'])->name('advances.index');
    Route::post('/advances', [PayrollController::class, 'storeAdvance'])->name('advances.store');

    // Finance (Invoicing & Receipts)
    Route::get('/finance/invoices', [FinanceController::class, 'invoicesIndex'])->name('finance.invoices');
    Route::post('/finance/invoices', [FinanceController::class, 'storeInvoice'])->name('finance.invoices.store');
    Route::get('/finance/receipts', [FinanceController::class, 'receiptsIndex'])->name('finance.receipts');
    Route::post('/finance/receipts', [FinanceController::class, 'storeReceipt'])->name('finance.receipts.store');
    Route::post('/finance/receipts/{receipt}/void', [FinanceController::class, 'voidReceipt'])->name('finance.receipts.void');

    // Master Records & Settings
    Route::get('/masters/clients', [MasterRecordController::class, 'clientsIndex'])->name('masters.clients');
    Route::post('/masters/clients', [MasterRecordController::class, 'storeClient'])->name('masters.clients.store');
    Route::post('/masters/clients/{client}/status', [MasterRecordController::class, 'toggleClientStatus'])->name('masters.clients.status');
    Route::delete('/masters/clients/{client}', [MasterRecordController::class, 'destroyClient'])->name('masters.clients.destroy');
    Route::get('/masters/vendors', [MasterRecordController::class, 'vendorsIndex'])->name('masters.vendors');
    Route::post('/masters/vendors', [MasterRecordController::class, 'storeVendor'])->name('masters.vendors.store');
    Route::post('/masters/vendors/{vendor}/status', [MasterRecordController::class, 'toggleVendorStatus'])->name('masters.vendors.status');
    Route::delete('/masters/vendors/{vendor}', [MasterRecordController::class, 'destroyVendor'])->name('masters.vendors.destroy');
    Route::get('/settings', [MasterRecordController::class, 'categoriesAndTrades'])->name('settings.index');
    Route::post('/settings/categories', [MasterRecordController::class, 'storeCategory'])->name('settings.categories.store');
    Route::post('/settings/categories/{category}/status', [MasterRecordController::class, 'toggleCategoryStatus'])->name('settings.categories.status');
    Route::delete('/settings/categories/{category}', [MasterRecordController::class, 'destroyCategory'])->name('settings.categories.destroy');
    Route::post('/settings/trades', [MasterRecordController::class, 'storeTrade'])->name('settings.trades.store');
    Route::post('/settings/trades/{trade}/status', [MasterRecordController::class, 'toggleTradeStatus'])->name('settings.trades.status');
    Route::delete('/settings/trades/{trade}', [MasterRecordController::class, 'destroyTrade'])->name('settings.trades.destroy');
    Route::post('/settings', [MasterRecordController::class, 'updateSettings'])->name('settings.update');

    // Staff User Management (Admin only enforced in controller)
    Route::get('/users', [UserController::class, 'index'])->name('users.index');
    Route::post('/users', [UserController::class, 'store'])->name('users.store');
    Route::post('/users/{user}/status', [UserController::class, 'toggleStatus'])->name('users.status');
    Route::post('/users/{user}/reset-password', [UserController::class, 'resetPassword'])->name('users.reset-password');

    // Reports (12 core reports + CSV/PDF export)
    Route::get('/reports', [ReportController::class, 'index'])->name('reports.index');
    Route::get('/reports/export', [ReportController::class, 'exportCsv'])->name('reports.export');
    Route::get('/reports/export-pdf', [ReportController::class, 'exportPdf'])->name('reports.export-pdf');

    // Profile
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
