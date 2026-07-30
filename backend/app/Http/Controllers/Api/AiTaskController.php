<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Services\AI\AiTaskService;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class AiTaskController extends Controller
{
    use ApiResponse;

    public function __construct(
        protected AiTaskService $service
    ) {
    }

    public function generate(Request $request, Project $project)
    {
        $request->validate([
            'brief' => 'required|string'
        ]);

        try {

            $result = $this->service->generate(
                $request->brief
            );

            return $this->success(
                $result,
                'AI berhasil menghasilkan task'
            );

        } catch (\Throwable $e) {

            return $this->error(
                'AI sedang tidak tersedia',
                $e->getMessage(),
                500
            );

        }
    }
}