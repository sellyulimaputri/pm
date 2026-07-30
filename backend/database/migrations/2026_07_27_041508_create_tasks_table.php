<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tasks', function (Blueprint $table) {

            $table->id();

            $table->foreignId('project_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->foreignId('assignee_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->string('title');

            $table->text('description')->nullable();

            $table->enum('category', [
                'frontend',
                'backend',
                'design',
                'qa'
            ]);

            $table->date('deadline')->nullable();

            $table->decimal('estimated_hours',5,2)->default(0);

            $table->enum('status',[
                'todo',
                'in_progress',
                'review',
                'done'
            ])->default('todo');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tasks');
    }
};