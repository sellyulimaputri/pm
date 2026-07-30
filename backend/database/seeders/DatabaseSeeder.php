<?php

namespace Database\Seeders;

use App\Models\Client;
use App\Models\Notification;
use App\Models\Project;
use App\Models\Task;
use App\Models\TimeLog;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {

        // ===========================
        // ADMIN
        // ===========================

        $admin = User::create([
            'name' => 'Administrator',
            'email' => 'admin@projectpulse.test',
            'password' => Hash::make('password'),
            'role' => 'admin'
        ]);

        // ===========================
        // MEMBERS
        // ===========================

        $members = User::factory(5)->create([
            'role' => 'member'
        ]);

        $memberUtama = User::create([
            'name' => 'Member Test',
            'email' => 'member@projectpulse.test',
            'password' => Hash::make('password'),
            'role' => 'member'
        ]);

        // ===========================
        // CLIENT
        // ===========================

        $clients = Client::factory(5)->create();

        // ===========================
        // PROJECT
        // ===========================

        foreach ($clients as $client) {

            Project::factory(2)
                ->create([
                    'client_id' => $client->id
                ]);
        }

        // ===========================
        // TASK
        // ===========================

        $projects = Project::all();

        foreach ($projects as $project) {

            Task::factory(5)->create([
                'project_id' => $project->id,
                'assignee_id' => $members->random()->id
            ]);
        }

        // ===========================
        // TIME LOG
        // ===========================

        foreach (Task::all() as $task) {

            TimeLog::factory(rand(1, 3))->create([
                'task_id' => $task->id,
                'user_id' => $task->assignee_id
            ]);
        }

        // ===========================
        // NOTIFICATION
        // ===========================

        foreach ($members as $member) {

            Notification::factory(3)->create([
                'user_id' => $member->id
            ]);
        }
    }
}