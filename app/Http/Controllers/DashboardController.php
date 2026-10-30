<?php

namespace App\Http\Controllers;

use App\Domain\Shared\ViewModels\DashboardViewModel;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('Dashboard', new DashboardViewModel($request));
    }
}
