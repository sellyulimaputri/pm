<?php

namespace Database\Factories;

use App\Models\Task;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class TimeLogFactory extends Factory
{
    public function definition(): array
    {
        return [

            'task_id' => Task::factory(),

            'user_id' => User::factory(),

            'note' => fake()->sentence(),

            'hours' => fake()->randomFloat(2,1,8),

        ];
    }
}