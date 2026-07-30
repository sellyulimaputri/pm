<?php

namespace Database\Factories;

use App\Models\Client;
use Illuminate\Database\Eloquent\Factories\Factory;

class ProjectFactory extends Factory
{
    public function definition(): array
    {
        return [

            'client_id' => Client::factory(),

            'name' => fake()->sentence(3),

            'description' => fake()->paragraph(),

            'deadline' => fake()->dateTimeBetween('now', '+3 months'),

            'status' => fake()->randomElement([
                'planning',
                'active',
                'completed'
            ]),

        ];
    }
}