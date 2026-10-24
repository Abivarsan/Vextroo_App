<?php

namespace App\Http\Controllers;

use App\Domain\Shared\ViewModels\DashboardViewModel;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Dashboard', new DashboardViewModel());
    }
}
