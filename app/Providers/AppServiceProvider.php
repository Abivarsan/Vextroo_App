<?php

namespace App\Providers;

use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);

        // Register Domain Policies
        Gate::policy(\App\Models\Project::class, \App\Domain\Projects\Policies\ProjectPolicy::class);
        Gate::policy(\App\Models\Expense::class, \App\Domain\Expenses\Policies\ExpensePolicy::class);
        Gate::policy(\App\Models\PayrollPeriod::class, \App\Domain\Payroll\Policies\PayrollPolicy::class);
        Gate::policy(\App\Models\User::class, \App\Domain\Users\Policies\UserPolicy::class);

        if ($this->app->environment('production') || config('app.env') === 'production' || str_starts_with((string) config('app.url'), 'https://')) {
            URL::forceScheme('https');
        }
    }
}
