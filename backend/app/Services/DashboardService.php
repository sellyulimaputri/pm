<?php

namespace App\Services;

use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Carbon\Carbon;

class DashboardService
{
    public function summary()
    {
        $activeProjects = Project::where('status', 'active')->count();

        $overdueTasks = Task::where('status', '!=', 'done')
            ->whereDate('deadline', '<', Carbon::today())
            ->count();

        $workloads = User::where('role', 'member')
            ->withCount([
                'tasks as total_tasks',
                'tasks as todo_tasks' => function ($q) {
                    $q->where('status', 'todo');
                },
                'tasks as in_progress_tasks' => function ($q) {
                    $q->where('status', 'in_progress');
                },
                'tasks as review_tasks' => function ($q) {
                    $q->where('status', 'review');
                },
                'tasks as done_tasks' => function ($q) {
                    $q->where('status', 'done');
                },
            ])
            ->get();

        return [
            'active_projects' => $activeProjects,
            'overdue_tasks' => $overdueTasks,
            'workloads' => $workloads,
        ];
    }
}