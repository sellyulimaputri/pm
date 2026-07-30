<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\TimeLogRequest;
use App\Models\Task;
use App\Services\TimeLogService;
use App\Traits\ApiResponse;

class TimeLogController extends Controller
{
    use ApiResponse;

    protected TimeLogService $service;

    public function __construct(TimeLogService $service)
    {
        $this->service = $service;
    }

    public function store(TimeLogRequest $request, Task $task)
    {
        $user = $request->user();

        // Pastikan hanya assignee yang dapat menambahkan time log
        if ($user->id != $task->assignee_id) {
            return $this->error(
                'Task bukan milik Anda',
                null,
                403
            );
        }

        $timeLog = $this->service->create(
            $task,
            $request->validated(),
            $user->id
        );

        return $this->success(
            $timeLog,
            'Time log berhasil ditambahkan',
            201
        );
    }
}