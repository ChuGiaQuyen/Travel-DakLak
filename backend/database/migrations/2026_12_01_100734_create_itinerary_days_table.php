<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('itinerary_days', function (Blueprint $table) {
            $table->id();
            $table->foreignId('itinerary_id')->constrained()->onDelete('cascade');
            $table->unsignedInteger('day_number');
            $table->date('date');
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->unique(['itinerary_id', 'day_number']);
            $table->index('itinerary_id');
            $table->index('date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('itinerary_days');
    }
};
