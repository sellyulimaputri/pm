<?php

namespace App\Services;

use App\Models\Task;
use App\Models\TimeLog;

class TimeLogService
{
    public function create(Task $task, array $data, int $userId)
    {
        $data['task_id'] = $task->id;
        $data['user_id'] = $userId;

        return TimeLog::create($data);
    }
}