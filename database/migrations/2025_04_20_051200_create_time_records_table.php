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
        Schema::create('time_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('intern_id')->constrained('interns')->onDelete('cascade');
            $table->date('record_date');
            
            // Morning session
            $table->time('morning_time_in')->nullable();
            $table->time('morning_time_out')->nullable();
            
            // Afternoon session
            $table->time('afternoon_time_in')->nullable();
            $table->time('afternoon_time_out')->nullable();
            
            // Calculated fields
            $table->integer('total_minutes')->nullable()->comment('Total working minutes for the day');
            $table->text('remarks')->nullable();
            
            $table->timestamps();
            
            // Ensure one record per intern per day
            $table->unique(['intern_id', 'record_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('time_records');
    }
};
