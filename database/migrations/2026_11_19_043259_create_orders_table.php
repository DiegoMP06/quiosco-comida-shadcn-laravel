<?php

use App\Enums\Orders\OrderStatusesEnum;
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
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('code', 6)->nullable()->unique();
            $table->unsignedInteger('total');
            $table->string('customer_name')->nullable();
            $table->boolean('home_delivery')->default(false)->index();
            $table->unsignedInteger('delivery_time')->nullable();
            $table
                ->string('status')
                ->default(OrderStatusesEnum::Pending->value)
                ->index();
            $table->timestamp('completed_at')->nullable();
            $table
                ->foreignId('user_id')
                ->nullable()
                ->constrained()
                ->nullOnDelete();
            $table
                ->foreignId('created_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();
            $table
                ->foreignId('user_address_id')
                ->nullable()
                ->constrained()
                ->nullOnDelete();
            $table->timestamps();
            $table->index('created_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
