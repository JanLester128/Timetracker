<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('time_records', function (Blueprint $table) {
            // Drop the old unique constraint on intern_id and record_date
            $table->dropUnique('time_records_intern_id_record_date_unique');
            
            // Add new unique constraint on user_id and record_date
            $table->unique(['user_id', 'record_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('time_records', function (Blueprint $table) {
            // Drop the new unique constraint on user_id and record_date
            $table->dropUnique(['user_id', 'record_date']);
            
            // Restore the old unique constraint on intern_id and record_date
            $table->unique(['intern_id', 'record_date']);
        });
    }
};
