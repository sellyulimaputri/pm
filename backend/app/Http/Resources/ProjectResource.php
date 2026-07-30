<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProjectResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'client_id' => $this->client_id, 
            'client' => new ClientResource($this->whenLoaded('client')),
            'name' => $this->name,
            'description' => $this->description,
            'deadline' => $this->deadline,
            'status' => $this->status,
            'tasks_count' => $this->tasks_count,
            'created_at' => $this->created_at,
        ];
    }
}