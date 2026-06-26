<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create Admin User
        User::create([
            'name' => 'System Administrator',
            'email' => 'admin@studentid.com',
            'password' => Hash::make('admin123'),
        ]);

        // Create Staff User
        User::create([
            'name' => 'Staff User',
            'email' => 'staff@studentid.com',
            'password' => Hash::make('staff123'),
        ]);

        // Create Staff User
        User::create([
            'name' => 'Staff User',
            'email' => 'staff1@studentid.com',
            'password' => Hash::make('staff123'),
        ]);

        // Create additional users using factory (if you want multiple test users)
        // User::factory(10)->create();
    }
}