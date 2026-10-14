<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Add username column
        Schema::table('users', function (Blueprint $table) {
            $table->string('username')->nullable()->after('name');
        });

        // 2. Backfill existing records with clean unique usernames
        $users = DB::table('users')->get();
        foreach ($users as $user) {
            if (empty($user->username)) {
                if ($user->email === 'admin@vextroo.com') {
                    $uname = 'admin';
                } elseif ($user->email === 'staff@vextroo.com') {
                    $uname = 'staff';
                } else {
                    $base = strtolower(explode('@', $user->email)[0]);
                    $uname = preg_replace('/[^a-z0-9_.]/', '', $base);
                    if (empty($uname)) {
                        $uname = 'user_' . $user->id;
                    }
                }

                $conflict = DB::table('users')->where('username', $uname)->where('id', '!=', $user->id)->exists();
                if ($conflict) {
                    $uname .= '_' . $user->id;
                }

                DB::table('users')->where('id', $user->id)->update(['username' => $uname]);
            }
        }

        // 3. Enforce unique index
        Schema::table('users', function (Blueprint $table) {
            $table->unique('username');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['username']);
            $table->dropColumn('username');
        });
    }
};
