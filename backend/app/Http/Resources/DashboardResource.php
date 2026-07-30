<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DashboardResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [

            'active_projects' => $this['active_projects'],

            'overdue_tasks' => $this['overdue_tasks'],

            'workloads' => $this['workloads']

        ];
    }
}