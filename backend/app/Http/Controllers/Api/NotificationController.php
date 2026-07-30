<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        return $this->success(

            $request
                ->user()
                ->notifications()
                ->latest()
                ->get()

        );
    }

    public function read(Notification $notification)
    {
        $notification->update([

            'is_read'=>true

        ]);

        return $this->success(

            $notification,

            'Notification dibaca'

        );
    }
}