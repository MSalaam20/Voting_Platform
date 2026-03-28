<?php

namespace Database\Seeders;

use App\Models\Organization;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class InitialSetupSeeder extends Seeder
{
    /**
     * Seed the application's database with initial setup data.
     *
     * Run with: php artisan db:seed --class=InitialSetupSeeder
     */
    public function run(): void
    {
        // Create default organization
        $org = Organization::firstOrCreate(
            ['name' => 'System Admin'],
            [
                'slug' => 'system-admin-org',
                'logo_url' => null,
                'settings' => [],
            ]
        );

        // Create superadmin user
        User::firstOrCreate(
            ['email' => 'admin@votingplatform.local'],
            [
                'organization_id' => $org->id,
                'name' => 'System Administrator',
                'password' => Hash::make('admin123456'), // Change in production!
                'role' => 'superadmin',
                'active' => true,
            ]
        );

        // Create sample organization for testing
        $sampleOrg = Organization::firstOrCreate(
            ['name' => 'Sample School'],
            [
                'slug' => 'sample-school-org',
                'logo_url' => null,
                'settings' => [
                    'timezone' => 'UTC',
                    'language' => 'en',
                ],
            ]
        );

        // Create org admin for sample organization
        User::firstOrCreate(
            ['email' => 'orgadmin@sample-school.local'],
            [
                'organization_id' => $sampleOrg->id,
                'name' => 'Organization Administrator',
                'password' => Hash::make('orgadmin123456'), // Change in production!
                'role' => 'orgadmin',
                'active' => true,
            ]
        );

        // Create election officer
        User::firstOrCreate(
            ['email' => 'officer@sample-school.local'],
            [
                'organization_id' => $sampleOrg->id,
                'name' => 'Election Officer',
                'password' => Hash::make('officer123456'), // Change in production!
                'role' => 'election_officer',
                'active' => true,
            ]
        );

        // Create observer
        User::firstOrCreate(
            ['email' => 'observer@sample-school.local'],
            [
                'organization_id' => $sampleOrg->id,
                'name' => 'Election Observer',
                'password' => Hash::make('observer123456'), // Change in production!
                'role' => 'observer',
                'active' => true,
            ]
        );

        echo "✓ Initial setup seeder completed\n";
        echo "  - System Organization created\n";
        echo "  - Superadmin user created (admin@votingplatform.local / admin123456)\n";
        echo "  - Sample School organization created\n";
        echo "  - Sample users created (orgadmin, election_officer, observer)\n";
        echo "\n⚠️  IMPORTANT: Change all default passwords in production!\n";
    }
}
