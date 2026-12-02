<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_preferences', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->json('interests')->nullable(); // ['nature', 'culture', 'food', 'coffee', 'relax', 'adventure', 'family', 'budget', 'slow']
            $table->enum('budget_range', ['low', 'medium', 'high'])->nullable();
            $table->enum('travel_pace', ['relaxed', 'balanced', 'packed'])->nullable();
            $table->enum('preferred_transport', ['motorbike', 'car', 'bus', 'bicycle'])->nullable();
            $table->unsignedInteger('adults_count')->default(1);
            $table->unsignedInteger('children_count')->default(0);
            $table->text('special_needs')->nullable();
            $table->timestamps();

            $table->unique('user_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_preferences');
    }
};
