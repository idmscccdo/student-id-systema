<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Student;

class StudentSeeder extends Seeder
{
    public function run(): void
    {
        Student::create([
            'id_number' => '2024-001',
            'first_name' => 'John Michael',
            'middle_name' => 'Santos',
            'last_name' => 'Dela Cruz',
            'birth_date' => '2000-05-15',
            'home_address' => '123 Main St., Barangay San Juan, Manila',
            'contact_number' => '09123456789',
            'email_address' => 'john.delacruz@student.edu',
            'emergency_contact_name' => 'Maria Dela Cruz',
            'emergency_contact_number' => '09123456788',
            'emergency_contact_address' => '123 Main St., Barangay San Juan, Manila',
        ]);

        Student::create([
            'id_number' => '2024-002',
            'first_name' => 'Maria Theresa',
            'middle_name' => 'Gonzales',
            'last_name' => 'Reyes',
            'birth_date' => '2001-08-22',
            'home_address' => '456 Oak Ave., Barangay Poblacion, Quezon City',
            'contact_number' => '09123456787',
            'email_address' => 'maria.reyes@student.edu',
            'emergency_contact_name' => 'Antonio Reyes',
            'emergency_contact_number' => '09123456786',
            'emergency_contact_address' => '456 Oak Ave., Barangay Poblacion, Quezon City',
        ]);

        Student::create([
            'id_number' => '2024-003',
            'first_name' => 'Carlos',
            'middle_name' => 'Mendoza',
            'last_name' => 'Aquino',
            'birth_date' => '1999-11-03',
            'home_address' => '789 Pine St., Barangay Central, Makati City',
            'contact_number' => '09123456785',
            'email_address' => 'carlos.aquino@student.edu',
            'emergency_contact_name' => 'Sofia Aquino',
            'emergency_contact_number' => '09123456784',
            'emergency_contact_address' => '789 Pine St., Barangay Central, Makati City',
        ]);

        Student::create([
            'id_number' => '2024-004',
            'first_name' => 'Anna Marie',
            'middle_name' => 'Rivera',
            'last_name' => 'Santiago',
            'birth_date' => '2000-02-28',
            'home_address' => '321 Cedar St., Barangay San Lorenzo, Pasig City',
            'contact_number' => '09123456783',
            'email_address' => 'anna.santiago@student.edu',
            'emergency_contact_name' => 'Ramon Santiago',
            'emergency_contact_number' => '09123456782',
            'emergency_contact_address' => '321 Cedar St., Barangay San Lorenzo, Pasig City',
        ]);

        Student::create([
            'id_number' => '2024-005',
            'first_name' => 'Daniel',
            'middle_name' => 'Lim',
            'last_name' => 'Uy',
            'birth_date' => '2001-01-17',
            'home_address' => '654 Maple St., Barangay Greenhills, San Juan City',
            'contact_number' => '09123456781',
            'email_address' => 'daniel.uy@student.edu',
            'emergency_contact_name' => 'Jennifer Uy',
            'emergency_contact_number' => '09123456780',
            'emergency_contact_address' => '654 Maple St., Barangay Greenhills, San Juan City',
        ]);

        Student::create([
            'id_number' => '2024-006',
            'first_name' => 'Patricia',
            'middle_name' => 'Isabel',
            'last_name' => 'Garcia',
            'birth_date' => '2000-09-09',
            'home_address' => '987 Birch St., Barangay Kapitolyo, Pasig City',
            'contact_number' => '09123456779',
            'email_address' => 'patricia.garcia@student.edu',
            'emergency_contact_name' => 'Fernando Garcia',
            'emergency_contact_number' => '09123456778',
            'emergency_contact_address' => '987 Birch St., Barangay Kapitolyo, Pasig City',
        ]);

        Student::create([
            'id_number' => '2024-007',
            'first_name' => 'Ramon',
            'middle_name' => 'Jose',
            'last_name' => 'Fernandez',
            'birth_date' => '1999-12-25',
            'home_address' => '147 Spruce St., Barangay Valencia, Quezon City',
            'contact_number' => '09123456777',
            'email_address' => 'ramon.fernandez@student.edu',
            'emergency_contact_name' => 'Luz Fernandez',
            'emergency_contact_number' => '09123456776',
            'emergency_contact_address' => '147 Spruce St., Barangay Valencia, Quezon City',
        ]);

        Student::create([
            'id_number' => '2024-008',
            'first_name' => 'Isabella',
            'middle_name' => 'Marie',
            'last_name' => 'Flores',
            'birth_date' => '2001-06-30',
            'home_address' => '258 Willow St., Barangay Holy Spirit, Quezon City',
            'contact_number' => '09123456775',
            'email_address' => 'isabella.flores@student.edu',
            'emergency_contact_name' => 'Manuel Flores',
            'emergency_contact_number' => '09123456774',
            'emergency_contact_address' => '258 Willow St., Barangay Holy Spirit, Quezon City',
        ]);

        Student::create([
            'id_number' => '2024-009',
            'first_name' => 'Marco',
            'middle_name' => 'Antonio',
            'last_name' => 'Villanueva',
            'birth_date' => '2000-04-18',
            'home_address' => '369 Ash St., Barangay Ugong, Pasig City',
            'contact_number' => '09123456773',
            'email_address' => 'marco.villanueva@student.edu',
            'emergency_contact_name' => 'Teresa Villanueva',
            'emergency_contact_number' => '09123456772',
            'emergency_contact_address' => '369 Ash St., Barangay Ugong, Pasig City',
        ]);

        Student::create([
            'id_number' => '2024-010',
            'first_name' => 'Sofia',
            'middle_name' => 'Loren',
            'last_name' => 'Mercado',
            'birth_date' => '2001-11-11',
            'home_address' => '741 Beech St., Barangay Bagong Ilog, Pasig City',
            'contact_number' => '09123456771',
            'email_address' => 'sofia.mercado@student.edu',
            'emergency_contact_name' => 'Ricardo Mercado',
            'emergency_contact_number' => '09123456770',
            'emergency_contact_address' => '741 Beech St., Barangay Bagong Ilog, Pasig City',
        ]);
    }
}