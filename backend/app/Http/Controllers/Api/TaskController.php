<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\TaskRequest;
use App\Http\Requests\UpdateTaskStatusRequest;
use App\Http\Resources\TaskResource;
use App\Models\Task;
use App\Services\TaskService;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    use ApiResponse;

    public function __construct(
        protected TaskService $service
    ) {}

    public function index(Request $request)
    {
        // Ambil parameter filter dari request
        $filters = $request->only([
            'assignee',
            'status',
            'project_id'
        ]);

        if ($request->user()->role === 'member') {
            $filters['assignee'] = $request->user()->id;
        }

        $tasks = $this->service->getAll($filters);

        $tasks->load('assignee');

        return $this->success(
            TaskResource::collection($tasks)
        );
    }

    public function store(TaskRequest $request)
    {

        $task = $this->service
            ->create($request->validated());

        return $this->success(

            new TaskResource($task),

            'Task berhasil dibuat',

            201

        );
    }

    public function show(Task $task)
    {

        $task->load([

            'project',

            'assignee',

            'timeLogs'

        ]);

        return $this->success(

            new TaskResource($task)

        );
    }

    public function update(
        TaskRequest $request,
        Task $task
    ) {

        $task = $this->service
            ->update(
                $task,
                $request->validated()
            );

        return $this->success(

            new TaskResource($task),

            'Task berhasil diupdate'

        );
    }

    public function destroy(Task $task)
    {

        $this->service->delete($task);

        return $this->success(

            null,

            'Task berhasil dihapus'

        );
    }
    public function updateStatus(UpdateTaskStatusRequest $request, Task $task)
    {
        $user = $request->user();

        // Pengecekan otorisasi role jika member
        if ($user->role === 'member' && $user->id != $task->assignee_id) {
            return response()->json([
                'status' => 'error',
                'message' => 'Task bukan milik Anda'
            ], 403);
        }

        // Update status
        $task->update([
            'status' => $request->status
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Status task berhasil diperbarui',
            'data' => $task
        ]);
    }

    public function assignTask(Request $request, Task $task)
    {
        $request->validate([
            'assignee_id' => 'nullable|exists:users,id',
        ]);

        $task->update([
            'assignee_id' => $request->assignee_id,
        ]);

        // Return task beserta data assignee terbaru
        return response()->json([
            'status' => 'success',
            'message' => 'Developer berhasil ditugaskan',
            'data' => $task->load('assignee'),
        ]);
    }
}