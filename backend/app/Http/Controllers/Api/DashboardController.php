<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\DashboardResource;
use App\Services\DashboardService;
use App\Traits\ApiResponse;

class DashboardController extends Controller
{
    use ApiResponse;

    public function __construct(
        protected DashboardService $service
    ){}

    public function summary()
    {
        return $this->success(

            new DashboardResource(

                $this->service->summary()

            )

        );
    }
}