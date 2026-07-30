<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProjectRequest;
use App\Http\Resources\ProjectResource;
use App\Models\Project;
use App\Services\ProjectService;
use App\Traits\ApiResponse;

class ProjectController extends Controller
{
    use ApiResponse;

    public function __construct(
        protected ProjectService $service
    ) {}

    public function index()
    {
        return $this->success(
            ProjectResource::collection(
                $this->service->getAll()
            )
        );
    }

    public function store(ProjectRequest $request)
    {
        $project = $this->service->create(
            $request->validated()
        );

        return $this->success(
            new ProjectResource($project),
            'Project berhasil dibuat',
            201
        );
    }

    public function show(Project $project)
    {
        $project->load([
            'client',
            'tasks.assignee'
        ]);

        return $this->success(
            new ProjectResource($project)
        );
    }

    public function update(ProjectRequest $request, Project $project)
    {
        $project = $this->service->update(
            $project,
            $request->validated()
        );

        return $this->success(
            new ProjectResource($project),
            'Project berhasil diupdate'
        );
    }

    public function destroy(Project $project)
    {
        $this->service->delete($project);

        return $this->success(
            null,
            'Project berhasil dihapus'
        );
    }
}