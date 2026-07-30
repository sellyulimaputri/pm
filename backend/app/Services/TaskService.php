<?php

namespace App\Services;

use App\Models\Task;

class TaskService
{
    protected NotificationService $notification;

    public function __construct(
        NotificationService $notification
    ) {
        $this->notification = $notification;
    }

    public function getAll(array $filters = [])
    {
        $query = Task::with([
            'project',
            'assignee'
        ]);

        if (!empty($filters['assignee'])) {
            $query->where('assignee_id', $filters['assignee']);
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['project_id'])) {
            $query->where('project_id', $filters['project_id']);
        }

        return $query
            ->latest()
            ->paginate(10);
    }

    public function create(array $data)
    {
        $task = Task::create($data);

        if ($task->assignee_id) {

            $this->notification->create(

                $task->assignee_id,

                'Task Baru',

                'Anda mendapatkan task : ' . $task->title

            );
        }

        return $task;
    }

    public function update(Task $task, array $data)
    {

        $task->update($data);

        return $task;
    }

    public function delete(Task $task)
    {

        return $task->delete();
    }

    public function updateStatus(
        Task $task,
        string $status
    ) {
        $task->update([

            'status' => $status

        ]);

        return $task;
    }
}