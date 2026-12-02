<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('destinations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained()->onDelete('restrict');
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('short_description')->nullable();
            $table->longText('description')->nullable();
            $table->text('address')->nullable();
            $table->string('province_name')->nullable()->default('Đắk Lắk');
            $table->decimal('latitude', 10, 8)->nullable();
            $table->decimal('longitude', 11, 8)->nullable();
            $table->json('opening_hours')->nullable();
            $table->unsignedBigInteger('ticket_price_min')->nullable();
            $table->unsignedBigInteger('ticket_price_max')->nullable();
            $table->unsignedInteger('estimated_visit_minutes')->nullable();
            $table->string('contact_phone')->nullable();
            $table->enum('verification_status', ['verified', 'unverified', 'demo'])->default('unverified');
            $table->string('source_name')->nullable();
            $table->string('source_url')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->enum('status', ['draft', 'published', 'archived'])->default('draft');
            $table->timestamps();

            $table->index('slug');
            $table->index('category_id');
            $table->index('province_name');
            $table->index('status');
            $table->index('verification_status');
            $table->index(['latitude', 'longitude']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('destinations');
    }
};
