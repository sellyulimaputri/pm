<?php

namespace App\Http\Resources;

use App\Http\Resources\TimeLogResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TaskResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'project_id' => $this->project_id,

            'assignee_id' => $this->assignee_id, 
            'assignee' => new UserResource($this->whenLoaded('assignee')),

            'project' => new ProjectResource($this->whenLoaded('project')),

            'title' => $this->title,
            'description' => $this->description,
            'category' => $this->category,
            'deadline' => $this->deadline,
            'estimated_hours' => $this->estimated_hours,
            'status' => $this->status,
            'created_at' => $this->created_at,

            'time_logs' => TimeLogResource::collection($this->whenLoaded('timeLogs')),
        ];
    }
}