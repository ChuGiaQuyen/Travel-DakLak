<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('itinerary_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('itinerary_day_id')->constrained()->onDelete('cascade');
            $table->foreignId('destination_id')->nullable()->constrained()->onDelete('set null');
            $table->string('title');
            $table->text('description')->nullable();
            $table->time('start_time')->nullable();
            $table->time('end_time')->nullable();
            $table->unsignedBigInteger('estimated_cost')->nullable();
            $table->enum('cost_type', ['known', 'estimated', 'unknown'])->default('unknown');
            $table->unsignedInteger('sort_order')->default(0);
            $table->unsignedBigInteger('travel_distance')->nullable(); // in meters
            $table->unsignedInteger('travel_duration_minutes')->nullable();
            $table->timestamps();

            $table->index('itinerary_day_id');
            $table->index('destination_id');
            $table->index('sort_order');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('itinerary_items');
    }
};
