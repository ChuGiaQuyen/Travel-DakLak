<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('itineraries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->onDelete('cascade');
            $table->string('title');
            $table->date('start_date');
            $table->date('end_date');
            $table->string('origin')->nullable();
            $table->unsignedInteger('people_count')->default(1);
            $table->unsignedBigInteger('budget')->nullable();
            $table->string('transport')->nullable();
            $table->json('preferences')->nullable();
            $table->unsignedBigInteger('estimated_total')->nullable();
            $table->enum('status', ['draft', 'generated', 'saved', 'archived'])->default('draft');
            $table->timestamps();

            $table->index('user_id');
            $table->index('status');
            $table->index(['start_date', 'end_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('itineraries');
    }
};
