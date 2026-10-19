<?php

use App\Models\SystemSetting;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        SystemSetting::set('currency', 'GBP');
        SystemSetting::set('timezone', 'Europe/London');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        SystemSetting::set('currency', 'LKR');
        SystemSetting::set('timezone', 'Asia/Colombo');
    }
};
