<?php

namespace Database\Factories;

use App\Models\Student;
use Illuminate\Database\Eloquent\Factories\Factory;

class StudentFactory extends Factory
{
    protected $model = Student::class;

    public function definition()
    {
        return [
            'id_number' => $this->faker->unique()->numerify('2024-###'),
            'first_name' => $this->faker->firstName(),
            'middle_name' => $this->faker->optional()->lastName(),
            'last_name' => $this->faker->lastName(),
            'birth_date' => $this->faker->date('Y-m-d', '2005-01-01'),
            'home_address' => $this->faker->address(),
            'contact_number' => $this->faker->numerify('0912#######'),
            'email_address' => $this->faker->unique()->safeEmail(),
            'emergency_contact_name' => $this->faker->name(),
            'emergency_contact_number' => $this->faker->numerify('0912#######'),
            'emergency_contact_address' => $this->faker->address(),
        ];
    }
}