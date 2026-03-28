<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\{Organization, Voter, Election, Candidate, ElectionVoter, AuditLog};

class VotingSeeder extends Seeder
{
    public function run(): void
    {
        $org = Organization::create([
            'name' => 'Demo Organization',
            'slug' => 'demo-org',
            'logo_url' => null,
        ]);

        $v1 = Voter::create([
            'organization_id' => $org->id,
            'name' => 'Alice Johnson',
            'email' => 'alice@example.com',
            'phone' => null,
            'password' => Hash::make('Password123!'),
            'otp_enabled' => true,
            'eligible' => true,
            'accredited' => true,
            'verified' => true,
            'unique_voter_code' => 'VTR-ALICE1',
        ]);
        $v2 = Voter::create([
            'organization_id' => $org->id,
            'name' => 'Bob Smith',
            'email' => 'bob@example.com',
            'phone' => null,
            'password' => Hash::make('Password123!'),
            'otp_enabled' => true,
            'eligible' => true,
            'accredited' => true,
            'verified' => true,
            'unique_voter_code' => 'VTR-BOB1',
        ]);
        $v3 = Voter::create([
            'organization_id' => $org->id,
            'name' => 'Chika Okafor',
            'email' => 'chika@example.com',
            'phone' => null,
            'password' => Hash::make('Password123!'),
            'otp_enabled' => true,
            'eligible' => true,
            'accredited' => false,
            'verified' => true,
            'unique_voter_code' => 'VTR-CHIKA1',
        ]);

        $election = Election::create([
            'organization_id' => $org->id,
            'title' => 'Student Union President 2026',
            'description' => 'Campus-wide presidential election',
            'start_time' => now()->subDay(),
            'end_time' => now()->addDays(7),
            'status' => 'open',
            'eligibility_criteria' => ['campus' => 'main'],
        ]);

        $c1 = Candidate::create([
            'organization_id' => $org->id,
            'election_id' => $election->id,
            'name' => 'Grace Adeyemi',
            'description' => 'Student success first',
            'party' => 'Unity',
        ]);
        $c2 = Candidate::create([
            'organization_id' => $org->id,
            'election_id' => $election->id,
            'name' => 'Leo Martinez',
            'description' => 'Innovation & inclusion',
            'party' => 'Progress',
        ]);

        ElectionVoter::create([
            'election_id' => $election->id,
            'voter_id' => $v1->id,
            'eligible' => true,
            'accredited' => true,
            'has_voted' => false,
        ]);
        ElectionVoter::create([
            'election_id' => $election->id,
            'voter_id' => $v2->id,
            'eligible' => true,
            'accredited' => true,
            'has_voted' => false,
        ]);
        ElectionVoter::create([
            'election_id' => $election->id,
            'voter_id' => $v3->id,
            'eligible' => true,
            'accredited' => false,
            'has_voted' => false,
        ]);

        AuditLog::create([
            'user_id' => $v1->id,
            'action' => 'seed',
            'target_type' => 'election',
            'target_id' => $election->id,
            'details' => ['note' => 'seed data created'],
        ]);
    }
}
