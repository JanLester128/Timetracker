<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // First remove foreign key and intern_id from time_records
        Schema::table('time_records', function (Blueprint $table) {
            $table->dropForeign(['intern_id']);
            $table->dropColumn('intern_id');
        });

        // Then drop the interns table
        Schema::dropIfExists('interns');
    }

    public function down(): void
    {
        // Recreate interns table
        Schema::create('interns', function (Blueprint $table) {
            $table->id();
            $table->string('first_name');
            $table->string('last_name');
            $table->string('email')->unique();
            $table->string('phone')->nullable();
            $table->string('department')->nullable();
            $table->date('start_date');
            $table->date('end_date')->nullable();
            $table->boolean('is_active')->default(true);
            $table->integer('target_hours')->default(200);
            $table->timestamps();
        });

        // Add intern_id back to time_records
        Schema::table('time_records', function (Blueprint $table) {
            $table->foreignId('intern_id')->constrained()->onDelete('cascade');
        });
    }
};
