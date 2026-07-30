<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class ClientFactory extends Factory
{
    public function definition(): array
    {
        return [

            'name' => fake()->name(),

            'company' => fake()->company(),

            'contact' => fake()->phoneNumber(),

            'email' => fake()->companyEmail(),

            'phone' => fake()->phoneNumber(),

        ];
    }
}