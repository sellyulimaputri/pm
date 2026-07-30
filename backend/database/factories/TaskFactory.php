<?php

namespace Database\Factories;

use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class TaskFactory extends Factory
{
    public function definition(): array
    {
        return [

            'project_id' => Project::factory(),

            'assignee_id' => User::factory(),

            'title' => fake()->sentence(),

            'description' => fake()->paragraph(),

            'category' => fake()->randomElement([
                'frontend',
                'backend',
                'design',
                'qa'
            ]),

            'deadline' => fake()->dateTimeBetween('now', '+2 months'),

            'estimated_hours' => fake()->numberBetween(2,40),

            'status' => fake()->randomElement([
                'todo',
                'in_progress',
                'review',
                'done'
            ])

        ];
    }
}